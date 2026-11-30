"""The tasks of the research-reviewer, one for each section: a reviewer takes the one whose `section` is its own."""

from story.constraints import BriefAgreed, BriefSliced
from story.reviews import ask_for_review, block_while_pending, review_context
from winslow import Reviewer

from story.claims import in_short
from ...constraints import PageListAgreed
from ..base import SectionTask
from ..researcher.tasks import WriteClaims


class ReviewClaims(Reviewer, SectionTask):
    """The claims of one section are reviewed. It is the reviewer of a review cycle: it writes a round where none
    is there or the researcher has actioned the last one, and waits while the last one has failures."""

    groups = "research-reviewer"
    agent_name = "research-reviewer-{section}"
    max_reviews = 5
    dependencies = WriteClaims
    checkability_constraints = (BriefAgreed, BriefSliced, PageListAgreed)

    def depends_on(self, task):
        return getattr(task, "section", None) == self.section

    def can_check(self):
        lacks = self.claims.lacks(self.pages)
        self.block_if(lacks, f"the claims of the section {self.section} lack: {in_short(lacks)}")
        block_while_pending(self, f"the claims of the section {self.section}")
        return True

    def check(self):
        context = {"instructions": self.instructions, **self.files(), **review_context(self, lambda p: "claims")}
        ask_for_review(self, f"the claims of the section {self.section}", context)
        return True
