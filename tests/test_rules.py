"""The rules of story.rules, one by one: for each rule of the spec a story that breaks it and gets its line. The
story of tests/new_form_story.py keeps every rule and gets none."""

import copy
import json
import re
import shutil
from pathlib import Path

import pytest
import yaml

from story import atlas as engine
from story import rules
from story.asks import ASKED
from story.atlas import Atlas
from story.forms.base import read_data
from story.forms.files import (
    ENDS_UNNAMED,
    HOLDERS_UNGIVEN,
    LOSSES_UNSAID,
    OLD,
    PLANNED_BEFORE_M7,
    PLANNED_BEFORE_N6,
    PLANNED_BEFORE_N7,
    UNDATED,
    Files,
    old_form,
)
from story.forms.rough import Rough, closed
from story.rules import plan as plan_rules
from story.rules.plan import divisions, wikipedia_alone
from story.shapes import Shapes
from tests.new_form_story import BATTLE as FOUGHT
from tests.new_form_story import NO_PHASES, build, card_alone, dump, island, marked, unplanned, zone
from story.sources import bot_wall

BOOK = Path(__file__).resolve().parent.parent / "content"
BRIEF, MD, SOURCES, SOURCES_MD, RULINGS = (
    f".plan/{name}" for name in ("brief.yaml", "brief.md", "sources.yaml", "sources.md", "rulings.yaml")
)
P010, P020 = ".plan/010-the-march", ".plan/020-the-battle"
BATTLE, NAMES, DESIGN = f"{P020}/battles/tannenberg-1914.yaml", ".plan/names.yaml", ".plan/map-design.yaml"
ROUGH, MAP_020 = ".plan/rough-zones.yaml", f"{P020}/map.yaml"
S020, B020 = {"section": "020"}, {"section": "020", "battle": "tannenberg-1914"}
ROUTE = {"id": "second-army", "family": "russia", "stations": ["Allenstein", "Tannenberg"],
         "passage": "From Allenstein to Tannenberg.", "basis": "reconstruction", "why": "No source gives the road."}


def every(story):
    """Each validation with its lines, for the whole story."""
    return {(name, *found.params.values()): found for name in rules.VALIDATIONS for found in rules.each(name, story)}


def test_the_whole_story_gets_no_line(tmp_path):
    """The input that keeps each rule: eighteen runs of the fifteen validations, no line, and no file
    missing but the first page of the maps, which nobody has drawn."""
    found = every(build(tmp_path))
    assert len(found) == 18 and len(rules.VALIDATIONS) == 15
    missing = found.pop(("held-places",))
    assert missing.lines == [] and missing.unwritten == "pages/010-/mobilisation/page.yaml"
    assert {key: one.lines for key, one in found.items() if one.lines or one.unwritten} == {}
    assert found[("battle-plan", "020", "tannenberg-1914")].notes == (
        "battles/tannenberg-1914.yaml: 1 of the 2 moves of the phase `tannenberg-the-ring` are reconstructions",
    )


def text(files, path, old, new):
    """A file as text, with one part of it changed."""
    value = files[path] if isinstance(files[path], str) else dump(files[path])
    assert old in value, (path, old)
    files[path] = value.replace(old, new, 1)


def put(path, *keys_and_value):
    """A change that sets one value of a YAML file: put(file, "sections", 0, "pages", 2)."""
    *keys, last, value = keys_and_value

    def change(files):
        at = files[path]
        for key in keys:
            at = at[key]
        if value is DROP:
            del at[last]
        elif last is ADD:
            at.append(value)
        else:
            at[last] = value

    return change


def swap(path, old, new):
    return lambda files: text(files, path, old, new)


def both(*changes):
    def change(files):
        for one in changes:
            one(files)

    return change


def without(*paths):
    def change(files):
        for path in paths:
            files[path] = None

    return change


def with_file(path, value="x"):
    return lambda files: files.__setitem__(path, value)


def answers(**changed):
    """The source reviewer's answers for the story's one article, given on another list than the story's."""
    entry = {"title": "Battle_of_Tannenberg", "about": "A battle.", "answer": "same", **changed}
    return {"read": "the-fingerprint-of-an-earlier-list", "articles": [entry]}


DROP, ADD = object(), object()
LAKES = f"{P020}/battles.yaml", 1, "sides"


def UNIT(side):  # noqa: N802 - a path, as the names beside it
    """The path of the one unit of a side of the battle's plan."""
    return BATTLE, "sides", side, "units", 0


ARTICLES = ".plan/articles.yaml"
# the frame of every page of the story, on each screen, lies inside this box, and the two rough zones outside it
FRAME = (17.5, 51.5, 22.5, 56.0)
GERMANY_LINE = (ROUGH, "lines", "germany-1914")
RING = island(10.5, 50.5, 16.0, 59.5)["points"]


def points(ring):
    """Each point as a list of its own: a point that stands twice in a file is else written as an alias."""
    return [list(point) for point in ring]


def in_two(first, second):
    """A change: Germany's rough shape as a part of two lines, each with the points given."""
    line = {"basis": "x", "sure": "guess"}
    return both(
        put(ROUGH, "lines", "west", {**line, "points": points(first)}),
        put(ROUGH, "lines", "east", {**line, "points": points(second)}),
        put(ROUGH, "zones", "germany-1914", "parts", [["west", "east"]]),
    )


def drawing(west, south, east, north):
    """A zone's drawing: a box."""
    ring = [[west, south], [east, south], [east, north], [west, north], [west, south]]
    return json.dumps({"type": "Feature", "properties": {}, "geometry": {"type": "Polygon", "coordinates": [ring]}})


