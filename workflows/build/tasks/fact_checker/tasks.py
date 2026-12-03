"""The tasks of the fact checker, of the texts and of the images, one for each section: a fact checker takes the
ones whose `section` is its own."""

from story.constraints import BriefAgreed, BriefSliced, TypesComputed
from story.disk import ROOT
from story.reviews import review_context
from winslow import Reviewer

from ..base import SectionTask
from ..image_finder.tasks import FindImages
from ..section_writer.tasks import WriteTexts


class CheckTexts(Reviewer, SectionTask):
    """The texts of one section are checked against the sources, with its cards alone and the dates of its pages.
    It is the first reviewer of the texts."""

    groups = "fact-checker"
    agent_name = "fact-checker-{section}"
    max_reviews = 12
    content_types = ("fact",)
    dependencies = WriteTexts
    checkability_constraints = (BriefAgreed, BriefSliced)
    success_constraints = TypesComputed

    def agent_context(self):
        return {"instructions": self.instructions, **self.pages_context(), **review_context(self, lambda p: "texts")}


class CheckImages(Reviewer, SectionTask):
    """The images of one section are checked: each caption against the Commons page the candidate came from, and
    each image against what the plan asks it to show. It is the reviewer of the images."""

    groups = "fact-checker"
    agent_name = "fact-checker-{section}"
    dependencies = FindImages
    checkability_constraints = (BriefAgreed, BriefSliced)
    success_constraints = TypesComputed

    def agent_context(self):
        return {"instructions": self.instructions, **self.pages_context(),
                "list": str(self.images.file.relative_to(ROOT)), **review_context(self, lambda p: "images")}
