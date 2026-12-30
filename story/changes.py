"""The typed changes of a producer's work. A reviewer that fixes on the fly writes the types of its change, as
`story.fingerprint --since` computes them, and Winslow asks the producer whether the change is of those types
(`accepts_change`). Every producer answers the same way: from
two snapshots of its work, one for each fingerprint, which `story.reviews.digest` saves and this module compares.

The types, the same for every producer:

- `fact`: what the story claims changes: a date, a figure, a name, a side, a holder, a source, which zones, routes
  and markers a page shows.
- `wording`: words alone, with every number, name, link and negation kept: a text, a marker's note or label, a
  route's or a unit's name, a caption.
- `geometry`: where a thing is drawn: a border, a route's line, a marker's or a unit's place, size or facing.
- `layout`: how a page is framed and drawn: its box, an icon, a line's style, a unit's rows.

A change is accepted when it names every type it records (`recorded`). A change named `fact` may also reword.

The text of a section has the wall. Its reviewers sit in three compartments in order, `section`, `story` and
`revise`, and a change of the text is named by the compartment of the reviewer that made it: `story-fact`,
`section-wording`. A reviewer lists the names it reads again, so a change of a later compartment asks no earlier
one. Battles, maps, zones and images keep the four plain names.
"""

import hashlib
import json
import os
import threading
import re
import time
from pathlib import Path

import yaml

from .cleantext import clean
from .disk import ROOT
from .parsecache import parsed

SNAPSHOTS = ROOT / ".winslow" / "local" / "snapshots"

# The types each producer declares, by its task's name: its `content_types`.
ALL = ("fact", "geometry", "layout", "wording")
TEXT_TYPES = ("section-fact", "section-wording", "story-fact", "story-wording", "revise-fact", "revise-wording")
DECLARED = {"write-texts": TEXT_TYPES, "find-images": ("fact", "wording"), "draw-maps": ALL,
            "build-battle": ALL, "draw-zones": ("fact", "geometry"),
            # the glossary of a finished story: its entries with the words bound to them, and the entries' images
            "write-entries": ("fact", "wording"), "find-entry-images": ("fact", "wording"),
            # and its people: the list, the names, the entries with the names bound to them, and their images
            "pick-people": ("fact", "wording"), "name-people": ("fact", "wording"),
            "write-people": ("fact", "wording"), "find-person-images": ("fact", "wording")}
# The compartment of each reviewer that may change a text, by its task's name. A reviewer with no entry, such as
# `check-images` or an auditor of maps or battles, names its changes plain.
COMPARTMENT = {"check-texts": "section", "review-texts": "section", "edit-story": "story", "read-story": "story",
               "audit-story": "story", "revise-facts": "revise", "revise-wording": "revise"}
# The stories built before the self-check and the wall, by folder name. Their round files name a change of a text
# `fact` or `wording`, and Winslow reads no change from a file that names a type its producer does not declare:
# every pass a typed change carried would be lost, and the finished story's reviews would open again. So for these
# stories the text and its reviewers keep the plain types of PLAIN and no compartment, and `story.reviews.unchecked`
# holds none of their rounds.
BEFORE_WALL = ("genpei-war", "expedition-of-the-thousand")
PLAIN = {"write-texts": ("fact", "wording"), "check-texts": ("fact",), "review-texts": ("fact", "wording"),
         "edit-story": ("fact",), "audit-story": ("fact", "geometry"), "revise-facts": ("fact",),
         "revise-wording": ("fact", "wording")}


def plain(name, story):
    """The types a task of this name has in this story where they are not the ones its class sets: those of PLAIN
    for a story of BEFORE_WALL, else None. `story` is the story's folder name."""
    return PLAIN.get(name) if story in BEFORE_WALL else None


def declared(name, story=None):
    """The types the producer of this task name declares in a story."""
    return plain(name, story) or DECLARED[name]


def compartment(reviewer, producer, story=None):
    """The compartment a reviewer's change of a producer's work is named with, by the two task names: None for any
    producer but the text, for a reviewer with no compartment, and in a story of BEFORE_WALL."""
    return COMPARTMENT.get(reviewer) if producer == "write-texts" and story not in BEFORE_WALL else None

