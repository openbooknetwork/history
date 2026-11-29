"""The tasks of the fact-checker, one for each section: a fact-checker takes the one whose `section` is its own."""

from story.constraints import BriefAgreed, BriefSliced
from story.reviews import block_while_pending
from winslow import ReviewRole
from winslow.exceptions import ReviewCycleError
from winslow.review import producers_of

from ...battleplan import BattlePlan
from ...fullplan import section_list_lacks
from ...claims import read_from
from ...constraints import PageListAgreed, SectionPlanned
from ...mapdesign import MapDesign
from ..base import PlanReviews, SectionTask
from ..battle_coordinator.tasks import WriteBattlePlan
from ..section_coordinator.tasks import WritePlan


class CheckPlan(PlanReviews, SectionTask):
    """The plan of one section and its battles' plans are checked against the sources. It is the reviewer of the
    review cycle of the section's plan: it writes a round once every plan of the section is whole, and waits while
    a plan has failures."""

    groups = "fact-checker"
    review_role = ReviewRole.REVIEWER
    dependencies = (WritePlan, WriteBattlePlan)
    checkability_constraints = (BriefAgreed, BriefSliced, PageListAgreed, SectionPlanned)

    def depends_on(self, task):
        return getattr(task, "section", None) == self.section

    def can_check(self):
        pages = self.page_lists.of(self.section)
        _, ids = read_from(self.story, [each.number for each in self.page_lists.lists])
        design, _ = MapDesign(self.story).read()
        design = design if isinstance(design, dict) else {}
        list_lacks = section_list_lacks(self.page_lists, self.section)
        battles = [b["id"] for b in pages.battles if b.get("phases") in (True, "true")]
        unplanned = [b for b in battles if BattlePlan(self.story, pages, b).lacks(list_lacks, ids, design)]
        self.block_if(unplanned, f"{len(unplanned)} battles of the section have no whole plan")
        block_while_pending(self, f"the plan of the section {self.section}")
        return True

    def check(self):
        count = self.get_current_review_count()
        context = {
            "instructions": self.instructions,
            **self.files(),
            "write": str(self.review_folder() / f"review-{count + 1}"),
            # The file of each plan in a round is named by the identity key of the task that writes it.
            "files": {getattr(p, "battle", "section"): f"{p.identity_key}.yaml" for p in producers_of(self)},
            **({"review": str(self.review_folder() / f"review-{count}")} if count else {}),
        }
        try:
            wanted = self.review_is_wanted()
        except ReviewCycleError as error:
            message = f"the last review of the plan of the section {self.section} cannot be read: {error}"
            self.require_action(message, context=context)
        if wanted:
            self.require_action(f"the plan of the section {self.section} wants review {count + 1}", context=context)
        return True
