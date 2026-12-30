"""The tasks of the section-coordinator, one for each section: a coordinator takes the one whose `section` is
its own."""

from story.constraints import BriefAgreed, BriefSliced, MarksHold, stands, validated
from story.disk import ROOT, first, tally
from story.reviews import depended, reviewer_passed
from winslow import Producer

from story.claims import read_from
from ...constraints import DesignReviewed, PageListAgreed, ThinClaimsRuled
from story.forms.files import PLANNED_BEFORE_M7
from story.forms.rough import FILE as ROUGH
from story.fullplan import FullPlan, section_plan_lacks
from story.mapdesign import MapDesign
from story.names import Names
from story.tasks.asks import AnswerAsksTask
from ..base import SectionTask


class WritePlan(Producer, SectionTask):
    """The full plan of one section is written: `pages.yaml` completed with the claims each page rests on, and
    `map.yaml`, `text.yaml` and `battles.yaml` beside it, with a card for each battle that has a card alone."""

    groups = "section-coordinator"
    agent_name = "section-coordinator-{section}"
    dependencies = ("review-claims", "decide-names", "design-map", "check-design", "draw-rough-zones")
    checkability_constraints = (BriefAgreed, BriefSliced, PageListAgreed, ThinClaimsRuled, stands("brief"),
                                stands("claims"), stands("rulings"), stands("names"), stands("map-design"),
                                stands("rough-zones"), DesignReviewed)
    success_constraints = (validated("plan"), MarksHold)

    def can_check(self):
        passed = reviewer_passed(depended(self, "review-claims"))
        self.block_if(not passed, "the claims of the section have no passed review")
        said, ids = read_from(self.story, [pages.number for pages in self.page_lists.lists])
        self.block_if(Names(self.story).lacks(ids, said), "the names are not decided from the claims as they stand")
        pages = {each.number: [page.get("id") for page in each.pages] for each in self.page_lists.lists}
        self.block_if(MapDesign(self.story).lacks(ids, said, pages), "the map design is not whole")
        # `stands` passes while the file is not written, and a plan written without the shapes gets no line of M7
        drawn = self.story.name in PLANNED_BEFORE_M7 or (self.story / ".plan" / ROUGH).is_file()
        self.block_if(not drawn, "the rough zones are not drawn")
        return True

    def review_fingerprint(self):
        return FullPlan(self.story, self.page_lists.of(self.section)).fingerprint()

    def agent_context(self):
        return {
            "instructions": self.instructions,
            "section": self.section,
            "folder": str(self.page_lists.of(self.section).folder.relative_to(ROOT)),
        }

    def check(self):
        _, ids = read_from(self.story, [each.number for each in self.page_lists.lists])
        lacks = section_plan_lacks(self.story, self.page_lists, self.claims, self.section, ids)
        if lacks:
            short = tally(lacks, (r" `[^`]*`|(?<=the id) [0-9.]+", ""))
            message = f"the plan of the section {self.section} lacks: {short}"
            self.require_action(message, context={"lacks": first(lacks)})
        return True


class AnswerPlanAsks(AnswerAsksTask, SectionTask):
    """No ask of a battle coordinator on the section's plan waits for the section coordinator's answer: a card
    of a battle with phases that lies outside the `bbox` of its page. The card is the battle coordinator's and
    `map.yaml` the section coordinator's."""

    groups = "section-coordinator"
    agent_name = "section-coordinator-{section}"
    role = "section-coordinator"
    validations = ("battle-plan",)
