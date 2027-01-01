"""The files of one story as a validation reads them: each file read once, as its form, with its lines.

`Files(story)` is made for one validation and thrown away, so it never holds a file that has changed. A reader
gives a `Read`: `value` is the model, or None where the file is missing, is no YAML or has a fault at its top, and
`faults` are the lines of its form. Nothing here raises for any file (F7).

It keeps what it read under `seen`: the digest of each file's bytes, and the names of each folder it listed.
`unchanged(seen)` says whether the disk still gives the same, so story.rules can keep what a validation found for
as long as none of its files has changed.

`old_form(story)` is the switch: for a story of the old form no validation runs.
"""

import hashlib
import re
from pathlib import Path

from story.disk import load
from story.forms import prose
from story.forms.articles import Answers
from story.forms.base import Fault, Read, parse_text, read_data
from story.forms.battle import BattlePlan
from story.forms.brief import Brief, Section
from story.forms.card import Card
from story.forms.claims import Claims
from story.forms.design import Design
from story.forms.names import Names
from story.forms.pages import PageList
from story.forms.plan import ZONE_PATCHES, Battles, PlanMap, PlanText, ZonePatches
from story.forms.rough import FILE as ROUGH
from story.forms.rough import Rough, closed
from story.forms.rulings import Rulings
from story.forms.sources import SourceMap

# The stories whose brief was agreed before `form`: they keep the old form, and no validation runs for them.
OLD = (
    "expedition-of-the-thousand",
    "genpei-war",
    "ottoman-bayezid-ii",
    "ottoman-selim-i",
    "ottoman-suleyman-i",
    "texas-revolution",
    "ww1-east-1914-1916",
    "ww1-road-to-war",
    "ww1-verdun-and-the-somme",
    "ww1-west-1914-1915",
    "ww1-west-1917",
    "ww1-west-1918",
)
# The stories whose source map was agreed before `dates`: a built story is not opened again, so they are not
# asked for the part. One of them that is given `dates` is judged in full.
UNDATED = ("ww1-south-1914-1918",)
# The stories whose source map was agreed before an end of `dates` named its `battle`: a built story is not opened
# again, so they get no line of O30, O31 and P7. One of them that names the battle of every end is judged in full.
ENDS_UNNAMED = (*UNDATED, "ww1-east-1917-1918", "ww1-ottoman-1914-1918", "ww1-sea-and-colonies-1914-1918")
# The stories whose plan was agreed before N6 held the `introduces` of a section against the names: a planned
# story is not opened again, so they get no line of it.
PLANNED_BEFORE_N6 = (
    *OLD,
    "alexander-the-great",
    "joan-of-arc",
    "napoleonic-wars",
    "ww1-south-1914-1918",
)
# The stories whose plan was agreed before M7 held each page to the zones that have land in its frame: a built
# story is not opened again, so they get no line of it, need no rough zones, and keep the check they had, which
# holds a page against its neighbours (story/validators/plan_check.py).
PLANNED_BEFORE_M7 = PLANNED_BEFORE_N6
# The stories whose plan was agreed before N7, N8 and N9 held the claims' words and the prose of a plan against the
# names: a built story is not opened again, and nobody of `build` could answer a line, so they get none of the
# three. tests/test_rules.py holds the tuple to these names, and each of the three added to a built story that
# would get a line.
PLANNED_BEFORE_N7 = (
    *PLANNED_BEFORE_N6,
    "ww1-east-1917-1918",
    "ww1-ottoman-1914-1918",
    "ww1-sea-and-colonies-1914-1918",
)
# The stories designed before `check-design` held the map design against the claims: each has a `map-design.yaml`
# and is built. A built story is not opened again, so the review is no task of theirs and nothing waits for it.
DESIGNED_BEFORE_REVIEW = (
    *OLD,
    "ww1-east-1917-1918",
    "ww1-ottoman-1914-1918",
    "ww1-sea-and-colonies-1914-1918",
    "ww1-south-1914-1918",
)
# The stories whose `wikipedia.urls` was listed before `review-articles` held each article against its line's note:
# each has a list and built pages. A built story is not opened again, so the review is no task of theirs, nothing
# waits for it, and a file of `.wikipedia/` that no line names stays where it is.
LISTED_BEFORE_REVIEW = (
    *DESIGNED_BEFORE_REVIEW,
    "alexander-the-great",
    "black-death",
    "hussite-wars",
    "joan-of-arc",
    "maya-civilization",
    "napoleonic-wars",
    "ottoman-bayezid-i-mehmed-i",
    "ottoman-mehmed-ii",
    "ottoman-murad-ii",
    "ottoman-osman-orhan-murad-i",
    "viking-age",
)
FETCHED = (".wikipedia", ".references")


