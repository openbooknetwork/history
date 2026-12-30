"""What the workflows `collection` and `briefs` share: the base of their tasks, the gates more than one task rests
on, and the tasks both have. The plan of a collection is no story, so `story` is here the folder
`collections/.plan/<collection>/`: the validations and the constraints of story.constraints read it as they read a
story's folder.

A dependency in Winslow holds back a run and not a check, so the order of the work rests on the gates."""

from functools import cached_property

from winslow import Constraint, Parameter

from story import changes, collection, constraints, reviews
from story.constraints import stands, validated
from story.disk import ROOT, first
from story.rules import collection as rules
from story.rules import run
from story.sources import Sources, refused
from story.tasks.declined import RuleDeclinedTask
from story.task import StoryTask

OVERVIEWS, SOURCES, NOT_WIKIPEDIA = 5, 8, 3


def parts(workflow_config):
    """One instance for each part of the scope as the session starts."""
    return [{"part": part} for part in collection.current(collection.PLANS / workflow_config.collection).parts]


def members(workflow_config):
    """One instance for each story of the list as the session starts."""
    return [{"member": name} for name in collection.current(collection.PLANS / workflow_config.collection).members]


class CollectionTask(StoryTask):
    class Meta:
        abstract = True

    @property
    def story(self):
        return collection.PLANS / self.workflow_config.collection

    @property
    def plan(self):
        """The collection as the disk gives it now."""
        return collection.current(self.story)

    def shown(self, file):
        return str(file.relative_to(ROOT)) if file.is_relative_to(ROOT) else str(file)

    def depends_on(self, task):
        # a task of the whole collection is depended on by all, and one of a part or a story by its own alone
        return all(getattr(task, key, None) in (None, getattr(self, key, None)) or getattr(self, key, None) is None
                   for key in ("part", "member"))


class PartTask(CollectionTask):
    part = Parameter()

    class Meta:
        abstract = True

    @classmethod
    def get_parameters(cls, workflow_config):
        return parts(workflow_config)

    @cached_property
    def sources(self):
        """The part's overviews. The object keeps what its own fetch could not get."""
        return Sources.at(*self.plan.part_sources(self.part), OVERVIEWS)


class MemberTask(CollectionTask):
    member = Parameter()

    class Meta:
        abstract = True

    @classmethod
    def get_parameters(cls, workflow_config):
        return members(workflow_config)

    @cached_property
    def sources(self):
        return Sources.at(*self.plan.member_sources(self.member), SOURCES)


# the gates


class Written(Constraint):
    """The files a task reads are written: `stands()` passes while one is not there."""

    def apply(self, task):
        missing = [task.shown(file) for file in task.needs if not file.is_file()]
        self.reject_if(missing, f"not written yet: {', '.join(first(missing, 3))}")
        return True


class Listed(Constraint):
    """The list of addresses is long enough to fetch."""

    def apply(self, task):
        found = len(task.sources.addresses)
        self.reject_if(found < task.sources.least, f"{task.sources.name} lists {found} sources and needs at least "
                                                   f"{task.sources.least}")
        return True


class Fetched(Constraint):
    def apply(self, task):
        missing = task.sources.missing
        self.reject_if(missing, f"{len(missing)} sources of {task.sources.name} are not fetched")
        return True


class Passed(Constraint):
    """Each reviewer the task names under `after` passed the work as it stands now."""

    def apply(self, task):
        for name in task.after:
            asked = [one for one in task.dependent_tasks if one.get_name() == name]
            left = [one for one in asked if not reviews.reviewer_passed(one)]
            self.reject_if(left or not asked, f"{name} has not passed the work as it stands"
                                              + (f" ({len(left)} left)" if len(left) > 1 else ""))
        return True


class OverviewsFetched(Constraint):
    """Each part has overviews enough, and each has its file. Until then no quote of an event is checked: E4 says
    nothing of a list that is not fetched."""

    def apply(self, task):
        for part in task.plan.parts:
            sources = Sources.at(*task.plan.part_sources(part), OVERVIEWS)
            self.reject_if(len(sources.addresses) < sources.least or sources.missing,
                           f"the overviews of the part {part} are not all here")
        return True


class CutCurrent(Constraint):
    """The story's `events.yaml` is what the lists give now."""

    def apply(self, task):
        self.reject_if(not task.plan.cut_current(task.member), f"the events of {task.member} are not cut from the "
                                                               "lists as they stand")
        return True


class ListsQuiet(Constraint):
    """The events and the stories have stood for as long as a reviewed work has to: the planner changes them one
    after another, and a cut between two changes would start a writer on half of them."""

    def apply(self, task):
        age = changes.age(reviews.digest(paths=task.plan.lists()))
        if constraints.QUIET and age is not None and 0 <= age < constraints.QUIET:
            left = int(constraints.QUIET - age) + 1
            self.reject(f"the lists changed {int(age)} s ago: the cut waits until they have stood",
                        context={"quiet_in": left})
        return True