SIDE = (f"{P020}/battles.yaml", 1, "sides", 0)
FIRST_020 = (SOURCES, "dates", "020", "first", "sources", 0)
DATES_010 = {
    "first": {"battle": "none", "opens": "x", "sources": []},
    "last": {"battle": "none", "opens": "x", "sources": []},
}
CASES = [
    # (rule, validation, parameters, the change, a part of the line)
    ("F1", "brief", {}, swap(BRIEF, "'010'", "010"), "`number` in quotes: a loader reads 010"),
    ("F2", "brief", {}, swap(BRIEF, "form: 2", "form: 2\nform: 2"), "the key `form` stands twice"),
    ("F3", "brief", {}, swap(BRIEF, "sections:", "sections: ["), "brief.yaml is no YAML, line"),
    ("F4", "brief", {}, put(BRIEF, "sections", 0, "note", "x"), "no part named note for the section 010"),
    ("F5", "brief", {}, put(BRIEF, "sections", 0, "years", " "), "`years` that is not blank for the section 010"),
    ("F11", "brief", {}, with_file(".plan/090-ghost/pages.yaml"), "a section for the folder `090-ghost`"),
    ("F11", "brief", {}, with_file(".plan/brief/090.yaml"), "a section for the slice `brief/090.yaml`"),
    ("form", "article-review", {}, with_file(ARTICLES, answers(answer="not-same")), "`why`, since its answer is"),
    ("form", "article-review", {}, with_file(ARTICLES, answers(why="A reason.")), "no `why`, since its answer is"),
    ("form", "article-review", {}, with_file(ARTICLES, answers(answer="maybe")), "`answer` as same or not-same"),
    ("O32", "article-review", {}, with_file(ARTICLES, answers()), "`read` as the first line of the file"),
    (
        "O33",
        "article-review",
        {},
        with_file(ARTICLES, answers(title="Battle_of_Gibeon")),
        "one entry for the article `Battle_of_Tannenberg` of wikipedia.urls, and it has 0",
    ),
    (
        "O33",
        "article-review",
        {},
        with_file(ARTICLES, answers(title="Battle_of_Gibeon")),
        "no entry for `Battle_of_Gibeon`, which no line of wikipedia.urls names",
    ),
    (
        "O33",
        "article-review",
        {},
        with_file(ARTICLES, {"read": "x", "articles": [*answers()["articles"], *answers()["articles"]]}),
        "one entry for the article `Battle_of_Tannenberg` of wikipedia.urls, and it has 2",
    ),
    (
        "O1",
        "brief",
        {},
        put(BRIEF, "sections", 1, "number", "015"),
        "`number` of three digits, in tens, and it has 015",
    ),
    (
        "O2",
        "brief",
        {},
        swap(MD, "the-march, August 1914", "the-march, Aug 1914"),
        "the `years` of its entry, August 1914",
    ),
    ("O3", "brief", {}, swap(MD, "**Pages:** 3", "**Pages:** 4"), "the `pages` of its entry, 3, under `**Pages:**`"),
    ("O4", "brief", {}, put(BRIEF, "sections", 1, "battles", 0, "id", "Tannenberg"), "`id` as `<name>-<year>`"),
    (
        "O4",
        "brief",
        {},
        put(BRIEF, "sections", 1, "battles", 1, "id", "tannenberg-1914"),
        "one battle only with the id `tannenberg-1914`",
    ),
    (
        "O5",
        "brief",
        {},
        put(BRIEF, "sections", 1, "battles", 0, "phase_pages", DROP),
        "`phase_pages`, from 1 to 5, since it has `phases: true` for the battle `tannenberg-1914` of the section 020",
    ),
    ("O5", "brief", {}, put(BRIEF, "sections", 1, "battles", 1, "phase_pages", 1), "no `phase_pages`, since"),
    ("O5", "brief", {}, put(BRIEF, "sections", 1, "battles", 0, "phase_pages", 6), "`phase_pages` of 5 or less"),
    (
        "O14",
        "brief",
        {},
        put(BRIEF, "sections", 1, "battles", 0, "phase_days", DROP),
        "`phase_days`, the day each phase page opens, for the battle `tannenberg-1914` of the section 020",
    ),
    (
        "O14",
        "brief",
        {},
        put(BRIEF, "sections", 1, "battles", 0, "phase_days", ["1914-08-28", "1914-08-29"]),
        "a day in `phase_days` for each of its 1 phase pages, and it has 2",
    ),
    (
        "O14",
        "brief",
        {},
        put(BRIEF, "sections", 1, "battles", 1, "phase_days", ["1914-09-07"]),
        "no `phase_days`, since it has `phases: false`",
    ),
    (
        "O14",
        "brief",
        {},
        put(BRIEF, "sections", 1, "battles", 1, "when", DROP),
        "`when`, the day its page opens, for the battle `lakes-1914` of the section 020",
    ),
    (
        "O9",
        "brief",
        {},
        put(BRIEF, "sections", 1, "battles", 0, "phase_days", ["1914-09-08"]),
        "a day that is not before 1914-09-08, the day of phase 1 of `tannenberg-1914`, and it has 1914-09-07, for the "
        "page of `lakes-1914`",
    ),
    ("O6", "brief", {}, swap(MD, "`lakes-1914` (card)", "the Lakes (card)"), "the battle id `lakes-1914` in backticks"),
    ("O6", "brief", {}, swap(MD, "Rawa is told", "`rawa-1914` is told"), "no `rawa-1914` in backticks"),
    ("O7", "brief", {}, put(BRIEF, "sections", 0, "pages", 2), "`pages` of 3 or more for the section 010"),
    (
        "O7",
        "brief",
        {},
        both(put(BRIEF, "sections", 0, "pages", 9), put(BRIEF, "max_pages", 20)),
        "eight pages at most beside its 0 phase pages, and `pages` is 9",
    ),
    ("O8", "brief", {}, put(BRIEF, "max_pages", 7), "7 pages at most, its `max_pages`, and the sections have 8"),
    ("O9", "brief", {}, put(BRIEF, "sections", 0, "first", DROP), "brief.yaml: `first` for the section 010"),
    ("O9", "brief", {}, put(BRIEF, "sections", 0, "last", "August 1914"), "`last` as a year, a year and a month"),
    ("O9", "brief", {}, put(BRIEF, "sections", 0, "last", "1914-07"), "1914-07, for the `last` of the section 010"),
    (
        "O9",
        "brief",
        {},
        put(BRIEF, "sections", 1, "first", "1914-08-19"),
        "a day that is not before 1914-08-20, the day of the `last` of the section 010, and it has 1914-08-19, for the "
        "`first` of the section 020",
    ),
    ("O11", "brief", {}, swap(MD, "## Sections", "## Parts"), "brief.md: the heading `## Sections`"),
    ("O11", "brief", {}, swap(MD, "The armies gather.", ""), "`**Tells:**` with a line or more for the section 010"),
    ("O12", "brief", {}, without("story.yaml"), "story.yaml is not written"),
    ("O12", "brief", {}, put("story.yaml", "id", "another"), "the `id` a-story, the name of its folder"),
    ("O12", "brief", {}, put("story.yaml", "languages", []), "`languages`, a list of one language or more"),
    ("O13", "brief", {}, put(BRIEF, "form", 1), "brief.yaml: `form` as one of 2"),
    ("O13", "brief", {}, put(BRIEF, "form", DROP), "brief.yaml: `form: 2`, the form of the brief of a new story"),
    ("O14", "wikipedia-urls", {}, swap("wikipedia.urls", "  # the battle", ""), "what the address is, after `#`"),
    ("O14", "references-urls", {}, swap("references.urls", "https", "see https"), "one address that starts `http`"),
    (
        "O14",
        "references-urls",
        {},
        swap("references.urls", "\n", "\nhttps://example.org/showalter.pdf # again\n"),
        "an address once",
    ),
    (
        "O15",
        "wikipedia-urls",
        {},
        swap("wikipedia.urls", "en.wikipedia.org/wiki", "example.org"),
        "an article of Wikipedia",
    ),
    ("O17", "source-map", {}, put(SOURCES, "read", "020", DROP), "an entry under `read` for the section 020"),
    ("O17", "source-map", {}, put(SOURCES, "coverage", "030", ["primary"]), "no key 030 under `coverage`"),
    ("O18", "source-map", {}, put(SOURCES, "read", "010", ["lost.txt"]), "a fetched file, in place of `lost.txt`"),
    (
        "O18",
        "source-map",
        {},
        swap(SOURCES_MD, "| scholarly |", "| scholarly (a book) |"),
        "a kind alone in the Kind cell",
    ),
    (
        "O18",
        "source-map",
        {},
        swap(SOURCES_MD, "| `book.txt` |", "| `other.txt` |"),
        "a row under `## Works` for `book.txt`",
    ),
    (
        "O19",
        "source-map",
        {},
        put(SOURCES, "coverage", "020", ["wikipedia"]),
        "the kinds of its `read` files, scholarly, wikipedia, under `coverage` for the section 020",
    ),
    (
        "O20",
        "source-map",
        {},
        both(
            put(SOURCES, "coverage", "010", ["wikipedia", "wikipedia"]),
            put(SOURCES, "read", "010", ["Tannenberg.wiki"]),
        ),
        "each kind once under `coverage` for the section 010",
    ),
    (
        "O21",
        "source-map",
        {},
        put(SOURCES, "against-the-brief", 0, "id", "rawa"),
        "an `id` that opens with its section",
    ),
    ("O21", "source-map", {}, put(SOURCES, "against-the-brief", 1, "id", "020-calendar"), "its `section`, 020, or"),
    ("O22", "source-map", {}, swap(SOURCES_MD, "## Unread", "## Not read"), "sources.md: the heading `## Unread`"),
    (
        "O23",
        "source-map",
        {},
        put(SOURCES, "battles", "lakes-1914", DROP),
        "an entry under `battles` for the battle `lakes-1914`",
    ),
    (
        "O23",
        "source-map",
        {},
        put(SOURCES, "battles", "rawa-1914", {"files": [], "positions": False}),
        "no entry under `battles` for `rawa-1914`",
    ),
    (
        "O23",
        "source-map",
        {},
        put(SOURCES, "battles", "lakes-1914", "files", ["lost.txt"]),
        "a fetched file, in place of `lost.txt`",
    ),
    (
        "O23",
        "source-map",
        {},
        swap(SOURCES_MD, "`lakes-1914`: `book.txt`", "The Lakes: `book.txt`"),
        'the battle id `lakes-1914` in backticks in the "Battles:" part',
    ),
    ("O27", "source-map", {}, put(SOURCES, "dates", DROP), "sources.yaml: `dates`, what the sources give for"),
    ("O27", "source-map", {}, put(SOURCES, "dates", "020", DROP), "an entry under `dates` for the section 020"),
    ("O27", "source-map", {}, put(SOURCES, "dates", "030", DATES_010), "no key 030 under `dates`"),
    ("O27", "source-map", {}, put(SOURCES, "dates", "010", "last", DROP), "sources.yaml: `dates.010.last`"),
    ("O27", "source-map", {}, put(*FIRST_020, "when", "August 1914"), "`dates.020.first.sources[0].when` as a year"),
    (
        "O28",
        "source-map",
        {},
        put(*FIRST_020, "file", "lost.txt"),
        "a fetched file, in place of `lost.txt`, under `dates` for the `first` of the section 020",
    ),
    (
        "O28",
        "source-map",
        {},
        swap(SOURCES_MD, "| `book.txt` |", "| `other.txt` |"),
        "sources.yaml: a file with a row under `## Works` of sources.md, in place of `book.txt`, under `dates`",
    ),
    (
        "O28",
        "source-map",
        {},
        put(*FIRST_020, "quote", "on 26 August"),
        "a quote of 4 words or more of `book.txt`, under `dates` for the `first` of the section 020",
    ),
    (
        "O28",
        "source-map",
        {},
        put(*FIRST_020, "quote", "The battle opened on 27 August"),
        "sources.yaml: a quote that stands in `book.txt`, under `dates` for the `first` of the section 020",
    ),
    (
        "O29",
        "source-map",
        {},
        put(*FIRST_020, "when", "1914-08-27"),
        (
            "sources.yaml: a point `020-first` under `against-the-brief`, since `book.txt` gives 1914-08-27 and the "
            "brief's `first` is 1914-08-26, for the section 020"
        ),
    ),
    (
        "O29",
        "source-map",
        {},
        put(SOURCES, "dates", "010", "last", "sources", []),
        (
            "sources.yaml: a point `010-last` under `against-the-brief`, since no source that is not wikipedia gives "
            "the day of the brief's `last`, 1914-08-20, for the section 010"
        ),
    ),
    (
        "O24",
        "rulings",
        {},
        put(SOURCES, "battles", "tannenberg-1914", "positions", False),
        "a ruling `keep-phases` under `battles`, or `phases: false` in the brief",
    ),
    (
        "O25",
        "rulings",
        {},
        put(RULINGS, "against-the-brief", 0, "point", "nope"),
        "a point of sources.yaml for the entry `nope`",
    ),
    (
        "O25",
        "rulings",
        {},
        put(RULINGS, "against-the-brief", 0, "reason", DROP),
        "rulings.yaml: `reason` for the point `020-rawa`",
    ),
    ("O25", "rulings", {}, put(RULINGS, "thin-claims", 0, "ruling", "maybe"), "`ruling` as tell, doubt or drop"),
    (
        "O25",
        "rulings",
        {},
        put(RULINGS, "thin-claims", 0, "claim", "020.9"),
        "a claim of the story for the entry 020.9",
    ),
    (
        "O25",
        "rulings",
        {},
        put(RULINGS, "coverage", [{"section": "090", "reason": "x"}]),
        "a section of the brief for the entry 090",
    ),
    (
        "O25",
        "rulings",
        {},
        put(RULINGS, "battles", [{"battle": "rawa-1914", "ruling": "keep-phases", "reason": "x"}]),
        "a battle of the brief for the entry `rawa-1914`",
    ),
    (
        "O25",
        "rulings",
        {},
        put(RULINGS, "battles", [{"battle": "tannenberg-1914", "ruling": "fewer-phases", "reason": "x"}]),
        "`pages`, the phase pages it keeps",
    ),
    (
        "O26",
        "rules",
        {},
        swap(".plan/rules.md", "# Story rules", "# Rules"),
        "rules.md: `# Story rules` as its first line",
    ),
    (
        "P1",
        "page-list",
        {"section": "010"},
        put(f"{P010}/pages.yaml", 1, DROP),
        "pages.yaml: 3 pages that are no phase pages, the brief's 3 less its 0 phase pages, and it has 2",
    ),
    (
        "P1",
        "plan",
        S020,
        put(f"{P020}/pages.yaml", 3, DROP),
        "4 pages that are no phase pages, the brief's 5 less its 1",
    ),
    (
        "P2",
        "page-list",
        {"section": "010"},
        without(*(f"{P010}/{name}.yaml" for name in ("map", "text", "battles"))),
        "no `rests_on` while the section has no map.yaml, text.yaml and battles.yaml, for the page `mobilisation`",
    ),
    (
        "P3",
        "page-list",
        S020,
        put(f"{P020}/pages.yaml", 0, "battles", 0, "phases", False),
        "`phases: true`, as the brief has it, for the battle `tannenberg-1914`",
    ),
    (
        "P3",
        "page-list",
        S020,
        put(f"{P020}/pages.yaml", 2, "battles", []),
        "a page with the brief's battle `lakes-1914`",
    ),
    (
        "P3",
        "plan",
        S020,
        put(f"{P020}/pages.yaml", 3, "battles", [{"id": "rawa-1914", "phases": False}]),
        "no battle `rawa-1914`, which is no battle of the brief's section 020",
    ),
    (
        "P4",
        "page-list",
        {"section": "010"},
        put(f"{P010}/pages.yaml", 1, "until", "1914-08-09"),
        "an `until` that is not before its `when` for the page `the-road`",
    ),
    (
        "P8",
        "page-list",
        S020,
        put(f"{P010}/pages.yaml", 2, "when", "1914-08-27"),
        "a `when` that is not before 1914-08-27, when `the-border` opens, and it has 1914-08-26, for the page "
        "`tannenberg`",
    ),
    (
        "P5",
        "page-list",
        S020,
        put(f"{P020}/pages.yaml", 3, "markers", ["berlin"]),
        "no marker id `berlin`, which the section 010 has too",
    ),
    (
        "P9",
        "page-list",
        S020,
        put(f"{P020}/pages.yaml", 2, "when", "1914-09-08"),
        "the brief's `when` of `lakes-1914`, 1914-09-07, and it has 1914-09-08, for the page `the-lakes`",
    ),
    (
        "P6",
        "page-list",
        S020,
        put(BRIEF, "sections", 1, "last", "1914-09"),
        "the brief's `last`, 1914-09, as the `when` of its last page, and `the-end` has 1914-09-13",
    ),
    (
        "P6",
        "page-list",
        S020,
        put(f"{P020}/pages.yaml", 0, "when", "1914-08-27"),
        "the brief's `first`, 1914-08-26, as the `when` of its first page, and `tannenberg` has 1914-08-27",
    ),
    ("P6", "plan", S020, put(f"{P020}/pages.yaml", 4, "when", "1914-10-02"), "the brief's `last`, 1914-09-13,"),
    (
        "L1",
        "claims",
        S020,
        put(".plan/research/020.yaml", "claims", 1, "quotes", 0, "file", "new.txt"),
        "sources.md: a row under `## Works` for `new.txt`, which the claim 020.2 quotes",
    ),
    (
        "L1",
        "claims",
        S020,
        put(".plan/research/020.yaml", "claims", 1, "quotes", 0, "kind", "primary"),
        "the `kind` of its row in sources.md, scholarly, for the quote of `book.txt` for the claim 020.2",
    ),
    (
        "L2",
        "claims",
        S020,
        put(".plan/research/020.yaml", "claims", 2, "thin", DROP),
        "`thin`, what was searched for a better source, as a Figure that Wikipedia alone gives, for the claim 020.3",
    ),
    (
        "N1",
        "names",
        {},
        put(NAMES, "people", 1, "also", ["Paul von Hindenburg"]),
        "no form `Paul von Hindenburg`, which is the `name` of another entry of `people`, for `Alexander Samsonov`",
    ),
    (
        "N1",
        "names",
        {},
        put(NAMES, "people", 1, "also", ["Hindenburg"]),
        "a check with `needs` for the phrase `Hindenburg`, which Paul von Hindenburg and Alexander Samsonov share",
    ),
    (
        "N3",
        "plan",
        S020,
        put(f"{P020}/map.yaml", "the-lakes", "markers", "allenstein", "name", "Vigneulles"),
        "a form of names.yaml, in place of `Vigneulles`, for the marker `allenstein` of the page `the-lakes`",
    ),
    (
        "N6",
        "plan",
        S020,
        put(f"{P020}/text.yaml", "section", "introduces", ["the Treaty of London"]),
        "words that names.yaml writes, in place of `Treaty`, `London`, for `the Treaty of London` under `introduces`",
    ),
    (
        "N3",
        "plan",
        S020,
        put(f"{P020}/map.yaml", "tannenberg", "routes", 0, "stations", ["Allenstein", "Hohenstein"]),
        "in place of `Hohenstein`, for the route `second-army`",
    ),
    (
        "N4",
        "battle-plan",
        B020,
        put(BATTLE, "sides", 0, "units", 0, "commander", "Eighth Army, Paul von Hindenburg"),
        "the name of a person as the commander `Eighth Army, Paul von Hindenburg`",
    ),
    (
        "N5",
        "battle-plan",
        B020,
        put(BATTLE, "sides", 1, "units", 0, "commander", "Aleksandr Samsonov"),
        "`Alexander Samsonov`, the `name` of names.yaml, in place of its other form `Aleksandr Samsonov`",
    ),
    (
        "M1",
        "map-design",
        {},
        put(DESIGN, "zones", 0, "stands", DROP),
        "`stands`, with a span or more, since it has `years` for the zone",
    ),
    (
        "M1",
        "map-design",
        {},
        put(DESIGN, "zones", 0, "stands", [{"from": "1914", "to": "1913"}]),
        "a `to` that is not before its `from`",
    ),
    (
        "M1",
        "map-design",
        {},
        put(DESIGN, "zones", 0, "stands", [{"from": "1914", "to": "1916"}, {"from": "1915"}]),
        "no two spans of `stands` that overlap",
    ),
    (
        "M2",
        "plan",
        S020,
        put(DESIGN, "zones", 0, "stands", [{"from": "1914-09"}]),
        "no zone `germany-1914`, which stands 1914-09 to the end and not in the days of the page, 1914-08-26 to",
    ),
    (
        "M3",
        "map-design",
        {},
        put(DESIGN, "families", 1, "color", "#3d4a5d"),
        "colours or a `pattern` that tell the families `germany` and `russia` apart",
    ),
    (
        "M4",
        "plan",
        S020,
        put(f"{P020}/map.yaml", "after", "bbox", [21.0, 53.0, 19.0, 54.5]),
        "a `bbox` as west, south, east, north",
    ),
    (
        "M4",
        "plan",
        S020,
        put(f"{P020}/map.yaml", "after", "bbox", [9.0, 53.0, 21.0, 54.5]),
        "a `bbox` inside the `extent`",
    ),
    (
        "M5",
        "plan",
        S020,
        put(f"{P020}/map.yaml", "after", "tally", DROP),
        "its `tally`, since the map design sets one, for the page `after`",
    ),
    (
        "C47",
        "plan",
        S020,
        put(f"{P020}/map.yaml", "after", "zones", ["poland-1914"]),
        "a zone of the map design for this section",
    ),
    (
        "C48",
        "plan",
        S020,
        both(
            put(DESIGN, "zones", 0, "pages", {"020": ["tannenberg"]}),
            put(f"{P020}/map.yaml", "after", "zones", ["germany-1914"]),
        ),
        "`germany-1914` only on the pages the map design gives it",
    ),
    (
        "M6",
        "rough-zones",
        {},
        put(ROUGH, "zones", "russia-1914", DROP),
        "rough-zones.yaml: an entry for the zone `russia-1914` of the map design, drawn from its `land` and `basis`, "
        'with `design: "',
    ),
    (
        "M6",
        "rough-zones",
        {},
        put(DESIGN, "zones", 0, "land", "Its land after the war."),
        "rough-zones.yaml: `germany-1914` drawn again from its `land` and `basis` as they stand in the map design, "
        'with `design: "',
    ),
    (
        "M6",
        "rough-zones",
        {},
        put(ROUGH, "zones", "poland-1914", {"design": "00000000", "parts": [["russia-1914"]]}),
        "no entry for `poland-1914`, which is no zone of the map design",
    ),
    (
        "M6",
        "rough-zones",
        {},
        put(DESIGN, "zones", 1, "shared", "russia-1914"),
        "no entry for `russia-1914`, which has its drawing by `shared` or `same_as`",
    ),
    ("M8", "rough-zones", {}, put(*GERMANY_LINE, "points", [[11.0, 51.0]]), "`points` with 2 or more for the line"),
    (
        "M8",
        "rough-zones",
        {},
        put(*GERMANY_LINE, "points", 0, [51.0, 11.0, 0.0]),
        "`points[0]` with 2 at most for the line `germany-1914`",
    ),
    (
        "M8",
        "rough-zones",
        {},
        put(*GERMANY_LINE, "points", 1, [11.875, 49.5]),
        "each point as [lng, lat] inside the `extent` of the map design, [10.0, 50.0, 30.0, 60.0], and it has "
        "[11.875, 49.5]: a point beyond the map goes on the map's edge, for the line `germany-1914`",
    ),
    (
        "M8",
        "rough-zones",
        {},
        put(*GERMANY_LINE, "points", points([*RING[:16:2], RING[0]])),
        "16 points or more in its largest part, and it has 8: 8 more where its border turns, for the zone "
        "`germany-1914`",
    ),
    (
        "M8",
        "rough-zones",
        {},
        in_two(RING[:9], [*RING[8:], RING[3]]),
        "`west` split into two lines at [14.625, 50.5], where `east` ends: a line is used whole, and the part takes "
        "the half it needs, for the part 1 of the zone `germany-1914`",
    ),
    (
        "M8",
        "rough-zones",
        {},
        in_two(RING[:9], [*RING[8:-1], [10.6, 50.5]]),
        "the same two numbers in both lines: `west` ends at [10.5, 50.5] and `east` at [10.6, 50.5], 0.10 degree "
        "apart, for the part 1",
    ),
    (
        "M8",
        "rough-zones",
        {},
        in_two(RING[:9], RING[8:12]),
        "a line that ends at [10.5, 50.5], where `west` ends and no other line of the part does, for the part 1",
    ),
    (
        "M8",
        "rough-zones",
        {},
        put(*GERMANY_LINE, "points", points([*RING[:-1], [10.6, 50.5]])),
        "the last point of `germany-1914` as its first, in the same two numbers: it begins at [10.5, 50.5] and ends "
        "at [10.6, 50.5], 0.10 degree apart, for the part 1",
    ),
    (
        "M8",
        "rough-zones",
        {},
        both(
            in_two(RING[:9], RING[8:]),
            put(ROUGH, "lines", "across", {"basis": "x", "sure": "guess", "points": points([RING[0], RING[8]])}),
            put(ROUGH, "zones", "germany-1914", "parts", [["west", "east", "across"]]),
        ),
        "two lines that end at [10.5, 50.5], and 3 do, `across`, `east`, `west`: take out the one that is no edge of "
        "this part, for the part 1",
    ),
    (
        "M8",
        "rough-zones",
        {},
        put(ROUGH, "zones", "germany-1914", "parts", [["germany-1914", "russia-1914"]]),
        "one loop, and its lines make two: a part of their own for `russia-1914`, for the part 1 of the zone",
    ),
    (
        "M8",
        "rough-zones",
        {},
        put(ROUGH, "zones", "germany-1914", "parts", [["the-oder"]]),
        "a line of `lines`, in place of `the-oder`, for the part 1 of the zone `germany-1914`",
    ),
    (
        "M8",
        "rough-zones",
        {},
        put(ROUGH, "zones", "germany-1914", "parts", [["germany-1914", "germany-1914"]]),
        "`germany-1914` once, and it is there 2 times, for the part 1",
    ),
    (
        "M8",
        "rough-zones",
        {},
        put(*GERMANY_LINE, "points", 5, list(RING[2])),
        "each point once, and [13.25, 50.5] is there twice: the outline touches itself, for the part 1",
    ),
    (
        "M8",
        "rough-zones",
        {},
        put(*GERMANY_LINE, "points", 2, [13.25, 59.9]),
        "an outline that does not cross itself: move a point of [11.875, 50.5] to [13.25, 59.9], which crosses "
        "[13.25, 59.5] to [11.875, 59.5], for the part 1 of the zone `germany-1914`",
    ),
    (
        "M10",
        "map-design",
        {},
        put(DESIGN, "land", ["Germany", "Poland", "Akrotiri"]),
        "`Akrotiri` in `countries` too, since `land` names it",
    ),
    (
        "M11",
        "map-design",
        {},
        put(DESIGN, "countries", ["Germany", "Poland", "Czech Republic"]),
        "a name of Natural Earth in place of `Czech Republic`, in `countries`",
    ),
    (
        "M11",
        "map-design",
        {},
        put(DESIGN, "countries", ["Germany", "Poland", "Lithuana"]),
        "a name of Natural Earth in place of `Lithuana`, in `countries`, such as `Lithuania`",
    ),
    (
        "M11",
        "map-design",
        {},
        put(DESIGN, "countries", ["Germany", "Poland", "Baikonur"]),
        "a name of Natural Earth in place of `Baikonur`, in `countries`, such as `Kazakhstan`, which holds it",
    ),
    (
        "M9",
        "rough-zones",
        {},
        put(ROUGH, "lines", "russia-1914", island(15.0, 50.5, 29.5, 59.5)),
        "`over: [russia-1914]` for the zone `germany-1914`, where the map design lays its `land` on or inside that "
        "of `russia-1914`; else one line for their border, named by both, in place of the two that cross: they "
        "share 18% of `germany-1914`, around [15.5, 55.0], and both stand on one day",
    ),
    (
        "M9",
        "rough-zones",
        {},
        put(ROUGH, "zones", "russia-1914", "over", ["poland-1914"]),
        "another zone with an entry under `over`, in place of `poland-1914`, for the zone `russia-1914`",
    ),
    (
        "M7",
        "plan",
        S020,
        put(*GERMANY_LINE, island(*FRAME)),
        "map.yaml: `germany-1914` under `zones`, or under `bare` with the reason, or an ask to the zone planner where "
        "its land does not reach the frame: it stands on 1914-09-10 and its rough shape (a guess) holds 100.0% of a "
        "laptop, bare, for the page `after`",
    ),
    (
        "S1",
        "plan",
        S020,
        put(f"{P020}/map.yaml", "tannenberg", "routes", 0, "why", DROP),
        "its `why`, since its basis is `reconstruction`, for the route `second-army` of the page `tannenberg`",
    ),
    (
        "S1",
        "plan",
        S020,
        put(f"{P020}/map.yaml", "after", "markers", {"berg": {"name": "Berlin", "basis": "reconstruction"}}),
        "its `why`, since its basis is `reconstruction`, for the marker `berg`",
    ),
    (
        "S1",
        "battle-plan",
        B020,
        put(BATTLE, "phases", 0, "moves", 0, "claim", DROP),
        "its `claim`, since its basis is `sourced`",
    ),
    (
        "S1",
        "battle-plan",
        B020,
        put(BATTLE, "phases", 0, "moves", 1, "why", DROP),
        "its `why`, since its basis is `reconstruction`",
    ),
    (
        "S2",
        "plan",
        S020,
        put(f"{P020}/text.yaml", "pages", "after", "images", [{"name": "army-road", "shows": "x"}]),
        "one image only with the name `army-road`",
    ),
    (
        "S2",
        "plan",
        S020,
        put(f"{P020}/text.yaml", "pages", "after", "images", [{"name": "the-order", "shows": "x"}]),
        "no image named `the-order`, which the section 010 has too, for the page `after`",
    ),
    (
        "S2",
        "plan",
        S020,
        put("shared/battles/lakes-1914/battle.yaml", "images", ["lakes-photo", "army-road"]),
        "one image only with the name `army-road`, for the card of `lakes-1914`",
    ),
    (
        "S3",
        "plan",
        S020,
        put(f"{P020}/text.yaml", "pages", "tannenberg", "images", 0, "on", "page tannenberg"),
        "`on` as `marker <id>`, `route <id>` or `card <battle id>`",
    ),
    (
        "S3",
        "plan",
        S020,
        put(f"{P020}/text.yaml", "pages", "tannenberg", "images", 0, "on", "marker berlin"),
        "`on` as a marker of this section's plan, in place of `marker berlin`",
    ),
    ("S4", "plan", S020, put(*SIDE, "strength", "About 150,000"), "the author of the figure"),
    ("S4", "plan", S020, put(*SIDE, "strength_claims", DROP), "`strength_claims`, the claims the figure is from"),
    ("S4", "plan", S020, put(*SIDE, "strength_claims", ["020.9"]), "a claim of the story, in place of 020.9"),
    ("S4", "plan", S020, put(*SIDE, "casualties_claims", ["020.1"]), "no `casualties_claims` without a `casualties`"),
    ("S4", "plan", S020, put(RULINGS, "thin-claims", 0, "ruling", "drop"), "no claim ruled `drop`, as 020.3 is"),
    (
        "S4",
        "plan",
        S020,
        put(RULINGS, "thin-claims", []),
        "a claim that Wikipedia alone does not give, or no figure, in place of 020.3, which has no ruling",
    ),
    (
        "S4",
        "battle-plan",
        B020,
        put(BATTLE, "card", "sides", 0, "strength_claims", DROP),
        "battles/tannenberg-1914.yaml: `strength_claims`, the claims the figure is from",
    ),
    (
        "S5",
        "plan",
        S020,
        put(f"{P020}/battles.yaml", 1, "sides", 2, "family", "russia"),
        "the `family` of its first force, germany, for the side `Central Powers` of the battle `lakes-1914`",
    ),
    (
        "S6",
        "plan",
        S020,
        put("shared/battles/lakes-1914/battle.yaml", "lnglat", DROP),
        "the card of `lakes-1914`: `lnglat`",
    ),
    (
        "S6",
        "plan",
        S020,
        put("shared/battles/lakes-1914/battle.yaml", "lnglat", [25.0, 54.0]),
        "a `bbox` that holds the card of `lakes-1914`, at [25.0, 54.0], for the page `the-lakes`",
    ),
    (
        "S6",
        "plan",
        S020,
        put("shared/battles/lakes-1914/battle.yaml", "images", []),
        "the image `lakes-photo` of text.yaml under its `images`",
    ),
    (
        "S6",
        "battle-plan",
        B020,
        put("shared/battles/tannenberg-1914/battle.yaml", "lnglat", [25.0, 54.0]),
        (
            "the card of `tannenberg-1914`: an `lnglat` inside the `bbox` of its page `tannenberg` in map.yaml, "
            "[19.0, 53.0, 21.0, 54.5], and it has [25.0, 54.0]"
        ),
    ),
    (
        "S7",
        "plan",
        S020,
        put(f"{P020}/map.yaml", "the-lakes", "markers", "allenstein", "note", "A note."),
        "no `note`, since pages of different `when` share it, for the marker `allenstein` of the page `the-lakes`",
    ),
    (
        "S9",
        "plan",
        S020,
        put(f"{P010}/map.yaml", "the-road", "routes", [dict(ROUTE, stations=["Berlin", "Allenstein"])]),
        "another id for the route `second-army`, an id the section 010 has too, for the page `tannenberg`",
    ),
    (
        "S9",
        "plan",
        S020,
        put(f"{P020}/map.yaml", "after", "routes", [dict(ROUTE, family="germany")]),
        "one route only with the id `second-army`, which the page `tannenberg` gives another family or other stations",
    ),
    (
        "S9",
        "plan",
        S020,
        put(f"{P020}/map.yaml", "tannenberg", "routes", ADD, dict(ROUTE)),
        "the route `second-army` once only, on the page `tannenberg`",
    ),
    (
        "S8",
        "plan",
        S020,
        put(f"{P010}/battles.yaml", ADD, {"id": "lakes-1914", "page": "the-road", "phases": True}),
        "no battle `lakes-1914`, which is a battle of the section 010 too",
    ),
    (
        "B1",
        "battle-plan",
        B020,
        put(BATTLE, "sides", 1, "units", 0, "id", "eighth-army"),
        "one unit only with the id `eighth-army`",
    ),
    (
        "B1",
        "battle-plan",
        B020,
        put(BATTLE, "phases", 0, "moves", 0, "unit", "ninth-army"),
        "a unit of `sides` as the `unit` of a move, in place of `ninth-army`, for the phase `tannenberg-the-ring`",
    ),
    (
        "B2",
        "battle-plan",
        B020,
        put(BATTLE, "sources", 0, "file", ".wikipedia/Lost.wiki"),
        "a fetched file, as `.wikipedia/<name>`",
    ),
    (
        "B3",
        "battle-plan",
        B020,
        without(f"{P020}/battles/tannenberg-1914-ground.geojson"),
        "battles/tannenberg-1914-ground.geojson, the ground file, since `ground.water` is true",
    ),
    ("B3", "battle-plan", B020, put(BATTLE, "ground", "water", DROP), "`ground.water`"),
    (
        "B4",
        "battle-plan",
        B020,
        both(put(BRIEF, "sections", 1, "battles", 0, "phase_pages", 2), put(BRIEF, "sections", 1, "pages", 6)),
        "battles/tannenberg-1914.yaml: 2 phases, the brief's `phase_pages`, and it has 1",
    ),
    (
        "B5",
        "battle-plan",
        B020,
        lambda files: files[f"{P020}/pages.yaml"].append(files[f"{P020}/pages.yaml"].pop(1)),
        "the phase pages of `tannenberg-1914` straight after its page `tannenberg`, and together",
    ),
    (
        "O25",
        "rulings",
        {},
        put(RULINGS, "battles", [{"battle": "tannenberg-1914", "ruling": "fewer-phases", "pages": 1, "reason": "x"}]),
        "rulings.yaml: `pages` under the brief's `phase_pages`, 1, since it is ruled `fewer-phases`, for the battle",
    ),
    (
        "F5",
        "battle-plan",
        B020,
        put(f"{P020}/pages.yaml", 1, "title", ""),
        "pages.yaml, a phase page: `title` that is not blank",
    ),
    (
        "O30",
        "source-map",
        {},
        put(SOURCES, "dates", "020", "last", "battle", DROP),
        "sources.yaml: `battle`, the id of the battle the section's last page carries, or the word none, under "
        "`dates` for the `last` of the section 020",
    ),
    (
        "O30",
        "source-map",
        {},
        put(SOURCES, "dates", "010", "first", "battle", "tannenberg-1914"),
        "a battle of its section in the brief, or the word none, in place of `tannenberg-1914`, as the `battle` "
        "under `dates` for the `first` of the section 010",
    ),
    (
        "O31",
        "rulings",
        {},
        put(BRIEF, "sections", 1, "first", "1914-08-28"),
        "brief.yaml: a `first` that a source of the lead page of `tannenberg-1914` gives, one of 1914-08-26, in "
        "place of 1914-08-28, for the section 020",
    ),
    (
        "P8",
        "page-list",
        S020,
        put(BRIEF, "sections", 1, "battles", 0, "phase_days", ["1914-09-08"]),
        "a `when` that is not before 1914-09-08, when phase 1 of `tannenberg-1914` opens, and it has "
        "1914-09-07, for the page `the-lakes`",
    ),
    (
        "P8",
        "page-list",
        S020,
        put(BRIEF, "sections", 1, "battles", 0, "phase_days", ["1914-08-25"]),
        "a `when` that is not after 1914-08-25, when phase 1 of `tannenberg-1914` opens, and it has "
        "1914-08-26, for the page `tannenberg`",
    ),
    (
        "P7",
        "page-list",
        S020,
        put(SOURCES, "dates", "020", "last", "battle", "lakes-1914"),
        "pages.yaml: the battle `lakes-1914` on its last page, which sources.yaml names for the brief's `last`, and "
        "`the-end` has no battle",
    ),
    (
        "P7",
        "plan",
        S020,
        put(SOURCES, "dates", "020", "first", "battle", "none"),
        "pages.yaml: no battle with phases on its first page but the one sources.yaml names for the brief's "
        "`first`, which is none, and `tannenberg` has `tannenberg-1914`",
    ),
    (
        "S10",
        "battle-plan",
        B020,
        both(put(*UNIT(0), "formation", DROP), put(*UNIT(1), "formation", DROP)),
        "battles/tannenberg-1914.yaml: `formation`, the body whose losses a source would count, or `unknown`, for the "
        "units `eighth-army`, `second-army` of the battle `tannenberg-1914`",
    ),
    (
        "S10",
        "battle-plan",
        B020,
        put(*UNIT(0), "formation", "German First Corps"),
        "battles/tannenberg-1914.yaml: the formation `German First Corps` under `casualties_cover`, where the figure "
        "holds its losses, or under `casualties_missing` with the reason, for the battle `tannenberg-1914`",
    ),
    (
        "S10",
        "battle-plan",
        B020,
        put(BATTLE, "card", "sides", 0, "casualties_missing", DROP),
        "battles/tannenberg-1914.yaml: `casualties` with `casualties_cover`, or `casualties_missing` with each "
        "formation and the reason, for the casualties of `Germany` in the battle `tannenberg-1914`",
    ),
    (
        "S10",
        "battle-plan",
        B020,
        both(*(put(BATTLE, "card", "sides", 1, part, DROP) for part in ("casualties", "casualties_claims"))),
        "battles/tannenberg-1914.yaml: no `casualties_cover` without a `casualties`, for the casualties of `Russia` in "
        "the battle `tannenberg-1914`",
    ),
    (
        "S10",
        "battle-plan",
        B020,
        put(BATTLE, "card", "sides", 1, "casualties_missing", {"Russian Second Army": "No count."}),
        "battles/tannenberg-1914.yaml: the formation `Russian Second Army` under `casualties_cover` or under "
        "`casualties_missing`, and not under both, for the casualties of `Russia` in the battle `tannenberg-1914`",
    ),
    (
        "S10",
        "plan",
        S020,
        put(*LAKES, 1, "casualties_cover", DROP),
        "battles.yaml: `casualties` with `casualties_cover`, or `casualties_missing` with each formation and the "
        "reason, for the casualties of `Russia` in the battle `lakes-1914`",
    ),
    (
        "S10",
        "plan",
        S020,
        put(*LAKES, 2, "forces", 1, "casualties_missing", DROP),
        "the reason, for the casualties of `Landwehr of Russia` of `Central Powers` in the battle `lakes-1914`",
    ),
    (
        "S10",
        "plan",
        S020,
        both(*(put(*LAKES, 1, part, DROP) for part in ("casualties", "casualties_claims"))),
        "battles.yaml: no `casualties_cover` without a `casualties`, for the casualties of `Russia` in the battle "
        "`lakes-1914`",
    ),
]


