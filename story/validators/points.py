"""Which zone holds each place a section marks, page by page, and how far the place is from the zone's edge. Ported
from scripts/points.mjs, whose header says it all; run from the repository root:

    python -m story.validators.points <story> <section number> [--near <km>] [--cache <dir>]

The places are the markers of the section's plan, .plan/<number>-<id>/pages.yaml, with the zones and the frame of
each page from map.yaml beside it, or, with no such plan, those of each page.yaml under pages/<number>-<id>/. A
zone's shape is the one the build drew, <cache>/stories/<story>/zones.json, else its drawing in a zones folder,
"uncut". One line per place and page, the places nearest a border first:

    <km>  <place>  <page>: in <zone>, <km> from its edge[, the coast], <km> from <the nearest other zone>

`points()` returns what the script prints, a text for each console.log, and raises Unreadable where the script
stops with status 2."""

import json
import math
import posixpath
import re
import sys

import numpy as np

from . import turf
from .common import story_dir
from .js_like import (UNDEFINED, YamlError, js_cos, js_fixed, js_get, js_hypot, js_items, js_iter, js_join,
                      js_number, js_string, js_to_number, js_truthy, load_yaml, nullish, numbered, read_text, walk)

USAGE = "usage: node scripts/points.mjs <story> <section number> [--near <km>] [--cache <dir>], from the repo root"
# what `flag in opts` also finds on a plain object: Object.prototype's names, which the script takes as options
PROTOTYPE = {"constructor", "__defineGetter__", "__defineSetter__", "hasOwnProperty", "__lookupGetter__",
             "__lookupSetter__", "isPrototypeOf", "propertyIsEnumerable", "toString", "valueOf", "__proto__",
             "toLocaleString"}


class Unreadable(Exception):
    """The section cannot be read: the script prints the message to stderr and ends with status 2."""


def read(file):
    """A YAML file's value, {} for an empty one."""
    value = load_yaml(read_text(file))
    return {} if nullish(value) else value


def read_json(file):
    """JSON.parse of a file."""
    with open(file, encoding="utf-8", errors="replace") as f:
        return json.load(f)


def bare(name):
    """A folder's name without its number."""
    return re.sub(r"^[0-9]+-", "", name)


def km(v):
    """A distance as the lines print it: a tenth below 10 km, whole kilometres above."""
    return js_fixed(v, 1) if v < 10 else js_fixed(v, 0)


def _key(value):
    """A key under which JavaScript's Set and Map tell values apart: by type and value, an object by itself."""
    if isinstance(value, bool):
        return ("b", value)
    if isinstance(value, (int, float)):
        return ("n", float(value))
    if isinstance(value, str) or value is None or value is UNDEFINED:
        return ("s", value) if isinstance(value, str) else ("u", repr(value))
    return ("o", id(value))


def _outside(p, box):
    """True where a point lies outside a page's bbox; a corner the YAML does not give is no border, as a
    comparison with undefined is false."""
    if not js_truthy(box):
        return False
    w, s, e, n = (js_get(box, str(i)) for i in range(4))

    def number(v):
        """True for a number, which a bool is not."""
        return isinstance(v, (int, float)) and not isinstance(v, bool)

    return (number(w) and p[0] < w) or (number(e) and p[0] > e) or (number(s) and p[1] < s) or \
        (number(n) and p[1] > n)


