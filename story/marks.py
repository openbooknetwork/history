"""The marks of the English texts a reader of the site sees: which apostrophe, which quotes, which dash. The rule is in
`agents/text.md`, "Marks". It reads a work's snapshot (story.changes), which holds what its producer owns and nothing
else, so a task and a reviewer's own check (story.fingerprint) ask the same question of the same files.

It holds English alone. Turkish and French write other marks, and a language gets a rule of its own first."""

import json
import re
from pathlib import PurePosixPath

from . import changes

# The stories whose texts held other marks when the rule came, by folder name. Mending one mark opens every review of
# its text again and puts its translations out of date, so their own files are left alone. A story that is mended
# goes off the list.
BEFORE_MARKS = (
    "alexander-the-great", "american-revolutionary-war", "ataturk-turkish-republic", "black-death",
    "expedition-of-the-thousand", "genpei-war", "hussite-wars", "joan-of-arc", "maya-civilization",
    "napoleonic-wars", "ottoman", "ottoman-bayezid-ii", "ottoman-selim-i", "ottoman-suleyman-i", "punic-wars",
    "texas-revolution", "viking-age", "ww1-east-1914-1916", "ww1-ottoman-1914-1918", "ww1-road-to-war",
    "ww1-sea-and-colonies-1914-1918", "ww1-verdun-and-the-somme", "ww1-west-1914-1915", "ww1-west-1917",
    "ww1-west-1918",
)

# The keys whose words a reader sees, by the name of their file.
KEYS = {
    "page.yaml": {"title", "date", "name"},
    "group.yaml": {"title"},
    "markers.yaml": {"label", "note"},
    "zones.yaml": {"name"},
    "battle.yaml": {"name", "date", "result", "strength", "casualties", "commanders"},
    "image.yaml": {"caption"},
    "entry.yaml": {"title", "role", "born", "died"},
    "people-names.yaml": {"title"},
}
# The part of the maps' snapshot: each page's page.yaml, and the shared markers its pages name.
MAPS = KEYS["page.yaml"] | KEYS["markers.yaml"]
# A key whose values are other people's words, as they wrote them.
QUOTED = {"sources", "native", "also", "credit"}

STRAIGHT = str.maketrans("‘’‚‛“”„‟", "''''\"\"\"\"")
CURLY = re.compile("[‘’‚‛“”„‟]")
QUOTATION = re.compile(r'"[^"]*"')
FILLED = re.compile(r"^[ \t]*@image[^\n]*|`[^`\n]*`|(?<=\]\()[^)\n]*(?=\))|https?://\S+|<!--[\s\S]*?-->"
                    r"|^[ \t|:-]+$", re.M)
# Each mark but the curly ones, with what to write instead. `outside`: a quotation keeps it, as its source has it.
OUTSIDE = (
    (re.compile("—"), "no em dash outside a quotation: a comma, a colon or a new sentence"),
    (re.compile("…"), "no ellipsis outside a quotation"),
)
ANYWHERE = (
    (re.compile(r"\.\.\."), "`…`, and only inside a quotation"),
    (re.compile(r"--+"), "no double hyphen"),
    (re.compile("[\u00ad\u200b-\u200f\u2060\ufeff\ufffd]"), "no invisible or broken character"),
    (re.compile("[\u00a0\u202f](?![^\\W\\d_]|[°%])|(?<![0-9])[\u00a0\u202f]"),
     "a no-break space only between a figure and its unit"),
    (re.compile(r"−(?![0-9])"), "a minus sign only before a figure"),
    (re.compile(r"(?<=[^\s|])[ ]{2,}(?=[^\s|])"), "one space"),
)
DASH = re.compile(r"(\s?)–(\s?)")
NEAR = 4  # the words on each side of a spaced dash among which a span has a figure


def _filled(text):
    """The text with what is no text of the reader's, such as an address, filled so that every place stays."""
    return FILLED.sub(lambda m: re.sub(r"[^\n]", "x", m[0]), text)