@pytest.mark.parametrize(
    "rule, name, params, change, said", CASES, ids=[f"{case[0]}-{n}" for n, case in enumerate(CASES)]
)
def test_a_story_that_breaks_a_rule_gets_its_line(tmp_path, rule, name, params, change, said):
    if rule in ("M10", "M11"):
        atlas()
    found = rules.run(name, build(tmp_path, change), **params)
    hits = [fault for fault in found.faults if said in fault.line]
    assert hits, found.lines or found.unwritten
    assert hits[0].rule == rule, hits[0]


def test_one_route_on_two_pages_of_a_section_is_one_route(tmp_path):
    again = put(f"{P020}/map.yaml", "after", "routes", [dict(ROUTE, passage="Told again.")])
    found = rules.run("plan", build(tmp_path, again), **S020)
    assert not [fault for fault in found.faults if fault.rule == "S9"]


def test_a_route_that_does_not_stand_still_takes_its_id(tmp_path):
    broken = put(f"{P010}/map.yaml", "the-road", "routes", [{"id": "second-army", "family": "russia"}])
    found = rules.run("plan", build(tmp_path, broken), **S020)
    assert [fault.rule for fault in found.faults if "an id the section 010 has too" in fault.line] == ["S9"]


# Two stories stand for the book where a test reads real plans: to read every story took seconds for each test.
# The South story has the most maps and the only lines of N6; East 1917 to 1918 has none and is the shortest.
READ = ("ww1-south-1914-1918", "ww1-east-1917-1918")


def test_no_story_of_the_book_has_a_route_id_twice():
    """The rule came after these plans: one that clashed would turn a finished task to action. Two stories planned
    before the rule are read (READ)."""
    read = 0
    for story in (BOOK / name for name in READ):
        files = Files(story)
        for section in files.sections():
            read += files.map(section).value is not None
            assert not list(plan_rules.a_route_id_once(files, section)), (story.name, section)
    assert read > 10  # else the plans did not read, and the rule saw nothing


def atlas():
    """Skips a test that asks the engine for its atlas where the book's commands are not installed."""
    if plan_rules.the_atlas(Files(BOOK)) is None:
        pytest.skip("the map engine, node_modules/@openbooknetwork/harita, does not list its countries")


@pytest.fixture(autouse=True)
def _a_checkout_without_the_atlas(monkeypatch):
    """Where the engine is not installed the story of these tests would get the line that says so, in every test of
    its design: there the rule knows the two countries of that story and the one name the cases need joined, and
    the tests of the rule itself are skipped."""
    if plan_rules.the_atlas(Files(BOOK)) is None:
        known = Atlas(frozenset({"Germany", "Poland"}), {"Baikonur": "Kazakhstan"})
        monkeypatch.setattr(plan_rules, "the_atlas", lambda files: known)


def test_a_name_the_atlas_lacks_gets_one_line_and_no_wrong_hint(tmp_path):
    """`Persia` in `land` alone: the line of M11 and not of M10 too, and no hint of `Serbia`."""
    atlas()
    found = rules.run("map-design", build(tmp_path, put(DESIGN, "land", ["Germany", "Poland", "Persia"])))
    assert [(f.rule, f.line) for f in found.faults] == [
        ("M11", "map-design.yaml: a name of Natural Earth in place of `Persia`, in `land`" + plan_rules.LISTED)]
    both = both_lists(tmp_path / "both", "Persia")
    assert both == [
        "map-design.yaml: a name of Natural Earth in place of `Persia`, in `countries` and `land`" + plan_rules.LISTED]
    assert both_lists(tmp_path / "space", "France ") == [
        "map-design.yaml: a name of Natural Earth in place of `France `, in `countries` and `land`: `France`, "
        "letter for letter, with no space around it"]


def both_lists(folder, name):
    folder.mkdir()
    names = ["Germany", "Poland", name]  # a list of its own for each: one list written twice is a YAML alias
    change = both(put(DESIGN, "land", list(names)), put(DESIGN, "countries", list(names)))
    return rules.run("map-design", build(folder, change)).lines


def test_no_design_of_the_book_names_a_country_the_engine_stops_on():
    """The rules came after these designs: one that broke them would turn a finished task to action."""
    atlas()
    designs = [story for story in sorted(BOOK.iterdir()) if (story / ".plan" / "map-design.yaml").is_file()]
    assert len(designs) > 10
    for story in designs:
        assert not list(plan_rules.countries_are_drawn(Files(story))), story.name


def test_the_names_are_the_engines_and_a_joined_name_is_told_its_host(tmp_path):
    """The names come from the engine, with no table of the joins kept here: a name it joined to another is no
    name of a design, and the line of M11 names the country that holds its ground."""
    atlas()
    found = plan_rules.the_atlas(Files(BOOK))
    asked = engine.ask()
    assert found.names == frozenset(asked["names"]) and found.joined == asked["joined"] and found.joined
    assert len(found.names) > 200 and {"Czechia", "N. Cyprus", "Akrotiri"} <= found.names
    assert not set(found.joined) & found.names and set(found.joined.values()) <= found.names
    for number, (part, host) in enumerate(found.joined.items()):
        lines = both_lists(tmp_path / str(number), part)
        assert lines == [f"map-design.yaml: a name of Natural Earth in place of `{part}`, in `countries` and `land`, "
                         f"such as `{host}`, which holds it"]


def test_one_copy_of_the_atlas_is_installed():
    """The engine reads the atlas the book's own scripts resolve for the land: no second copy under the engine."""
    atlas()
    assert not (engine.MODULES / "@openbooknetwork" / "harita" / "node_modules" / "world-atlas").exists()


def test_without_the_engine_the_design_gets_one_line_until_the_install(tmp_path, monkeypatch):
    """The answer is kept by the files it read: the line goes once the engine stands, with no restart."""
    atlas()
    there, story = engine.PACKAGES, build(tmp_path)
    packages = tuple(tmp_path / "modules" / str(number) / "package.json" for number in (1, 2))
    monkeypatch.setattr(engine, "PACKAGES", packages)
    found = rules.run("map-design", story)
    assert [fault.rule for fault in found.faults] == ["atlas"] and "`npm ci` installs it" in found.lines[0]
    for package, real in zip(packages, there):
        package.parent.mkdir(parents=True)
        shutil.copy(real, package)
    assert rules.run("map-design", story).lines == []


def answering(tmp_path, monkeypatch, script):
    """An engine of these tests: a program in place of the book's `harita`."""
    harita = tmp_path / "harita"
    harita.write_text(f"#!/bin/sh\n{script}\n")
    harita.chmod(0o755)
    monkeypatch.setattr(engine, "HARITA", harita)
    monkeypatch.setattr(engine, "_kept", {})


@pytest.mark.parametrize("script, timeout", [
    (None, 60),                                              # node, or the engine, is not installed
    ("echo 'usage: harita build | check | dev'; exit 2", 60),   # an engine before 0.20: no such command
    ("echo 'usage: harita build | check | dev'", 60),        # the same, from one that ends well
    ("echo '[]'", 60), ("echo '{\"names\": [], \"joined\": {}}'", 60), ("echo '{\"names\": [\"A\"]}'", 60),
    ("sleep 5", 0.2),                                        # a run that does not end
])
def test_an_engine_that_cannot_be_asked_is_the_fault_atlas_and_never_an_error(tmp_path, monkeypatch, script, timeout):
    """No rule raises: the design gets the one line, and a later check asks the engine again."""
    story = build(tmp_path / "book")
    answering(tmp_path, monkeypatch, script or "exit 0")
    if script is None:
        monkeypatch.setattr(engine, "HARITA", tmp_path / "none")
    monkeypatch.setattr(engine, "TIMEOUT", timeout)
    assert engine.countries("an install") is None and not (engine.ask(1, 2, 3, 4) or {}).get("within")
    found = rules.run("map-design", story)
    assert [fault.rule for fault in found.faults] == ["atlas"] and "`npm ci` installs it" in found.lines[0]
    # A failed answer is not kept, by the reader or by the rules: the engine answers again with the same install
    # and no file of the story changed, and the line goes with no restart.
    answering(tmp_path, monkeypatch, """echo '{"names": ["Germany", "Poland"], "joined": {}}'""")
    # the engine that answers has its minute again: on a busy machine a shell takes more than the fifth of a
    # second that the run without an end was given
    monkeypatch.setattr(engine, "TIMEOUT", 60)
    assert engine.countries("an install").names == {"Germany", "Poland"}
    assert rules.run("map-design", story).lines == []


def test_every_rule_of_the_spec_has_a_case():
    ids = [f"F{n}" for n in (1, 2, 3, 4, 5, 11)] + [f"O{n}" for n in range(1, 34)] + [f"P{n}" for n in range(1, 8)]
    ids += ["L1", "L2"] + [f"N{n}" for n in range(1, 7)] + [f"M{n}" for n in range(1, 12)]
    ids += [f"S{n}" for n in range(1, 11)] + [f"B{n}" for n in range(1, 7)]
    elsewhere = {
        "O10": "dropped: it refuses right data (the design's review, B1)",
        "O16": "test_a_bot_wall_is_no_page",
        "O20": "in CASES",
        "N2": "a note, since it refuses right names: test_a_name_a_claim_names_earlier_is_a_note",
        "B6": "no line of its own: test_the_count_of_a_section_is_held_by_p1_and_b4",
    }
    assert sorted(set(ids) - {case[0] for case in CASES} - set(elsewhere)) == []


