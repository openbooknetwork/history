"""The tasks of the brief-writer, one agent for each story."""

from story.constraints import counted
from story.reviews import digest
from story.rules.collection import wikipedia
from story.sources import names_of
from story.tasks.collection import (NOT_WIKIPEDIA, CutCurrent, Fetched, FetchTask, Listed, MemberTask, about, stands,
                                    validated, waiting)
from winslow import Producer

from ..winslow_work.tasks import CutEvents


class FindSources(MemberTask):
    """The sources of the brief are listed in the story's `sources.urls`."""

    groups = "brief-writer"
    agent_name = "brief-writer-{member}"
    dependencies = CutEvents
    checkability_constraints = (stands("scope"), stands("events"), stands("stories"), CutCurrent)
    success_constraints = validated("brief-sources")

    def check(self):
        found, least = self.sources.addresses, self.sources.least
        other = [one for one in found if not wikipedia(names_of(one)[0])]
        if len(found) < least or len(other) < NOT_WIKIPEDIA:
            self.require_action(
                f"{self.sources.name} lists {len(found)} sources, {len(other)} of them not Wikipedia, and needs at "
                f"least {least} and {NOT_WIKIPEDIA}", context={"instructions": self.instructions})
        return True


class FetchSources(MemberTask, FetchTask):
    groups = "brief-writer"
    agent_name = "brief-writer-{member}"
    dependencies = FindSources
    checkability_constraints = (stands("brief-sources"), Listed)


class WriteDraft(Producer, MemberTask):
    """The story's `draft.yaml` is written from its events. While a correction of the story waits for the planner the
    task is blocked, and no failure of a review is asked for: the answer may change what the failure is about. The
    events are a part of what is reviewed, so a changed list opens the reviews again."""

    groups = "brief-writer"
    agent_name = "brief-writer-{member}"
    dependencies = FetchSources
    checkability_constraints = (stands("scope"), stands("events"), stands("stories"), CutCurrent,
                                stands("brief-sources"), Listed, Fetched)
    success_constraints = (validated("corrections"), validated("draft"))

    def can_check(self):
        found = waiting(self.plan, self.member)
        self.block_if(found, f"{counted(len(found), 'open correction')} of {self.member}: the collection-planner "
                             "answers first")
        return True

    def review_fingerprint(self):
        return digest(paths=[self.plan.draft_file(self.member), self.plan.cut_file(self.member)])

    def agent_context(self):
        return {"instructions": self.instructions, "folder": self.shown(self.plan.member(self.member)),
                "events": self.plan.cut_digest(self.member),
                "answered": [f"{about(one)}: {one.answer}, {one.reason}" for one in
                             (self.plan.corrections(self.member).value.corrections
                              if self.plan.corrections(self.member).value else ()) if one.answered]}

    def check(self):
        if not self.plan.draft_file(self.member).is_file():
            self.require_action(f"the draft of {self.member} is not written")
        return True


