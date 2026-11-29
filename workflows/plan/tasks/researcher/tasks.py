"""The tasks of the researcher, one for each section: a researcher takes the one whose `section` is its own."""

from story.constraints import BriefAgreed, BriefSliced
from story.disk import first
from story.reviews import ask_for_failures, block_at_limit
from winslow import ReviewRole

from ...claims import in_short
from ...constraints import PageListAgreed
from ..base import SectionReviews, SectionTask


class WriteClaims(SectionReviews, SectionTask):
    """The claims of one section are written: `research/<number>.yaml`, each claim with a quote that stands in the
    file it names. It is the producer of a review cycle: the researcher puts the failures of a review right."""

    groups = "researcher"
    review_role = ReviewRole.PRODUCER
    checkability_constraints = (BriefAgreed, BriefSliced, PageListAgreed)

    def can_check(self):
        block_at_limit(self, f"the claims of the section {self.section}")
        return True

    def check(self):
        context = {"instructions": self.instructions, "section": self.section, **self.files()}
        lacks = self.claims.lacks(self.pages)
        if lacks:
            message = f"the claims of the section {self.section} lack: {in_short(lacks)}"
            self.require_action(message, context={**context, "lacks": first(lacks)})
        ask_for_failures(self, f"the claims of the section {self.section}", context)
        return True
