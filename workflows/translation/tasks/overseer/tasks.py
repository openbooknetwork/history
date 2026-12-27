"""The tasks Winslow does itself, each lisan's or sozluk's on this book's base. They name the overseer because a
task names an agent; none of them ever asks for one."""

from lisan import tasks
from sozluk import translation

from story.task import StoryTask

from ..base import Entries, Pages, ThisBook


class ReadBudget(ThisBook, tasks.ReadBudgetTask, StoryTask):
    pass


class TranslatePagesCloudflare(Pages, tasks.TranslatePagesCloudflareTask, StoryTask):
    dependencies = ReadBudget


class TranslateEntriesCloudflare(Entries, translation.TranslateEntriesCloudflareTask, StoryTask):
    # after the pages of the language: the stop reads the next text of a run in that order
    # and after the terms are found: a model is given each entry's term
    dependencies = (ReadBudget, TranslatePagesCloudflare, "FindEntryTerms")


class ListLanguage(ThisBook, tasks.ListLanguageTask, StoryTask):
    dependencies = (TranslatePagesCloudflare, TranslateEntriesCloudflare)


class CheckTranslation(ThisBook, tasks.CheckTranslationTask, StoryTask):
    dependencies = ("ReviewTranslation", "ReviewEntriesTranslation")


class Stamp(ThisBook, tasks.StampTask, StoryTask):
    # harita stamps the story and every entry it shows in one run: so the one stamp waits for both reviews
    dependencies = ("ReviewTranslation", "ReviewEntriesTranslation", CheckTranslation)
