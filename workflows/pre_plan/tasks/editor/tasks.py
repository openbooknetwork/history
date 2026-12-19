"""The tasks of the editor, who reads the sections of a story together."""

from story.constraints import BriefAgreed, BriefSliced, Quiet, stands
from story.reviews import review_context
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
    checkability_constraints = (BriefAgreed, BriefSliced, Quiet, PageListsWritten, stands("brief"), stands("page-list"))

    def agent_context(self):
        return {
            "instructions": self.instructions,
            "across": self.page_lists.across(),
            **review_context(self, lambda producer: producer.section),
        }

    def check(self):
        # Faults across sections go into a round too, while the limit allows one. The mixin asks for a round of
        # changed lists before this check runs.
        across = self.page_lists.across()
        if across and self.review_folder.last_round < self.get_max_reviews():
            self.require_action(f"{len(across)} faults from one section to another remain: write a new round")
        return True
