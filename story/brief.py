"""The brief of a story: `.plan/brief.md` for a reader and `.plan/brief.yaml` for the tasks, and their slices.

The YAML holds what a task acts on, the sections and what each is sized for:

    sections:
      - number: "010"          # in tens, three digits, in quotes
        id: france-divided     # lower case with hyphens
        years: 1407 – 1424
        pages: 6               # the count expected
        battles:               # each battle the section tells, or []
          - name: Agincourt
            phases: false      # true where the battle may get phase pages, false for a card alone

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

from .disk import sections

HEAD = "Slice of brief.md for {number}, cut by the task slice-brief. It is not edited: a change goes into brief.md."
RANGE = re.compile(r"(\d{3})(?:\s*[–-]\s*(\d{3}))?")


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
        try:
            data = yaml.safe_load(self.data.read_text()) if self.data.is_file() else None
        except yaml.YAMLError:
            data = None
        entries = data.get("sections") if isinstance(data, dict) else None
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
        kinds = {}
        for lack in self.lacks():
            kind = re.sub(r" for the section \d{3}", "", lack)
            kind = re.sub(r"`### \d{3} [^`]*`|the section `[^`]*` of brief.md", "a section", kind)
            kinds[kind] = kinds.get(kind, 0) + 1
        return "; ".join(kind if count == 1 else f"{kind} ({count} times)" for kind, count in kinds.items())

    @property
    def cut(self):
        """The sections that have a slice in `.plan/brief/`, each a mapping with its `number` and its `id`, in the
        order of the numbers. A workflow that comes after the outline takes its sections from here."""
        files = sorted(self.folder.glob("*.yaml")) if self.folder.is_dir() else []
        entries = (yaml.safe_load(file.read_text()) for file in files)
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
            self.folder / f"{number}.yaml": yaml.safe_dump(entry, allow_unicode=True, sort_keys=False),
        }

    def stale(self, numbers=None):
        """The sections whose slice is not the one the brief gives as it stands: all of them, or the ones named.
        A file of a slice is compared by its hash."""

        def differs(file, text):
            wanted = hashlib.sha256(text.encode()).digest()
            return not file.is_file() or hashlib.sha256(file.read_bytes()).digest() != wanted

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
