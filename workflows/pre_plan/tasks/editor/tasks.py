"""The tasks of the editor, who reads the sections of a story together."""

from story.constraints import BriefAgreed, BriefSliced
from story.reviews import block_while_pending
from story.task import StoryTask
from winslow import ReviewCycle, ReviewRole
from winslow.exceptions import ReviewCycleError
from winslow.review import producers_of

from ...constraints import PageListsWritten
from ..section_coordinator.tasks import WritePageList


class ReviewPageLists(ReviewCycle, StoryTask):
    """The page lists are read together. It is the reviewer of a review cycle over every section's page list: it
    writes a round with a file for each section, and waits while a section has failures to put right."""

    groups = "editor"
    dependencies = WritePageList
    review_role = ReviewRole.REVIEWER
    review_path = "page-lists"
    checkability_constraints = (BriefAgreed, BriefSliced, PageListsWritten)

    def can_check(self):
        block_while_pending(self, "the page lists")
        return True

    def check(self):
        count, across = self.get_current_review_count(), self.page_lists.across()
        context = {
            "instructions": self.instructions,
            "across": across,
            "write": str(self.review_folder() / f"review-{count + 1}"),
            # The file of each section in a round is named by the identity key of its producer.
            "files": {producer.section: f"{producer.identity_key}.yaml" for producer in producers_of(self)},
            **({"review": str(self.review_folder() / f"review-{count}")} if count else {}),
        }
        try:
            wanted = self.review_is_wanted()
        except ReviewCycleError as error:
            self.require_action(f"the last review of the page lists cannot be read: {error}", context=context)
        if wanted:
            self.require_action(f"the page lists want review {count + 1}", context=context)
        # Faults across sections go into a round too, while the limit allows one.
        if across and count < self.get_max_reviews():
            message = f"{len(across)} faults from one section to another remain: write a new round"
            self.require_action(message, context=context)
        return True