def test_a_bot_wall_is_no_page():
    """O16: a short page with the mark of a bot check is refused, and an article that names the word is not."""
    assert bot_wall("Making sure you are not a bot. Protected by Anubis.") == "Anubis"
    assert bot_wall("Anubis is the god of the dead. " * 100) is None
    assert bot_wall("The battle of Tannenberg.") is None


def test_the_overseer_gets_every_claim_that_wikipedia_alone_gives(tmp_path):
    """L3: with or without `thin`."""
    change = put(".plan/research/020.yaml", "claims", 2, "thin", DROP)
    assert [claim["claim"] for claim in wikipedia_alone(build(tmp_path))] == ["020.3"]
    (tmp_path / "bare").mkdir()
    assert [(claim["claim"], claim["thin"]) for claim in wikipedia_alone(build(tmp_path / "bare", change))] == [
        ("020.3", None)
    ]


def test_a_fault_of_one_form_hides_no_rule_of_the_others(tmp_path):
    """F9, F6: a page with a fault of its own, and the rules across files still speak for the pages that stand."""
    story = build(
        tmp_path,
        both(
            put(f"{P020}/pages.yaml", 3, "title", 7),
            put(f"{P020}/pages.yaml", 0, "battles", 0, "phases", False),
            put(f"{P020}/pages.yaml", 4, "when", "1914-10-02"),
        ),
    )
    found = rules.run("page-list", story, section="020")
    assert sorted({fault.rule for fault in found.faults}) == ["F1", "P3", "P6"]
    assert not any(fault.rule == "P1" for fault in found.faults), "an entry with a fault is not called missing"


def test_a_ruling_lets_a_battle_go_on(tmp_path):
    """O24 with a ruling `keep-phases`; B4 with a ruling `fewer-phases` (test 6 of the spec)."""
    keep = put(
        RULINGS, "battles", [{"battle": "tannenberg-1914", "ruling": "keep-phases", "reason": "The owner asks."}]
    )
    story = build(tmp_path, both(put(SOURCES, "battles", "tannenberg-1914", "positions", False), keep))
    assert rules.run("rulings", story).lines == []
    fewer = put(
        RULINGS, "battles", [{"battle": "tannenberg-1914", "ruling": "fewer-phases", "pages": 1, "reason": "x"}]
    )
    (tmp_path / "fewer").mkdir()
    story = build(
        tmp_path / "fewer",
        both(put(BRIEF, "sections", 1, "battles", 0, "phase_pages", 2), put(BRIEF, "sections", 1, "pages", 6), fewer),
    )
    assert rules.run("battle-plan", story, **B020).lines == []
    assert rules.run("rulings", story).lines == []


def test_the_lines_that_may_be_asked_name_their_owner(tmp_path):
    """The road of a fault: P3, P5 and P6 go to the overseer, N3 to the names, M2, M4 and M5 to the map architect,
    B4 to the overseer, S4 to the overseer for a ruling, and S6 to the section coordinator for the box of a card
    that is the battle coordinator's, each with a key an ask can name."""
    change = both(
        put(f"{P020}/pages.yaml", 0, "battles", 0, "phases", False),
        put(f"{P020}/map.yaml", "the-lakes", "markers", "allenstein", "name", "Vigneulles"),
        put(f"{P020}/map.yaml", "after", "tally", DROP),
        put(f"{P020}/map.yaml", "the-end", "bbox", [9.0, 53.0, 21.0, 54.5]),
        put(BRIEF, "sections", 1, "battles", 0, "phase_pages", 2),
        put(RULINGS, "thin-claims", []),
        put("shared/battles/tannenberg-1914/battle.yaml", "lnglat", [25.0, 54.0]),
    )
    story = build(tmp_path, change)
    asked = {
        fault.rule: (fault.ask, fault.key)
        for name, params in (("plan", S020), ("battle-plan", B020))
        for fault in rules.run(name, story, **params).faults
        if fault.ask
    }
    assert asked == {
        "P3": ("overseer", "P3 tannenberg-1914"),
        "N3": ("names", "N3 Vigneulles"),
        "M4": ("map-architect", "M4 the-end"),
        "M5": ("map-architect", "M5 after"),
        # the box of `the-end`, wide enough for M4, shows Germany's rough shape, and the page does not list it
        "M7": ("zone-planner", "M7 germany-1914 the-end"),
        "B4": ("overseer", "B4 tannenberg-1914"),
        "S4": ("overseer", "S4 020.3"),
        "S6": ("section-coordinator", "S6 tannenberg-1914"),
    }
    # the card of a battle with a card alone and its box are both the section coordinator's: no ask
    (tmp_path / "alone").mkdir()
    alone = build(tmp_path / "alone", put("shared/battles/lakes-1914/battle.yaml", "lnglat", [25.0, 54.0]))
    assert [(fault.rule, fault.ask) for fault in rules.run("plan", alone, **S020).faults] == [("S6", None)]
    assert sorted(rules.run("plan", story, **S020).asked) == ["map-architect", "names", "overseer", "zone-planner"]
    # a role a line names has an answer task only where story.asks lists it for the validation
    assert set(rules.run("plan", story, **S020).asked) <= set(ASKED["plan"])


def m7(story, section="020"):
    """The lines of M7 for a section: {page: (zone, role, line)}."""
    found = rules.run("plan", story, section=section)
    assert [fault.rule for fault in found.faults if fault.rule != "M7"] == [], found.lines
    assert all(fault.key == f"M7 {fault.key.split()[1]} {fault.key.split()[2]}" for fault in found.faults)
    return {fault.key.split()[2]: (fault.key.split()[1], fault.ask, fault.line) for fault in found.faults}


def made(tmp_path, name, *changes):
    (tmp_path / name).mkdir()
    return build(tmp_path / name, both(*changes))


IN_FRAME = put(*GERMANY_LINE, island(*FRAME))


def test_a_page_is_asked_for_each_zone_with_land_in_its_frame(tmp_path):
    """M7: a zone that stands on the page's day and has land in its frame is asked of each page that does not
    list it. The line goes to the zone planner where the shape is its rough one, to the map architect where a
    drawing gives it, and to the map architect, in other words, where the design does not give the zone to the
    page: listing it there would break C48."""
    rough = m7(made(tmp_path, "rough", IN_FRAME))
    assert {page: got[:2] for page, got in rough.items()} == {
        page: ("germany-1914", "zone-planner") for page in ("the-lakes", "after", "the-end")
    }
    assert "an ask to the zone planner where its land does not reach the frame" in rough["after"][2]
    assert "its rough shape (a guess) holds 100.0% of a laptop, bare, for the page `after`" in rough["after"][2]

    drawn = m7(made(tmp_path, "drawn", with_file("shared/zones/germany-1914.geojson", drawing(*FRAME))))
    assert {got[:2] for got in drawn.values()} == {("germany-1914", "map-architect")} and len(drawn) == 3
    assert "under `bare` with the reason, or an ask to the map architect where it does not stand on that day: " in (
        drawn["after"][2]
    )
    assert "it stands on 1914-09-10 and holds 100.0% of a laptop, bare, for the page `after`" in drawn["after"][2]

    kept = made(tmp_path, "kept", IN_FRAME, put(DESIGN, "zones", 0, "pages", {"020": ["tannenberg"]}))
    assert {page: got[:2] for page, got in m7(kept).items()} == {
        page: ("germany-1914", "map-architect") for page in ("the-lakes", "after", "the-end")
    }
    assert m7(kept)["after"][2] == (
        "map.yaml: `germany-1914` under `bare` with the reason, or an ask to the map architect, who does not give it "
        "to this page: it stands on 1914-09-10 and its rough shape (a guess) holds 100.0% of a laptop, bare, for the "
        "page `after`"
    )
    assert sorted(rules.run("plan", kept, **S020).asked) == ["map-architect"]
    assert rules.run("plan", made(tmp_path, "asked", IN_FRAME), **S020).asked == ["zone-planner"]


def test_a_page_answers_by_its_zones_a_zone_of_the_family_or_bare(tmp_path):
    """M7: the page lists the zone, or another zone of its family, or names a zone of the family under `bare`."""
    later = {**zone("germany-1915", "germany"), "stands": [{"from": "1915"}]}
    later_shape = put(ROUGH, "zones", "germany-1915", {"design": marked(later), "parts": [["russia-1914"]]})
    story = made(
        tmp_path,
        "answers",
        IN_FRAME,
        put(DESIGN, "zones", ADD, later),
        later_shape,
        put(MAP_020, "the-lakes", "zones", ["germany-1914"]),
        put(MAP_020, "after", "zones", ["germany-1915"]),
        put(MAP_020, "the-end", "bare", {"germany-1915": "The page shows the lakes alone."}),
    )
    # `germany-1915` does not stand in 1914, so M2 speaks of the page that lists it, and M7 of none
    found = rules.run("plan", story, **S020)
    assert [fault.rule for fault in found.faults] == ["M2"], found.lines


def test_a_page_is_judged_alone_and_on_its_day(tmp_path):
    """M7: the line of a page is the same whatever the pages beside it list, the first page of a section gets
    one with no page before it, and a zone that does not stand on the page's `when` is not asked. `until` is
    not read: `the-road` tells days to 15 August, and a zone that stands from 12 August is not asked of it."""
    alone = m7(made(tmp_path, "alone", IN_FRAME))
    beside = m7(made(tmp_path, "beside", IN_FRAME, put(MAP_020, "the-lakes", "zones", ["germany-1914"])))
    assert beside == {page: got for page, got in alone.items() if page != "the-lakes"}
    first = m7(made(tmp_path, "first", IN_FRAME), "010")
    assert sorted(first) == ["mobilisation", "the-border"]

    def from_the(day):
        return put(DESIGN, "zones", 0, "stands", [{"from": day}])

    def redrawn(files):
        files[ROUGH]["zones"]["germany-1914"]["design"] = marked(files[DESIGN]["zones"][0])

    def no_zones(files):  # and so no holder either (H1)
        page = files[MAP_020]["tannenberg"]
        page["zones"] = []
        for marker in page["markers"].values():
            marker["holder"] = "none"

    late = made(tmp_path, "late", IN_FRAME, from_the("1914-09-11"), redrawn, no_zones)
    assert sorted(m7(late)) == ["the-end"]
    unlisted = put(f"{P010}/map.yaml", "the-road", "zones", [])
    road = made(tmp_path, "road", IN_FRAME, from_the("1914-08-12"), redrawn, unlisted)
    assert sorted(m7(road, "010")) == ["the-border"]


def test_a_drawing_is_read_before_the_rough_shape(tmp_path):
    """The exact drawing is the last word: where a zone has one, its rough shape is not read. Then a zone with no
    shape at all gets no line."""
    far, near = drawing(10.5, 50.5, 16.0, 59.5), drawing(*FRAME)
    assert m7(made(tmp_path, "far", IN_FRAME, with_file("shared/zones/germany-1914.geojson", far))) == {}
    assert len(m7(made(tmp_path, "near", with_file("shared/zones/germany-1914.geojson", near)))) == 3
    # the story's `zones.yaml` names another outline, the design a zone of the book, and the book has the id
    outline = both(
        with_file("shared/zones/prussia.geojson", near),
        with_file("shared/zones.yaml", "germany-1914: {zone: prussia, name: Germany, family: germany}\n"),
    )
    assert len(m7(made(tmp_path, "outline", outline))) == 3
    shared = made(tmp_path, "shared", put(DESIGN, "zones", 0, "shared", "prussia-1914"))
    book = shared.parent / "shared" / "zones"
    (book / "prussia-1914").mkdir(parents=True)
    (book / "prussia-1914" / "zone.geojson").write_text(near)
    assert len(m7(shared)) == 3
    files = Files(shared)
    assert Shapes(files, files.design().value).of("germany-1914")[1] is False
    assert m7(made(tmp_path, "none", IN_FRAME, put(ROUGH, "zones", "germany-1914", "parts", [["the-oder"]]))) == {}


def test_a_zone_that_is_the_same_as_another_takes_its_shape(tmp_path):
    """A zone with `same_as` has no entry of its own in either file: its shape is the other zone's, the drawing
    where that zone is drawn and else its rough shape."""
    same = {"id": "germany-autumn", "family": "germany", "same_as": "germany-1914", "sections": ["010", "020"]}
    same |= {"years": "1914", "stands": [{"from": "1914-09-01"}]}

    def read(name, *changes):
        story = made(tmp_path, name, put(DESIGN, "zones", ADD, same), *changes)
        assert rules.run("map-design", story).lines == [] and rules.run("rough-zones", story).lines == []
        files = Files(story)
        shape, rough = Shapes(files, files.design().value).of("germany-autumn")
        return tuple(float(edge) for edge in shape.box), rough

    assert read("rough", IN_FRAME) == (FRAME, True)
    assert read("drawn", with_file("shared/zones/germany-1914.geojson", drawing(*FRAME))) == (FRAME, False)


def test_a_zone_with_a_part_that_does_not_close_has_no_shape():
    """M8: half a shape would hide the rest of the zone's land from M7, so a zone one of whose parts is open has
    no rings at all, and the open part has its lines."""
    line = {"basis": "x", "sure": "sure"}
    lines = {"whole": {**line, "points": points(RING)}, "open": {**line, "points": points(RING[:9])}}
    zones = {"germany-1914": {"design": "x", "parts": [["whole"], ["open"]]}}
    read = read_data(Rough, {"lines": lines, "zones": zones}, "rough-zones.yaml")
    assert read.faults == ()
    found, faults = closed(read.value, (10, 50, 30, 60))
    assert found == {} and {fault.rule for fault in faults} == {"M8"} and len(faults) == 2


def test_land_under_a_listed_zone_is_not_bare(tmp_path):
    """M7, cover: a point that a zone the page lists holds counts for no other zone, since the page colours it.
    Russia's shape holds the whole frame and Germany's the same land: a page that lists Russia is asked for
    nothing, and a page that lists neither is asked for both families."""
    covered = made(
        tmp_path,
        "covered",
        IN_FRAME,
        put(ROUGH, "lines", "russia-1914", island(*FRAME)),
        put(MAP_020, "after", "zones", ["russia-1914"]),
    )
    found = rules.run("plan", covered, **S020)
    assert sorted(fault.key for fault in found.faults) == [
        "M7 germany-1914 the-end",
        "M7 germany-1914 the-lakes",
        "M7 russia-1914 the-end",
        "M7 russia-1914 the-lakes",
    ]
    # a patch that holds one point of a screen's grid at most is no land: the rule speaks from 0.2% of a screen
    patch = made(tmp_path, "patch", put(*GERMANY_LINE, island(19.9, 53.9, 19.95, 53.95)))
    assert m7(patch) == {}


def test_a_family_gets_one_line_a_page(tmp_path):
    """M7: two zones of one family with land in the frame give one line, for the first in the design's order."""
    second = zone("germany-east-1914", "germany")
    story = made(
        tmp_path,
        "two",
        IN_FRAME,
        put(DESIGN, "zones", ADD, second),
        put(ROUGH, "lines", "germany-east-1914", island(19.5, 53.2, 20.5, 54.2)),
        put(ROUGH, "zones", "germany-east-1914", {"design": marked(second), "parts": [["germany-east-1914"]]}),
    )
    assert {page: got[0] for page, got in m7(story).items()} == {
        page: "germany-1914" for page in ("the-lakes", "after", "the-end")
    }


def test_a_story_planned_before_the_rule_is_not_asked(tmp_path):
    """No built story is opened again: a story of PLANNED_BEFORE_M7 gets no line of M7, and none for rough zones
    it never had or has in any form."""
    assert PLANNED_BEFORE_M7 == PLANNED_BEFORE_N6
    story = made(tmp_path, "new", IN_FRAME, put(ROUGH, "zones", "russia-1914", DROP))
    assert len(m7(story)) == 3 and len(rules.run("rough-zones", story).faults) == 1
    before = story.with_name("ww1-south-1914-1918")
    shutil.copytree(story, before)
    assert rules.run("plan", before, **S020).lines == [] and rules.run("rough-zones", before).lines == []
    (before / ROUGH).unlink()
    found = rules.run("rough-zones", before)
    assert found.lines == [] and found.unwritten is None


def test_the_lines_of_a_part_close_in_any_order_and_direction(tmp_path):
    """M8: a part is a set of lines joined by their end points alone, so the same lines in any order, each in
    either direction, close into the same ring."""
    ring = RING[:-1]
    cuts = [ring[0:5], ring[4:9], ring[8:13], [*ring[12:], ring[0]]]

    def rings(order, turned):
        lines = {
            f"line-{place}": {"basis": "x", "sure": "sure", "points": cuts[place][:: -1 if place in turned else 1]}
            for place in range(4)
        }
        zones = {"germany-1914": {"design": "x", "parts": [[f"line-{place}" for place in order]]}}
        read = read_data(Rough, {"lines": lines, "zones": zones}, "rough-zones.yaml")
        assert read.faults == ()
        found, faults = closed(read.value, (10, 50, 30, 60))
        assert faults == []
        return found

    first = rings((0, 1, 2, 3), ())
    assert first == {"germany-1914": [[tuple(point) for point in ring]]}
    others = (((3, 1, 0, 2), ()), ((0, 1, 2, 3), (1, 2)), ((2, 0, 3, 1), (0, 3)), ((1, 0, 3, 2), (0, 1, 2, 3)))
    for order, turned in others:
        assert rings(order, turned) == first, (order, turned)


def test_two_zones_that_overlap_are_told_apart_or_laid_over(tmp_path):
    """M9: `over` answers it, zones of one family and zones that share no day are not held, and a zone far
    smaller than the map is held: the grid lies over the smaller zone's own box."""
    overlap = put(ROUGH, "lines", "russia-1914", island(15.0, 50.5, 29.5, 59.5))

    def lines(name, *changes):
        return [fault.rule for fault in rules.run("rough-zones", made(tmp_path, name, *changes)).faults]

    assert lines("overlap", overlap) == ["M9"]
    assert lines("over", overlap, put(ROUGH, "zones", "germany-1914", "over", ["russia-1914"])) == []
    assert lines("under", overlap, put(ROUGH, "zones", "russia-1914", "over", ["germany-1914"])) == []

    def redrawn(files):
        for place, entry in enumerate(files[DESIGN]["zones"]):
            files[ROUGH]["zones"][entry["id"]]["design"] = marked(entry)

    assert lines("family", overlap, put(DESIGN, "zones", 1, "family", "germany"), redrawn) == []
    spans = both(
        put(DESIGN, "zones", 0, "stands", [{"from": "1914", "to": "1914-08-31"}]),
        put(DESIGN, "zones", 1, "stands", [{"from": "1914-09-01"}]),
    )
    assert lines("days", overlap, spans, redrawn) == []
    # a town of 0.02 by 0.02 degree inside Germany: no point of a grid over the map would fall in it
    town = put(ROUGH, "lines", "russia-1914", island(12.0, 55.0, 12.02, 55.02))
    found = rules.run("rough-zones", made(tmp_path, "town", town))
    assert [fault.rule for fault in found.faults] == ["M9"] and "100% of `russia-1914`" in found.lines[0]


