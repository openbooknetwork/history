"""The review of one draft against its sources, one agent for each story."""

from story.constraints import Quiet
from story.reviews import review_context
from story.tasks.collection import Constraint, CutCurrent, MemberTask, Written, draft_lists, stands
from story.tools.collection_reviews import LIMIT
from winslow import Reviewer


class BriefCurrent(Constraint):
    def apply(self, task):
        self.reject_if(not task.plan.brief_current(task.member), "the brief is not made of the draft as it stands")
        return True


class ReviewDraft(Reviewer, MemberTask):
    """The brief is true to its sources, its dates first, and keeps to its own story."""

    groups = "brief-reviewer"
    agent_name = "brief-reviewer-{member}"
    max_reviews = LIMIT
    dependencies = ("WriteDraft", "MakeBrief")
    checkability_constraints = (Written, Quiet, CutCurrent, stands("draft"), BriefCurrent)

    @property
    def needs(self):
        return [self.plan.draft_file(self.member)]

    def agent_context(self):
        return {"instructions": self.instructions, "folder": self.shown(self.plan.member(self.member)),
                **draft_lists(self.plan, self.member),
                **review_context(self, lambda producer: producer.member)}
