"""The tasks of the fact-checker, one for each section: a fact-checker takes the one whose `section` is its own."""

from story.constraints import BriefAgreed, BriefSliced, SectionPlanned
from story.reviews import ask_for_review, block_while_pending, review_context
from winslow import Reviewer

from story.battleplan import BattlePlan
from story.fullplan import section_list_lacks
from story.claims import read_from
from ...constraints import PageListAgreed
from story.mapdesign import MapDesign
from ..base import SectionTask
from ..battle_coordinator.tasks import WriteBattlePlan
from ..section_coordinator.tasks import WritePlan


class CheckPlan(Reviewer, SectionTask):
    """The plan of one section and its battles' plans are checked against the sources. It is the reviewer of the
    review cycle of the section's plan: it writes a round once every plan of the section is whole, and waits while
    a plan has failures."""

    groups = "fact-checker"
    agent_name = "fact-checker-{section}"
    max_reviews = 5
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
        # The file of each plan in a round is named by the identity key of the task that writes it.
        context = {"instructions": self.instructions, **self.files(),
                   **review_context(self, lambda p: getattr(p, "battle", "section"))}
        ask_for_review(self, f"the plan of the section {self.section}", context)
        return True
