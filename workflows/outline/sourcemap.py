"""The source map of a story, as an agent wrote it: `.plan/sources.md` for a reader and `.plan/sources.yaml` for the
tasks. The YAML holds what a task has to rule on:

    coverage:                 # the kinds of source each section of the brief rests on
      "010": [primary, scholarly, wikipedia]
      "060": [wikipedia]
    against-the-brief:        # each point where the sources differ from the brief, or an empty list
      - id: 010-bauge
        section: "010"
        says: Baugé, 1421, is a battle the brief lacks.
"""

import re

import yaml

KINDS = ("wikipedia", "scholarly", "primary", "institution")


class SourceMap:
    """The source map of one story. It holds no state: every answer is read from the story's folder."""

    def __init__(self, story):
        self.text = story / ".plan" / "sources.md"
        self.data = story / ".plan" / "sources.yaml"

    def read(self):
        """The YAML as a mapping: an empty one where the file is missing or is no mapping."""
        try:
            data = yaml.safe_load(self.data.read_text()) if self.data.is_file() else None
        except yaml.YAMLError:
            data = None
        return data if isinstance(data, dict) else {}

    @property
    def coverage(self):
        """The kinds of source each section rests on, by the section's number."""
        coverage = self.read().get("coverage")
        if not isinstance(coverage, dict):
            return {}
        return {str(number): list(kinds or []) for number, kinds in coverage.items()}

    @property
    def points(self):
        """The points where the sources differ from the brief."""
        points = self.read().get("against-the-brief")
        return [point for point in points if isinstance(point, dict)] if isinstance(points, list) else []

    @property
    def thin(self):
        """The numbers of the sections that rest on Wikipedia alone."""
        return sorted(number for number, kinds in self.coverage.items() if kinds == ["wikipedia"])

    def lacks(self, sections, files):
        """What the map lacks, a line each: nothing where it is whole. `sections` are the brief's, as `<number> <id>`,
        and `files` the names of the fetched files."""
        return self.text_lacks(sections, files) + self.data_lacks(sections)

    def summary(self, sections, files):
        """What the map lacks in a line: each kind of gap once, with how many things have it."""
        kinds = {}
        for lack in self.lacks(sections, files):
            kind = re.sub(r" for (the section \d{3}|the point `[^`]*`|`[^`]*`).*$", "", lack)
            kind = re.sub(r"the heading `## \d{3} [^`]*`", "a heading for a section of the brief", kind)
            kinds[kind] = kinds.get(kind, 0) + 1
        return "; ".join(kind if count == 1 else f"{kind} ({count} times)" for kind, count in kinds.items())

    def text_lacks(self, sections, files):
        if not self.text.is_file():
            return [f"{self.text.name} is not written"]
        text = self.text.read_text()
        headings = set(re.findall(r"^## (.+?)\s*$", text, re.M))
        wanted = ("Works", *sections, "Against the brief")
        lacks = [f"{self.text.name}: the heading `## {name}`" for name in wanted if name not in headings]

        works = re.search(r"^## Works\s*$(.*?)(?=^## |\Z)", text, re.M | re.S)
        table = (works[1] if works else "").splitlines()
        rows = [[cell.strip() for cell in line.strip().strip("|").split("|")] for line in table]
        kinds = {row[0].strip("`"): row[2] for row in rows if len(row) >= 4}
        for name in files:
            if name not in kinds:
                lacks.append(f"{self.text.name}: a row under `## Works` for `{name}`")
            elif not any(kind in kinds[name] for kind in KINDS):
                lacks.append(f"{self.text.name}: a kind for `{name}`, one of {', '.join(KINDS)}")
        return lacks

    def data_lacks(self, sections):
        name = self.data.name
        if not self.data.is_file():
            return [f"{name} is not written"]
        data, numbers = self.read(), [section.split()[0] for section in sections]
        if not data:
            return [f"{name} is not a YAML mapping"]
        lacks = []
        for number in numbers:
            kinds = self.coverage.get(number)
            if not kinds:
                lacks.append(f"{name}: the kinds of source under `coverage` for the section {number}")
            elif any(kind not in KINDS for kind in kinds):
                lacks.append(f"{name}: kinds of {', '.join(KINDS)} for the section {number}, and it has {kinds}")
        if not isinstance(data.get("against-the-brief"), list):
            lacks.append(f"{name}: the list `against-the-brief`, empty where the sources agree with the brief")
        ids = [point.get("id") for point in self.points]
        for point in self.points:
            if not point.get("id") or not point.get("says"):
                lacks.append(f"{name}: an `id` and a `says` for each point of `against-the-brief`")
            elif ids.count(point["id"]) > 1:
                lacks.append(f"{name}: one point only with the id `{point['id']}`")
            elif point.get("section") is not None and str(point["section"]) not in numbers:
                lacks.append(f"{name}: a section of the brief for the point `{point['id']}`")
        return list(dict.fromkeys(lacks))
