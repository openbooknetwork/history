"""The page lists of a story: `.plan/<number>-<section id>/pages.yaml` for each section, as its coordinator wrote
it before the research, with no `rests_on` yet.

    - id: the-danube
      title: "To the Danube"
      date: "Spring 335 BC"
      when: -0335-03
      tells: Alexander beats the Triballi, crosses the Danube by night and scatters the Getae.
      markers: [danube, getic-town, peuce]
      battles: []                  # a battle is { id: thebes-335, phases: false }

`built-from.yaml` beside it holds what stands for the slice of the brief the list was written from, and
`.plan/reviews.yaml` what stands for the page lists the editor read.

A page list is read with every value as text, so a `when` is the string it is written as.
"""

import hashlib
import re

import yaml

from story.brief import Brief
from story.faults import Faults

NAME = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
BATTLE = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*-\d+")
WHEN = re.compile(r"(-?)(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?")
TEXTS = ("id", "title", "date", "when", "tells")
PARTS = (*TEXTS, "markers", "battles")


def read(file):
    """A YAML file with every value as text. Nothing where it is missing or is no YAML."""
    try:
        return yaml.load(file.read_text(), Loader=yaml.BaseLoader) if file.is_file() else None
    except yaml.YAMLError:
        return None


def order(when):
    """A `when` as a number that sorts: a year BC counts backwards and its months forwards."""
    match = WHEN.fullmatch(str(when))
    if not match:
        return None
    sign, year, month, day = match.groups()
    return (-1 if sign else 1) * int(year) * 10000 + int(month or 0) * 100 + int(day or 0)


def twice(values):
    """The values that occur more than once, in the order they first do."""
    return [value for value in dict.fromkeys(values) if values.count(value) > 1]


class PageList:
    """The page list of one section. It holds no state: every answer is read from the story's folder."""

    def __init__(self, story, entry):
        self.number, self.name = str(entry.get("number")), entry.get("id")
        self.expected = entry.get("pages")
        self.folder = story / ".plan" / f"{self.number}-{self.name}"
        self.file = self.folder / "pages.yaml"
        self.record = self.folder / "built-from.yaml"

    @property
    def pages(self):
        """The pages, each a mapping: none where the file is missing or is no list of mappings."""
        pages = read(self.file)
        return pages if isinstance(pages, list) and all(isinstance(page, dict) for page in pages) else []

    @property
    def built_from(self):
        """What stands for the slice of the brief the list was written from, as the list's record has it."""
        record = read(self.record)
        return record.get("brief") if isinstance(record, dict) else None

    @property
    def battles(self):
        """The battles of the pages, each a mapping, for a page that lists them in the right form."""
        lists = [page.get("battles") for page in self.pages]
        battles = [battle for battles in lists if isinstance(battles, list) for battle in battles]
        return [battle for battle in battles if isinstance(battle, dict)]

    def page_lacks(self, page):
        """What one page lacks, each as the part of a line that follows the page's id."""
        lacks = [f"`{part}`" for part in PARTS if part not in page]
        lacks += [f"`{part}` as text" for part in TEXTS if part in page and not isinstance(page[part], str)]
        if isinstance(page.get("id"), str) and not NAME.fullmatch(page["id"]):
            lacks.append("an `id` in lower case with hyphens")
        if isinstance(page.get("when"), str) and order(page["when"]) is None:
            lacks.append("a `when` as a year, a year and a month, or a full date")
        markers = page.get("markers")
        if "markers" in page and not (isinstance(markers, list) and all(NAME.fullmatch(str(m)) for m in markers)):
            lacks.append("`markers` as a list of ids in lower case with hyphens")
        battles = page.get("battles")
        whole = isinstance(battles, list) and all(
            isinstance(battle, dict)
            and set(battle) == {"id", "phases"}
            and BATTLE.fullmatch(str(battle["id"]))
            and battle["phases"] in ("true", "false")
            for battle in battles
        )
        if "battles" in page and not whole:
            lacks.append("`battles` as a list of `{ id: <name>-<year>, phases: true or false }`")
        if "rests_on" in page:
            lacks.append("no `rests_on`, which comes with the full plan")
        extra = sorted(set(page) - {*PARTS, "phase_of", "rests_on"})
        if extra:
            lacks.append(f"no part named {', '.join(extra)}")
        return lacks

    def lacks(self, slice_digest, faults):
        """What the page list lacks, a line each: nothing where it is whole. `slice_digest` stands for the section's
        slice of the brief as it is now, and `faults` are the open faults of the section."""
        if not self.file.is_file():
            return ["pages.yaml is not written"]
        pages = self.pages
        if not pages:
            return ["pages.yaml: a list of pages, each a mapping"]
        each = ((page.get("id"), lack) for page in pages for lack in self.page_lacks(page))
        lacks = [f"pages.yaml: {lack} for the page `{name}`" for name, lack in each]
        ids = [page.get("id") for page in pages]
        lacks += [f"pages.yaml: one page only with the id `{name}`" for name in twice(ids)]
        whens = [order(page.get("when")) for page in pages]
        for before, after, page in zip(whens, whens[1:], pages[1:]):
            if before is not None and after is not None and after < before:
                lacks.append(f"pages.yaml: a `when` not before the page ahead of it for the page `{page.get('id')}`")
        phased = {battle.get("id") for battle in self.battles if battle.get("phases") == "true"}
        for page in pages:
            if "phase_of" in page and page["phase_of"] not in phased:
                lacks.append(f"pages.yaml: a battle with phases as `phase_of` for the page `{page.get('id')}`")
        if faults:
            lacks.append(f"faults.yaml: {len(faults)} open faults of the section put right")
        if not slice_digest or self.built_from != slice_digest:
            lacks.append("built-from.yaml: what stands for the brief's slice as it is now, under `brief`")
        return lacks


