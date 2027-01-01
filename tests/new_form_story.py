"""A small story of the new form, whole: every validation of story.rules gives no line for it. A test changes one
thing of it and reads the line. So each word with a capital in its plan is a word its names write, or opens a
sentence with a word that its claims or its plan write in lower case (N7, N8, N9 of story/rules/plan.py).
`fresh()` gives its files by path, YAML files as data and the others as text; `build(root, change)` writes them,
after `change` has put a fault in."""

import contextlib
import copy
import json

import yaml

from story.brief import Brief
from story.forms.design import Zone
from story.forms.rough import digest

GERMANY = {
    "name": "Germany",
    "family": "germany",
    "commanders": ["Paul von Hindenburg"],
    "strength": "About 150,000 (Showalter)",
    "strength_claims": ["020.2"],
    "casualties_missing": {"German Eighth Army": "The files read give no count of its losses."},
}
RUSSIA = {
    "name": "Russia",
    "family": "russia",
    "commanders": [],
    "casualties": "About 92,000 (Wikipedia)",
    "casualties_claims": ["020.3"],
    "casualties_cover": ["Russian Second Army"],
}
ALLIES = {
    "name": "Central Powers",
    "family": "germany",
    "commanders": [],
    "forces": [
        {
            "name": "German Eighth Army",
            "family": "germany",
            "commanders": ["Paul von Hindenburg"],
            "casualties_missing": {"German Eighth Army": "The files read give no count of its losses."},
        },
        {
            "name": "Landwehr of Russia",
            "family": "russia",
            "commanders": [],
            "casualties_missing": {"Landwehr of Russia": "No file read names its losses."},
        },
    ],
}


def page(name, when, **more):
    return {
        "id": name,
        "title": name.title(),
        "date": "August 1914",
        "when": when,
        "tells": "The page tells what happened.",
        "markers": [],
        "battles": [],
        "rests_on": ["020.1"],
        **more,
    }


def quote(file, kind):
    return {"file": file, "kind": kind, "quote": "the words of the source that carry the claim"}


def claim(name, kind, says, quotes, pages, **more):
    return {"id": name, "type": kind, "says": says, "standing": "single", "pages": pages, "quotes": quotes, **more}


def dated(file, when, words):
    return {"file": file, "when": when, "quote": words}


def map_page(**more):
    return {"bbox": [19.0, 53.0, 21.0, 54.5], "tally": 0, **more}


def text_page(**more):
    return {"account": "What the page tells.", "files": [{"file": ".wikipedia/Tannenberg.wiki"}], **more}


def zone(name, family):
    return {
        "id": name,
        "family": family,
        "land": "Its land in 1914.",
        "years": "1914",
        "stands": [{"from": "1914"}],
        "basis": "By its borders of 1914.",
        "claims": ["010.1"],
        "sections": ["010", "020"],
    }


def island(west, south, east, north):
    """A line of sixteen points round a box, which ends where it began."""
    xs = [west + (east - west) * place / 4 for place in range(5)]
    ys = [south + (north - south) * place / 4 for place in range(5)]
    ring = [[x, south] for x in xs] + [[east, y] for y in ys[1:]]
    ring += [[x, north] for x in xs[-2::-1]] + [[west, y] for y in ys[-2::-1]]
    return {"basis": "Its borders of 1914.", "sure": "fair", "points": ring}


class Quoted(str):
    """A text that is written in quotes, as the check's line gives a `design`: PyYAML writes `53178e98` bare, which
    the forms read as a number."""


yaml.SafeDumper.add_representer(
    Quoted, lambda dumper, value: dumper.represent_scalar("tag:yaml.org,2002:str", str(value), style='"')
)


def marked(zone):
    """The `design` of a zone's rough shape, for the zone as the design has it."""
    return Quoted(digest(Zone.model_validate(zone)))


def rough_zones(design):
    """The rough zones of the design: Germany in the west of the map and Russia in the east, and neither in the
    frame of any page, so that no page is asked for a zone it does not list."""
    boxes = {"germany-1914": (10.5, 50.5, 16.0, 59.5), "russia-1914": (24.0, 50.5, 29.5, 59.5)}
    return {
        "lines": {name: island(*box) for name, box in boxes.items()},
        "zones": {zone["id"]: {"design": marked(zone), "parts": [[zone["id"]]]} for zone in design["zones"]},
    }


BRIEF_MD = """# A story

What the story is.

## Sections

### 010 the-march, August 1914

**Tells:**
The armies gather.

**Battles:** none

**Pages:** 3

### 020 the-battle, 26 August – September 1914

**Tells:**
The battle and what came after.

**Battles:** `tannenberg-1914` (card and phase pages), `lakes-1914` (card). Rawa is told in the text.

**Pages:** 5
"""

