"""The brief of a story: `.plan/brief.md` for a reader and `.plan/brief.yaml` for the tasks, and their slices.

The YAML holds what a task acts on, the sections and what each is sized for:

    sections:
      - number: "010"          # in tens, three digits, in quotes
        id: france-divided     # lower case with hyphens
        years: 1407 – 1424
        first: "1407-11"       # the `when` of its first page, in the form of a page's `when`, in quotes
        last: "1424-08"        # the `when` of its last page: no section starts before the `last` of the one ahead;
                               # story/rules/outline.py holds the two dates, for a brief of the new form
        pages: 6               # the count expected; in a brief of the new form its phase pages are counted
        battles:               # each battle the section tells, or []
          - name: Agincourt
            phases: false      # true where the battle gets phase pages, false for a card alone

A brief of the new form has four fields more: `form: 2` and `max_pages`, the owner's limit of pages, at the top,
and for a battle its `id`, as `<name>-<year>`, and with `phases: true` its `phase_pages`, from 1 to 5. A story
whose brief was agreed before them keeps the old form, where `phases: true` meant that the battle may get phase
pages (story/forms/brief.py).

The brief says what the story is and what each section tells, under a heading `### <number> <id>, <years>` for
each section of the YAML.

`.plan/brief/` holds for each section what its agents read: `<number>.md`, cut from the brief, and
`<number>.yaml`, the section's entry. A slice is not edited: a change goes into the brief. A cut holds the brief's
title and opening, the section's own part of "Sections", and of every table the rows that name the section in
their last cell, as `020`, `010, 020` or `010–080`. A table no row of which names a section is kept whole, and so
is every line that is no row of a table.
"""

import hashlib
import re

import yaml

from .disk import load, sections, tally
from .parsecache import parsed


class _Slice(yaml.SafeDumper):
    """The dumper of a slice of the brief. PyYAML leaves a text such as `080` bare, since its own rules read that
    as no number. The book's reader, js-yaml, reads it as 80: so a section's number was a number in the book and a
    text in the checks. A text that js-yaml would read as a number is written in quotes, which every reader takes as text."""


# What js-yaml reads as a number: digits with any zeros in front, a sign, a point, an exponent, or 0b, 0o and 0x.
# A little wider than js-yaml's own rule, which costs a pair of quotes and no more.
_LIKE_A_NUMBER = re.compile(r"[-+]?(0[bB][01]+|0[oO][0-7]+|0[xX][0-9a-fA-F]+|(?=\.?[0-9])[0-9]*\.?[0-9]*([eE][-+]?[0-9]+)?)")


def _text(dumper, value):
    quoted = "'" if _LIKE_A_NUMBER.fullmatch(value) else None
    return dumper.represent_scalar("tag:yaml.org,2002:str", value, style=quoted)


_Slice.add_representer(str, _text)

HEAD = "Slice of brief.md for {number}, cut by the task slice-brief. It is not edited: a change goes into brief.md."
RANGE = re.compile(r"(\d{3})(?:\s*[–-]\s*(\d{3}))?")
WHEN = re.compile(r"(-?)(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?")


def moment(when):
    """A `when` as year, month and day, as far as it gives them: nothing where it has no such form."""
    match = WHEN.fullmatch(str(when))
    if not match:
        return None
    sign, year, month, day = match.groups()
    return ((-1 if sign else 1) * int(year), *(int(part) for part in (month, day) if part))


def earlier(one, other):
    """True where one moment is before the other, as far as both give the date: 1914-09 is not before
    1914-09-12."""
    shared = min(len(one), len(other))
    return one[:shared] < other[:shared]


def differ(one, other):
    """True where two dates are not the same day, as far as both give the date."""
    one, other = moment(one), moment(other)
    return earlier(one, other) or earlier(other, one)


def last_cell(row):
    return re.sub(r"\|\s*$", "", row).split("|")[-1]


def names_sections(cell):
    """True for the last cell of a row that says which sections the row is for."""
    cell = cell.strip()
    listed = re.fullmatch(r"\d{3}(?:\s*[–,-]\s*\d{3})*", cell)
    return bool(listed) or bool(re.search(r"\d{3}", cell)) and not re.search(r"[a-z]{4}", cell, re.IGNORECASE)


def rows_of(table, number):
    """The table with its two head rows, and of its other rows the ones for the section."""
    head, rows = table[:2], table[2:]
    if not any(names_sections(last_cell(row)) for row in rows):
        return table

    def serves(row):
        spans = [(int(low), int(high or low)) for low, high in RANGE.findall(last_cell(row))]
        return not spans or any(low <= int(number) <= high for low, high in spans)

    return head + [row for row in rows if serves(row)]


def cut(text, number):
    """The brief cut down to one section."""
    out, table, skip = [], [], False
    for line in text.split("\n"):
        heading = re.match(r"^(#{2,3}) +(.*)$", line)
        if heading:
            out, table = out + rows_of(table, number), []
            own = re.match(r"^(\d{3}) ", heading[2])
            skip = heading[1] == "###" and bool(own) and own[1] != number
        if skip:
            continue
        if re.match(r"^\s*\|", line):
            table.append(line)
            continue
        out, table = out + rows_of(table, number) + [line], []
    return f"{HEAD.format(number=number)}\n\n" + "\n".join(out + rows_of(table, number))


