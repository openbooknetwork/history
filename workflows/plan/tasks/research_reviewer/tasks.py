"""The tasks of the research-reviewer, one for each section: a reviewer takes the one whose `section` is its own."""

from story.constraints import BriefAgreed, BriefSliced
from story.reviews import block_while_pending
from winslow import ReviewRole
from winslow.exceptions import ReviewCycleError

from ...claims import in_short
from ...constraints import PageListAgreed
from ..base import SectionReviews, SectionTask
from ..researcher.tasks import WriteClaims


class ReviewClaims(SectionReviews, SectionTask):
    """The claims of one section are reviewed. It is the reviewer of a review cycle: it writes a round where none
    is there or the researcher has actioned the last one, and waits while the last one has failures."""

    groups = "research-reviewer"
    review_role = ReviewRole.REVIEWER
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
        count = self.get_current_review_count()
        context = {
            "instructions": self.instructions,
            **self.files(),
            "write": str(self.review_folder() / f"review-{count + 1}"),
            "files": [f"{key}.yaml" for key in self.get_producer_keys()],
            **({"review": str(self.review_folder() / f"review-{count}")} if count else {}),
        }
        try:
            wanted = self.review_is_wanted()
        except ReviewCycleError as error:
            message = f"the last review of the section {self.section} cannot be read: {error}"
            self.require_action(message, context=context)
        if wanted:
            self.require_action(f"the claims of the section {self.section} want review {count + 1}", context=context)
        return True
