"""The tasks of the overseer: `!g overseer` selects them. Here the overseer agrees the page lists. A person gives
the ruling, or the agent that stands in for one, and `.plan/rulings.yaml` keeps it.

How to do the work of a task is in the markdown file of this folder that has the task's name.
"""

from story.constraints import BriefAgreed, BriefSliced

from ...constraints import PageListsWritten
from ..base import PrePlanTask
from ..editor.tasks import ReviewPageLists


class AgreePageLists(PrePlanTask):
    """The page lists as they stand are agreed. A change of a list afterwards asks for the agreement again."""

    groups = "overseer"
    dependencies = ReviewPageLists
    checkability_constraints = (BriefAgreed, BriefSliced, PageListsWritten)

    def can_check(self):
        lacks = self.page_lists.review_lacks()
        self.block_if(lacks, f"the page lists as they stand are not reviewed: {'; '.join(lacks)}")
        return True

    def check(self):
        value = self.page_lists.digest
        if not self.rulings.agrees(value, "page-lists"):
            counts = [
                {"section": pages.number, "pages": len(pages.pages), "expected": pages.expected}
                for pages in self.page_lists.lists
            ]
            self.require_action(
                "the page lists as they stand are not agreed in .plan/rulings.yaml",
                context={"instructions": self.instructions, "page-lists": value, "counts": counts},
            )
        return True