def _section_pages(story, number):
    """The section's pages, [{id, markers, zones, bbox}], where they come from, and the notes printed first."""
    notes = []
    plan_name = numbered(js_join(story, ".plan"), number)
    if plan_name and posixpath.exists(js_join(story, ".plan", plan_name, "pages.yaml")):
        folder = js_join(story, ".plan", plan_name)
        map_file = js_join(folder, "map.yaml")
        plan_map = read(map_file) if posixpath.exists(map_file) else {}
        if not posixpath.exists(map_file):
            notes.append(f"note: {folder} has no map.yaml yet, so no page has zones or a frame.\n")
        listed = read(js_join(folder, "pages.yaml"))
        pages = []
        for p in listed if isinstance(listed, list) else [listed]:
            if not js_truthy(js_get(p, "id")) or js_truthy(js_get(p, "phase_of")):
                continue
            entry = js_get(plan_map, js_string(p["id"]))
            pages.append({"id": p["id"], "markers": _or(js_get(p, "markers"), []),
                          "zones": _or(js_get(entry, "zones"), []), "bbox": _or(js_get(entry, "bbox"), None)})
        return pages, js_join(folder, "pages.yaml"), notes
    name = numbered(js_join(story, "pages"), number)
    if not name:
        raise Unreadable(f"{story} has no section numbered {number}, in .plan/ or in pages/")
    source = js_join(story, "pages", name)
    pages = []
    for file in walk(source, lambda n, full: n == "page.yaml"):
        page = read(file)
        if js_get(js_get(page, "emblem"), "kind") == "battle-plan":
            continue
        box = js_get(page, "bbox")
        pages.append({"id": bare(posixpath.basename(posixpath.dirname(file))),
                      "markers": _or(js_get(page, "markers"), []), "zones": _or(js_get(page, "zones"), []),
                      "bbox": box if isinstance(box, list) else None})
    return pages, source, notes


def _or(value, default):
    """value ?? default."""
    return default if nullish(value) else value


class _Story:
    """The places, zones and families of a story, read as the script reads them, each at most once."""

    def __init__(self, story, cache):
        self.story = story
        self.points = {}
        for file in walk(story, lambda n, full: n == "markers.yaml"):
            for ident, m in js_items(read(file)):
                if isinstance(js_get(m, "lnglat"), list):
                    self.points.setdefault(ident, m["lnglat"])
        self.cache_file = js_join(cache, "stories", posixpath.basename(story), "zones.json")
        self.built = None
        if posixpath.exists(self.cache_file):
            self.built = _or(js_get(read_json(self.cache_file), "shapes"), {})
        self.drawings = self.aliases = None
        story_file = read(js_join(story, "story.yaml"))
        self.families = _or(js_get(js_get(story_file, "harita"), "families"),
                            _or(js_get(story_file, "families"), {}))
        self.zones = {}
        self.coast = {}

    def rank(self, z):
        """The priority of a zone's family, Infinity for a family with none."""
        return _or(js_get(js_get(self.families, js_string(z["family"])), "priority"), math.inf)

    def drawing(self, ident, seen=None):
        """A zone's drawing from a zones folder, or of the zone it names in a zones.yaml: {feature, family}."""
        seen = set() if seen is None else seen
        if self.drawings is None:
            self.drawings, self.aliases = {}, {}
            for file in walk(self.story, lambda n, full: n.endswith(".geojson") and "zones" in full.split("/")):
                self.drawings.setdefault(posixpath.basename(file)[: -len(".geojson")], file)
            for file in walk(js_join("content", "shared", "zones"), lambda n, full: n == "zone.geojson"):
                self.drawings.setdefault(posixpath.basename(posixpath.dirname(file)), file)
            for file in walk(self.story, lambda n, full: n == "zones.yaml"):
                for k, v in js_items(read(file)):
                    if js_truthy(js_get(v, "zone")):
                        self.aliases.setdefault(k, v)
        key = js_string(ident)
        if self.drawings.get(key):
            doc = read_json(self.drawings[key])
            f = doc["features"][0] if js_get(doc, "type") == "FeatureCollection" else doc
            return {"feature": f, "family": _or(js_get(js_get(f, "properties"), "family"), None)}
        if key not in self.aliases or key in seen:
            return None
        seen.add(key)
        alias = self.aliases[key]
        of = self.drawing(js_string(alias["zone"]), seen)
        return of and {"feature": of["feature"], "family": _or(js_get(alias, "family"), of["family"])}

    def zone(self, ident):
        """A zone ready to measure, {id, uncut, family, feature, box, rings}, or None for one with no shape."""
        key = js_string(ident)
        if key not in self.zones:
            cut = js_get(self.built, key) if self.built is not None else None
            cut = cut if js_truthy(js_get(cut, "geometry")) else None
            drawn = None if cut else self.drawing(ident)
            feature = cut if cut is not None else (drawn["feature"] if drawn else UNDEFINED)
            self.zones[key] = {
                "id": ident, "uncut": not cut, "family": drawn["family"] if drawn else UNDEFINED, "feature": feature,
                "box": turf.bbox(feature), "rings": rings(feature),
            } if js_truthy(js_get(feature, "geometry")) else None
        return self.zones[key]

    def to_coast(self, p):
        """km from a point to the coast, by Natural Earth land within a degree and a half of it."""
        key = " ".join(js_number(v) for v in p)
        if key not in self.coast:
            box = [p[0] - 1.5, p[1] - 1.5, p[0] + 1.5, p[1] + 1.5]
            near = [turf.bbox_clip(f, box) for f, b in turf.land_polygons()
                    if b[2] > box[0] and b[0] < box[2] and b[3] > box[1] and b[1] < box[3]]
            near = [f for f in near if len(f["geometry"]["coordinates"])]
            # the clip closes the land along the box, 1.5 degrees off: no nearer than any coast inside it that
            # matters here
            self.coast[key] = to_rings(p, [r for f in near for r in rings(f)]) if near else math.inf
        return self.coast[key]


