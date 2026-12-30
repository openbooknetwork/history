"""The tasks of the people's image finder, one each for the story: sozluk's, on this book's base."""

from sozluk import tasks
from story import changes
from story.constraints import MarksHold
from story.glossary import PersonImages
from story.task import StoryTask

from ..glossary_image_finder.tasks import PlaceEntryImages
from ..people_picker.tasks import OfPeople
from ..people_writer.tasks import WritePeople


class FindPersonImages(OfPeople, tasks.FindPersonImagesTask, StoryTask):
    dependencies = WritePeople
    images_kind = PersonImages
    content_types = changes.DECLARED["find-person-images"]
    success_constraints = MarksHold


class PlacePersonImages(OfPeople, tasks.PlacePersonImagesTask, StoryTask):
    # both tasks write the book's one file of names, so this one runs after the terms'
    dependencies = ("ReviewPeople", PlaceEntryImages)
    images_kind = PersonImages
