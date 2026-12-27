"""The tasks of the people reviewer, one each for the story: sozluk's, on this book's base. It reviews twice: the
picker's list alone, before any name is looked up, and at the end the entries, their bindings and their images."""

from sozluk import tasks
from story.constraints import TypesComputed
from story.reviews import review_context
from story.task import StoryTask

from ..people_image_finder.tasks import FindPersonImages
from ..people_picker.tasks import OfPeople, PickPeople
from ..people_writer.tasks import WritePeople

LABELS = {"pick-people": "list", "write-people": "entries", "find-person-images": "images"}


class ReviewPeopleList(OfPeople, tasks.ReviewPeopleListTask, StoryTask):
    """It fixes what it finds: a change of the list that it makes names its types."""

    dependencies = PickPeople
    success_constraints = TypesComputed

    def review_files(self):
        return review_context(self, lambda p: LABELS[p.get_name()])


class ReviewPeople(OfPeople, tasks.ReviewPeopleTask, StoryTask):
    """It fixes what it finds: a change of a producer's work that it makes names its types
    (story.constraints.TypesComputed)."""

    dependencies = (WritePeople, FindPersonImages)
    success_constraints = TypesComputed

    def review_files(self):
        return review_context(self, lambda p: LABELS[p.get_name()])
