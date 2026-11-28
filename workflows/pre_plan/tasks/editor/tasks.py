"""The tasks of the editor: `!g editor` selects them. The editor reads the sections of a story together.

How to do the work of a task is in the markdown file of this folder that has the task's name.
"""

from story.constraints import BriefAgreed, BriefSliced

from ...constraints import PageListsWritten
from ..base import PrePlanTask
from ..section_coordinator.tasks import WritePageList


class ReviewPageLists(PrePlanTask):
    """The page lists are read together, and the review is recorded against the lists as they stand. A change of
    a list afterwards asks for the review again."""

    groups = "editor"
    dependencies = WritePageList
    checkability_constraints = (BriefAgreed, BriefSliced, PageListsWritten)
    populate_missing_context = True

    def check(self):
        lacks = self.page_lists.review_lacks()
        if lacks:
            self.require_action(
                f"the review of the page lists lacks: {'; '.join(lacks)}",
                context={
                    "instructions": self.instructions,
                    "faults": self.page_lists.across(),
                    "page-lists": self.page_lists.digest,
                },
            )
        return True