SOUTH_STORY = "ww1-south-1914-1918"
# the eight zones that the pages of the South story lacked when its pages were built, by page
EIGHT = {
    "010": {"kolubara": ["montenegro-1914"], "the-drina": ["montenegro-1914"]},
    "030": {"bulgaria-joins": ["italy-1914"], "the-morava": ["austria-hungary-1914"]},
    "040": {"the-great-retreat": ["bulgaria-1914"], "mojkovac": ["italy-1914", "greece-1914"]},
    "050": {"florina": ["albania-1915"]},
}
# what the rule still asks of the story as it stands: three zones the design does not give the page, and two
STANDS = {
    ("war-on-serbia", "italy-1914"),
    ("bulgaria-joins", "albania-1915"),
    ("ovce-pole", "albania-1915"),
    ("the-great-retreat", "italy-1914"),
    ("greece-joins-the-allies", "austria-hungary-occupied-1916"),
}


def test_the_rule_names_the_eight_zones_the_south_story_lacked(tmp_path):
    """M7 on the plan of the South story with its drawings, under a name that is not of PLANNED_BEFORE_M7: the
    plan as it stands gets five lines, and with the eight zones of its late fix taken off again it gets those
    eight too, each on its own page, with no page built."""
    from story.disk import ROOT

    real = ROOT / "content" / SOUTH_STORY
    if not (real / ".plan" / "map-design.yaml").is_file() or not (real / "shared" / "zones").is_dir():
        pytest.skip("the South story is not in content/")

    def asked(name, lacking):
        story = tmp_path / name / "content" / "south"
        shutil.copytree(real / ".plan", story / ".plan")
        shutil.copytree(real / "shared", story / "shared", ignore=shutil.ignore_patterns("battles", "images*"))
        (story.parent / "shared").symlink_to(real.parent / "shared")
        files, got = Files(story), set()
        for section in files.sections():
            file = files.plan_file(section, "map")
            plan = yaml.safe_load(file.read_text())
            for page, zones in lacking.get(section, {}).items():
                assert set(zones) <= set(plan[page]["zones"]), page
                plan[page]["zones"] = [name for name in plan[page]["zones"] if name not in zones]
            file.write_text(dump(plan))
            for fault in plan_rules.no_land_is_left_bare(Files(story), section):
                got.add((fault.key.split()[2], fault.key.split()[1]))
        return got

    assert asked("stands", {}) == STANDS
    lacked = {(page, name) for pages in EIGHT.values() for page, zones in pages.items() for name in zones}
    assert asked("lacked", EIGHT) == STANDS | lacked and len(lacked) == 8


def test_an_introduction_is_held_against_the_names(tmp_path):
    """N6: a word the names write anywhere passes, a `who` cell too, as it passes the build's names check. The
    line may be asked of the names, with a key. A story planned before the rule gets no line."""
    introduces = [f"{P020}/text.yaml", "section", "introduces"]
    named = build(tmp_path, put(*introduces, ["Paul von Hindenburg", "the Eighth Army", "the Germans", "Russia"]))
    assert rules.run("plan", named, **S020).lines == []
    (tmp_path / "new").mkdir()
    story = build(tmp_path / "new", put(*introduces, ["Hindenburg", "the Treaty of London"]))
    assert [(fault.rule, fault.ask, fault.key) for fault in rules.run("plan", story, **S020).faults] == [
        ("N6", "names", "N6 the Treaty of London")
    ]
    assert "ww1-south-1914-1918" in PLANNED_BEFORE_N6 and set(OLD) < set(PLANNED_BEFORE_N6)
    before = story.with_name(PLANNED_BEFORE_N6[-1])
    shutil.copytree(story, before)
    assert rules.run("plan", before, **S020).lines == []


def keyed(found, *wanted):
    """(rule, ask, key) of each fault of the rules named."""
    return [(fault.rule, fault.ask, fault.key) for fault in found.faults if fault.rule in wanted]


def test_n6_gives_the_lines_it_gave_before_it_was_built_on_the_shared_test(tmp_path, monkeypatch):
    """N6 was a loop of its own and now calls the test of N7. The lines below are those of the old loop: on items
    that a sentence's reading would weaken, a quoted word and a full stop inside a name, and on the plans of two
    stories of the new form (READ), neither exempt (tests/n6_pin.json, taken before the change): one with lines
    and one with none."""
    items = ['the "Iron" Duke of Wellington', "Thomas J. Green", "Fort St. George of Madras", "Hindenburg"]
    story = build(tmp_path, put(f"{P020}/text.yaml", "section", "introduces", items))
    assert [(fault.line, fault.key) for fault in rules.run("plan", story, **S020).faults] == [
        (
            "text.yaml: words that names.yaml writes, in place of `Iron`, `Duke`, `Wellington`, for "
            '`the "Iron" Duke of Wellington` under `introduces`',
            'N6 the "Iron" Duke of Wellington',
        ),
        (
            "text.yaml: words that names.yaml writes, in place of `Thomas`, `Green`, for `Thomas J. Green` under "
            "`introduces`",
            "N6 Thomas J. Green",
        ),
        (
            "text.yaml: words that names.yaml writes, in place of `Fort`, `St`, `George`, `Madras`, for "
            "`Fort St. George of Madras` under `introduces`",
            "N6 Fort St. George of Madras",
        ),
    ]
    monkeypatch.setattr(plan_rules, "PLANNED_BEFORE_N6", ())
    pinned = json.loads(Path(__file__).with_name("n6_pin.json").read_text())
    assert {"ww1-east-1917-1918", "ww1-ottoman-1914-1918", "ww1-sea-and-colonies-1914-1918"} <= set(pinned)
    assert pinned[READ[0]] and not pinned[READ[1]]
    for name in READ:
        real, was = BOOK / name, pinned[name]
        if not (real / ".plan" / "names.yaml").is_file():
            continue  # a checkout without the story
        now = {
            section: [
                [fault.line, fault.rule, fault.ask, fault.key]
                for fault in plan_rules.introductions_are_named(Files(real), section)
            ]
            for section in Files(real).sections()
        }
        assert {section: lines for section, lines in now.items() if lines} == was, name


N7_FIELDS = {
    "tells": (put(f"{P020}/pages.yaml", 3, "tells", "The page tells how Congress met."), "pages.yaml: words that "
              "names.yaml writes, in place of `Congress`, in the `tells` of the page `after`"),
    "account": (put(f"{P020}/text.yaml", "pages", "after", "account", "The army waits for Congress."), "text.yaml: "
                "words that names.yaml writes, in place of `Congress`, in the `account` of the page `after`"),
    "opens": (put(f"{P020}/text.yaml", "section", "opens", "The turn comes from Congress."),
              "text.yaml: words that names.yaml writes, in place of `Congress`, in `opens` of `section`"),
    "hands_on": (put(f"{P020}/text.yaml", "section", "hands_on", "The end is left to Congress."),
                 "text.yaml: words that names.yaml writes, in place of `Congress`, in `hands_on` of `section`"),
    "site": (put(f"{P020}/battles.yaml", 1, "site", "East of Congress."), "battles.yaml: words that names.yaml "
             "writes, in place of `Congress`, for the site of the battle `lakes-1914`"),
    "commander": (
        put(f"{P020}/battles.yaml", 1, "sides", 0, "commanders", ["Paul von Hindenburg", "Sturdee Congress"]),
        "battles.yaml: words that names.yaml writes, in place of `Sturdee Congress`, for the commander `Sturdee "
        "Congress` of the battle `lakes-1914`",
    ),
    "commander of a force": (
        put(f"{P020}/battles.yaml", 1, "sides", 2, "forces", 0, "commanders", ["Congress"]),
        "battles.yaml: words that names.yaml writes, in place of `Congress`, for the commander `Congress` of the "
        "battle `lakes-1914`",
    ),
}


@pytest.mark.parametrize("field", N7_FIELDS)
def test_a_word_of_a_sections_plan_that_the_names_do_not_write(tmp_path, field):
    """N7, a case for each field it reads: one line, which may be asked of the names, with the word as its key."""
    change, line = N7_FIELDS[field]
    story = build(tmp_path, change)
    found = rules.run("plan", story, **S020)
    run = "Sturdee Congress" if field == "commander" else "Congress"
    assert [fault.line for fault in found.faults if fault.rule == "N7"] == [line]
    assert keyed(found, "N7") == [("N7", "names", f"N7 {run}")]
    assert not keyed(rules.run("battle-plan", story, **B020), "N8")


def test_two_fields_with_one_word_give_two_lines_and_one_key(tmp_path):
    """One ask of a section covers every field that writes the word: story.asks groups the lines by their key."""
    found = rules.run("plan", build(tmp_path, both(N7_FIELDS["tells"][0], N7_FIELDS["account"][0])), **S020)
    assert [fault.line for fault in found.faults] == [N7_FIELDS["tells"][1], N7_FIELDS["account"][1]]
    assert keyed(found, "N7") == [("N7", "names", "N7 Congress")] * 2


def test_the_fields_no_writer_tells_from_are_not_held_to_the_names(tmp_path):
    """What N7 and N8 leave alone: titles and card labels in title case, citations, what is left out, the words of
    the map, which N3 holds to a whole form, the figures, which name their author by rule, and the parts of a
    battle plan that the generator and the auditor read."""
    plan = BATTLE
    story = build(
        tmp_path,
        both(
            put(f"{P020}/pages.yaml", 3, "title", "Zorblax Day"),
            put(f"{P020}/pages.yaml", 1, "title", "Zorblax Ring"),
            put(f"{P020}/text.yaml", "pages", "after", "disputes", [{"claim": "020.3", "how": "Zorblax gives it."}]),
            put(f"{P020}/text.yaml", "pages", "after", "sources", ["Zorblax, The War, 1920"]),
            put(f"{P020}/text.yaml", "pages", "after", "passages", ["Zorblax 1.2"]),
            put(f"{P020}/text.yaml", "pages", "after", "files", 0, "read", "The Zorblax Chapter"),
            put(f"{P020}/text.yaml", "section", "left_out", [{"event": "Zorblax fell.", "why": "Zorblax is far."}]),
            put(f"{P020}/text.yaml", "pages", "after", "images", [{"name": "zorblax", "shows": "Zorblax Castle."}]),
            put(MAP_020, "tannenberg", "markers", "tannenberg", "what", "The village of Zorblax."),
            put(MAP_020, "tannenberg", "markers", "tannenberg", "note", "Zorblax names it."),
            put(MAP_020, "tannenberg", "routes", 0, "why", "Zorblax gives no road."),
            put(MAP_020, "tannenberg", "routes", 0, "passage", "Zorblax 3.4"),
            put(f"{P020}/battles.yaml", 1, "name", "The Zorblax Lakes"),
            put(f"{P020}/battles.yaml", 1, "outcome", "A Zorblax victory."),
            put(plan, "name", "Zorblax"),
            put(plan, "ground", "field", "The Zorblax woods."),
            put(plan, "sources", 0, "gives", "Both sides, by Zorblax."),
            put(plan, "phases", 0, "title", "The Zorblax Ring"),
            put(plan, "phases", 0, "moves", 1, "why", "From Zorblax."),
            put(plan, "card", "outcome", "A Zorblax victory."),
        ),
    )
    assert not keyed(rules.run("plan", story, **S020), "N7", "N8", "raised")
    assert not keyed(rules.run("battle-plan", story, **B020), "N7", "N8", "raised")
    assert not keyed(rules.run("names", story), "N9", "raised")


N8_FIELDS = {
    "tells": (put(f"{P020}/pages.yaml", 1, "tells", "The page tells how Sazli fell."), "pages.yaml, a phase page: "
              "words that names.yaml writes, in place of `Sazli`, in the `tells` of the page `tannenberg-the-ring`"),
    "prelude": (put(BATTLE, "prelude", "The ring closes on Sazli, after two days of marches."),
                "battles/tannenberg-1914.yaml: words that names.yaml writes, in place of `Sazli`, in `prelude`"),
    "opens": (put(BATTLE, "phases", 0, "opens", "On 28 August at Sazli."), "battles/tannenberg-1914.yaml: words that "
              "names.yaml writes, in place of `Sazli`, in the `opens` of the phase `tannenberg-the-ring`"),
    "decides": (put(BATTLE, "phases", 0, "decides", "The ring closes at Sazli."), "battles/tannenberg-1914.yaml: "
                "words that names.yaml writes, in place of `Sazli`, in the `decides` of the phase "
                "`tannenberg-the-ring`"),
    "does": (put(BATTLE, "phases", 0, "moves", 1, "does", "The army falls back on Sazli."),
             "battles/tannenberg-1914.yaml: words that names.yaml writes, in place of `Sazli`, in the `does` of the "
             "unit `second-army` of the phase `tannenberg-the-ring`"),
}


@pytest.mark.parametrize("field", N8_FIELDS)
def test_a_word_of_a_battle_plan_that_the_names_do_not_write(tmp_path, field):
    """N8, a case for each field it reads. A word of a phase page is the battle's line and not the section's."""
    change, line = N8_FIELDS[field]
    story = build(tmp_path, change)
    found = rules.run("battle-plan", story, **B020)
    assert [fault.line for fault in found.faults] == [line]
    assert keyed(found, "N8") == [("N8", "names", "N8 Sazli")]
    assert rules.run("plan", story, **S020).lines == []


def test_the_first_word_of_a_sentence_is_held_by_the_words_around_it(tmp_path):
    """A first word passes where a claim of the story or the prose of the section writes it in lower case. Where
    nothing does, the line says that the word opens a sentence: it may be a name or a common word, which no code
    can tell apart, and the ask stays open to its writer."""
    account = [f"{P020}/text.yaml", "pages", "after", "account"]
    # "prisoners" is in the claim 020.3, "page" in each `tells`, and "Marching" ends as a common word does
    story = build(tmp_path, put(*account, "Prisoners were taken. Page after page. Marching went on."))
    assert rules.run("plan", story, **S020).lines == []
    (tmp_path / "new").mkdir()
    story = build(tmp_path / "new", put(*account, "Explain why the army waits. Congress votes for war."))
    found = rules.run("plan", story, **S020)
    assert found.lines == [
        f"text.yaml: `{word}` opens a sentence in the `account` of the page `after`, and no claim or plan text "
        "writes it in lower case: a word that names.yaml writes, or another first word"
        for word in ("Explain", "Congress")
    ]
    assert keyed(found, "N7") == [("N7", "names", "N7 Explain"), ("N7", "names", "N7 Congress")]
    # a phase's field is held by the prose of its section too: "what" is in each `tells` of the section
    (tmp_path / "phase").mkdir()
    story = build(tmp_path / "phase", put(BATTLE, "phases", 0, "decides", "What the ring holds. Howitzers fire."))
    assert rules.run("battle-plan", story, **B020).lines == [
        "battles/tannenberg-1914.yaml: `Howitzers` opens a sentence in the `decides` of the phase "
        "`tannenberg-the-ring`, and no claim or plan text writes it in lower case: a word that names.yaml writes, "
        "or another first word"
    ]


HOUSE = "The House of Representatives voted for the reserves."
N9_FIX = "an entry, a line under `rules`, or the word under `no_names`"


def says(number, text):
    return put(".plan/research/020.yaml", "claims", number, "says", text)


def test_a_word_of_a_claim_that_the_names_do_not_write(tmp_path):
    """N9: the names agent gets the word of a claim in its own validation, before a plan writes it. The line names
    the first claim that says the word and counts the others, is no ask, and goes once the names write the word."""
    story = build(tmp_path, both(says(1, HOUSE), says(2, "Wikipedia gives 92,000. Hence the House sat.")))
    found = rules.run("names", story)
    assert found.lines == [
        f"names.yaml: no word writes `House`, which the claim 020.2 and 1 more say: {N9_FIX}",
        f"names.yaml: no word writes `Representatives`, which the claim 020.2 says: {N9_FIX}",
        f"names.yaml: `Wikipedia` opens a sentence of the claim 020.3, and no claim writes it in lower case: {N9_FIX}",
        f"names.yaml: `Hence` opens a sentence of the claim 020.3, and no claim writes it in lower case: {N9_FIX}",
    ]
    assert keyed(found, "N9") == [("N9", None, None)] * 4
    # the plan does not write the words, so its validation has no line: the fault is the names' alone
    assert rules.run("plan", story, **S020).lines == []
    names = story / NAMES
    data = yaml.safe_load(names.read_text())
    data["rules"].append("The lower house of the parliament is the House of Representatives.")
    data["no_names"] = ["Wikipedia", "Hence"]
    names.write_text(dump(data))
    assert rules.run("names", story).lines == []
    # a run with a word that is not spared stands whole
    data["no_names"] = ["Hence"]
    names.write_text(dump(data))
    assert [line.split("`")[1] for line in rules.run("names", story).lines] == ["Wikipedia"]


def test_a_word_of_no_names_is_no_word_of_the_names(tmp_path):
    """`no_names` excuses a word of a claim before N9 and nowhere else: it is no part of names.md, so a plan and
    a text that write the word are refused as before."""
    from story import markdown

    def change(files):
        says(2, "Wikipedia gives 92,000.")(files)
        files[NAMES]["no_names"] = ["Wikipedia"]
        files[f"{P020}/text.yaml"]["pages"]["after"]["account"] = "The army reads Wikipedia."

    story = build(tmp_path, change)
    assert rules.run("names", story).lines == []
    assert "Wikipedia" not in markdown.names(story)
    assert keyed(rules.run("plan", story, **S020), "N7") == [("N7", "names", "N7 Wikipedia")]
    # a list that is no list of texts is a line of the form
    (story / NAMES).write_text((story / NAMES).read_text().replace("- Wikipedia", "- 7"))
    assert [fault.rule for fault in rules.run("names", story).faults] == ["F1"]