SOURCES_MD = """# Sources

## Works
| File | Author and work | Kind | Covers |
|---|---|---|---|
| `Tannenberg.wiki` | Wikipedia, "Battle of Tannenberg" | wikipedia | the battle (020) |
| `book.txt` | Showalter, "Tannenberg" | scholarly | all of it (010, 020) |

## 010 the-march
Coverage: scholarly and wikipedia.
Read: `Tannenberg.wiki`; `book.txt`.
Battles: none.

## 020 the-battle
Coverage: scholarly and wikipedia.
Read: `Tannenberg.wiki`; `book.txt`.
Battles: `tannenberg-1914`: `Tannenberg.wiki` gives the positions of both sides. `lakes-1914`: `book.txt`, in
outline.

## Against the brief
Rawa is a battle the brief lacks.

## Unread
Nothing.
"""


def fresh():
    """The files of the story, by path from its folder."""
    tannenberg = {"id": "tannenberg-1914", "name": "Tannenberg", "phases": True, "phase_pages": 1,
                  "when": "1914-08-26", "phase_days": ["1914-08-28"]}
    sections = [
        {
            "number": "010",
            "id": "the-march",
            "years": "August 1914",
            "first": "1914-08-01",
            "last": "1914-08-20",
            "pages": 3,
            "battles": [],
        },
        {
            "number": "020",
            "id": "the-battle",
            "years": "26 August – September 1914",
            "first": "1914-08-26",
            "last": "1914-09-13",
            "pages": 5,
            "battles": [tannenberg, {"id": "lakes-1914", "name": "The Lakes", "when": "1914-09-07", "phases": False}],
        },
    ]
    files = {
        "story.yaml": {"id": "a-story", "title": "A story", "languages": ["en"]},
        "wikipedia.urls": "# The battle\nhttps://en.wikipedia.org/wiki/Battle_of_Tannenberg  # the battle\n",
        "references.urls": "https://example.org/showalter.pdf  # Showalter, Tannenberg\n",
        ".wikipedia/Tannenberg.wiki": "The article. The battle was fought from 26 to 30 August 1914. The Russians had "
        "left East Prussia by the middle of September 1914.",
        ".wikipedia/Tannenberg.infobox.txt": "The infobox.",
        ".references/book.txt": "The book. Germany gave the order to mobilise on 1 August. The first corps reached "
        "the border on 20 August. The battle opened on 26 August. By 13 September the Russians had left East Prussia.",
        ".plan/brief.yaml": {"form": 2, "max_pages": 12, "sections": sections},
        ".plan/brief.md": BRIEF_MD,
        ".plan/rules.md": "# Story rules\n\nDates are in the Gregorian calendar.\n",
        ".plan/sources.md": SOURCES_MD,
        ".plan/sources.yaml": {
            "coverage": {"010": ["scholarly", "wikipedia"], "020": ["scholarly", "wikipedia"]},
            "read": {"010": ["Tannenberg.wiki", "book.txt"], "020": ["Tannenberg.wiki", "book.txt"]},
            "battles": {
                "tannenberg-1914": {"files": ["Tannenberg.wiki"], "positions": True},
                "lakes-1914": {"files": ["book.txt"], "positions": False},
            },
            "against-the-brief": [
                {"id": "020-rawa", "section": "020", "says": "Rawa is a battle the brief lacks."},
                {"id": "calendar", "says": "The sources use two calendars."},
            ],
            "dates": {
                "010": {
                    "first": {
                        "battle": "none",
                        "opens": "The order to mobilise",
                        "sources": [dated("book.txt", "1914-08-01", "the order to mobilise on 1 August")],
                    },
                    "last": {
                        "battle": "none",
                        "opens": "The armies at the border",
                        "sources": [dated("book.txt", "1914-08-20", "reached the border on 20 August")],
                    },
                },
                "020": {
                    "first": {
                        "battle": "tannenberg-1914",
                        "opens": "The battle of Tannenberg",
                        "sources": [dated("book.txt", "1914-08-26", "The battle opened on 26 August")],
                    },
                    "last": {
                        "battle": "none",
                        "opens": "What came after the battle",
                        "sources": [
                            dated("book.txt", "1914-09-13", "By 13 September the Russians had left East Prussia")
                        ],
                    },
                },
            },
        },
        ".plan/rulings.yaml": {
            "against-the-brief": [
                {"point": "020-rawa", "ruling": "keep-brief", "reason": "It is told in the text."},
                {"point": "calendar", "ruling": "keep-brief", "reason": "One calendar."},
            ],
            "thin-claims": [{"claim": "020.3", "ruling": "tell", "reason": "No book gives the number."}],
            "brief": {"agreed": "3f9a1c"},
        },
        ".plan/research/010.yaml": {
            "claims": [
                claim(
                    "010.1",
                    "Event",
                    "Germany mobilised in Berlin on 1 August 1914.",
                    [quote("book.txt", "scholarly")],
                    ["mobilisation"],
                )
            ],
            "not_found": [{"page": "the-road", "says": "No source read gives the road."}],
        },
        ".plan/research/020.yaml": {
            "claims": [
                claim(
                    "020.1",
                    "Battle",
                    "Hindenburg beat Samsonov's army at Tannenberg near Allenstein.",
                    [
                        quote("Tannenberg.wiki", "wikipedia"),
                        quote("Tannenberg.infobox.txt", "wikipedia"),
                        quote("book.txt", "scholarly"),
                    ],
                    ["tannenberg"],
                ),
                claim(
                    "020.2",
                    "Figure",
                    "The Eighth Army of Germany had about 150,000 men.",
                    [quote("book.txt", "scholarly")],
                    ["tannenberg"],
                ),
                claim(
                    "020.3",
                    "Figure",
                    "Russia lost about 92,000 prisoners.",
                    [quote("Tannenberg.wiki", "wikipedia")],
                    ["tannenberg"],
                    thin="searched Showalter and found no number",
                ),
            ]
        },
        ".plan/names.yaml": {
            "people": [
                {
                    "name": "Paul von Hindenburg",
                    "who": "commander of the Eighth Army",
                    "claim": "020.1",
                    "also": ["Hindenburg"],
                },
                {
                    "name": "Alexander Samsonov",
                    "who": "commander of the Second Army",
                    "claim": "020.1",
                    "other_forms": ["Aleksandr Samsonov"],
                },
            ],
            "places": [
                {"name": "Tannenberg", "today": "Stębark, Poland", "years": "whole story", "claim": "020.1"},
                {"name": "Allenstein", "today": "Olsztyn, Poland", "years": "whole story", "claim": "020.1"},
                {"name": "Berlin", "today": "Berlin, Germany", "years": "whole story", "claim": "010.1"},
            ],
            "states": [
                {"name": "Germany", "adjective": "German", "years": "whole story", "claim": "010.1"},
                {"name": "Russia", "years": "whole story", "section": "020"},
            ],
            "rules": ["Dates are in the Gregorian calendar."],
            "read": {"010": "aaa", "020": "bbb"},
        },
        ".plan/map-design.yaml": {
            "extent": [10, 50, 30, 60],
            "land": ["Germany", "Poland"],
            "countries": ["Germany", "Poland"],
            "tally": {"label": "Dead", "note": "The dead of each battle."},
            "families": [
                {
                    "id": "germany",
                    "state": "The German Empire.",
                    "priority": 0,
                    "color": "#3d4a5c",
                    "color_dark": "#9aa8bd",
                    "sections": ["010", "020"],
                },
                {
                    "id": "russia",
                    "state": "The Russian Empire.",
                    "priority": 1,
                    "color": "#c0392b",
                    "color_dark": "#ef6b5b",
                    "sections": ["010", "020"],
                },
            ],
            "zones": [zone("germany-1914", "germany"), zone("russia-1914", "russia")],
            "read": {"010": "aaa", "020": "bbb"},
        },
        ".plan/010-the-march/pages.yaml": [
            page("mobilisation", "1914-08-01", markers=["berlin"], rests_on=["010.1"]),
            page("the-road", "1914-08-10", until="1914-08-15", rests_on=["010.1"]),
            page("the-border", "1914-08-20", rests_on=["010.1"]),
        ],
        ".plan/010-the-march/map.yaml": {
            "mobilisation": map_page(markers={"berlin": {"name": "Berlin", "holder": "none", "basis": "sourced"}}),
            "the-road": map_page(zones=["germany-1914"]),
            "the-border": map_page(),
        },
        ".plan/010-the-march/text.yaml": {
            "section": {
                "years": "August 1914",
                "opens": "The order is given.",
                "hands_on": "The armies at the border.",
            },
            "pages": {
                "mobilisation": text_page(images=[{"name": "the-order", "shows": "The order."}]),
                "the-road": text_page(),
                "the-border": text_page(),
            },
        },
        ".plan/010-the-march/battles.yaml": [],
        ".plan/020-the-battle/pages.yaml": [
            page(
                "tannenberg",
                "1914-08-26",
                until="1914-08-30",
                markers=["tannenberg", "allenstein"],
                battles=[{"id": "tannenberg-1914", "phases": True}],
            ),
            page("tannenberg-the-ring", "1914-08-28", phase_of="tannenberg-1914"),
            page("the-lakes", "1914-09-07", markers=["allenstein"], battles=[{"id": "lakes-1914", "phases": False}]),
            page("after", "1914-09-10"),
            page("the-end", "1914-09-13"),
        ],
        ".plan/020-the-battle/map.yaml": {
            "tannenberg": map_page(
                zones=["germany-1914", "russia-1914"],
                routes=[
                    {
                        "id": "second-army",
                        "family": "russia",
                        "stations": ["Allenstein", "Tannenberg"],
                        "passage": "From Allenstein to Tannenberg.",
                        "basis": "reconstruction",
                        "why": "No source gives the road.",
                    }
                ],
                markers={
                    "tannenberg": {
                        "name": "Tannenberg",
                        "what": "The village.",
                        "note": "It names the battle.",
                        "holder": "germany",
                        "basis": "sourced",
                    },
                    "allenstein": {"name": "Allenstein", "holder": "germany", "basis": "sourced"},
                },
            ),
            # the page lists no zone, so its marker has no holder to name
            "the-lakes": map_page(
                markers={"allenstein": {"name": "Allenstein", "holder": "none", "basis": "sourced"}}
            ),
            "after": map_page(),
            "the-end": map_page(),
        },
        ".plan/020-the-battle/text.yaml": {
            "section": {"years": "26 August – September 1914", "opens": "The turn comes.", "hands_on": "The end."},
            "pages": {
                "tannenberg": text_page(
                    images=[
                        {"name": "hindenburg-portrait", "shows": "Hindenburg.", "on": "marker tannenberg"},
                        {"name": "tannenberg-field", "shows": "The field.", "on": "card tannenberg-1914"},
                    ]
                ),
                "the-lakes": text_page(
                    images=[
                        {"name": "lakes-photo", "shows": "The lakes.", "on": "card lakes-1914"},
                        {"name": "army-road", "shows": "The road.", "on": "route second-army"},
                    ]
                ),
                "after": text_page(),
                "the-end": text_page(),
            },
        },
        ".plan/020-the-battle/battles.yaml": [
            {"id": "tannenberg-1914", "page": "tannenberg", "phases": True},
            {
                "id": "lakes-1914",
                "page": "the-lakes",
                "phases": False,
                "name": "The Lakes",
                "date": "September 1914",
                "site": "East of Allenstein.",
                "outcome": "The Russians left.",
                "sides": [GERMANY, RUSSIA, ALLIES],
            },
        ],
        ".plan/020-the-battle/battles/tannenberg-1914.yaml": {
            "id": "tannenberg-1914",
            "name": "Tannenberg",
            "date": "26–30 August 1914",
            "prelude": "The ring closes on 28 August, after two days of marches.",
            "sources": [{"file": ".wikipedia/Tannenberg.wiki", "gives": "Both sides.", "claims": ["020.1"]}],
            "ground": {"field": "Woods and lakes.", "front": "From north to south.", "water": True},
            "sides": [
                {
                    "name": "Germany",
                    "family": "germany",
                    "units": [
                        {
                            "id": "eighth-army",
                            "type": "infantry",
                            "strength": "about 150,000",
                            "formation": "German Eighth Army",
                            "commander": "Paul von Hindenburg (Eighth Army)",
                            "claim": "020.2",
                        }
                    ],
                },
                {
                    "name": "Russia",
                    "family": "russia",
                    "units": [
                        {
                            "id": "second-army",
                            "type": "infantry",
                            "strength": "unknown",
                            "formation": "Russian Second Army",
                            "commander": "Alexander Samsonov",
                        }
                    ],
                },
            ],
            "phases": [
                {
                    "page": "tannenberg-the-ring",
                    "title": "The ring",
                    "opens": "On 28 August.",
                    "moves": [
                        {"unit": "eighth-army", "does": "Closes the ring.", "basis": "sourced", "claim": "020.1"},
                        {
                            "unit": "second-army",
                            "does": "The army falls back.",
                            "basis": "reconstruction",
                            "why": "From the outcome.",
                        },
                    ],
                    "decides": "The ring closes.",
                }
            ],
            "card": {"sides": [GERMANY, RUSSIA], "outcome": "A German victory."},
        },
        ".plan/020-the-battle/battles/tannenberg-1914-ground.geojson": json.dumps({"type": "FeatureCollection"}),
        "shared/battles/tannenberg-1914/battle.yaml": {
            "name": "Tannenberg",
            "date": "26–30 August 1914",
            "result": "German victory",
            "lnglat": [20.1, 53.5],
            "images": ["tannenberg-field"],
        },
        "shared/battles/lakes-1914/battle.yaml": {
            "name": "The Lakes",
            "date": "September 1914",
            "result": "German victory",
            "lnglat": [20.5, 54.0],
            "images": ["lakes-photo"],
        },
    }
    files[".plan/rough-zones.yaml"] = rough_zones(files[".plan/map-design.yaml"])
    return copy.deepcopy(files)


