"""The tasks of the map auditor: one for the story's zones, and one for each section's maps."""

from story.constraints import BriefAgreed, BriefSliced, Quiet, TypesComputed, stands
from story.reviews import review_context
from story.task import StoryTask
from winslow import Reviewer

from ..base import SectionTask
from ..map_keeper.tasks import DrawZones, ShareZones, ZonesShared


class AuditZones(Reviewer, StoryTask):
    """The zones are checked against the sources before any section draws on them. It is the reviewer of the
    review cycle of the zones: Winslow asks it for a round once the zones are complete, and again after each change."""

    groups = "map-auditor"
    agent_name = "map-auditor"
    dependencies = (DrawZones, ShareZones)
    checkability_constraints = (BriefAgreed, BriefSliced, Quiet, ZonesShared)
    success_constraints = TypesComputed

    def agent_context(self):
        return {"instructions": self.instructions, **review_context(self, lambda p: "zones")}


class AuditMaps(Reviewer, SectionTask):
    """The maps of one section are checked against the sources and the captures. It is the reviewer of the review
    cycle of the maps: Winslow asks it for a round once the maps are complete, and again after each change."""

    groups = "map-auditor"
    agent_name = "map-auditor-{section}"
    # by name: the cartographer's module imports this one for AuditZones
    dependencies = "DrawMaps"
    # a zone that moves for a held place moves under these maps: they are read once it stands
    checkability_constraints = (BriefAgreed, BriefSliced, Quiet, stands("held-places"))
    success_constraints = TypesComputed

    def agent_context(self):
        return self.pages_context() | {"instructions": self.instructions, **review_context(self, lambda p: "maps")}
