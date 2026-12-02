"""The tasks of the section-coordinator, one for each section: a coordinator takes the one whose `section` is
its own."""

from story.constraints import BriefAgreed, BriefSliced
from story.disk import ROOT, first, tally
from story.reviews import ask_for_failures, block_at_limit, round_passed
from winslow import Producer

from story.claims import read_from
from ...constraints import PageListAgreed
from story.fullplan import section_plan_lacks
from story.mapdesign import MapDesign
from story.names import Names
from ..base import SectionTask


class WritePlan(Producer, SectionTask):
    """The full plan of one section is written: `pages.yaml` completed with the claims each page rests on, and
    `map.yaml`, `text.yaml` and `battles.yaml` beside it, with a card for each battle that has a card alone."""

    groups = "section-coordinator"
    agent_name = "section-coordinator-{section}"
    dependencies = ("review-claims", "decide-names", "design-map")
    checkability_constraints = (BriefAgreed, BriefSliced, PageListAgreed)

    def can_check(self):
        passed = round_passed(self, "review-claims", {"section": self.section}, 1)
        self.block_if(not passed, "the claims of the section have no passed review")
        said, ids = read_from(self.story, [pages.number for pages in self.page_lists.lists])
        self.block_if(Names(self.story).lacks(ids, said), "the names are not decided from the claims as they stand")
        pages = {each.number: [page.get("id") for page in each.pages] for each in self.page_lists.lists}
        self.block_if(MapDesign(self.story).lacks(ids, said, pages), "the map design is not whole")
        block_at_limit(self, f"the plan of the section {self.section}")
        return True

    def check(self):
        context = {
            "instructions": self.instructions,
            "section": self.section,
            "folder": str(self.page_lists.of(self.section).folder.relative_to(ROOT)),
        }
        _, ids = read_from(self.story, [each.number for each in self.page_lists.lists])
        lacks = section_plan_lacks(self.story, self.page_lists, self.claims, self.section, ids)
        if lacks:
            short = tally(lacks, (r" `[^`]*`|(?<=the id) [0-9.]+", ""))
            message = f"the plan of the section {self.section} lacks: {short}"
            self.require_action(message, context={**context, "lacks": first(lacks)})
        ask_for_failures(self, f"the plan of the section {self.section}", context)
        return True
