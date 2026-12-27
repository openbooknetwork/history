"""The task of the glossary's name finder, one for a language: sozluk's, on this book's base. It finds the term a
language uses for each entry of the story's glossary, before any entry is drafted or translated, with either
source of the texts. It is no task of a run while the story has no list of terms."""

from sozluk import translation

from story.task import StoryTask
from story.tools import quotes_check

from ..base import Entries


class FindEntryTerms(Entries, translation.FindEntryTermsTask, StoryTask):
    # With a model as the source it waits for the day's figure. With an agent that task is no part of the run.
    dependencies = ("ReadBudget",)

    def quote_faults(self):
        """What `quotes_check --terms` finds in the terms of this story's entries: a quote that is in no file,
        a term that no quote holds. sozluk's check counts the keys, the statuses and the sources; whether a
        quote stands in its file is this book's to hold, as for a name. A term of another story alone is not
        read here: it is that story's work."""
        unit = self.entries()
        ids = {text.home.name for text in unit.texts()}
        # A file that is not there, or cannot be read, has no quote to hold: sozluk's line says to mend it.
        if unit.forms(self.lang) is None or unit.terms_problem(self.lang):
            return []
        try:
            return quotes_check.checked_names(self.lang, "terms", only=ids).problems
        except TypeError as error:
            # An entry of the wrong shape is the finder's to put right, so it is a line of `lacks`. An error
            # here would block the task, and a blocked task asks no agent.
            return [f"i18n/terms/{self.lang}.yaml: {error}"]

    def lacking(self, texts=False):
        # The count of a status's sources is sozluk's, which counts each file once: the book's own line of it
        # would say the same thing a second time, in other words.
        book = [line for line in ([] if self.settled() else self.quote_faults()) if " sources, it has " not in line]
        return list(dict.fromkeys([*super().lacking(), *book]))