def waiting(plan, member=None):
    """The corrections the planner is asked for, as (story, correction). A file with a fault is the writer's still:
    its quote may not be in the source."""
    names = [member] if member else plan.members
    return [one for name in names if not run("corrections", plan.folder, member=name).lines
            for one in plan.open_corrections(name)]


def broken(plan):
    """The faults of the corrections files whose writer cannot be asked, since the story's events are not cut: a
    planner that writes an answer badly, in a story that then waits for the owner, has to hear of it itself."""
    return [line for name in plan.members if not plan.cut_current(name)
            for line in run("corrections", plan.folder, member=name).lines]


def about(correction):
    """What a correction is about, in the words of a line."""
    return "the owner's wish" if correction.kind == "wish" else correction.event or "a missing event"


# the tasks both workflows have


class FetchTask(CollectionTask):
    """Every address of a list has its file. Where its own fetch could not get one, it asks the agent that found the
    address for another: such a page is there no sooner in the next round."""

    class Meta:
        abstract = True

    checkability_constraints = Listed

    def run(self):
        self.sources.fetch(self.logger.info)

    def check(self):
        missing, failed = self.sources.missing, self.sources.refused
        if missing and set(missing) <= set(failed):
            self.require_action(f"{len(missing)} of {self.sources.name} could not be fetched",
                                context={"missing": missing, "failed": failed, "instructions": self.instructions})
        return not missing


class FetchOverviewsTask(PartTask, FetchTask):
    """The overviews of a part are on the disk. In `briefs` too: a fresh checkout has none, and a planner may add
    one to prove an event."""

    class Meta:
        abstract = True

    groups = "surveyor"
    agent_name = "surveyor-{part}"
    checkability_constraints = (stands("scope"), stands("overviews"), Listed)


class WritePlanTask(CollectionTask):
    """`plan.md` is what the lists give: the page the owner agrees the stories on."""

    class Meta:
        abstract = True

    checkability_constraints = (Written, stands("scope"), stands("events"), stands("stories"))

    @property
    def needs(self):
        return self.plan.lists()

    def run(self):
        text = self.plan.plan()
        if text:
            self.plan.plan_file.write_text(text)

    def check(self):
        text = self.plan.plan()
        return text is not None and self.plan.files.text(self.plan.plan_file) == text


class RuleDeclinedCollection(RuleDeclinedTask, CollectionTask):
    """As in the story's workflows: the overseer rules on a failure that a producer declined."""

    class Meta:
        abstract = True

    groups = "overseer"
    agent_name = "overseer"

    @property
    def ruled(self):
        return f"--collection {self.story.name}"


def waits_for_owner(task, names, what, how):
    """Blocks a task on the owner's word, and asks no agent for it: an overseer that is asked would agree itself."""
    task.block_if(names, f"the owner has not agreed {what}: {', '.join(first(names, 5))}",
                  context={"left": first(names), "how": how})


def part_lists(plan, part):
    """What code sees in the proofs of a part's events and only a historian can judge. The lists are long in a large
    collection, and the context of a signal holds 32 KB."""
    events = plan.events_of(part).value
    mine = {event.id: event for event in events.events} if events else {}
    return {"odd": first(rules.odd_proofs(plan, part), 100),
            "wikipedia-only": first(rules.on_wikipedia_alone(mine), 150), "disputed": first(rules.disputed(mine), 60)}


def draft_lists(plan, member):
    """What code sees in a draft and only its reviewer can judge."""
    draft = plan.draft(member).value
    return {"odd": first(rules.odd_pages(plan, member), 40), "instead": first(rules.instead(draft)),
            "silent": first(rules.silent(draft)), "wikipedia-ends": first(rules.wikipedia_ends(draft))} if draft else {}


def whole_lists(plan):
    """What code sees in the events of all parts together."""
    events, here = plan.events() or {}, collection.taken()
    part_of = {event.id: part for part in plan.parts if (own := plan.events_of(part).value) for event in own.events}
    return {"close": first(rules.close(events, part_of), 120),
            "told-already": first([f"{name}: in the story {here[name]}" for name in events if name in here])}


def close_owners(plan):
    """The pairs of `close` that two stories own."""
    events, stories = plan.events() or {}, plan.stories().value
    owner = {name: story.id for story in stories.stories for name in story.owns.written} if stories else {}
    owned = {name: event for name, event in events.items() if name in owner}
    return first(rules.close(owned, owner, apart=True), 120)


__all__ = ["CollectionTask", "CutCurrent", "FetchOverviewsTask", "FetchTask", "Fetched", "Listed", "ListsQuiet",
           "MemberTask", "NOT_WIKIPEDIA", "OVERVIEWS", "OverviewsFetched", "PartTask", "Passed",
           "RuleDeclinedCollection", "WritePlanTask", "Written", "about", "broken", "close_owners", "draft_lists",
           "part_lists", "stands", "validated", "waiting", "waits_for_owner", "whole_lists"]
