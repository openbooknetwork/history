"""The review of all drafts and of the lists together, by one reader."""

from story.constraints import Quiet
from story.reviews import review_context
from story.tasks.collection import CollectionTask, Constraint, Passed, stands
from story.tools.collection_reviews import LIMIT
from winslow import Reviewer


class ReadingCurrent(Constraint):
    def apply(self, task):
        text = task.plan.reading()
        self.reject_if(text is None or task.plan.files.text(task.plan.reading_file) != text,
                       "reading.md is not made of the drafts as they stand")
        return True


class ReviewCollection(Reviewer, CollectionTask):
    """The briefs read as one work: nothing told twice, nothing between two stories, no two that disagree."""

    groups = "collection-reader"
    agent_name = "collection-reader"
    max_reviews = LIMIT
    dependencies = ("WriteDraft", "SettleCorrections", "ReviewDraft", "MakeReading")
    after = ("review-draft",)
    checkability_constraints = (stands("draft"), Quiet, Passed, ReadingCurrent)

    def agent_context(self):
        return {"instructions": self.instructions, "reading": self.shown(self.plan.reading_file),
                **review_context(self, lambda producer: getattr(producer, "member", "the lists"))}