def rings(feature):
    """A zone's rings as lines, each with its box."""
    out = []
    for f in turf.flatten(feature):
        for c in f["geometry"]["coordinates"]:
            turf.line_string(c)
            line = turf.Line(c)
            ends = np.vstack([line.starts, line.ends])
            lo, hi = ends.min(axis=0), ends.max(axis=0)
            out.append({"line": line, "box": [float(lo[0]), float(lo[1]), float(hi[0]), float(hi[1])]})
    return out


def to_rings(p, rings_):
    """km from a point to the nearest of some rings; a ring whose box lies farther than the best so far is
    skipped, the rings taken nearest box first, as the script takes them."""
    kx, ky = 111.32 * js_cos(p[1] * math.pi / 180), 110.57

    def floor(b):
        """No nearer than this to a ring in box b, by a flat earth and a margin."""
        return js_hypot(max(b[0] - p[0], 0, p[0] - b[2]) * kx, max(b[1] - p[1], 0, p[1] - b[3]) * ky) * 0.98

    best = math.inf
    for low, r in sorted(((floor(r["box"]), r) for r in rings_), key=lambda e: e[0]):
        if low >= best:
            break
        best = min(best, r["line"].distance(p))
    return best


def inside(p, z):
    """True where a zone holds a point."""
    b = z["box"]
    return b[0] <= p[0] <= b[2] and b[1] <= p[1] <= b[3] and turf.boolean_point_in_polygon(p, z["feature"])


def points(story_name, number, near=math.inf, cache=".cache/kitap"):
    """What points.mjs prints for a section: a text for each line it logs, notes first, then the lines within
    near km, then the places with no point, the zones with no shape and the count."""
    story = story_dir(story_name)
    if not story:
        raise Unreadable(f"{story_name}: no story folder has that name")
    story = str(story)
    pages, source, out = _section_pages(story, number)
    s = _Story(story, cache)
    if s.built is None:
        out.append(f"note: {s.cache_file} is missing, so every zone is its drawing, uncut. Build the story to test "
                   "what the reader sees.\n")
    lines, missing, shapeless = [], {}, {}
    for page in pages:
        shown = []
        for ident in js_iter(page["zones"]):
            z = s.zone(ident)
            if z is None:
                shapeless.setdefault(_key(ident), ident)
            else:
                shown.append(z)
        for ident in js_iter(page["markers"]):
            p = s.points.get(js_string(ident))
            if p is None:
                missing.setdefault(_key(ident), ident)
                continue
            lines.append(_line(s, page, shown, ident, [float(p[0]), float(p[1])]))
    lines.sort(key=lambda line: line[0])
    kept = [text for key, text in lines if key <= near]
    if kept:
        out.append("\n".join(kept))
    if missing:
        out.append(f"\nno lnglat in any markers.yaml of {story}: {', '.join(js_string(m) for m in missing.values())}")
    if shapeless:
        out.append("\nno shape, in the build or in a zones folder: "
                   + ", ".join(js_string(z) for z in shapeless.values()))
    places = {_key(m): m for page in pages for m in (page["markers"] if isinstance(page["markers"], list)
                                                      else [page["markers"]])}
    out.append(f"\n{len(kept)} of {len(lines)} lines, from {source}: {len(pages)} pages, {len(places)} places.")
    return out


