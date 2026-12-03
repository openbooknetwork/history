"""The tasks of the section reviewer, one for each section: a reviewer takes the one whose `section` is its own."""

from story.constraints import BriefAgreed, BriefSliced, TypesComputed
from story.reviews import depended, review_context, reviewer_passed
from winslow import Reviewer

from ..base import SectionTask
from ..fact_checker.tasks import CheckTexts
from ..section_writer.tasks import WriteTexts


class ReviewTexts(Reviewer, SectionTask):
    """The texts of one section are read as the reader reads them. It is the second reviewer of the texts: it
    reviews them once the fact check passed the texts as they stand: a change by anyone asks the fact checker again
    first."""

    groups = "section-reviewer"
    agent_name = "section-reviewer-{section}"
    # It reviews the producer. The fact checker, a reviewer and no producer, is a plain dependency, which holds back
    # only a run: the gate waits for it.
    max_reviews = 12
    content_types = ("fact", "wording")
    dependencies = (WriteTexts, CheckTexts)
    checkability_constraints = (BriefAgreed, BriefSliced)
    success_constraints = TypesComputed

    def can_check(self):
        passed = reviewer_passed(depended(self, CheckTexts))
        self.block_if(not passed, f"waits for the fact check of the texts of the section {self.section} to pass")
        return True

    def agent_context(self):
        return {"instructions": self.instructions, **self.pages_context(), **review_context(self, lambda p: "texts")}