def test_the_stories_planned_before_n7_are_these_and_each_would_get_a_line(tmp_path, monkeypatch):
    """The cap of the exempt tuple. A story is on it only because it is built and would get a line that nobody of
    `build` could answer: an added story has a text for every page of its plan, and gets a line of N7 once it is
    not exempt, which two of the three added are read for. One that gets none is exempt for nothing and comes off.
    A story planned from now on is not added: it gets every line."""
    added = ("ww1-east-1917-1918", "ww1-ottoman-1914-1918", "ww1-sea-and-colonies-1914-1918")
    assert PLANNED_BEFORE_N7 == (*PLANNED_BEFORE_N6, *added) and len(set(PLANNED_BEFORE_N7)) == 19
    assert set(PLANNED_BEFORE_N6) == {*OLD, "alexander-the-great", "joan-of-arc", "napoleonic-wars",
                                      "ww1-south-1914-1918"}
    # a story of the tuple gets no line of the three rules
    change = both(N7_FIELDS["tells"][0], N8_FIELDS["opens"][0], says(1, HOUSE))
    story = build(tmp_path, change).rename(tmp_path / "content" / added[0])
    for found in every(story).values():
        assert not keyed(found, "N7", "N8", "N9"), found.name
    (tmp_path / "new").mkdir()
    lines = [keyed(found, "N7", "N8", "N9") for found in every(build(tmp_path / "new", change)).values()]
    assert sorted(rule for found in lines for rule, _, _ in found) == ["N7", "N8", "N9", "N9"]
    monkeypatch.setattr(plan_rules, "PLANNED_BEFORE_N7", ())
    for name in (added[0], added[2]):  # the story other tests read too, and one more
        real = BOOK / name
        if not (real / ".plan" / "names.yaml").is_file():
            continue  # a checkout without the story
        files = Files(real)
        for section in files.sections():
            folder = real / "pages" / files.folder(section).name
            for page in files.pages(section).value.pages:
                (text,) = folder.glob(f"[0-9][0-9][0-9]-{page.id}/text/en.md")
                assert text.read_text().strip(), text
        assert any(list(plan_rules.words_are_named(Files(real), section)) for section in files.sections()), name


def test_the_two_plans_give_lines_on_different_things(tmp_path):
    """A fault of a phase page is the battle's line and not the section's; a fault of the section's page the
    other way. And the section's plan stands before its battle plans are written."""
    story = build(tmp_path, both(put(f"{P020}/pages.yaml", 1, "title", ""), put(f"{P020}/pages.yaml", 3, "date", "")))
    assert rules.run("plan", story, **S020).lines == ["pages.yaml: `date` that is not blank for the page `after`"]
    assert rules.run("battle-plan", story, **B020).lines == [
        "pages.yaml, a phase page: `title` that is not blank for the page `tannenberg-the-ring`"
    ]
    (tmp_path / "early").mkdir()
    early = build(
        tmp_path / "early",
        both(without(BATTLE, "shared/battles/tannenberg-1914/battle.yaml"), put(f"{P020}/pages.yaml", 1, DROP)),
    )
    assert rules.run("plan", early, **S020).lines == []
    # a battle plan that is not written is a line of its own validation, which its coordinator may ask on (B7)
    assert [fault.rule for fault in rules.run("battle-plan", early, **B020).faults] == ["B7"]


def test_a_file_that_is_not_written_gives_no_line(tmp_path):
    story = build(tmp_path, without(BRIEF, RULINGS, ".plan/rules.md", NAMES), slices=False)
    for name in ("brief", "rules", "names", "source-map"):
        found = rules.run(name, story)
        assert found.faults == () and found.unwritten, name
    # a story has no rulings until its first: the file reads as an empty one
    found = rules.run("rulings", story)
    assert found.faults == () and found.unwritten is None


def test_the_phases_are_judged_before_the_first_ruling(tmp_path):
    """O24 speaks while `rulings.yaml` is not written: a missing file is an empty set of rulings."""
    story = build(tmp_path, both(put(SOURCES, "battles", "tannenberg-1914", "positions", False), without(RULINGS)))
    assert not (story / RULINGS).exists()
    (line,) = rules.run("rulings", story).faults
    assert line.rule == "O24" and "for the battle `tannenberg-1914`" in line.line
    (tmp_path / "whole").mkdir()
    assert rules.run("rulings", build(tmp_path / "whole", without(RULINGS))).lines == []


def test_a_name_a_claim_names_earlier_is_a_note(tmp_path):
    """N2 fails nothing: on the built stories it refused right names. It is a note of the names, and it reads a
    whole form alone, never a part of another entry's form."""
    story = build(tmp_path, put(NAMES, "places", 2, "claim", "020.1"))
    found = rules.run("names", story)
    note = "names.yaml: the claim 010.1, of a section before its `claim` 020.1, may name `Berlin` of `places` first, "
    assert found.faults == () and found.notes == (note + "by `Berlin`",)
    assert rules.run("names", build(tmp_path, None)).notes == ()

    def inside(files):
        # `Berlin` stands in 010.1 only inside the longer form of another place
        files[NAMES]["places"][2]["claim"] = "020.1"
        files[NAMES]["places"].append({"name": "Berlin Palace", "today": "Berlin", "years": "whole story"})
        claim = files[".plan/research/010.yaml"]["claims"][0]
        claim["says"] = "Germany mobilised at the Berlin Palace on 1 August 1914."

    assert rules.run("names", build(tmp_path, inside)).notes == ()


def test_the_count_of_a_section_is_held_by_p1_and_b4(tmp_path):
    """The spec's B6 is no line: a section's plan holds the brief's `pages` where its own pages are the brief's
    less the phase pages (P1), each battle plan has the phases the brief or a ruling gives it (B4), and a battle's
    phase pages are its phases (story.battleplan). Each says its line to the agent that wrote the pages, and the
    battle coordinator never gets the section coordinator's."""
    from story.battleplan import BattlePlan
    from story.pagelists import PageLists

    def counts(story):
        pages = yaml.safe_load((story / P020 / "pages.yaml").read_text())
        slice = yaml.safe_load((story / ".plan/brief/020.yaml").read_text())
        return len(pages), slice["pages"]

    def phases(story):
        lists = PageLists(story)
        return BattlePlan(story, lists.of("020"), "tannenberg-1914").lacks([], {"020.1", "020.2", "020.3"}, {})

    said = "its `phases`, a phase for each phase page of pages.yaml in their order, and no others"
    story = build(tmp_path)
    assert counts(story) == (5, 5) and said not in phases(story)
    assert rules.run("plan", story, **S020).lines == [] == rules.run("battle-plan", story, **B020).lines

    # a page of its own that the section coordinator dropped: P1, to it, and no line to the battle coordinator
    story = build(tmp_path, put(f"{P020}/pages.yaml", 3, DROP))
    assert [fault.rule for fault in rules.run("plan", story, **S020).faults] == ["P1"]
    assert rules.run("battle-plan", story, **B020).lines == [] and said not in phases(story)

    # a phase page that the battle coordinator dropped: its own task's line, and none to the section coordinator
    story = build(tmp_path, put(f"{P020}/pages.yaml", 1, DROP))
    assert rules.run("plan", story, **S020).lines == [] and said in phases(story)

    # a ruling `fewer-phases` takes a phase page off: the count is the brief's less that page, and nothing speaks
    fewer = [{"battle": "tannenberg-1914", "ruling": "fewer-phases", "pages": 1, "reason": "One phase."}]
    more = both(
        put(BRIEF, "sections", 1, "battles", 0, "phase_pages", 2),
        put(BRIEF, "sections", 1, "pages", 6),
        swap(MD, "**Pages:** 5", "**Pages:** 6"),
    )
    story = build(tmp_path, both(more, put(RULINGS, "battles", fewer)))
    assert counts(story) == (5, 6) and said not in phases(story)
    assert rules.run("plan", story, **S020).lines == [] == rules.run("battle-plan", story, **B020).lines
    # without the ruling the battle plan is a phase short, and B4 says so to the battle coordinator
    assert [fault.rule for fault in rules.run("battle-plan", build(tmp_path, more), **B020).faults] == ["B4"]


def test_a_ruling_of_fewer_phases_without_its_pages_raises_nothing(tmp_path):
    """A `fewer-phases` ruling without `pages` is the overseer's fault (O25). The battle plan's validation gives
    no line of a rule that raised, and no line of its own on the count it cannot know."""
    ruling = [{"battle": "tannenberg-1914", "ruling": "fewer-phases", "reason": "One."}]
    change = both(
        put(BRIEF, "sections", 1, "battles", 0, "phase_pages", 2),
        put(BRIEF, "sections", 1, "pages", 6),
        put(RULINGS, "battles", ruling),
    )
    story = build(tmp_path, change)
    assert rules.run("battle-plan", story, **B020).lines == []
    (line,) = rules.run("rulings", story).faults
    assert line.rule == "O25" and "`pages`, the phase pages it keeps, from 1 to 4" in line.line


def test_a_figure_without_a_number_needs_no_author(tmp_path):
    """S4 asks for an author only where the text holds a number."""
    story = build(tmp_path, put(*SIDE, "strength", "Elements of five divisions"))
    assert not [fault for fault in rules.run("plan", story, **S020).faults if "the author" in fault.line]
    story = build(tmp_path, put(*SIDE, "strength", "Elements of 5 divisions"))
    (line,) = [fault for fault in rules.run("plan", story, **S020).faults if "the author" in fault.line]
    assert "`12,000 (Showalter)`, or before a colon, `Showalter: 12,000`" in line.line


def test_an_answer_is_kept_until_a_file_it_read_changes(tmp_path, monkeypatch):
    """story.rules.run gives the answer it kept while no file the validation read has changed, and judges anew a
    file that was rewritten, a file that came, and a folder that gained a file."""
    story = build(tmp_path)
    judged, original = [], rules.judged
    monkeypatch.setattr(rules, "judged", lambda chosen, *rest: judged.append(chosen.name) or original(chosen, *rest))
    first = rules.run("plan", story, **S020)
    assert rules.run("plan", story, **S020) is first and judged == ["plan"]
    # a file of another section that the rules read across sections, rewritten with the same length
    file = story / P010 / "text.yaml"
    file.write_text(file.read_text().replace("the-order", "army-road"))
    again = rules.run("plan", story, **S020)
    assert judged == ["plan", "plan"] and any("no image named `army-road`" in line for line in again.lines)
    # an asks file that comes, and a ground file that goes
    assert rules.run("battle-plan", story, **B020) is rules.run("battle-plan", story, **B020)
    (story / P020 / "battles" / "tannenberg-1914-ground.geojson").unlink()
    assert [fault.rule for fault in rules.run("battle-plan", story, **B020).faults] == ["B3"]
    # with the switch off every call judges
    monkeypatch.setenv("HISTORY_RULES_MEMO", "0")
    count = len(judged)
    rules.run("plan", story, **S020), rules.run("plan", story, **S020)
    assert len(judged) == count + 2


def test_a_story_of_the_old_form_is_not_judged(tmp_path):
    """A brief without `form` is of the old form for the stories named, and a fault (O13) for every other."""
    story = build(tmp_path, put(BRIEF, "form", DROP))
    assert not old_form(story) and any(fault.rule == "O13" for fault in rules.run("brief", story).faults)
    old = story.with_name(OLD[0])
    shutil.copytree(story, old)
    assert old_form(old) and rules.run("brief", old).faults == () and rules.run("brief", old, even_old=True).faults
    brief = old / ".plan" / "brief.yaml"
    brief.write_text("form: 2\n" + brief.read_text())
    assert not old_form(old)


def lines_of(story, *ids):
    """The lines of the source map's validation that are of the rules named."""
    return [fault.line for fault in rules.run("source-map", story).faults if fault.rule in ids]


def test_a_month_and_a_day_of_one_month_need_no_point(tmp_path):
    """O29 (a): two dates differ only as far as both give the date."""
    last = (SOURCES, "dates", "020", "last", "sources")
    month = {"file": "Tannenberg.wiki", "when": "1914-08", "quote": "from 26 to 30 August 1914"}
    change = both(put(*last, ADD, {**month, "when": "1914-09"}), put(*FIRST_020[:-1], ADD, month))
    assert rules.run("source-map", build(tmp_path, change)).lines == []
    # a day of another month is another date
    story = build(tmp_path, put(*last, 0, "when", "1914-10-01"))
    (line,) = lines_of(story, "O29")
    assert "a point `020-last`" in line
    assert "`book.txt` gives 1914-10-01 and the brief's `last` is 1914-09-13" in line


def test_a_day_that_wikipedia_alone_gives_needs_a_point(tmp_path):
    """O29 (b), and where it is silent: a date of the brief without a day, and a section on Wikipedia alone."""
    article = {"file": "Tannenberg.wiki", "when": "1914-08-26", "quote": "from 26 to 30 August 1914"}
    alone = put(*FIRST_020[:-1], [article])
    assert lines_of(build(tmp_path, alone), "O29") == [
        (
            "sources.yaml: a point `020-first` under `against-the-brief`, since no source that is not wikipedia gives "
            "the day of the brief's `first`, 1914-08-26, for the section 020"
        )
    ]
    # a book that names the month alone does not give the day
    month = both(alone, put(*FIRST_020[:-1], ADD, {**article, "file": "book.txt", "when": "1914-08", "quote": QUOTE}))
    assert len(lines_of(build(tmp_path, month), "O29")) == 1
    # the brief's `last` of 020 is a month, and the article alone gives it
    assert rules.run("source-map", build(tmp_path)).lines == []
    thin = both(alone, put(SOURCES, "coverage", "020", ["wikipedia"]), put(SOURCES, "read", "020", ["Tannenberg.wiki"]))
    assert rules.run("source-map", build(tmp_path, thin)).lines == []


def test_sources_that_differ_always_give_a_point(tmp_path):
    """O29 (a): the brief has the day of one source and another source gives another day, so the overseer picks."""
    other = {"file": "Tannenberg.wiki", "when": "1914-08-27", "quote": "from 26 to 30 August 1914"}
    story = build(tmp_path, put(*FIRST_020[:-1], ADD, other))
    assert lines_of(story, "O29") == [
        (
            "sources.yaml: a point `020-first` under `against-the-brief`, since `Tannenberg.wiki` gives 1914-08-27 and "
            "the brief's `first` is 1914-08-26, for the section 020"
        )
    ]


def test_a_point_of_the_other_end_does_not_answer(tmp_path):
    """O29: the point's id is its tie to the date, so `020-last` says nothing of the `first` of 020."""
    other = put(*FIRST_020, "when", "1914-08-27")
    point = {"id": "020-last", "section": "020", "says": "The book ends the section later."}
    (line,) = lines_of(build(tmp_path, both(other, put(SOURCES, "against-the-brief", ADD, point))), "O29")
    assert "a point `020-first`" in line
    point = {**point, "id": "020-first"}
    assert lines_of(build(tmp_path, both(other, put(SOURCES, "against-the-brief", ADD, point))), "O29") == []


def test_a_year_and_a_year_before_christ_are_read_as_dates(tmp_path):
    """O29: a brief that gives a year is held to the year alone, and a year BC is before the same year AD."""
    year = put(BRIEF, "sections", 1, "first", "1914")
    assert rules.run("source-map", build(tmp_path, year)).lines == []
    (line,) = lines_of(build(tmp_path, both(year, put(*FIRST_020, "when", "1915-08-26"))), "O29")
    assert "`book.txt` gives 1915-08-26 and the brief's `first` is 1914" in line
    first = (SOURCES, "dates", "010", "first", "sources", 0, "when")
    old = put(BRIEF, "sections", 0, "first", "-0335")
    assert lines_of(build(tmp_path, both(old, put(*first, "-0335-10"))), "O29") == []
    (line,) = lines_of(build(tmp_path, both(old, put(*first, "0335"))), "O29")
    assert "`book.txt` gives 0335 and the brief's `first` is -0335" in line


def test_a_source_of_no_known_kind_gets_its_own_line_alone(tmp_path):
    """O29 (b) waits for the kind: the Kind cell has its line (O18), and no point is asked on a kind not read."""
    month = put(*FIRST_020, "when", "1914-08")
    assert [fault.rule for fault in rules.run("source-map", build(tmp_path, month)).faults] == ["O29"]
    change = both(month, swap(SOURCES_MD, "| scholarly | all", "| a book | all"))
    assert [fault.rule for fault in rules.run("source-map", build(tmp_path, change)).faults] == ["O18"]


QUOTE = "The battle opened on 26 August"
RAUCHENSTEINER = "e-book.fwf.ac.at-api-object-o-539-download.txt"
FALLS = "archive.org-stream-military-operations-macedonia-vol-1-WebPage-djvu.txt.txt"
EDMONDS = "archive.org-stream-mil-ops-italy-edmonds-MilOpsItalyEdmonds-djvu.txt.txt"
KOLUBARA, ISONZO = "Battle_of_Kolubara.wiki", "Fifth_Battle_of_the_Isonzo.wiki"
# The two dates of the story ww1-south-1914-1918 that came back from `plan` as asks, as its sources give them.
SOUTH = {
    "010": (
        "last",
        "Kolubara: the third invasion",
        [
            (RAUCHENSTEINER, "1914-10-31", "on 31 October, the Austro-Hungarian troops now attacked once again"),
            (
                FALLS,
                "1914-11-06",
                "On the 5th November he began his artillery preparation and on the following day launched his attack.",
            ),
            (KOLUBARA, "1914-11-16", "16 November – 15 December 1914"),
        ],
    ),
    "050": (
        "first",
        "The war in the high mountains, and the Fifth Battle of the Isonzo",
        [
            (EDMONDS, "1916-03-11", "11th-15th March, came about"),
            (ISONZO, "1916-03-09", "was fought from 9 to 15 March 1916"),
        ],
    ),
}