def _line(s, page, shown, ident, p):
    """The (key, text) of one place on one page."""
    def holds(z, among):
        """among.includes(z): the very zone, as JavaScript compares objects."""
        return any(z is y for y in among)

    every = [z for z in shown if inside(p, z)]
    top = min((s.rank(z) for z in every), default=math.inf)
    # of two uncut drawings that hold the place, the one that outranks the other holds it, and the other lies
    # under it
    holders = every if any(not z["uncut"] for z in every) else [z for z in every if s.rank(z) == top]
    under = [z for z in every if not holds(z, holders)]
    others = [z for z in shown if not holds(z, every)]
    # an uncut drawing is cut only by a zone that outranks it, so a zone it outranks marks no border of it
    cut = all(not z["uncut"] for z in holders)
    rivals = others if cut else [z for z in others if s.rank(z) <= top]
    nxt = min(({"id": z["id"], "km": to_rings(p, z["rings"])} for z in rivals), key=lambda n: n["km"], default=None)
    off = ", outside the page's bbox" if _outside(p, page["bbox"]) else ""
    next_km = nxt["km"] if nxt else math.inf
    if not holders:
        key = next_km
        if not len(page["zones"]):
            text = "bare, the page has no zones"
        elif nxt:
            text = f"bare, {km(nxt['km'])} km from {js_string(nxt['id'])}"
        else:
            text = "bare, no zone of the page has a shape"
    else:
        edge = min(to_rings(p, z["rings"]) for z in holders)
        at_coast = cut and edge < 25 and abs(s.to_coast(p) - edge) <= max(1.5, edge * 0.2)
        key = next_km if at_coast else min(edge, next_km)
        text = (f"in {' and '.join(js_string(z['id']) for z in holders)}{'' if cut else ' (uncut)'}"
                + (f", drawn over {' and '.join(js_string(z['id']) for z in under)}" if under else "")
                + f", {km(edge)} km from its edge{', the coast' if at_coast else ''}"
                + (f", {km(nxt['km'])} km from {js_string(nxt['id'])}" if nxt else ""))
    shown_key = ("-" if key == math.inf else km(key)).rjust(6)
    return key, f"{shown_key} km  {js_string(ident)}  {js_string(page['id'])}: {text}{off}"


def main(argv):
    """The command line: the script's arguments, its output, its status."""
    near, cache, names = math.inf, ".cache/kitap", []
    i = 0
    while i < len(argv):
        flag = argv[i][2:] if argv[i].startswith("--") else None
        if flag is None:
            names.append(argv[i])
        elif (flag in ("near", "cache") or flag in PROTOTYPE) and i + 1 < len(argv):
            i += 1
            if flag == "cache":
                cache = argv[i]
            elif flag == "near":
                near = js_to_number(argv[i])
        else:
            return _stop(f"unknown option {argv[i]}\n{USAGE}")
        i += 1
    if len(names) != 2 or math.isnan(near):
        return _stop(USAGE)
    try:
        out = points(names[0], names[1], near, cache)
    except Unreadable as e:
        return _stop(str(e))
    except YamlError as e:      # node throws: its stack trace is not ported, the line naming the error stands for it
        print(e.line, file=sys.stderr)
        return 1
    for text in out:
        print(text)
    return 0


def _stop(message):
    """Prints a message to stderr as the script's stop() does, and gives its status."""
    print(message, file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
