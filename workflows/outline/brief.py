"""The brief of a story, `.plan/brief.md`, and its slices: `.plan/brief/<number>.md` holds what the agents of one
section read. A slice is cut from the brief and is not edited: a change goes into `brief.md`.

A slice holds the brief's title and opening, the section's own part of "Sections", and of every table the rows
that name the section in their last cell, as `020`, `010, 020` or `010–080`. A table no row of which names a
section is kept whole, and so is every line that is no row of a table.
"""

import hashlib
import re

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
        self.folder = story / ".plan" / "brief"

    @property
    def numbers(self):
        """The numbers of the sections the brief names."""
        return [section.split()[0] for section in sections(self.file)]

    def slice(self, number):
        """The file of a section's slice, there or not."""
        return self.folder / f"{number}.md"

    def stale(self, numbers=None):
        """The sections whose slice is not the one the brief gives as it stands: all of them, or the ones named.
        A slice is compared by its hash."""
        text = self.file.read_text() if self.file.is_file() else ""

        def differs(number):
            file = self.slice(number)
            wanted = hashlib.sha256(cut(text, number).encode()).digest()
            return not file.is_file() or hashlib.sha256(file.read_bytes()).digest() != wanted

        return [number for number in (self.numbers if numbers is None else numbers) if differs(number)]

    def write(self):
        """Cuts every slice anew, and removes the slice of a section the brief no longer names."""
        text, numbers = self.file.read_text(), self.numbers
        self.folder.mkdir(parents=True, exist_ok=True)
        for number in numbers:
            self.slice(number).write_text(cut(text, number))
        for file in self.folder.glob("*.md"):
            if file.stem not in numbers:
                file.unlink()
