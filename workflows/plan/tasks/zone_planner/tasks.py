"""The tasks of the zone-planner: `!g zone-planner` selects them."""

from story.claims import read_from
from story.constraints import BriefAgreed, BriefSliced, stands, validated
from story.disk import ROOT
from story.forms.files import PLANNED_BEFORE_M7
from story.forms.rough import FILE
from story.mapdesign import MapDesign
from story.task import StoryTask
from story.tasks.asks import AnswerAsksTask

from ...constraints import ClaimsReviewed, DesignReviewed, PageListAgreed, ThinClaimsRuled


class DrawRoughZones(StoryTask):
    """Each zone of the map design has a rough shape in `rough-zones.yaml`, drawn from the zone as the design has
    it now: the plan of a section is held to the zones whose land these shapes put in a page's frame, before any
    zone is drawn. A zone the design adds or changes asks for its shape again. A shape is drawn from a zone's
    `land`, so the task waits until the design has passed its review: a shape of a wrong land is a run lost."""

    groups = "zone-planner"
    agent_name = "zone-planner"
    dependencies = ("review-claims", "design-map", "check-design")
    checkability_constraints = (BriefAgreed, BriefSliced, PageListAgreed, ClaimsReviewed, ThinClaimsRuled,
                                stands("brief"), stands("map-design"), DesignReviewed)
    success_constraints = validated("rough-zones")

    def can_check(self):
        said, ids = read_from(self.story, [pages.number for pages in self.page_lists.lists])
        pages = {each.number: [page.get("id") for page in each.pages] for each in self.page_lists.lists}
        self.block_if(MapDesign(self.story).lacks(ids, said, pages), "the map design is not whole")
        return True

    def agent_context(self):
        return {"instructions": self.instructions, "file": str((self.story / ".plan" / FILE).relative_to(ROOT))}

    def check(self):
        file = self.story / ".plan" / FILE
        # the validation passes while the file is not written, so that this says what is missing
        if self.story.name not in PLANNED_BEFORE_M7 and not file.is_file():
            self.require_action(f"the rough zones are not drawn: {FILE} is not written")
        return True


class AnswerRoughZonesAsks(AnswerAsksTask):
    """No ask of a section coordinator on the rough zones waits for the zone planner's answer: a zone the check
    wants on a page whose frame its land does not reach."""

    groups = "zone-planner"
    agent_name = "zone-planner"
    role = "zone-planner"
    validations = ("plan",)
