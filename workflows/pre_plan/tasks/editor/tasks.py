"""The tasks of the editor, who reads the sections of a story together."""

from story.constraints import BriefAgreed, BriefSliced
from story.reviews import ask_for_review, block_while_pending, review_context
from story.task import StoryTask
from winslow import Reviewer

from ...constraints import PageListsWritten
from ..section_coordinator.tasks import WritePageList


class ReviewPageLists(Reviewer, StoryTask):
    """The page lists are read together. It is the reviewer of a review cycle over every section's page list: it
    writes a round with a file for each section, and waits while a section has failures to put right."""

    groups = "editor"
    agent_name = "editor"
    dependencies = WritePageList
    checkability_constraints = (BriefAgreed, BriefSliced, PageListsWritten)

    def can_check(self):
        block_while_pending(self, "the page lists")
        return True

    def check(self):
        count, across = self.get_current_review_count(), self.page_lists.across()
        context = {
            "instructions": self.instructions,
            "across": across,
            **review_context(self, lambda producer: producer.section),
        }
        ask_for_review(self, "the page lists", context)
        # Faults across sections go into a round too, while the limit allows one.
        if across and count < self.get_max_reviews():
            message = f"{len(across)} faults from one section to another remain: write a new round"
            self.require_action(message, context=context)
        return True
