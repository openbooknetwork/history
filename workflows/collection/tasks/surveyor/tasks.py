"""The tasks of the surveyor, one agent for each part of the subject."""

from story.reviews import digest
from story.tasks.collection import Fetched, FetchOverviewsTask, Listed, PartTask, stands, validated
from winslow import Producer


class FindOverviews(PartTask):
    """The works that together name the events of the part are listed in `sources/<part>.urls`."""

    groups = "surveyor"
    agent_name = "surveyor-{part}"
    checkability_constraints = stands("scope")
    success_constraints = validated("overviews")

    def check(self):
        found, least = len(self.sources.addresses), self.sources.least
        if found < least:
            self.require_action(f"{self.sources.name} lists {found} works and needs at least {least}",
                                context={"instructions": self.instructions})
        return True


class FetchOverviews(FetchOverviewsTask):
    dependencies = FindOverviews


class WriteEvents(Producer, PartTask):
    """The events of the part are listed, each once, with its dates proved."""

    groups = "surveyor"
    agent_name = "surveyor-{part}"
    dependencies = FetchOverviews
    checkability_constraints = (stands("scope"), stands("overviews"), Listed, Fetched)
    success_constraints = validated("events")

    def review_fingerprint(self):
        return digest(paths=[self.plan.events_file(self.part)])

    def agent_context(self):
        return {"instructions": self.instructions, "file": self.shown(self.plan.events_file(self.part)),
                "sources": self.shown(self.sources.folder)}

    def check(self):
        if not self.plan.events_file(self.part).is_file():
            self.require_action(f"events/{self.part}.yaml is not written")
        return True