class Brief:
    """The brief of one story and its slices. It holds no state: every answer is read from the story's folder."""

    def __init__(self, story):
        self.file = story / ".plan" / "brief.md"
        self.data = story / ".plan" / "brief.yaml"
        self.folder = story / ".plan" / "brief"

    @property
    def entries(self):
        """The sections of the YAML, each a mapping: none where the file is missing or holds no such list."""
        entries = load(self.data).get("sections")
        return [entry for entry in entries if isinstance(entry, dict)] if isinstance(entries, list) else []

    @property
    def numbers(self):
        """The numbers of the sections."""
        return [str(entry.get("number")) for entry in self.entries]

    @property
    def sections(self):
        """The sections, each as `<number> <id>`."""
        return [f"{entry.get('number')} {entry.get('id')}" for entry in self.entries]

    @property
    def digest(self):
        """What stands for the brief as it is now: it changes with any change of either file. Nothing where one
        of them is missing."""
        if not (self.file.is_file() and self.data.is_file()):
            return None
        return hashlib.sha256(self.file.read_bytes() + b"\0" + self.data.read_bytes()).hexdigest()

    def lacks(self):
        """What the brief lacks, a line each: nothing where it is whole."""
        if not self.file.is_file() or not self.file.read_text().strip():
            return ["brief.md is not written"]
        if not self.data.is_file():
            return ["brief.yaml is not written"]
        entries, lacks = self.entries, []
        if not entries:
            return ["brief.yaml: the list `sections`, with an entry for each section"]
        for entry in entries:
            number, name, pages, battles = (entry.get(key) for key in ("number", "id", "pages", "battles"))
            if not (isinstance(number, str) and re.fullmatch(r"\d{3}", number)):
                lacks.append(f"brief.yaml: a `number` of three digits in quotes, and it has {number!r}")
                continue
            if not (isinstance(name, str) and re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name)):
                lacks.append(f"brief.yaml: an `id` in lower case with hyphens for the section {number}")
            if not entry.get("years"):
                lacks.append(f"brief.yaml: the `years` of the section {number}")
            if not (isinstance(pages, int) and not isinstance(pages, bool) and pages > 0):
                lacks.append(f"brief.yaml: the count of `pages` for the section {number}")
            whole = isinstance(battles, list) and all(
                isinstance(battle, dict) and battle.get("name") and isinstance(battle.get("phases"), bool)
                for battle in battles
            )
            if not whole:
                lacks.append(f"brief.yaml: `battles` for the section {number}, each with a `name` and `phases`")
        numbers = self.numbers
        if numbers != sorted(set(numbers)):
            lacks.append("brief.yaml: the sections in the order of their numbers, no number twice")
        told, listed = set(sections(self.file)), set(self.sections)
        lacks += [f"brief.md: the heading `### {section}`" for section in self.sections if section not in told]
        lacks += [f"brief.yaml: an entry for the section `{section}` of brief.md" for section in told - listed]
        return lacks

    def summary(self):
        """What the brief lacks in a line: each kind of gap once, with how many sections have it."""
        return tally(
            self.lacks(),
            (r" for the section \d{3}", ""),
            (r"`### \d{3} [^`]*`|the section `[^`]*` of brief.md", "a section"),
        )

    @property
    def cut(self):
        """The sections that have a slice in `.plan/brief/`, each a mapping with its `number` and its `id`, in the
        order of the numbers. A workflow that comes after the outline takes its sections from here."""
        files = sorted(self.folder.glob("*.yaml")) if self.folder.is_dir() else []
        entries = (parsed("safe", file.read_text(), yaml.safe_load) for file in files)
        return [entry for entry in entries if isinstance(entry, dict) and entry.get("number")]

    def slice_digest(self, number):
        """What stands for a section's slice as it is on the disk now. Nothing where a file of it is missing."""
        files = [self.folder / f"{number}.md", self.folder / f"{number}.yaml"]
        if not all(file.is_file() for file in files):
            return None
        return hashlib.sha256(b"\0".join(file.read_bytes() for file in files)).hexdigest()

    def slices(self, number):
        """What the two files of a section's slice hold, by file: the cut of the brief and the section's entry."""
        text = self.file.read_text() if self.file.is_file() else ""
        entry = next((entry for entry in self.entries if str(entry.get("number")) == number), {})
        return {
            self.folder / f"{number}.md": cut(text, number),
            self.folder / f"{number}.yaml": yaml.dump(entry, Dumper=_Slice, allow_unicode=True, sort_keys=False),
        }

    def stale(self, numbers=None):
        """The sections whose slice is not the one the brief gives as it stands: all of them, or the ones named."""

        def differs(file, text):
            return not file.is_file() or file.read_text() != text

        numbers = self.numbers if numbers is None else numbers
        return [number for number in numbers if any(differs(*slice) for slice in self.slices(number).items())]

    def write(self):
        """Cuts every slice anew, and removes the slice of a section the brief no longer names."""
        self.folder.mkdir(parents=True, exist_ok=True)
        files = {file: text for number in self.numbers for file, text in self.slices(number).items()}
        for file, text in files.items():
            file.write_text(text)
        for file in self.folder.iterdir():
            if file not in files:
                file.unlink()


def section_parameters(workflow_config):
    """The parameters of a task of one section: one instance for each section that has a slice of the brief."""
    from .disk import CONTENT

    return [{"section": str(entry["number"])} for entry in Brief(CONTENT / workflow_config.story).cut]