def south(first_of_050, last_of_010):
    """A change: the story has the sections 010 and 050 of the South story, with the brief's two dates as given.
    The other end of each section is a month that no source dates, which asks for nothing."""

    def change(files):
        def section(number, **dates):
            return {"number": number, "id": f"part-{number}", "years": "x", "pages": 3, "battles": [], **dates}

        files[BRIEF]["sections"] = [
            section("010", first="1914-07", last=last_of_010),
            section("050", first=first_of_050, last="1916-08"),
        ]
        files[MD] = "# A story\n\n## Sections\n\n" + "".join(
            f"### {number} part-{number}, x\n\n**Tells:**\nIt.\n\n**Battles:** none\n\n**Pages:** 3\n\n"
            for number in SOUTH
        )
        rows, dates = "", {}
        for number, (key, opens, sources) in SOUTH.items():
            other = "last" if key == "first" else "first"
            dates[number] = {
                key: {
                    "battle": "none",
                    "opens": opens,
                    "sources": [dict(zip(("file", "when", "quote"), one)) for one in sources],
                },
                other: {"battle": "none", "opens": "Another page", "sources": []},
            }
            for name, _, words in sources:
                kind = "wikipedia" if name.endswith(".wiki") else "scholarly"
                files[f"{'.wikipedia' if kind == 'wikipedia' else '.references'}/{name}"] = f"It says: {words}"
                rows += f"| `{name}` | A work | {kind} | all of it |\n"
        head = "| File | Work | Kind | Covers |\n|---|---|---|---|\n"
        files[SOURCES_MD] = f"# Sources\n\n## Works\n{head}{rows}\n## Unread\n"
        files[SOURCES] = {
            "coverage": {number: ["scholarly", "wikipedia"] for number in SOUTH},
            "read": {number: [name for name, _, _ in SOUTH[number][2]] for number in SOUTH},
            "battles": {},
            "against-the-brief": [],
            "dates": dates,
        }

    return change


def test_the_dates_of_the_south_story_get_their_points(tmp_path):
    """The two dates that no rule held: with the brief as it was, the source map is asked for both points."""
    asks = "sources.yaml: a point `{}` under `against-the-brief`, since `{}` gives {} and the brief's `{}` is {}, for"
    found = rules.run("source-map", build(tmp_path, south("1916-03-09", "1914-11-16"), slices=False))
    assert found.lines == [
        asks.format("010-last", RAUCHENSTEINER, "1914-10-31", "last", "1914-11-16") + " the section 010",
        asks.format("050-first", EDMONDS, "1916-03-11", "first", "1916-03-09") + " the section 050",
    ]
    # the brief as it is now, with the days of Rauchensteiner and of Edmonds: the other sources still differ
    found = rules.run("source-map", build(tmp_path, south("1916-03-11", "1914-10-31"), slices=False))
    assert found.lines == [
        asks.format("010-last", FALLS, "1914-11-06", "last", "1914-10-31") + " the section 010",
        asks.format("050-first", ISONZO, "1916-03-09", "first", "1916-03-11") + " the section 050",
    ]


def test_a_ruled_point_stands_after_the_brief_takes_the_date(tmp_path):
    """A second run: once the point is there and ruled, the overseer sets the brief's date to the source's, and
    neither the source map nor the rulings are asked for anything. The end is the lead page of a battle with phases,
    so until the brief takes the date the ruling alone does not pass (O31)."""
    point = {"id": "020-first", "section": "020", "says": "The book opens the battle on 27 August."}
    ruling = {"point": "020-first", "ruling": "change-brief", "reason": "The book is right."}
    other = both(
        swap(".references/book.txt", "opened on 26 August", "opened on 27 August"),
        put(*FIRST_020, "when", "1914-08-27"),
        put(*FIRST_020, "quote", "The battle opened on 27 August"),
    )
    assert len(lines_of(build(tmp_path, other), "O29")) == 1
    ruled = both(other, put(SOURCES, "against-the-brief", ADD, point), put(RULINGS, "against-the-brief", ADD, ruling))
    story = build(tmp_path, ruled)
    judged = ("brief", "source-map", "rulings")
    assert [[fault.rule for fault in rules.run(name, story).faults] for name in judged] == [[], [], ["O31"]]
    brief = story / BRIEF
    brief.write_text(brief.read_text().replace("1914-08-26", "1914-08-27"))
    assert yaml.safe_load(brief.read_text())["sections"][1]["first"] == "1914-08-27"
    assert [rules.run(name, story).lines for name in judged] == [[], [], []]


def test_a_story_before_the_dates_is_not_asked_for_them(tmp_path):
    """A story of UNDATED has a source map without `dates`, and gets no line for it. Once it has `dates`, they are
    judged as any other story's."""
    story = build(tmp_path, put(SOURCES, "dates", DROP))
    assert [fault.rule for fault in rules.run("source-map", story).faults] == ["O27"]
    before = story.with_name(UNDATED[0])
    shutil.copytree(story, before)
    assert rules.run("source-map", before).lines == []
    shutil.rmtree(before)
    shutil.copytree(build(tmp_path, put(*FIRST_020, "when", "1914-08-27")), before)
    assert [fault.rule for fault in rules.run("source-map", before).faults] == ["O29"]


LAST_020 = (SOURCES, "dates", "020", "last")


def test_only_the_lead_page_of_a_battle_with_phases_is_held_to_its_sources(tmp_path):
    """O31, where it is silent: a day and a month of one date, an end with no source, an end of no battle and an
    end of a battle with a card alone. Those keep O29, a point and a ruling."""

    def rulings(*changes):
        faults = rules.run("rulings", build(tmp_path, both(*changes))).faults
        return [fault.line for fault in faults if fault.rule == "O31"]

    late = put(BRIEF, "sections", 1, "first", "1914-08-28")
    assert len(rulings(late)) == 1
    assert rulings(put(BRIEF, "sections", 1, "first", "1914-08")) == []
    assert rulings(late, put(*FIRST_020[:-1], [])) == []
    # a source that names the month alone carries no day: the brief keeps the month, or gets a line
    month = put(*FIRST_020[:-1], [{"file": "book.txt", "when": "1914-08", "quote": QUOTE}])
    assert len(rulings(late, month)) == 1
    assert rulings(put(BRIEF, "sections", 1, "first", "1914-08"), month) == []
    assert rulings(late, put(*FIRST_020[:-2], "battle", "none")) == []
    day = {"file": "book.txt", "when": "1914-09-07", "quote": QUOTE}
    lakes = both(put(*LAST_020, "battle", "lakes-1914"), put(*LAST_020, "sources", [day]))
    assert rulings(lakes, put(BRIEF, "sections", 1, "last", "1914-09-09")) == []
    # one source of two gives the brief's day: the other day is a point's (O29)
    assert rulings(put(*FIRST_020[:-1], ADD, {**day, "when": "1914-08-27"})) == []
    # each day the sources give is named once
    (line,) = rulings(late, put(*FIRST_020[:-1], ADD, {**day, "when": "1914-08-27"}))
    assert "one of 1914-08-26, 1914-08-27, in place of 1914-08-28" in line


def test_an_end_page_carries_the_battle_of_its_end(tmp_path):
    """P7, both ways: the battle the source map names is on the end page, and a battle with phases on an end page
    is the one it names, so a false `none` has a line. Each goes to the overseer with a key."""

    def found(*changes):
        faults = rules.run("page-list", build(tmp_path, both(*changes)), **S020).faults
        return [(fault.rule, fault.ask, fault.key) for fault in faults]

    assert found() == []
    assert found(put(*FIRST_020[:-2], "battle", "none")) == [("P7", "overseer", "P7 first")]
    assert found(put(*LAST_020, "battle", "lakes-1914")) == [("P7", "overseer", "P7 last")]
    # a battle with a card alone on an end page that the source map does not name is not judged
    lakes_last = both(
        put(f"{P020}/pages.yaml", 2, "battles", []),
        put(f"{P020}/pages.yaml", 4, "battles", [{"id": "lakes-1914", "phases": False}]),
        put(BRIEF, "sections", 1, "battles", 1, "when", "1914-09-13"),
    )
    assert found(lakes_last) == []
    assert found(lakes_last, put(*LAST_020, "battle", "lakes-1914")) == []
    # an end without `battle` is the source map's own line (O30), not a second one here
    assert found(put(*LAST_020, "battle", DROP)) == []


def test_a_story_before_the_battle_of_an_end_is_not_asked_for_it(tmp_path):
    """A story of ENDS_UNNAMED has ends without `battle`, and gets no line of O30, O31 and P7. Once every end has
    its `battle`, it is judged as any other story."""

    def unnamed(files):
        for entry in files[SOURCES]["dates"].values():
            for end in entry.values():
                del end["battle"]

    def all_of(story):
        runs = [("source-map", {}), ("rulings", {}), ("page-list", S020), ("plan", S020)]
        return [[fault.rule for fault in rules.run(name, story, **params).faults] for name, params in runs]

    assert set(UNDATED) < set(ENDS_UNNAMED) and len(ENDS_UNNAMED) == 4
    late = put(BRIEF, "sections", 1, "first", "1914-08-28")
    story = build(tmp_path, both(unnamed, late))
    assert all_of(story) == [["O29", *["O30"] * 4], [], ["P6"], ["P6"]]  # O29: the book gives another day
    for name in ENDS_UNNAMED:
        before = story.with_name(name)
        shutil.copytree(story, before)
        assert all_of(before) == [["O29"], [], ["P6"], ["P6"]], name
        shutil.rmtree(before)
    false_none = both(late, put(*FIRST_020[:-2], "battle", "none"), put(*LAST_020, "battle", "rawa-1914"))
    before = story.with_name(ENDS_UNNAMED[-1])
    shutil.copytree(build(tmp_path, false_none), before)
    assert all_of(before) == [["O29", "O30"], [], ["P6", "P7", "P7"], ["P6", "P7", "P7"]]
    shutil.rmtree(before)
    shutil.copytree(build(tmp_path, late), before)
    assert all_of(before) == [["O29"], ["O31", "O34"], ["P6"], ["P6"]]


GARBAGE = [
    "",
    "7",
    "- 1\n- [2]",
    "a: [",
    "? [a]\n: 1",
    "sections: 7",
    "{claims: {a: 1}, people: 3, zones: [1], pages: x}",
    "- {id: 7, battles: 3, markers: {}, phase_of: [], when: [1]}\n- 3",
    "\x00\x01",
    "a: &a [*a]",
    yaml.safe_dump(
        {
            "sections": [{"number": [], "battles": [3, {"id": {}}]}, None],
            "pages": {"a": 3, "b": {}},
            "section": 3,
            "claims": [3, {"id": "020.1", "quotes": 3}],
            "coverage": [],
            "read": 7,
            "battles": {"x": 3},
            "dates": 7,
            "people": [3],
            "families": [{}],
            "zones": [{"stands": 3}],
        }
    ),
]


@pytest.mark.parametrize("garbage", range(len(GARBAGE)))
def test_no_rule_raises_on_any_file(tmp_path, garbage):
    """F7: each file of the story in turn as a text that is no file of its kind, and every validation run."""
    from tests.new_form_story import fresh

    paths = [path for path in fresh() if path.endswith((".yaml", ".md", ".urls"))]
    for path in paths:
        # One folder for every file in turn, written anew each time. A validation keeps its answer while what it
        # read stands (story.rules.run), so a file is judged again by the validations that read it, or that read
        # the file put right before it, as a story is judged that an agent rewrites: a folder for each file had
        # each validation judge the whole story forty times.
        shutil.rmtree(tmp_path / "content", ignore_errors=True)
        story = build(tmp_path, with_file(path, GARBAGE[garbage]), slices=path != BRIEF)
        raised = [
            line
            for found in every(story).values()
            for fault in found.faults
            if fault.rule == "raised"
            for line in [fault.line]
        ]
        assert raised == [], path


def test_a_file_without_a_row_gives_one_line_for_all_its_claims(tmp_path):
    """L1: a file three claims quote and no row holds is one line, not three."""

    def no_row(files):
        for claim in files[".plan/research/020.yaml"]["claims"][:3]:
            claim["quotes"][0]["file"] = "new.txt"

    found = rules.run("claims", build(tmp_path, no_row), section="020")
    assert [line for line in found.lines if "new.txt" in line] == [
        "sources.md: a row under `## Works` for `new.txt`, which the claim 020.1 and 2 more quote"
    ]


def test_a_battle_with_phases_has_its_plan_or_a_ruling_of_no_phases(tmp_path):
    """B7: a battle plan that is not written is a line of its validation, which may be asked of the overseer. A
    ruling `no-phases` leaves the battle a card alone: its validation says nothing, with or without a plan, and the
    section's own pages are still the brief's less its phase pages (P1), so the section has that battle's phase
    pages fewer than the brief's `pages`."""
    story = build(tmp_path, unplanned)
    found = rules.run("battle-plan", story, **B020)
    (fault,) = found.faults
    assert found.unwritten is None and (fault.rule, fault.ask, fault.key) == ("B7", "overseer", f"B7 {FOUGHT}")
    assert fault.line == (
        f"battles/{FOUGHT}.yaml: the plan of the battle `{FOUGHT}`, or an ask where no file gives the positions "
        "of both sides"
    )
    assert [one.lines for one in rules.each("battle-plan", story)] == [[fault.line]]

    story = build(tmp_path, card_alone)
    pages = yaml.safe_load((story / P020 / "pages.yaml").read_text())
    slice = yaml.safe_load((story / ".plan/brief/020.yaml").read_text())
    assert (len(pages), slice["pages"]) == (4, 5), "the section has the battle's one phase page fewer"
    assert pages[0]["battles"] == [{"id": FOUGHT, "phases": True}], "the page list stays as it was agreed"
    for name, params in (("battle-plan", B020), ("plan", S020), ("page-list", S020), ("rulings", {}), ("brief", {})):
        found = rules.run(name, story, **params)
        assert found.faults == () and found.unwritten is None, (name, found.lines)
    # the card is the section coordinator's now: its rules speak in the section's validation
    story = build(tmp_path, both(card_alone, put(f"shared/battles/{FOUGHT}/battle.yaml", "lnglat", [25.0, 54.0])))
    assert rules.run("battle-plan", story, **B020).faults == ()
    assert rules.run("plan", story, **S020).lines == [
        f"map.yaml: a `bbox` that holds the card of `{FOUGHT}`, at [25.0, 54.0], for the page `tannenberg`"
    ]
    # a plan that was written before the ruling is not judged: story.fullplan asks the section for its removal
    story = build(tmp_path, put(RULINGS, "battles", [dict(NO_PHASES)]))
    assert rules.run("battle-plan", story, **B020).faults == ()


def test_the_section_is_asked_for_the_card_of_a_battle_ruled_no_phases(tmp_path):
    """story.fullplan and story.battleplan read the ruling: the battle coordinator's task lacks nothing, and the
    section's plan lacks the battle as a battle with a card alone until its coordinator writes it so."""
    from story.battleplan import BattlePlan
    from story.claims import Claims, read_from
    from story.fullplan import section_plan_lacks
    from story.pagelists import PageLists
    from story.rulings import Rulings

    def lacks(story):
        lists = PageLists(story)
        _, ids = read_from(story, [each.number for each in lists.lists])
        own = BattlePlan(story, lists.of("020"), FOUGHT).lacks([], ids, {})
        return own, section_plan_lacks(story, lists, Claims(story, "020"), "020", ids)

    story = build(tmp_path, both(unplanned, put(RULINGS, "battles", [dict(NO_PHASES)])))
    assert Rulings(story).no_phases(FOUGHT) and not Rulings(story).no_phases("lakes-1914")
    own, section = lacks(story)
    assert (
        own == []
        and (
            f"battles.yaml: `phases: false`, on its page of pages.yaml, with its card, for the battle `{FOUGHT}`, which "
            "its ruling `no-phases` leaves a card alone"
        )
        in section
    )
    assert not [line for line in lacks(build(tmp_path, card_alone))[1] if line.startswith("battles.yaml")]
    # a ruling with no reason does not count, here as in the form
    story = build(tmp_path, both(unplanned, put(RULINGS, "battles", [{"battle": FOUGHT, "ruling": "no-phases"}])))
    assert not Rulings(story).no_phases(FOUGHT) and f"battles/{FOUGHT}.yaml is not written" in lacks(story)[0]


@pytest.mark.parametrize(
    ("change", "line"),
    [
        (
            put(RULINGS, "battles", [{**NO_PHASES, "pages": 1}]),
            "no `pages`, since it is ruled `no-phases`,",
        ),
        (
            put(RULINGS, "battles", [dict(NO_PHASES), {"battle": FOUGHT, "ruling": "keep-phases", "reason": "Kept."}]),
            f"rulings.yaml: one ruling for the battle `{FOUGHT}`: `no-phases` leaves it a card alone",
        ),
        (
            put(RULINGS, "battles", [{**NO_PHASES, "battle": "lakes-1914"}]),
            "rulings.yaml: no ruling `no-phases` for the battle `lakes-1914`, which has `phases: false` in the brief",
        ),
    ],
)
def test_a_ruling_of_no_phases_that_does_not_count_is_the_overseers(tmp_path, change, line):
    """O25: `no-phases` takes no `pages`, stands alone for its battle, and is of a battle the brief gives phases."""
    found = rules.run("rulings", build(tmp_path, both(card_alone, change)))
    assert [fault.rule for fault in found.faults] == ["O25"] and line in found.lines[0]


def test_a_ruling_of_no_phases_answers_the_missing_positions(tmp_path):
    """O24: a battle with phases and no file with the positions of both sides needs `keep-phases`, or, once the
    battle coordinator has asked in `plan`, `no-phases`."""
    positions = put(SOURCES, "battles", FOUGHT, "positions", False)
    assert [fault.rule for fault in rules.run("rulings", build(tmp_path, positions)).faults] == ["O24"]
    assert rules.run("rulings", build(tmp_path, both(card_alone, positions))).faults == ()


FIGURES = {"figures": [
    {"id": "dead", "label": "Dead", "note": "By author."},
    {"id": "cost", "label": "Cost", "note": "By author.", "currency": "USD", "digits": 3, "from": "tannenberg"},
]}


def counted(change=lambda files: None, design=FIGURES):
    """The story with two figures in its tally, the second from the first page of 020, and one change."""
    def counts(files):
        files[DESIGN]["tally"] = copy.deepcopy(design)
        for folder, given in ((P010, {"dead": 1}), (P020, {"dead": 1, "cost": 2.5})):
            for page in files[f"{folder}/map.yaml"].values():
                page["tally"] = dict(given)
        change(files)
    return counts


@pytest.mark.parametrize(
    ("section", "change", "said"),
    [
        ("020", lambda files: None, None),
        ("010", lambda files: None, None),
        ("020", put(MAP_020, "after", "tally", {"dead": 1}), "the figure `cost` in its `tally`"),
        ("010", put(f"{P010}/map.yaml", "the-road", "tally", {"dead": 1, "cost": 2}), "no `cost` in its `tally`"),
        ("020", put(MAP_020, "after", "tally", 5), "its `tally` by the ids of the map design's `figures`"),
        ("020", put(MAP_020, "after", "tally", DROP), "the figure `dead` in its `tally`"),
        ("020", put(MAP_020, "after", "tally", {"dead": 1, "cost": 2, "lost": 3}), "no `lost` in its `tally`, which"),
        ("020", put(DESIGN, "tally", "figures", 1, "from", "no-such-page"), "the `from` of the figure `cost`"),
    ],
)
def test_each_figure_of_a_tally_stands_from_its_first_page(tmp_path, section, change, said):
    """M5 of a tally with several figures, as the engine holds it in `build`."""
    found = rules.run("plan", build(tmp_path, counted(change)), section=section).lines
    if said is None:
        assert found == []
    else:
        assert found and all("map.yaml: " in line for line in found) and any(said in line for line in found), found


