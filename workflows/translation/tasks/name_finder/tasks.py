"""The task of the name finder, one for a language: lisan's, on this book's base. No other book keeps name forms
as this one does; the unit says which names lack (story.translation)."""

from lisan import tasks
from lisan.constraints import first

from story.task import StoryTask
from story.tools import quotes_check

from ..base import ThisBook


class FindNameForms(ThisBook, tasks.FindNameFormsTask, StoryTask):
    """A task of the run and not of the pages alone: an entry of the glossary is drafted with the story's names
    too. So where the pages have their stamps and an entry is still to be written, a name with no form is
    asked of this finder, and the entry's draft does not wait for a name that nobody looks for."""

    def agent_context(self):
        return {"task": "find", "language": self.lang, "names_file": f"i18n/names/{self.lang}.yaml",
                **({"book_instructions": self.instructions} if self.instructions else {})}

    def entry_faults(self):
        """What `quotes_check --names` finds in the entries of this story's names: a quote that is in no file,
        too few sources for a status, a form that no quote holds. A key alone proves nothing, and the draft
        gives a model every form the file holds. An entry of another story is not read here: it is that
        story's work, and this finder leaves it."""
        names = self.units()[0].names() or []
        if not (self.root / "i18n" / "names" / f"{self.lang}.yaml").is_file():
            return []
        try:
            return quotes_check.checked_names(self.lang, only=set(names)).problems
        except TypeError as error:
            # an entry of the wrong shape: the check's own line, which the finder puts right
            raise ValueError(f"i18n/names/{self.lang}.yaml: {error}") from None

    @tasks.gate
    def check(self):
        super().check()
        faults = [] if self.settled() else self.entry_faults()
        if faults:
            self.require_action(f"{len(faults)} entries of i18n/names/{self.lang}.yaml fail their check",
                                context={"lacks": first(faults)})
        return True
