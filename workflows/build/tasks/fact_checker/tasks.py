"""The tasks of the fact checker, of the texts and of the images, one for each section: a fact checker takes the
ones whose `section` is its own."""

from story.constraints import BriefAgreed, BriefSliced
from story.disk import ROOT
from story.reviews import ask_for_review, block_while_pending, review_context
from winslow import Reviewer

from ..base import SectionTask
from ..image_finder.tasks import FindImages
from ..section_writer.tasks import WriteTexts


class TextsWritten:
    """The gate the reviewers of the texts share: every text is there and passes the book's checks. The producer is
    never COMPLETED while it acts on a round, so its status does not hold a reviewer back."""

    def block_until_written(self):
        texts = self.texts
        self.block_if(texts.lacks() or texts.check_lacks(),
                      f"the texts of the section {self.section} are not all written, or do not pass the checks")


class CheckTexts(TextsWritten, Reviewer, SectionTask):
    """The texts of one section are checked against the sources, with its cards alone and the dates of its pages.
    It is the first reviewer of the texts."""

    groups = "fact-checker"
    agent_name = "fact-checker-{section}"
    dependencies = WriteTexts
    checkability_constraints = (BriefAgreed, BriefSliced)

    def can_check(self):
        self.block_until_written()
        block_while_pending(self, f"the texts of the section {self.section}")
        return True

    def check(self):
        context = {"instructions": self.instructions, **self.pages_context(), **review_context(self, lambda p: "texts")}
        ask_for_review(self, f"the texts of the section {self.section}", context)
        return True


class CheckImages(Reviewer, SectionTask):
    """The images of one section are checked: each caption against the Commons page the candidate came from, and
    each image against what the plan asks it to show. It is the reviewer of the images."""

    groups = "fact-checker"
    agent_name = "fact-checker-{section}"
    dependencies = FindImages
    checkability_constraints = (BriefAgreed, BriefSliced)

    def can_check(self):
        # The producer is never COMPLETED while it acts on a round: the list itself holds the reviewer back.
        self.block_if(self.images.lacks(), f"the images of the section {self.section} are not all found")
        block_while_pending(self, f"the images of the section {self.section}")
        return True

    def check(self):
        context = {"instructions": self.instructions, **self.pages_context(),
                   "list": str(self.images.file.relative_to(ROOT)), **review_context(self, lambda p: "images")}
        ask_for_review(self, f"the images of the section {self.section}", context)
        return True
