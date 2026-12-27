"""The tasks of the translator, one each for a language: lisan's, on this book's base. Which of the two exists
in a run follows from who writes the texts."""

from lisan import tasks

from story.task import StoryTask

from ..base import Pages


class TranslatePagesStringsClaude(Pages, tasks.TranslatePagesStringsClaudeTask, StoryTask):
    dependencies = ("ListLanguage",)


class TranslateStringsClaude(Pages, tasks.TranslateStringsClaudeTask, StoryTask):
    dependencies = ("TranslatePagesCloudflare", "ListLanguage")
