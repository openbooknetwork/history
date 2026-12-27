"""The task of the translation reviewer, one for a language: lisan's, on this book's base. It reviews whatever
wrote the pages of the language: the translator's work, or a model's drafts and the translator's strings."""

from lisan import tasks

from story.task import StoryTask

from ..base import Pages


class ReviewTranslation(Pages, tasks.ReviewTranslationTask, StoryTask):
    dependencies = ("TranslatePagesStringsClaude", "TranslatePagesCloudflare", "TranslateStringsClaude")
