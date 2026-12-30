"""The tasks of the image finder, one for each section: a finder takes the one whose `section` is its own."""

from story import changes
from story.constraints import BriefAgreed, BriefSliced, MarksHold
from story.disk import ROOT
from story.tasks.images import FindImagesTask

from ..base import SectionTask
from ...constraints import ImagesFound
from ..section_writer.tasks import WriteTexts


class FindImages(FindImagesTask, SectionTask):
    """The images of one section are found: each placeholder of the section has an image folder with its caption and
    credit, or `none`, in `.plan/images/<number>.yaml`. Its reviewer is the fact checker of the images. The check,
    the fingerprint and the answer to a typed change are story.tasks.images.FindImagesTask's."""

    groups = "image-finder"
    agent_name = "image-finder-{section}"
    content_types = changes.DECLARED["find-images"]
    dependencies = WriteTexts
    eligibility_constraints = ImagesFound
    checkability_constraints = (BriefAgreed, BriefSliced)
    success_constraints = MarksHold

    @property
    def images_of(self):
        return f"the section {self.section}"

    def can_check(self):
        # The texts and the markers hold the placeholders, so they stand first. A dependency holds back only a run.
        self.block_if(self.maps.lacks() or self.texts.lacks(), f"the maps or the texts of the section {self.section} "
                      "do not stand")
        return True

    def agent_context(self):
        return {"instructions": self.instructions, **self.pages_context(),
                "list": str(self.images.file.relative_to(ROOT)), "placeholders": self.images.placeholders()}
