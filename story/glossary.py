"""The glossary of one story, as the `glossary` workflow makes it once the story is finished. What it is and how it
is read from the disk is sozluk's (sozluk.glossary), which every book shares. This book's own:

- its check of a story is harita's;
- a fingerprint of the glossary's work keeps a snapshot, as every fingerprint of `story/` does (story.reviews), so
  a reviewer's fix of an entry is typed from its two versions (story.changes)."""

from sozluk import glossary
from sozluk.glossary import PER_PAGE, Terms, bindings, names, names_text, pages, unwritten

from .disk import CONTENT
from .reviews import digest

__all__ = ["ENTRIES", "NAMES", "PER_PAGE", "Entries", "EntryImages", "Terms", "bindings", "names", "names_text",
           "pages", "unwritten"]

ENTRIES = CONTENT / "shared" / "glossary"
NAMES = ENTRIES / "images.yaml"


class Entries(glossary.Entries):
    check = ("./node_modules/.bin/harita", "check")
    digest = staticmethod(digest)


class EntryImages(glossary.EntryImages):
    entries_kind = Entries
    digest = staticmethod(digest)
