"""A story's pages as the unit of a translation (lisan.unit), and the entries of its glossary as a second one.
What a unit is, and how a story's pages are read from the disk, is lisan's, which every book shares; how a
glossary's entries are read is sozluk's (sozluk.translation). This book's own:

- its command is harita;
- a model is told it translates a page of a history book for school students, the words its models were measured
  with;
- its rules: kitap's for the language, then "Names of the story's years" and the language's own part of
  `agents/translator.md`;
- its name forms, `i18n/names/<lang>.yaml`, by the names of the story's `.plan/names.yaml`;
- two kinds of strings that no catalogue of the story's folder shows as empty: a marker's label and a battle's
  commander (story.tools.name_keys), counted for a language of another script alone, and the catalogue of each
  image of `content/shared/images/` the story shows;
- a glossary term's status `decided`: a term the owner chose where no source of the language has one;
- for an entry of the glossary: the same command, rules and name forms as for a page, and the entry's term beside
  them. A person's own names are given in the forms of the person's term alone.

It keeps nothing: every answer is read from the disk when it is asked."""

from pathlib import Path

import regex
import yaml
from lisan import pages
from lisan.languages import heading_of, uses_latin
from sozluk import translation as glossary

from .names import KINDS, Names
from .tools import name_keys

RULES = "agents/translator.md"
# The part of the rules every language gets: the prototype's models were measured with it.
FOR_EVERY_LANGUAGE = "Names of the story's years"
NO_NAMES = ("the story has no .plan/names.yaml that can be read, so its names are not known: the plan's task "
            "`names` writes the file, and no name finder can stand in for it")
_HEADING = regex.compile(r"^## (.+)$", regex.M)
_IMAGE = regex.compile(r"^@image[ \t]+(\S+)", regex.M)


def section(text, heading):
    """The part of a markdown file under one `## ` heading, with the heading, found by the heading's exact text.
    Nothing where the file has no such heading."""
    marks = list(_HEADING.finditer(text))
    for at, mark in enumerate(marks):
        if mark.group(1).strip() == heading:
            end = marks[at + 1].start() if at + 1 < len(marks) else len(text)
            return text[mark.start():end].strip()
    return ""


class StoryPages(pages.StoryPages):
    what = "a page of a history book for school students"

    @property
    def binary(self):
        return self.root / "node_modules" / ".bin" / "harita"

    # the rules --------------------------------------------------------------------------------------------------

    def rules(self, lang):
        file = self.root / RULES
        own = file.read_text(encoding="utf-8") if file.is_file() else ""
        heading = heading_of(lang)
        parts = [super().rules(lang), section(own, FOR_EVERY_LANGUAGE), section(own, heading) if heading else ""]
        return "\n\n".join(part for part in parts if part)

    # the names --------------------------------------------------------------------------------------------------

    def _forms(self, lang):
        """The names file of the language as it parses, or an empty mapping where there is none yet. A file that
        does not parse raises: a names file that cannot be read must never pass for one with no names in it."""
        file = self.root / "i18n" / "names" / f"{lang}.yaml"
        if not file.is_file():
            return {}
        try:
            held = yaml.safe_load(file.read_text(encoding="utf-8"))
        except yaml.YAMLError as error:
            raise ValueError(f"{file.relative_to(self.root)} cannot be read as YAML: "
                             f"{' '.join(str(error).split())[:200]}") from None
        return held if isinstance(held, dict) else {}

    def names(self):
        """The people, places and states of the story, each by its name as `.plan/names.yaml` writes it, in the
        file's order and once. None where the story has no such file, or it does not parse."""
        names = Names(self.folder)
        if not names.file.is_file():
            return None
        data, fault = names.read()
        if fault or not isinstance(data, dict):
            return None
        found = [entry.get("name") for kind in KINDS for entry in data.get(kind) or [] if isinstance(entry, dict)]
        return list(dict.fromkeys(name for name in found if isinstance(name, str) and name.strip()))

    def names_lacking(self, lang):
        """A name lacks while the names file of the language has no key for it. A name the finder left
        `unsourced` has a key: it does not lack, and its form is the owner's decision. Where the story's names
        cannot be read this raises, and lisan's gates block the language with the line. It answers neither
        with nothing, which would read as "every name has its form", nor with a line of its own, which a task
        would count as one name and ask a name finder for: the finder may write only the names file, and has
        no name to look up."""
        names = self.names()
        if names is None:
            raise LookupError(NO_NAMES)
        held = self._forms(lang)
        return [f"{name} has no entry in i18n/names/{lang}.yaml" for name in names if name not in held]

    def names_in(self, text, lang):
        """The names of the language's file that stand in a text as whole words, each with its form, the longest
        first. A name with the same form as in English tells a model nothing, and is left out."""
        forms = [(english, entry["name"]) for english, entry in self._forms(lang).items()
                 if isinstance(english, str) and isinstance(entry, dict) and isinstance(entry.get("name"), str)
                 and entry["name"] != english]
        found = [(english, form) for english, form in forms
                 if regex.search(rf"(?<![\p{{L}}\p{{N}}]){regex.escape(english)}(?![\p{{L}}\p{{N}}])", text)]
        return sorted(found, key=lambda pair: -len(pair[0]))

    # the strings ------------------------------------------------------------------------------------------------

    def shared_images(self):
        """The folders of `content/shared/images/` whose image the story shows: each id an `@image` line of an
        English text names, and the story's cover. An image of the story's own folder is not among them: its
        catalogue lies under the story, where lisan finds it."""
        shared = self.root / "content" / "shared" / "images"
        ids = [name for text in self.texts() for name in _IMAGE.findall(text.source.read_text(encoding="utf-8"))]
        cover = self._story().get("cover")
        ids += [str(cover)] if cover else []
        return [shared / name for name in dict.fromkeys(ids) if (shared / name).is_dir()]

    def catalogues(self, lang):
        outside = [folder / "i18n" / f"{lang}.yaml" for folder in self.shared_images()]
        return sorted({*super().catalogues(lang), *(file for file in outside if file.is_file())})

    def strings_lacking(self, lang):
        lacks = super().strings_lacking(lang)
        lacks += [f"{file.relative_to(self.root)} is not written" for folder in self.shared_images()
                  if not (file := folder / "i18n" / f"{lang}.yaml").is_file()]
        # A language of the Latin script fills a label or a commander only where its form differs from the
        # English ("Marker labels and commanders" in agents/translator.md), and whether it differs is a question
        # of meaning that no count answers: such a key is the reviewer's to judge, and none is counted here.
        if uses_latin(lang):
            return lacks
        # A label or a commander is in no catalogue until its key holds a value, so no empty value shows it.
        held = {}
        for file, key, english in name_keys.keys_in(self.folder):
            file = file.format(lang=lang)
            if file not in held:
                held[file] = name_keys.held(file)
            if key not in held[file]:
                lacks.append(f"{Path(file).relative_to(self.root)}: {key} has no value (English: {english})")
        return lacks


