"""The tasks of the section reviewer, one for each section: a reviewer takes the one whose `section` is its own."""

from story.constraints import BriefAgreed, BriefSliced
from story.reviews import ask_for_review, block_while_pending, depended, review_context, reviewer_passed
from winslow import Reviewer

from ..base import SectionTask
from ..fact_checker.tasks import CheckTexts, TextsWritten
from ..section_writer.tasks import WriteTexts


class ReviewTexts(TextsWritten, Reviewer, SectionTask):
    """The texts of one section are read as the reader reads them. It is the second reviewer of the texts: it
    reviews them once the fact check passed the texts as they stand: a fix for either reviewer asks the fact checker
    again first."""

    groups = "section-reviewer"
    agent_name = "section-reviewer-{section}"
    # It reviews the producer. The fact checker, a reviewer and no producer, is a plain dependency, which holds back
    # only a run: the gate waits for it.
    dependencies = (WriteTexts, CheckTexts)
    checkability_constraints = (BriefAgreed, BriefSliced)

    def can_check(self):
        self.block_until_written()
        # its own failures first: while the writer acts on them, the fact check shows them as pending elsewhere
        block_while_pending(self, f"the texts of the section {self.section}")
        passed = reviewer_passed(depended(self, CheckTexts))
        self.block_if(not passed, f"waits for the fact check of the texts of the section {self.section} to pass")
        return True

    def check(self):
        context = {"instructions": self.instructions, **self.pages_context(), **review_context(self, lambda p: "texts")}
        ask_for_review(self, f"the texts of the section {self.section}", context)
        return True
