"""The tasks of the glossary translator, one each for a language: sozluk's, on this book's base. Which of the two
exists in a run follows from who writes the texts. Neither exists while the story has no list of terms."""

from sozluk import translation

from story.task import StoryTask

from ..base import Entries


class TranslateEntriesClaude(Entries, translation.TranslateEntriesClaudeTask, StoryTask):
    dependencies = ("ListLanguage",)


class FinishEntriesClaude(Entries, translation.FinishEntriesClaudeTask, StoryTask):
    dependencies = ("TranslateEntriesCloudflare", "ListLanguage")