class GlossaryEntries(glossary.GlossaryEntries):
    """The entries of a story's glossary. An entry is written for the same reader as a page, by the same rules,
    and names the same people and places: so each of them is asked of this book's unit of the story's pages."""

    what = "a glossary entry of a history book for school students"
    # A term that no source of the language has, and that the owner chose: without it the entry stays in English for
    # good. It takes no source, so it takes the line that says who chose it.
    found = (*glossary.GlossaryEntries.found, "decided")
    sources_of = {**glossary.GlossaryEntries.sources_of, "decided": 0}

    def __init__(self, root, story):
        super().__init__(root, story)
        self.pages = StoryPages(self.root, story)

    @property
    def binary(self):
        return self.pages.binary

    def decided(self, lang):
        """{id: its term} of each entry of the story whose term the owner chose."""
        forms = self.forms(lang) or {}
        mine = {text.home.name: forms.get(text.home.name) for text in self.texts()}
        return {id: term for id, term in mine.items() if isinstance(term, dict) and term.get("status") == "decided"}

    def term_faults(self, lang):
        lines = super().term_faults(lang)
        for id, term in self.decided(lang).items():
            decision = term.get("decision")
            told = isinstance(decision, str) and bool(decision.strip())
            if not told or len(glossary.strings(term.get("tried"))) < self.tried:
                lines.append(f"{id}: status decided is the owner's alone, and this term does not show their decision "
                             f"and at least {self.tried} searches: a term you did not find is unsourced")
        return lines

    def rules(self, lang):
        return self.pages.rules(lang)

    def names_lacking(self, lang):
        # An entry is drafted once the story's names have their forms, as a page is: a model looks up none.
        return self.pages.names_lacking(lang)

    def names_in(self, text, lang):
        """The entry's term first, then the forms of the people and places the text names. In a person's own
        text the person's names are the entry's alone: the form the story's pages use for the name can be the
        form of one story's years, "Şehzade Süleyman", and a model given both would be told two forms for one
        name. Each is left out by its English name, an exact comparison."""
        own = set(self.own_names(text))
        pages = [(english, form) for english, form in self.pages.names_in(text, lang) if english not in own]
        return list(dict.fromkeys([*super().names_in(text, lang), *pages]))