def _dashes(text):
    for found in DASH.finditer(text):
        before, after = text[:found.start()], text[found.end():]
        spaced = found[1] and found[2]
        if spaced:
            near = " ".join(before.split()[-NEAR:] + after.split()[:NEAR])
            if re.search(r"[0-9]", near):
                continue
        elif not found[1] and not found[2] and before.strip() and after.strip():
            continue
        yield found.start(), found.end(), ("an en dash closed up between two words or figures, or with spaces in a "
                                           "span of dates, and never as a break in a sentence")


def faults(text):
    """Each mark of a text that breaks the rule, as (line, the words around it, what to write)."""
    read = _filled(text)
    found = [(m.start(), m.end(), f"`{m[0].translate(STRAIGHT)}`") for m in CURLY.finditer(read)]
    plain = read.translate(STRAIGHT)
    # a quotation ends with its paragraph, so one mark that is missing hides no other paragraph
    quoted, at = [], 0
    for paragraph in re.split(r"(\n\s*\n)", plain):
        quoted += [(at + m.start(), at + m.end()) for m in QUOTATION.finditer(paragraph)]
        at += len(paragraph)
    found += [(m.start(), m.end(), says) for mark, says in OUTSIDE for m in mark.finditer(plain)
              if not any(start < m.start() < end for start, end in quoted)]
    found += [(m.start(), m.end(), says) for mark, says in ANYWHERE for m in mark.finditer(plain)]
    found += _dashes(plain)
    return [(text.count("\n", 0, start) + 1, " ".join(text[max(0, start - 20):end + 20].split()), says)
            for start, end, says in sorted(found)]


def exempt(name, story):
    """True for a file of a story's own that was written before the rule. What the story gives the book's glossary is
    held in every story: a title of its people's names is copied into an entry."""
    return story in BEFORE_MARKS and (name == "part" or f"content/{story}/" in name) and "/.plan/glossary/" not in name


def _moved(snapshot):
    """The image folders a list of the snapshot took over from a story as they were: nobody may change their caption."""
    rows = [row for name, text in snapshot.items() if name.endswith("images.yaml") and "/.plan/" in name
            for row in changes.parse(name, text or "") or [] if isinstance(row, dict)]
    return {str(row.get("image")) for row in rows if row.get("moved") is True}


def _fields(name, text):
    """The (place, words) of a file's text that a reader sees."""
    path = PurePosixPath(name)
    if path.suffix == ".md":
        return [("", text)] if path.name == "en.md" else []
    if path.suffix == ".geojson":
        # read as JSON, since a map's file is long and a YAML reader takes seconds for it
        try:
            shape = json.loads(text) if "/.plan" not in name else {}
            shapes = shape.get("features") or [shape]
        except (ValueError, AttributeError):
            shapes = []
        names = [(shape.get("properties") or {}).get("name") for shape in shapes if isinstance(shape, dict)]
        return [("name", said) for said in names if isinstance(said, str)]
    data = changes.parse(name, text)
    if name == "part":
        keys = MAPS if isinstance(data, dict) and "shared markers" in data else set()
    elif path.name == "battle.yaml" and path.parent.parent.name != "battles":
        keys = set()  # a battle's plan, and not its card
    else:
        keys = KEYS.get(path.name, set())
    found = []
    for place, value in changes.leaves(data).items() if keys else ():
        key = next((part for part in reversed(place) if not part.isdigit()), "")
        if key in keys and isinstance(value, str) and not QUOTED & set(place):
            found.append((".".join(place), value))
    return found


def work_faults(snapshot, story):
    """Each mark that breaks the rule in a producer's work, a line each, from the work's snapshot. `story` is the
    story's folder name."""
    moved, lines = _moved(snapshot), []
    for name, text in sorted(snapshot.items()):
        if text is None or exempt(name, story) or PurePosixPath(name).parent.name in moved:
            continue
        for place, words in _fields(name, text):
            for line, near, says in faults(words):
                where = f"{'the maps' if name == 'part' else name}: {place or f'line {line}'}"
                lines.append(f'{where}: "{near}": {says}')
    return lines
