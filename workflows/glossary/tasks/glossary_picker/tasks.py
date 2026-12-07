"""The task of the glossary picker, one for the story: sozluk's, on this book's base."""

from sozluk import tasks
from story.task import StoryTask


class PickTerms(tasks.PickTermsTask, StoryTask):
    pass