def old_form(story):
    """True for a story of the old form: one of the stories named in OLD, whose brief has no `form`. A brief
    without `form` of any other story is a fault of the brief (O13). A brief of one of those stories that cannot be
    read has no `form` either: the checks of today say what is wrong with it, and this never raises."""
    story = Path(story)
    if story.name not in OLD:
        return False
    try:
        brief = load(story / ".plan" / "brief.yaml")
    except Exception:  # noqa: BLE001 - a brief that is no text or no YAML
        return True
    return not isinstance(brief, dict) or "form" not in brief


def articles_reviewed(story):
    """False for a story of LISTED_BEFORE_REVIEW. Every rule of the review asks here, so that a story is in the
    review for all of them or for none."""
    return Path(story).name not in LISTED_BEFORE_REVIEW


# The stories whose brief or page lists were agreed before a battle gave its `when` and its `phase_days`: a story that
# is built or on its way is not opened again, so it is not asked for them, nor for days that are the brief's to the
# letter. The order of the days it does give is judged as any other story's.
DAYS_UNGIVEN = (
    "korea-invasion-1950",
    "korea-pusan-perimeter",
    "korea-road-to-war",
    "singapore",
    "ww1-east-1917-1918",
    "ww1-ottoman-1914-1918",
    "ww1-peace-1918-1923",
    "ww1-sea-and-colonies-1914-1918",
    "ww1-south-1914-1918",
)
# The stories whose plan was agreed before a marker named its `holder`: a planned story is not opened again, so H1 asks
# none of them for it. A holder one of them does give is judged as any other story's.
HOLDERS_UNGIVEN = (
    *PLANNED_BEFORE_N7,
    "korea-invasion-1950",
    "korea-pusan-perimeter",
    "korea-road-to-war",
    "singapore",
    "ww1-peace-1918-1923",
)

# The stories planned before S10 held a battle's losses to its formations: a planned story is not opened again.
LOSSES_UNSAID = (
    *PLANNED_BEFORE_N7,
    "korea-invasion-1950",
    "korea-pusan-perimeter",
    "korea-road-to-war",
    "singapore",
    "ww1-peace-1918-1923",
)


def ends_judged(story, sources):
    """False for a story of ENDS_UNNAMED whose source map does not name the battle of every end of `dates`: the
    rules that rest on `battle` (O30, O31, P7) then say nothing of it."""
    if Path(story).name not in ENDS_UNNAMED:
        return True
    return bool(sources.ends) and all(end.battle for _, _, end in sources.ends)


def content(file):
    """The bytes of a file, or None where it is not there or cannot be read."""
    try:
        return file.read_bytes() if file.is_file() else None
    except OSError:
        return None


def listing(folder):
    """The names of the files and folders of a folder: none where it is not there."""
    try:
        return tuple(sorted(child.name for child in folder.iterdir())) if folder.is_dir() else ()
    except OSError:
        return ()


def digest(data):
    return None if data is None else hashlib.blake2b(data, digest_size=16).digest()


_STAMPS = {}  # by path, what the disk said of a file as its digest was taken, and the digest


