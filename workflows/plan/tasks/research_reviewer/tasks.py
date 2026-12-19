"""The tasks of the research-reviewer, one for each section: a reviewer takes the one whose `section` is its own."""

from story.constraints import BriefAgreed, BriefSliced, Quiet, stands
from story.reviews import review_context
from winslow import Reviewer

from ...constraints import PageListAgreed
from ..base import SectionTask
from ..researcher.tasks import WriteClaims


class ReviewClaims(Reviewer, SectionTask):
    """The claims of one section are reviewed. It is the reviewer of a review cycle: Winslow asks it for a round
    once the claims are complete, and for a new one each time they change."""

    groups = "research-reviewer"
    agent_name = "research-reviewer-{section}"
    max_reviews = 8
    dependencies = WriteClaims
    checkability_constraints = (BriefAgreed, BriefSliced, Quiet, PageListAgreed, stands("brief"), stands("claims"))

    def depends_on(self, task):
        return getattr(task, "section", None) == self.section

    def agent_context(self):
        return {"instructions": self.instructions, **self.files(), **review_context(self, lambda p: "claims")}
