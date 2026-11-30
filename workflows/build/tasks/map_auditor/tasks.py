"""The tasks of the map auditor: one for the story's zones, and one for each section's maps."""

from story.constraints import BriefAgreed, BriefSliced
from story.disk import ROOT
from story.reviews import ask_for_review, block_while_pending, review_context
from story.task import StoryTask
from story.zones import Zones
from winslow import Reviewer

from ..base import SectionTask
from ..map_keeper.tasks import DrawZones


class AuditZones(Reviewer, StoryTask):
    """The zones are checked against the sources before any section draws on them. It is the reviewer of the
    review cycle of the zones: it writes a round once the zones stand, and waits while they have failures."""

    groups = "map-auditor"
    agent_name = "map-auditor"
    dependencies = DrawZones
    checkability_constraints = (BriefAgreed, BriefSliced)

    def can_check(self):
        # The producer of a review cycle is never COMPLETED while it acts on a round, so the dependency does not
        # hold the auditor back: the zones themselves do, until they stand and a second run of their generator
        # changed nothing.
        zones = Zones(self.story)
        self.block_if(zones.lacks() or zones.rerun_wanted(), "the zones are not drawn, or not checked since a change")
        block_while_pending(self, "the zones")
        return True

    def check(self):
        context = {"instructions": self.instructions, **review_context(self, lambda p: "zones")}
        ask_for_review(self, "the zones", context)
        return True

class AuditMaps(Reviewer, SectionTask):
    """The maps of one section are checked against the sources and the captures. It is the reviewer of the review
    cycle of the maps: it writes a round once the maps stand and pass the book's checks, and waits while they
    have failures."""

    groups = "map-auditor"
    agent_name = "map-auditor-{section}"
    # by name: the cartographer's module imports this one for AuditZones
    dependencies = "DrawMaps"
    checkability_constraints = (BriefAgreed, BriefSliced)

    def can_check(self):
        # As for the zones, the producer's status does not hold the auditor back: the maps themselves do.
        self.block_if(self.maps.lacks() or self.maps.check_lacks(),
                      f"the maps of the section {self.section} do not stand or do not pass the checks")
        block_while_pending(self, f"the maps of the section {self.section}")
        return True

    def check(self):
        context = {
            "instructions": self.instructions,
            "section": self.section,
            "plan": str(self.page_list.folder.relative_to(ROOT)),
            "pages": str(self.maps.folder.relative_to(ROOT)),
            **review_context(self, lambda p: "maps"),
        }
        ask_for_review(self, f"the maps of the section {self.section}", context)
        return True