# The words that turn a sentence into its opposite.
NEGATIONS = {"not", "no", "never", "nor", "none", "nothing", "without", "neither", "cannot"}
# Capitalised words that start a sentence and name nothing.
FUNCTION = {"a", "an", "the", "in", "on", "at", "by", "for", "from", "to", "of", "with", "and", "but", "or", "so",
            "as", "after", "before", "when", "while", "then", "there", "here", "it", "its", "he", "she", "they",
            "his", "her", "their", "this", "that", "these", "those", "who", "what", "which", "where", "each",
            "some", "many", "most", "all", "both", "one", "two", "three", "only", "even", "yet", "still", "now",
            "once", "until", "over", "under", "into", "within", "between", "against", "among", "through", "during"}

# The type of a field, by its key. A string under a wording key is wording while its facts stay; any key not named
# here is a fact.
WORDING = {"note", "label", "name", "title", "caption", "result", "strength", "casualties", "what", "summary"}
GEOMETRY = {"lnglat", "at", "path", "coordinates", "facing", "width", "depth"}
LAYOUT = {"bbox", "icon", "rows", "style", "arrows", "rank", "zoom"}
# The page generators: their output is in the snapshot, so a change of the script alone changes nothing.
SCRIPTS = (".mjs", ".js")
TEXT = (".md", ".yaml", ".yml", ".json", ".geojson", ".txt")


def save(fingerprint, parts, paths):
    """Save the snapshot of a fingerprint, once: the same fingerprint always has the same content."""
    file = SNAPSHOTS / f"{fingerprint}.json"
    if file.is_file():
        return
    contents = {"part": json.dumps(parts, sort_keys=True, ensure_ascii=False, default=str),
                **{name: value for path in paths for name, value in _read(Path(path))}}
    file.parent.mkdir(parents=True, exist_ok=True)
    # a name of its own for each thread: two checks of one round may save the same fingerprint at once, and the
    # second would find its temporary file gone
    temporary = file.with_name(f"{file.name}.{os.getpid()}.{threading.get_ident()}.tmp")
    temporary.write_text(json.dumps(contents, ensure_ascii=False, sort_keys=True))
    temporary.replace(file)


def _read(path):
    """The (name, content) of each file at the path: the text of a text file, the digest of any other."""
    files = sorted(p for p in path.rglob("*") if p.is_file()) if path.is_dir() else [path]
    for file in files:
        name = str(file.relative_to(ROOT)) if file.is_relative_to(ROOT) else str(file)
        if not file.is_file():
            yield name, None
        elif file.suffix in TEXT:
            text = file.read_text(errors="replace")
            yield name, clean(text) if file.suffix == ".md" else text
        else:
            yield name, "sha256:" + hashlib.sha256(file.read_bytes()).hexdigest()


def age(fingerprint, now=None):
    """The seconds since the snapshot of a fingerprint was saved, which is since a check first saw the work as it
    stands: None where none was saved. A work that comes back to an earlier version has that version's age."""
    file = SNAPSHOTS / f"{fingerprint}.json"
    try:
        return (time.time() if now is None else now) - file.stat().st_mtime
    except OSError:
        return None


def load(fingerprint):
    """The snapshot of a fingerprint, or None where none was saved."""
    file = SNAPSHOTS / f"{fingerprint}.json"
    return json.loads(file.read_text()) if file.is_file() else None


def facts(text):
    """What a change of wording keeps: the numbers, the names, the links and markers, and the negations, as a
    sorted list."""
    # a curly apostrophe and a straight one write one name (story.marks)
    words = re.findall(r"[^\W_]+(?:'[^\W_]+)?", re.sub("[‘’]", "'", text))
    lowered = {w for w in words if w[:1].islower()}
    numbers = re.findall(r"\d+", text)
    links = re.findall(r"\[\[[^\]]*\]\]|\{\{[^}]*\}\}|\]\([^)]*\)", text)
    names = [w for w in words if w[:1].isupper() and w.lower() not in FUNCTION and w.lower() not in lowered]
    negations = [w.lower() for w in words if w.lower() in NEGATIONS or w.lower().endswith("n't")]
    return sorted(numbers + links + names + negations)


