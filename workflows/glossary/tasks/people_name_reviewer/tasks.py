"""The task of the reviewer of the people's names, one for the story: sozluk's, on this book's base."""

from sozluk import tasks
from story.constraints import TypesComputed
from story.reviews import review_context
from story.task import StoryTask

from ..people_namer.tasks import NamePeople
from ..people_picker.tasks import OfPeople


class ReviewPeopleNames(OfPeople, tasks.ReviewPeopleNamesTask, StoryTask):
    """It fixes what it finds: a change of the names that it makes names its types
    (story.constraints.TypesComputed)."""

    dependencies = NamePeople
    success_constraints = TypesComputed

    def review_files(self):
        return review_context(self, lambda p: "names")
