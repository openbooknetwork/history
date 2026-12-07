"""A page's text as the checks read it: without the glossary's links (sozluk.cleantext, which every book shares).
A text binds a word to an entry of the glossary with `[word](#id)`, after the story is finished. The binding
changes no word, fact or name of the text, so every check, fingerprint and snapshot of `story/` reads the word
alone, as the text stood before it was bound.

A link to a marker, `[word](@id)`, is the writer's and stays."""

from sozluk.cleantext import TERM, bound, clean, clean_paths

from .yamlread import read

__all__ = ["TERM", "bound", "clean", "clean_paths", "read_clean"]


def read_clean(file):
    """A text file as the checks read it: `yamlread.read`, without the glossary's links."""
    return clean(read(file))
