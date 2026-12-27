"""The glossary of one story, as the `glossary` workflow makes it once the story is finished: its terms, and the
people it rests on. What both are and how they are read from the disk is sozluk's (sozluk.glossary and
sozluk.people), which every book shares. This book's own:

- its check of a story is harita's;
- a fingerprint of the glossary's work keeps a snapshot, as every fingerprint of `story/` does (story.reviews), so
  a reviewer's fix of an entry is typed from its two versions (story.changes);
- a picked person is one of the people of the story's `.plan/names.yaml`, and each other form that list gives the
  person is asked about on the pages before the binding;
- a quote of the people's names is held against its file as every quote of this book is (story.tools.quotes_check)."""

from sozluk import glossary, people
from sozluk.glossary import PER_PAGE, Terms, bindings, names, names_text, pages, unwritten

from .disk import CONTENT
from .names import Names
from .reviews import digest
from .tools import quotes_check

__all__ = ["ENTRIES", "NAMES", "PER_PAGE", "Entries", "EntryImages", "People", "PeopleNames", "PersonEntries",
           "PersonImages", "Terms", "bindings", "names", "names_text", "pages", "unwritten"]

ENTRIES = CONTENT / "shared" / "glossary"
NAMES = ENTRIES / "images.yaml"


class Entries(glossary.Entries):
    check = ("./node_modules/.bin/harita", "check")
    digest = staticmethod(digest)


class EntryImages(glossary.EntryImages):
    entries_kind = Entries
    digest = staticmethod(digest)


class People(people.People):
    digest = staticmethod(digest)

    def listed(self):
        """The people of the story's `.plan/names.yaml`, each as its entry, or None where the story has no such
        file or it does not parse: then no name is held against it."""
        file = Names(self.story)
        if not file.file.is_file():
            return None
        data, fault = file.read()
        if fault or not isinstance(data, dict) or not isinstance(data.get("people"), list):
            return None
        return [entry for entry in data["people"] if isinstance(entry, dict) and entry.get("name")]

    def book_names(self):
        listed = self.listed()
        return None if listed is None else [str(entry["name"]) for entry in listed]

    def known_as(self, name):
        """The name, then each form the story's names give the person under `also` and `forms`: a page may write
        "Kiyomori" where the list has "Taira no Kiyomori"."""
        entry = next((entry for entry in self.listed() or [] if str(entry["name"]) == name), {})
        forms = [form.get("name") for form in entry.get("forms") or [] if isinstance(form, dict)]
        also = entry.get("also") if isinstance(entry.get("also"), list) else []
        return list(dict.fromkeys(str(form) for form in (name, *also, *forms) if form))


class PeopleNames(people.PeopleNames):
    people_kind = People
    digest = staticmethod(digest)

    def fetch_line(self):
        story = self.story.name
        return (f"the sources of the people's names are not in this checkout, which git does not hold: run "
                f"`./node_modules/.bin/harita sources {story}`, which fetches the addresses of "
                f"content/{story}/names-people.urls into content/{story}/.names-people/")

    def quote_stands(self, file, quote):
        # as every quote of this book: the file and the quote squashed the same way (story.tools.quotes_check)
        return quotes_check.holds(quotes_check.squash(quotes_check.read(str(file))), quote)


class PersonEntries(people.PersonEntries):
    names_kind = PeopleNames
    check = ("./node_modules/.bin/harita", "check")
    digest = staticmethod(digest)


class PersonImages(people.PersonImages):
    entries_kind = PersonEntries
    digest = staticmethod(digest)
