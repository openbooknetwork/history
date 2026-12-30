"""The task of the people namer, one for the story: sozluk's, on this book's base."""

from sozluk import tasks
from story import changes
from story.constraints import MarksHold
from story.task import StoryTask

from ..people_picker.tasks import OfPeople


class NamePeople(OfPeople, tasks.NamePeopleTask, StoryTask):
    # by its name: the list's reviewer shares a module with the entries' reviewer, which comes after this task
    dependencies = ("ReviewPeopleList",)
    content_types = changes.DECLARED["name-people"]
    # the title of an entry is copied from the name, letter for letter
    success_constraints = MarksHold
