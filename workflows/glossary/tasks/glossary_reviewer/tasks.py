"""The task of the glossary reviewer, one for the story: sozluk's, on this book's base."""

from sozluk import tasks
from story.constraints import TypesComputed
from story.reviews import review_context
from story.task import StoryTask

from ..glossary_image_finder.tasks import FindEntryImages
from ..glossary_writer.tasks import WriteEntries

LABELS = {"write-entries": "entries", "find-entry-images": "images"}


class ReviewEntries(tasks.ReviewEntriesTask, StoryTask):
    """It fixes what it finds: a change of a producer's work that it makes names its types
    (story.constraints.TypesComputed)."""

    dependencies = (WriteEntries, FindEntryImages)
    success_constraints = TypesComputed

    def review_files(self):
        return review_context(self, lambda p: LABELS[p.get_name()])
