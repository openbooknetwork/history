"""The tasks of the glossary's image finder, one each for the story: sozluk's, on this book's base."""

from sozluk import tasks
from story import changes
from story.constraints import MarksHold
from story.glossary import EntryImages
from story.reviews import reviewer_passed
from story.task import StoryTask

from ..glossary_writer.tasks import WriteEntries


class FindEntryImages(tasks.FindEntryImagesTask, StoryTask):
    dependencies = WriteEntries
    images_kind = EntryImages
    content_types = changes.DECLARED["find-entry-images"]
    success_constraints = MarksHold

    def accepts_change(self, types, before, after):
        return changes.accepts(types, before, after, self.content_types)


class PlaceEntryImages(tasks.PlaceEntryImagesTask, StoryTask):
    dependencies = ("ReviewEntries",)
    images_kind = EntryImages

    def review_passed(self, reviewer):
        # a reviewer whose last round names a change wrong, or holds one it did not check, has not passed
        return reviewer_passed(reviewer)