class Fast(yaml.CSafeDumper):
    """The safe dumper in C, with what this module taught the safe dumper to write. It writes the same text five
    times faster, and the tests write the story some twelve thousand times."""

    yaml_representers = dict(yaml.SafeDumper.yaml_representers)
    yaml_multi_representers = dict(yaml.SafeDumper.yaml_multi_representers)


def dump(data):
    return yaml.dump(data, Dumper=Fast, allow_unicode=True, sort_keys=False)


BATTLE = "tannenberg-1914"
PLAN_OF_BATTLE = f".plan/020-the-battle/battles/{BATTLE}.yaml"
NO_PHASES = {"battle": BATTLE, "ruling": "no-phases", "reason": "No file gives the positions of both sides."}


def unplanned(files):
    """A change: the battle with phases has no plan yet, so no ground file, no phase page and no card."""
    files[PLAN_OF_BATTLE] = files[f".plan/020-the-battle/battles/{BATTLE}-ground.geojson"] = None
    files[f"shared/battles/{BATTLE}/battle.yaml"] = None
    pages = files[".plan/020-the-battle/pages.yaml"]
    pages[:] = [page for page in pages if page.get("phase_of") != BATTLE]
    text = files[".plan/020-the-battle/text.yaml"]["pages"]["tannenberg"]
    text["images"] = [image for image in text.get("images") or [] if image.get("on") != f"card {BATTLE}"]


