"""What every task of the translation has of this book's own: its units of a story, and which of them a task
works on."""

from story.translation import GlossaryEntries, StoryPages


class ThisBook:
    """Declared before the task of lisan or sozluk, whose own units know no rule and no name form of this book.
    The units add both to every call of a model, so each gate of a task counts with them.

    A run has two units: the story's pages and the entries of its glossary. The budget, the listing of a
    language, kitap's check and the stamp are one for the run, and work on both."""

    unit_kinds = (StoryPages, GlossaryEntries)


class Pages(ThisBook):
    """A task that works on the story's pages alone."""

    own_kinds = (StoryPages,)


class Entries(ThisBook):
    """A task that works on the entries of the story's glossary alone. It is no task of a run while the story
    has no `.plan/glossary/terms.yaml`."""

    own_kinds = (GlossaryEntries,)