class PageLists:
    """The page lists of one story, for the sections that have a slice of the brief. It holds no state."""

    def __init__(self, story):
        self.brief, self.faults = Brief(story), Faults(story)
        self.lists = [PageList(story, entry) for entry in self.brief.cut]
        self.reviews = story / ".plan" / "reviews.yaml"

    def of(self, number):
        return next((pages for pages in self.lists if pages.number == number), None)

    def lacks(self, number):
        """What the page list of a section lacks, a line each."""
        pages = self.of(number)
        if not pages:
            return [f"the section {number} has no slice of the brief"]
        return pages.lacks(self.brief.slice_digest(number), self.faults.open(number))

    def summary(self, number):
        """What the page list of a section lacks in a line: each kind of gap once, with how many pages have it."""
        kinds = {}
        for lack in self.lacks(number):
            kind = re.sub(r" for the page `[^`]*`|(?<=the id) `[^`]*`", "", lack)
            kinds[kind] = kinds.get(kind, 0) + 1
        return "; ".join(kind if count == 1 else f"{kind} ({count} pages)" for kind, count in kinds.items())

    @property
    def incomplete(self):
        """The numbers of the sections whose page list is not whole."""
        return [pages.number for pages in self.lists if self.lacks(pages.number)]

    @property
    def digest(self):
        """What stands for the page lists as they are now: it changes with any change of a list, and when a list
        was confirmed against a new slice of the brief."""
        parts = hashlib.sha256()
        for pages in self.lists:
            content = pages.file.read_bytes() if pages.file.is_file() else b""
            parts.update(b"\0".join((pages.number.encode(), content, str(pages.built_from).encode())) + b"\0")
        return parts.hexdigest()

    def across(self):
        """The faults a script can see from one section to the next, each a mapping with what it `says`."""
        faults, last = [], None
        for pages in self.lists:
            whens = [(page.get("id"), order(page.get("when"))) for page in pages.pages]
            whens = [(name, when) for name, when in whens if when is not None]
            if whens and last and whens[0][1] < last[1]:
                says = f"the page `{whens[0][0]}` starts before `{last[0]}`, the last page of the section ahead"
                faults.append({"section": pages.number, "says": says})
            last = whens[-1] if whens else last
        owners = {"marker": {}, "page": {}, "battle": {}}
        for pages in self.lists:
            ids = {
                "page": [page.get("id") for page in pages.pages],
                "marker": [m for page in pages.pages for m in page.get("markers") or [] if isinstance(m, str)],
                "battle": [battle.get("id") for battle in pages.battles],
            }
            for kind, names in ids.items():
                for name in dict.fromkeys(names):
                    owners[kind].setdefault(name, []).append(pages.number)
        for kind, names in owners.items():
            for name, sections in names.items():
                if len(sections) > 1:
                    says = f"the {kind} id `{name}` is in more than one section"
                    faults.append({"sections": sections, "says": says})
        return faults

    @property
    def reviewed(self):
        """True when the page lists as they are now are the ones the editor read."""
        record = read(self.reviews)
        part = record.get("page-lists") if isinstance(record, dict) else None
        return isinstance(part, dict) and part.get("reviewed") == self.digest

    def review_lacks(self):
        """What the review of the page lists lacks, a line each: nothing where they are reviewed as they stand."""
        faults = self.across()
        lacks = [f"{len(faults)} faults from one section to another put right"] if faults else []
        if not self.reviewed:
            lacks.append("reviews.yaml: what stands for the page lists as they are now, under `page-lists: reviewed`")
        return lacks
