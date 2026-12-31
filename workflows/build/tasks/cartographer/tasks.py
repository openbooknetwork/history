"""The tasks of the cartographer, one for each section: a cartographer takes the one whose `section` is its own."""

from story import changes
from story.constraints import BriefAgreed, BriefSliced, MarksHold, SectionPlanned
from story.disk import first, tally
from story.reviews import depended, reviewer_passed
from winslow import Producer

from ...constraints import NoLandBare, PagesInOrder, ZonesStaged
from ..base import SectionTask
from ..map_auditor.tasks import AuditZones
from ..map_keeper.tasks import StageZones


class DrawMaps(Producer, SectionTask):
    """The maps of one section are drawn on the story's zones: a folder for each page of its plan with the page's
    zones, routes and markers, and the book's checks pass. It is the producer of the review cycle of the maps."""

    groups = "cartographer"
    agent_name = "cartographer-{section}"
    content_types = changes.DECLARED["draw-maps"]
    # the stages: a page lists a zone that loses land as the stage of its own cut
    dependencies = (AuditZones, StageZones)
    # the section's plan is the plan workflow's: its maps start once it is whole
    # ZonesStaged before NoLandBare: the first to reject ends the check, and until `stage-zones` has run a zone
    # it would add reads as bare land that only `plan` could answer
    checkability_constraints = (BriefAgreed, BriefSliced, PagesInOrder, SectionPlanned, ZonesStaged, NoLandBare)
    success_constraints = MarksHold

    def can_check(self):
        # A dependency holds back only a run: the gate waits for the zones' audit.
        self.block_if(not reviewer_passed(depended(self, AuditZones)), "the zones have no passed audit")
        return True

    def review_fingerprint(self):
        return self.maps.fingerprint()

    def accepts_change(self, types, before, after):
        return changes.accepts(types, before, after, self.content_types)

    def agent_context(self):
        return self.pages_context() | {"instructions": self.instructions}

    def check(self):
        # The book's checks run once the files stand: before that they report only what is missing. The page
        # generator runs once for the same inputs, and every file it changes is put back for the generator to take.
        maps = self.maps
        lacks = maps.lacks() or (maps.regenerate() if maps.regenerate_wanted() else []) or maps.check_lacks()
        if lacks:
            short = tally(lacks, (r"^the page `[^`]*`: ", ""), (r"^(harita check|names-check|rules-lint|page generator): .*$", r"\1"),
                          (r"(?<=marker) `[^`]*`|(?<=route) `[^`]*`|(?<=folder) `[^`]*`", ""),
                          (r"(?<=battles.yaml), `[^`]*`", ""))
            message = f"the maps of the section {self.section} lack: {short}"
            self.require_action(message, context={"lacks": first(lacks)})
        return True
