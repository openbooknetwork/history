"""The task of an image finder of the build, for a section's list of images. The glossary's image finder is sozluk's."""

from story import changes
from story.disk import first, tally
from story.task import StoryTask
from winslow import Producer


class FindImagesTask(Producer, StoryTask):
    """The images of one list are found: each placeholder of the list has an image folder with its caption and
    credit, or `none`. The task that inherits this gives the list as `images`, an object with `fingerprint()` and
    `lacks()` such as story.imagelist.SectionImages, says whose images they are in `images_of`, and names its agent,
    its group and what it depends on."""

    class Meta:
        abstract = True

    # `images` and `images_of` are the inheriting task's: this class sets neither, since it stands before the
    # workflow's own base in the order Python looks a name up, and would hide that base's `images`.

    def review_fingerprint(self):
        return self.images.fingerprint()

    def accepts_change(self, types, before, after):
        return changes.accepts(types, before, after, self.content_types)

    def check(self):
        lacks = self.images.lacks()
        if lacks:
            short = tally(lacks, (r"(?<=placeholder) `[^`]*`|(?<=image) `[^`]*`|, not `[^`]*`|(?<=file) `[^`]*`", ""))
            message = f"the images of {self.images_of} lack: {short}"
            self.require_action(message, context={"lacks": first(lacks)})
        return True