def card_alone(files):
    """A change: the overseer ruled `no-phases` for the battle, and its section coordinator wrote it as a battle
    with a card alone. The page list keeps `phases: true`, as the brief has it and as it was agreed."""
    card, images = files[f"shared/battles/{BATTLE}/battle.yaml"], files[".plan/020-the-battle/text.yaml"]
    kept = copy.deepcopy(images["pages"]["tannenberg"].get("images"))
    unplanned(files)
    if kept:
        images["pages"]["tannenberg"]["images"] = kept
    files[f"shared/battles/{BATTLE}/battle.yaml"] = card
    files[".plan/rulings.yaml"]["battles"] = [dict(NO_PHASES)]
    files[".plan/020-the-battle/battles.yaml"][0] = {
        "id": BATTLE,
        "page": "tannenberg",
        "phases": False,
        "name": "Tannenberg",
        "date": "26–30 August 1914",
        "site": "Allenstein.",
        "outcome": "A German victory.",
        "sides": [copy.deepcopy(GERMANY), copy.deepcopy(RUSSIA)],
    }


def build(root, change=None, slices=True):
    """Writes the story under `root` and gives its folder. `change` takes the files and changes them in place."""
    files, story = fresh(), root / "content" / "a-story"
    if change:
        change(files)
    stray = {path: value for path, value in files.items() if path.startswith(".plan/brief/")}
    put(story, {path: value for path, value in files.items() if path not in stray})
    if slices and (story / ".plan" / "brief.yaml").is_file():
        with contextlib.suppress(Exception):  # a brief a test broke on purpose is not cut
            Brief(story).write()
    put(story, stray)  # after the cut, which takes away a slice of no section
    if ".plan/articles.yaml" not in files:
        answered(story)
    return story


def answered(story, answers=None):
    """Writes the source reviewer's answers for the list and the articles as they are now: `same` for each article,
    but for the titles of `answers`, which are `not-same` with that reason. Their `read` is computed, so no test
    writes it by hand."""
    from story.articles import Articles

    articles, answers = Articles(story), answers or {}
    entries = [{"title": title, "about": "What the article is.",
                **({"answer": "not-same", "why": answers[title]} if title in answers else {"answer": "same"})}
               for title in dict.fromkeys(articles.titles)]
    articles.answers.parent.mkdir(parents=True, exist_ok=True)
    articles.answers.write_text(dump({"read": articles.fingerprint(), "articles": entries}))


def put(story, files):
    for path, value in files.items():
        if value is None:
            continue
        file = story / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(value if isinstance(value, str) else dump(value))