def digest_now(path):
    """The digest of a file as it is. The file is read again only where the disk says it was written since: a source
    is long, and one check of a workflow asks for it many times."""
    try:
        said = path.stat()
    except OSError:
        return digest(content(path))
    stamp = (said.st_ino, said.st_size, said.st_mtime_ns, said.st_ctime_ns)
    kept = _STAMPS.get(path)
    if kept is None or kept[0] != stamp:
        # the stamp is older than the read, so a write between the two is seen the next time
        kept = _STAMPS[path] = (stamp, digest(content(path)))
    return kept[1]


def unchanged(seen):
    """True where each file and folder a `Files` read gives now what it gave then."""
    return all((listing(path) if kind == "names" else digest_now(path)) == was for (kind, path), was in seen.items())


class Files:
    """The files of one story, each read once."""

    def __init__(self, story):
        self.story = Path(story)
        self.plan = self.story / ".plan"
        self._texts, self._forms, self.seen = {}, {}, {}

    # the disk

    def text(self, file):
        """The text of a file, or None where it is not there or cannot be read."""
        if file not in self._texts:
            data = content(file)
            self.seen["text", file] = digest(data)
            self._texts[file] = None if data is None else data.decode(errors="replace")
        return self._texts[file]

    def written(self, file):
        return self.text(file) is not None

    def names(self, folder):
        """The names of the files and folders of a folder: none where it is not there."""
        self.seen["names", folder] = listing(folder)
        return list(self.seen["names", folder])

    def name(self, file):
        """A file as a line names it: from the plan's folder, or from the story's."""
        for root in (self.plan, self.story):
            if file.is_relative_to(root):
                parts = file.relative_to(root).parts
                return "/".join(parts[1:] if re.fullmatch(r"\d{3}-.*", parts[0]) and len(parts) > 1 else parts)
        return file.name

    def data(self, file):
        """A file as it parses, and the one line that says why it does not: (data, None) or (None, Fault)."""
        key = ("data", file)
        if key not in self._forms:
            self._forms[key] = parse_text(self.text(file), self.name(file))
        return self._forms[key]

    def form(self, kind, file, name=None, pick=None, key=None):
        """A file as its form. `pick` takes the part of the parsed file that is judged."""
        key = (kind, file, key)
        if key not in self._forms:
            data, fault = self.data(file)
            if fault:
                self._forms[key] = Read(None, (fault,))
            else:
                self._forms[key] = read_data(kind, pick(data) if pick else data, name or self.name(file))
        return self._forms[key]

    # the paths

    def slice_file(self, section):
        return self.plan / "brief" / f"{section}.yaml"

    def folder(self, section):
        """The folder of a section's plan, `<number>-<id>`: by the id of its slice, or the one that is there."""
        data, _ = self.data(self.slice_file(section))
        name = data.get("id") if isinstance(data, dict) else None
        if isinstance(name, str) and name:
            return self.plan / f"{section}-{name}"
        found = [name for name in self.names(self.plan) if name.startswith(f"{section}-")]
        return self.plan / (found[0] if found else f"{section}-")

    def plan_file(self, section, name):
        return self.folder(section) / f"{name}.yaml"

    def battle_file(self, section, battle):
        return self.folder(section) / "battles" / f"{battle}.yaml"

    def card_file(self, battle):
        return self.story / "shared" / "battles" / str(battle) / "battle.yaml"

    def claims_file(self, section):
        return self.plan / "research" / f"{section}.yaml"

    # the forms

    def brief(self):
        return self.form(Brief, self.plan / "brief.yaml")

    def slice(self, section):
        return self.form(Section, self.slice_file(section))

    def sources(self):
        return self.form(SourceMap, self.plan / "sources.yaml")

    def answers(self):
        return self.form(Answers, self.plan / "articles.yaml")

    def rulings(self):
        """The rulings. A story has none until its first ruling: then they read as an empty file, with no line."""
        file = self.plan / "rulings.yaml"
        return self.form(Rulings, file) if self.written(file) else Read(Rulings(), ())

    def pages(self, section):
        """The whole page list of a section."""
        return self.form(PageList, self.plan_file(section, "pages"))

    def own_pages(self, section):
        """The pages of a section that are no phase pages, which are its coordinator's."""
        return self.form(PageList, self.plan_file(section, "pages"), pick=lambda data: _pages(data, None), key="own")

    def phase_pages(self, section, battle):
        """The phase pages of one battle, which are its battle coordinator's."""
        return self.form(PageList, self.plan_file(section, "pages"), pick=lambda data: _pages(data, battle), key=battle)

    def claims(self, section):
        return self.form(Claims, self.claims_file(section))

    def names_file(self):
        return self.form(Names, self.plan / "names.yaml")

    def design(self):
        return self.form(Design, self.plan / "map-design.yaml")

    def rough(self):
        return self.form(Rough, self.plan / ROUGH)

    def zone_patches(self):
        """The zones `build` adds to pages. A story has no file while nothing is added: then they read as an empty
        file, with no line."""
        file = self.plan / ZONE_PATCHES
        return self.form(ZonePatches, file) if self.written(file) else read_data(ZonePatches, {}, ZONE_PATCHES)

    def closed(self):
        """The rough zones as rings, by zone id, and the lines of M8: closed once for all the rules of a
        validation, which each ask for them."""
        if "closed" not in self._forms:
            rough, design = self.rough().value, self.design().value
            self._forms["closed"] = closed(rough, design.extent if design else None) if rough else ({}, [])
        return self._forms["closed"]

    def map(self, section):
        return self.form(PlanMap, self.plan_file(section, "map"))

    def texts(self, section):
        return self.form(PlanText, self.plan_file(section, "text"))

    def battles(self, section):
        return self.form(Battles, self.plan_file(section, "battles"))

    def battle(self, section, battle):
        return self.form(BattlePlan, self.battle_file(section, battle))

    def card(self, battle):
        file = self.card_file(battle)
        return self.form(Card, file, name=f"the card of `{battle}`")

    # what the rules ask besides

    def sections(self):
        """The numbers of the sections that have a slice of the brief, in order."""
        return sorted(name[:-5] for name in self.names(self.plan / "brief") if name.endswith(".yaml"))

    def before(self, section):
        """The sections ahead of one."""
        return [number for number in self.sections() if number < section]

    def fetched(self):
        """The names of the fetched files."""
        return {name for folder in FETCHED for name in self.names(self.story / folder)}

    def fetched_text(self, name):
        """The text of a fetched file by its bare name. It is read through `text`, so that a validation is judged
        anew once the source has changed."""
        if name not in self.fetched():
            return None
        texts = (self.text(self.story / folder / name) for folder in FETCHED)
        return next((text for text in texts if text is not None), None)

    def works(self):
        """The rows of the Works table of sources.md, or None where it is not written."""
        text = self.text(self.plan / "sources.md")
        return None if text is None else prose.works(text)

    def every_claim(self):
        """Every claim of the story that stands, by id, and the ids of all that are written."""
        claims, written = {}, set()
        for section in self.sections():
            found = self.claims(section).value
            if found:
                claims |= {claim.id: claim for claim in found.claims}
                written |= set(found.claims.written)
        return claims, written


def own(files, section):
    """The pages of a section that are no phase pages, by id."""
    pages = files.own_pages(section).value
    return {page.id: page for page in pages.pages} if pages else {}


def _pages(data, battle):
    """Of a parsed page list the pages that are no phase pages, or the phase pages of one battle. A value that is
    no list goes to the pages that are no phase pages, whose form says so."""
    if not isinstance(data, list):
        return data if battle is None else []
    of = [page.get("phase_of") if isinstance(page, dict) else None for page in data]
    return [page for page, phase_of in zip(data, of) if (phase_of is None if battle is None else phase_of == battle)]


def lines(*reads):
    """The lines of the forms of several files."""
    return [fault for read in reads for fault in read.faults]


def not_written(fault):
    return isinstance(fault, Fault) and fault.line.endswith(" is not written")
