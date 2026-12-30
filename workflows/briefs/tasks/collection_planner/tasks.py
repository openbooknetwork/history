"""The task of the collection-planner while briefs are written: it answers the writers' corrections, and puts right
what the last reader finds wrong in the lists."""

from story.collection import sha
from story.constraints import counted
from story.disk import first
from story.reviews import digest
from story.rules import run
from story.sources import Sources
from story.tasks.collection import OVERVIEWS, CollectionTask, about, broken, validated, waiting
from winslow import Producer


class SettleCorrections(Producer, CollectionTask):
    """Every correction has an answer, and both lists stand. It has no gate, so no writer can hold it."""

    groups = "collection-planner"
    agent_name = "collection-planner"
    success_constraints = (validated("stories"),)

    def review_fingerprint(self):
        return digest(paths=self.plan.lists())

    def agent_context(self):
        # `lists` changes with each address and each event the planner adds before it can answer: the launcher starts
        # nobody a third time for an ask that stays the same
        files = [*self.plan.lists(), *(self.plan.part_sources(part)[0] for part in self.plan.parts)]
        return {"instructions": self.instructions, "lists": sha([self.plan.files.text(file) for file in files])}

    def check(self):
        found = waiting(self.plan)
        if found:
            self.require_action(f"{counted(len(found), 'correction')} with no answer", context={"corrections": first([
                f"{self.shown(self.plan.corrections_file(name))}: {one.kind}, {about(one)}"
                for name, one in found])})
        faulty = broken(self.plan)
        if faulty:
            self.require_action(f"the corrections files have {counted(len(faulty))}", context={"lacks": first(faulty)})
        # the planner changes the lists of every part here, and `validated` asks a task of one part for its own alone
        lacks = [line for part in self.plan.parts for line in self.lines(part)]
        if lacks:
            self.require_action(f"the overviews and the events have {counted(len(lacks))}",
                                context={"lacks": first(lacks)})
        return True

    def lines(self, part):
        """The faults of a part's events and of its list of overviews, to which the planner may add."""
        overviews = Sources.at(*self.plan.part_sources(part), OVERVIEWS)
        count = len(overviews.addresses)
        few = [f"{overviews.name} lists {count} works and needs at least {OVERVIEWS}"] if count < OVERVIEWS else []
        return [*run("overviews", self.story, part=part).lines, *few, *run("events", self.story, part=part).lines]
