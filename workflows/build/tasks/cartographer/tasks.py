"""The tasks of the cartographer, one for each section: a cartographer takes the one whose `section` is its own."""

from story.constraints import BriefAgreed, BriefSliced, SectionPlanned
from story.disk import ROOT, first, tally
from story.reviews import ask_for_failures, block_at_limit, depended, reviewer_passed
from winslow import Producer

from ..base import SectionTask
from ..map_auditor.tasks import AuditZones


class DrawMaps(Producer, SectionTask):
    """The maps of one section are drawn on the story's zones: a folder for each page of its plan with the page's
    zones, routes and markers, and the book's checks pass. It is the producer of the review cycle of the maps."""

    groups = "cartographer"
    agent_name = "cartographer-{section}"
    dependencies = AuditZones
    # the section's plan is the plan workflow's: its maps start once it is whole
    checkability_constraints = (BriefAgreed, BriefSliced, SectionPlanned)

    def can_check(self):
        # A dependency holds back only a run: the gate waits for the zones' audit.
        self.block_if(not reviewer_passed(depended(self, AuditZones)), "the zones have no passed audit")
        block_at_limit(self, f"the maps of the section {self.section}")
        return True

    def check(self):
        context = {
            "instructions": self.instructions,
            "section": self.section,
            "plan": str(self.page_list.folder.relative_to(ROOT)),
            "pages": str(self.maps.folder.relative_to(ROOT)),
        }
        # The book's checks run once the files stand: before that they report only what is missing.
        lacks = self.maps.lacks() or self.maps.check_lacks()
        if lacks:
            short = tally(lacks, (r"^the page `[^`]*`: ", ""), (r"^(harita check|names-check|rules-lint): .*$", r"\1"),
                          (r"(?<=marker) `[^`]*`|(?<=route) `[^`]*`|(?<=folder) `[^`]*`", ""),
                          (r"(?<=battles.yaml), `[^`]*`", ""))
            message = f"the maps of the section {self.section} lack: {short}"
            self.require_action(message, context={**context, "lacks": first(lacks)})
        ask_for_failures(self, f"the maps of the section {self.section}", context)
        return True