def test_a_page_of_a_tally_of_one_count_gives_one(tmp_path):
    story = build(tmp_path, put(MAP_020, "after", "tally", {"dead": 1}))
    assert ["as one number or range" in line for line in rules.run("plan", story, **S020).lines] == [True]


def test_the_engine_gets_the_digits_of_a_figure_as_a_number(tmp_path):
    from story.mapdesign import MapDesign

    assert MapDesign(build(tmp_path, counted())).story_fields()["tally"] == FIGURES


def test_a_section_starts_after_the_phases_ahead_of_it(tmp_path):
    """O9, 31 Dec 2026, korea-pusan-perimeter: a brief of 38 pages was agreed, and a section of it started three days
    before the last phase of the section ahead. No list of `pre-plan` holds a phase page, so nothing said so."""

    def ahead(files):
        files[BRIEF]["sections"][0]["battles"] = [
            {"id": "gumbinnen-1914", "name": "Gumbinnen", "phases": True, "phase_pages": 2,
             "when": "1914-08-20", "phase_days": ["1914-08-20", "1914-08-27"]}]

    lines = [line for found in rules.each("brief", build(tmp_path, ahead)) for line in found.lines]
    assert ("brief.yaml: a day that is not before 1914-08-27, the day of phase 2 of `gumbinnen-1914`, and it has "
            "1914-08-26, for the `first` of the section 020") in lines


def test_a_story_agreed_before_the_phase_days_is_not_asked_for_them(tmp_path):
    from story.forms.files import DAYS_UNGIVEN

    story = build(tmp_path, put(BRIEF, "sections", 1, "battles", 0, "phase_days", DROP))
    old = story.with_name(DAYS_UNGIVEN[0])
    lines = {place.name: [line for found in rules.each("brief", place) for line in found.lines if "phase_days" in line]
             for place in (story, shutil.copytree(story, old))}
    assert len(lines[story.name]) == 1 and lines[old.name] == []


def pages_020(files):
    return files[f"{P020}/pages.yaml"]


def test_a_phase_page_too_late_is_its_battles_fault_and_never_the_sections(tmp_path):
    """B9: a line of `plan` or of the page list would block the battle coordinator, who alone can move the page."""
    from story.fullplan import section_list_lacks
    from story.pagelists import PageLists

    def late(files):
        pages_020(files)[1]["when"] = "1914-09-20"

    story = build(tmp_path, late)
    of = {name: [f.line for f in rules.run(name, story, **S020, **more).faults]
          for name, more in (("page-list", {}), ("plan", {}), ("battle-plan", {"battle": "tannenberg-1914"}))}
    order = {name: [line for line in lines if "is not before" in line] for name, lines in of.items()}
    assert order["page-list"] == order["plan"] == [] and len(order["battle-plan"]) == 1
    assert "when `tannenberg-the-ring` opens" in order["battle-plan"][0]
    assert not [line for line in section_list_lacks(PageLists(story), "020") if "`when`" in line]


@pytest.mark.parametrize("ruling", [{"ruling": "no-phases"}, {"ruling": "fewer-phases", "pages": 1}])
def test_a_phase_page_a_ruling_took_away_is_not_counted(tmp_path, ruling):
    def change(files):
        files[BRIEF]["sections"][1]["battles"][0]["phase_days"] = ["1914-09-08"]
        files[".plan/rulings.yaml"]["battles"] = [{"battle": "tannenberg-1914", "reason": "No file.", **ruling}]

    faults = rules.run("page-list", build(tmp_path, change), **S020).faults
    assert [fault.line for fault in faults if fault.rule == "P8"] == []


def order_of(faults):
    return [(fault.rule, fault.ask, fault.key) for fault in faults if fault.rule in ("P6", "P8", "P9", "B9")]


def test_a_page_a_phase_runs_past_is_asked_of_who_may_move_it(tmp_path):
    """B9: the battle coordinator may change no page but its own. A day of the brief is the overseer's, and any other
    page of the section its coordinator's."""
    from story import asks

    def past(files):
        pages_020(files)[1]["when"] = "1914-09-08"

    def past_a_plain_page(files):
        past(files)
        plain = {**copy.deepcopy(pages_020(files)[2]), "id": "the-road-back", "battles": [], "markers": []}
        pages_020(files).insert(2, plain)
        pages_020(files)[3]["when"] = "1914-09-09"

    name, battle = "battle-plan", {**S020, "battle": "tannenberg-1914"}
    assert order_of(rules.run(name, build(tmp_path / "a", past), **battle).faults) == [
        ("B9", "overseer", "B9 the-lakes")]
    story = build(tmp_path / "b", past_a_plain_page)
    key = "B9 the-road-back"
    assert order_of(rules.run(name, story, **battle).faults) == [("B9", "section-coordinator", key)]
    file = asks.file_of(story, name, **battle)
    file.parent.mkdir(parents=True, exist_ok=True)
    file.write_text(dump({"asks": [{"line": key, "to": "section-coordinator", "file": "pages.yaml",
                                    "entry": "the page the-road-back", "says": "The ring closed later."}]}))
    held = rules.run(name, story, **battle).held
    assert [fault.key for fault in held] == [key]
    assert [one["line"] for one in asks.open_to(story, "section-coordinator", [name], "020")] == [key]
    assert asks.open_to(story, "overseer", [name]) == []


def test_a_phase_page_is_held_to_the_first_page_of_the_next_section(tmp_path):
    from story.forms.files import Files
    from story.rules.plan import phase_pages_run_forward

    def late(files):
        pages = files[f"{P010}/pages.yaml"]
        pages.append({**copy.deepcopy(pages[-1]), "id": "the-last-fight", "when": "1914-08-27", "phase_of": "border-1914"})

    files = Files(build(tmp_path, late))
    assert order_of(phase_pages_run_forward(files, "010", "border-1914")) == [("B9", "overseer", "B9 tannenberg")]
    assert order_of(phase_pages_run_forward(files, "020", "tannenberg-1914")) == []


# who holds the place of a marker


def holders(**pages):
    """A change: the holder of the marker `allenstein` on each page named, `None` for none. Every page lists both
    zones, so that a family may stand on each."""

    def change(files):
        plan = files[MAP_020]
        for name, holder in pages.items():
            entry = plan[name.replace("_", "-")]
            entry["zones"] = ["germany-1914", "russia-1914"]
            marker = {"name": "Allenstein", "basis": "sourced", "holder": holder}
            entry.setdefault("markers", {})["allenstein"] = {k: v for k, v in marker.items() if v is not None}

    return change


def held(story, *of):
    """The lines of H1 and H2 for the section 020, and that none of them may be asked of anybody."""
    found = [fault for fault in rules.run("plan", story, **S020).faults if fault.rule in (of or ("H1", "H2"))]
    assert not [fault for fault in found if fault.ask or fault.key]
    return [fault.line for fault in found]


def test_a_marker_names_who_holds_its_place(tmp_path):
    """H1, its first half: with no holder the line gives the families of the page's zones, in the page's order."""
    assert held(made(tmp_path, "none", holders(tannenberg=None))) == [
        "map.yaml: a `holder`, as `germany`, `russia`, `contested` or `none`, for the marker `allenstein` of the page "
        "`tannenberg`"
    ]
    bare = made(tmp_path, "no-zones", put(MAP_020, "the-lakes", "markers", "allenstein", "holder", DROP))
    assert held(bare) == [
        "map.yaml: a `holder`, as `contested` or `none`, for the marker `allenstein` of the page `the-lakes`"
    ]


def test_a_holder_is_a_family_with_a_zone_on_the_page(tmp_path):
    """H1, its second half. A zone that `build` added by rule counts as the page's."""
    change = both(holders(tannenberg="russia"), put(MAP_020, "tannenberg", "zones", ["germany-1914"]))
    line = (
        "map.yaml: a `holder` whose zone the page lists, as `germany`, `contested` or `none`, in place of `russia`, "
        "for the marker `allenstein` of the page `tannenberg`"
    )
    assert held(made(tmp_path, "lacks", change)) == [line]
    patches = with_file(".plan/zone-patches.yaml", {"tannenberg": {"zones": ["russia-1914"]}})
    assert held(made(tmp_path, "added", change, patches)) == []
    # a zone the design does not have is M2's line, and no family is refused for it
    unknown = put(MAP_020, "tannenberg", "zones", ["germany-1914", "rusia-1914"])
    assert held(made(tmp_path, "unknown", both(holders(tannenberg="russia"), unknown))) == []
    # the colour of an ally, or an alias of a family, is no holder
    assert len(held(made(tmp_path, "ally", holders(tannenberg="britain")))) == 1


@pytest.mark.parametrize("word", ["contested", "none"])
def test_a_place_may_be_contested_or_nobodys(tmp_path, word):
    assert held(build(tmp_path, holders(tannenberg=word))) == []


def test_an_id_has_one_holder_in_a_section(tmp_path):
    """H2: one line for each later page that differs from the first page with a holder. `contested` is a holder, and
    `none` clashes with nothing."""

    def line(page, was, has, first="tannenberg"):
        return (
            f"map.yaml: one holder for a marker id: `allenstein` is `{was}` on the page `{first}`. An id of its own in "
            f"pages.yaml and map.yaml, or the same holder, for the page `{page}`, which has `{has}`"
        )

    cases = [
        (holders(tannenberg="germany", the_lakes="germany"), []),
        (holders(tannenberg="germany", the_lakes="russia"), [line("the-lakes", "germany", "russia")]),
        (holders(tannenberg="contested", the_lakes="russia"), [line("the-lakes", "contested", "russia")]),
        (holders(tannenberg="germany", the_lakes="none"), []),
        (
            holders(tannenberg="none", the_lakes="germany", after="russia"),
            [line("after", "germany", "russia", "the-lakes")],
        ),
        (
            holders(tannenberg="germany", the_lakes="russia", after="russia"),
            [line("the-lakes", "germany", "russia"), line("after", "germany", "russia")],
        ),
    ]
    for number, (change, lines) in enumerate(cases):
        assert held(made(tmp_path, str(number), change)) == lines


def test_a_story_agreed_before_the_holders_is_not_asked_for_them(tmp_path):
    """A planned story is not opened again: it gets no line for a marker with no holder. A holder it does give is
    judged."""
    story = made(tmp_path, "new", holders(tannenberg=None, the_lakes=None))
    assert len(held(story)) == 2
    assert held(shutil.copytree(story, story.with_name("singapore"))) == []
    given = made(tmp_path, "given", holders(tannenberg="germany", the_lakes="russia", after="britain"))
    lines = held(shutil.copytree(given, given.with_name("singapore")))
    assert len(lines) == 3 and "in place of `britain`" in lines[0]


def test_the_stories_planned_before_the_holders_are_these():
    """The cap of the exempt tuple: a story planned from now on is not added, since it gets every line. Each of the
    five has a marker with no holder, or it is exempt for nothing and comes off."""
    added = ("korea-invasion-1950", "korea-pusan-perimeter", "korea-road-to-war", "singapore", "ww1-peace-1918-1923")
    assert HOLDERS_UNGIVEN == (*PLANNED_BEFORE_N7, *added)
    for name in added:
        files = Files(BOOK / name)
        if not files.written(files.plan / "map-design.yaml"):
            continue  # a checkout without the story
        plans = [files.map(section).value for section in files.sections()]
        markers = [one for plan in plans for page in plan.pages.values() for one in (page.markers or {}).values()]
        assert any(marker.holder is None for marker in markers), name


def test_a_day_of_the_brief_is_kept_to_the_letter_but_in_a_story_agreed_before(tmp_path):
    from story.forms.files import DAYS_UNGIVEN

    def months(files):
        section = files[BRIEF]["sections"][1]
        section["last"] = section["battles"][1]["when"] = "1914-09"

    story = build(tmp_path, months)
    old = shutil.copytree(story, story.with_name(DAYS_UNGIVEN[0]))
    assert order_of(rules.run("page-list", story, **S020).faults) == [
        ("P6", "overseer", "P6 last"), ("P9", "overseer", "P9 lakes-1914")]
    assert order_of(rules.run("page-list", old, **S020).faults) == []


def test_an_end_page_and_its_battle_have_one_day_in_the_brief(tmp_path):
    """O34: `outline` would agree the brief, and every page list would then break P6 or P9."""
    story = build(tmp_path, put(BRIEF, "sections", 1, "first", "1914-08-25"))
    assert ("brief.yaml: one day for the `first` and the `when` of `tannenberg-1914`, which are one page, and it has "
            "1914-08-25 and 1914-08-26, for the section 020") in rules.run("rulings", story).lines


def test_the_phase_pages_of_a_battle_ruled_a_card_alone_go(tmp_path):
    """B10: the battle has no coordinator any more, and the gate of the build counts every page that is written."""
    ruled = put(".plan/rulings.yaml", "battles", [
        {"battle": "tannenberg-1914", "ruling": "no-phases", "reason": "No file."}])
    line = "pages.yaml: no phase page `tannenberg-the-ring`, since `tannenberg-1914` is ruled `no-phases`"
    assert line in rules.run("plan", build(tmp_path, ruled), **S020).lines


def s10(tmp_path, name, *changes):
    """The lines of S10 for the two plans of the made-up story after the changes."""
    story = build(tmp_path / name, both(*changes))
    return [fault.line for of, params in (("plan", S020), ("battle-plan", B020))
            for fault in rules.run(of, story, **params).faults if fault.rule == "S10"]


MISSING = {"German Eighth Army": "No count."}
FIGURE = {"casualties": "About 12,000 (Showalter)", "casualties_claims": ["020.2"]}


def allies(**more):
    """A change: the side with forces of the battle with a card alone, whose forces give nothing, with more on it."""
    def change(files):
        side = files[LAKES[0]][1]["sides"][2]
        side.update(more)
        for force in side["forces"]:
            del force["casualties_missing"]

    return change


def test_a_side_or_its_forces_account_for_the_losses(tmp_path):
    """S10: a side with forces leaves it to them, unless it has a figure of its own."""
    cover = {"casualties_cover": ["German Eighth Army"]}
    assert len(s10(tmp_path, "nobody", allies())) == 2
    assert s10(tmp_path, "the side", allies(**FIGURE, **cover)) == []
    # a figure that covers no formation leaves its forces to answer, and so does the side itself
    assert len(s10(tmp_path, "a figure", allies(**FIGURE))) == 3
    assert len(s10(tmp_path, "a reason", allies(**FIGURE, casualties_missing=MISSING))) == 2
    # a side and its force that both give a figure may name one formation
    assert s10(tmp_path, "both", put(*LAKES, 2, "casualties", FIGURE["casualties"]),
               put(*LAKES, 2, "casualties_claims", ["020.2"]), put(*LAKES, 2, "casualties_cover", [*MISSING])) == []
    # a force with a fault of its form may be the one that accounts: the other waits
    assert s10(tmp_path, "unwhole", allies(), put(*LAKES, 2, "forces", 0, "family", 7)) == []


def test_a_formation_is_asked_for_by_its_name(tmp_path):
    """S10: `unknown` is no formation, a name no unit has is no fault, and a line waits for an entry that does not
    stand, which may name the formation."""
    other = put(*UNIT(0), "formation", "German First Corps")
    assert s10(tmp_path, "unknown", put(*UNIT(0), "formation", "unknown")) == []
    assert len(s10(tmp_path, "other", other)) == 1
    assert s10(tmp_path, "a side", other, put(BATTLE, "card", "sides", 0, "family", 7)) == []
    assert s10(tmp_path, "a unit", other, put(*UNIT(1), "type", 7)) == []


def test_the_divisions_a_card_alone_leaves_out_are_a_note(tmp_path):
    """A battle with a card alone has no units to hold its card against: what its claims name is a note."""
    def told(files):
        files[".plan/research/020.yaml"]["claims"][1].update(
            pages=["the-lakes"],
            says="The 1st and 24th Infantry Divisions and the 2nd Cavalry Brigade of Germany fought.",
        )
        files[".plan/names.yaml"]["rules"].append("Infantry, Divisions, Cavalry and Brigade are written so.")

    def notes(name, *changes):
        found = rules.run("plan", build(tmp_path / name, both(told, *changes)), **S020)
        assert found.lines == []
        return found.notes

    said = "battles.yaml: the claims of the page `the-lakes` name the {}, which no side of the battle `lakes-1914` " \
           "accounts for"
    assert notes("all") == (said.format("1st Division, 24th Division, 2nd Brigade"),)
    some = {**MISSING, "German 24th Infantry Division": "No count.", "2nd Brigade": "No count."}
    assert notes("some", put(*LAKES, 0, "casualties_missing", some)) == (said.format("1st Division"),)
    assert notes("none", put(*LAKES, 0, "casualties_missing", {**some, "1st Division": "No count."})) == ()


@pytest.mark.parametrize("text, named", [
    ("the 2nd, 24th, and 25th Infantry Divisions", ["2nd Division", "24th Division", "25th Division"]),
    ("the 4th Panzer and the 13th Guards Rifle Division's men", ["13th Division"]),
    ("the 2nd U.S. Division and the 1st Provisional Marine Brigade", ["2nd Division", "1st Brigade"]),
    ("the 5th Regiment held, and the Division left", []),
])
def test_a_division_of_any_army_is_read_by_its_number(text, named):
    assert divisions(text) == named


def test_a_story_planned_before_s10_gets_no_line_and_no_note_of_it(tmp_path):
    def unsaid(files):
        for unit in (0, 1):
            put(*UNIT(unit), "formation", DROP)(files)
        put(*LAKES, 1, "casualties_cover", DROP)(files)
        files[".plan/research/020.yaml"]["claims"][1].update(pages=["the-lakes"], says="The 24th Division of Germany.")

    def found(story):
        both_ = [rules.run("plan", story, **S020), rules.run("battle-plan", story, **B020)]
        return ([fault.rule for one in both_ for fault in one.faults if fault.rule == "S10"],
                [note for one in both_ for note in one.notes if "accounts for" in note])

    story = build(tmp_path, unsaid)
    lines, notes = found(story)
    # the units, and Russia on both cards: the made-up story has one mapping for the two
    assert lines == ["S10"] * 3 and len(notes) == 1
    for name in set(LOSSES_UNSAID) - set(OLD):
        assert found(shutil.copytree(story, story.with_name(name))) == ([], []), name
