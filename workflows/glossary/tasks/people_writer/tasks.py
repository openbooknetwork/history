"""The task of the people writer, one for the story: sozluk's, on this book's base."""

from sozluk import tasks
from story import changes
from story.constraints import MarksHold
from story.glossary import EntryImages, PersonEntries
from story.task import StoryTask

from ..glossary_image_finder.tasks import PlaceEntryImages
from ..glossary_reviewer.tasks import ReviewEntries
from ..people_name_reviewer.tasks import ReviewPeopleNames
from ..people_picker.tasks import OfPeople


class WritePeople(OfPeople, tasks.WritePeopleTask, StoryTask):
    # After the terms, where a run makes both: until the terms' review passed and their images are placed, an
    # agent of the terms may change a page's text. The terms' writer is no dependency here: Winslow would take it
    # as a producer to review.
    dependencies = (ReviewPeopleNames, ReviewEntries, PlaceEntryImages)
    entries_kind = PersonEntries
    term_images_kind = EntryImages
    content_types = changes.DECLARED["write-people"]
    success_constraints = MarksHold


class RetirePeopleTranslations(OfPeople, tasks.RetirePeopleTranslationsTask, StoryTask):
    # Winslow's own work: the translation of an entry of this story that was written again is taken away, so the
    # next run of the translation writes it as an entry that is new. It depends on no work of the writer: it
    # runs between the writer's work and the writer's check, which reads harita's check of every language.
    dependencies = ReviewPeopleNames
