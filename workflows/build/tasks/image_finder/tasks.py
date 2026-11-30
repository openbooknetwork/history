"""The tasks of the image finder, one for each section: a finder takes the one whose `section` is its own."""

from story.constraints import BriefAgreed, BriefSliced
from story.disk import ROOT, first, tally
from story.reviews import ask_for_failures, block_at_limit
from winslow import Producer

from ..base import SectionTask
from ..section_writer.tasks import WriteTexts


class FindImages(Producer, SectionTask):
    """The images of one section are found: each placeholder of the section has an image folder with its caption and
    credit, or `none`, in `.plan/images/<number>.yaml`. Its reviewer is the fact checker of the images."""

    groups = "image-finder"
    agent_name = "image-finder-{section}"
    dependencies = WriteTexts
    checkability_constraints = (BriefAgreed, BriefSliced)

    def can_check(self):
        # The texts and the markers hold the placeholders, so they stand first. A dependency holds back only a run.
        self.block_if(self.maps.lacks() or self.texts.lacks(), f"the maps or the texts of the section {self.section} "
                      "do not stand")
        block_at_limit(self, f"the images of the section {self.section}")
        return True

    def check(self):
        context = {"instructions": self.instructions, **self.pages_context(),
                   "list": str(self.images.file.relative_to(ROOT)), "placeholders": self.images.placeholders()}
        lacks = self.images.lacks()
        if lacks:
            short = tally(lacks, (r"(?<=placeholder) `[^`]*`|(?<=image) `[^`]*`|, not `[^`]*`|(?<=file) `[^`]*`", ""))
            message = f"the images of the section {self.section} lack: {short}"
            self.require_action(message, context={**context, "lacks": first(lacks)})
        ask_for_failures(self, f"the images of the section {self.section}", context)
        return True