def _prose(old, new):
    return "wording" if facts(old) == facts(new) else "fact"


def leaves(data, path=()):
    """Each leaf of parsed data by its path of keys, list items by their index."""
    if isinstance(data, dict):
        return {k: v for key, value in data.items() for k, v in leaves(value, (*path, str(key))).items()}
    if isinstance(data, list) and not (data and all(isinstance(x, (int, float)) for x in data)):
        return {k: v for i, value in enumerate(data) for k, v in leaves(value, (*path, str(i))).items()}
    return {path: data}


def _field(path, old, new):
    """The type of a change of one field."""
    key = next((p for p in reversed(path) if not p.isdigit()), "")
    if key in LAYOUT:
        return "layout"
    if key in GEOMETRY:
        return "geometry"
    if key in WORDING and isinstance(old, str) and isinstance(new, str):
        return _prose(old, new)
    return "fact"


def parse(name, text):
    try:
        return parsed("changes-safe", text, yaml.safe_load)
    except (yaml.YAMLError, ValueError):  # a ValueError is a date that does not exist, 1431-02-30
        return None


def _file(name, old, new):
    """The types of a change of one file."""
    if name.endswith(SCRIPTS):
        return set()
    if old is None or new is None:
        return {"fact"}
    if name.endswith(".md") or name.endswith(".txt"):
        return {_prose(old, new)}
    if name == "part" or name.endswith((".yaml", ".yml", ".json", ".geojson")):
        before, after = (parse(name, old), parse(name, new)) if name != "part" else (json.loads(old), json.loads(new))
        if before is None or after is None:
            return {"fact"}
        a, b = leaves(before), leaves(after)
        if set(a) != set(b):
            return {"fact"}
        return {_field(path, a[path], b[path]) for path in a if a[path] != b[path]}
    return {"fact"}


def types_of(before, after):
    """The types of the change from one snapshot to the other, with the file each comes from."""
    return {(kind, name) for name in sorted(set(before) | set(after)) if before.get(name) != after.get(name)
            for kind in _file(name, before.get(name), after.get(name))}


def computed(before, after):
    """The sorted types of the change from one fingerprint to the other, from their snapshots: what a reviewer writes
    under `changes`. None where a snapshot is missing."""
    old, new = load(before), load(after)
    if old is None or new is None:
        return None
    return sorted({kind for kind, _ in types_of(old, new)})


def recorded(computed, declared, compartment=None):
    """The types a change records, of a producer that declares these types: the computed ones, as a set, where there
    are some and the producer declares each. With a compartment each computed kind is named `<compartment>-<kind>`.
    Anything else, no type, a type the producer does not declare, a missing snapshot (None), records the whole
    declared set: it wakes too many reviewers, never too few."""
    declared = set(declared)
    if computed and compartment:
        computed = {f"{compartment}-{kind}" for kind in computed}
    return computed if computed and computed <= declared else declared


def accepts(types, before, after, declared, compartment=None):
    """True when a change named with these types names every type it records. A change named `fact` may also
    reword. With a compartment, the one of the reviewer that made the change, a name of another compartment, a
    plain name and a mix of two are refused: so is the whole declared set of a change with no snapshot."""
    types, prefix = set(types), f"{compartment}-" if compartment else ""
    if not all(name.startswith(prefix) for name in types):
        return False
    kinds = computed(before, after)
    allowed = types | ({f"{prefix}wording"} if f"{prefix}fact" in types else set())
    return recorded(None if kinds is None else set(kinds), declared, compartment) <= allowed


def wording_kept(before, after):
    """The parts of a change that are more than wording, as text; empty when the change is wording alone."""
    return [f"{name}: {kind}" for kind, name in sorted(types_of(before, after)) if kind != "wording"]
