"""Which zone holds each place a section marks, page by page, and how far the place is from the zone's edge. Run from
the repository root:

    python -m story.validators.points <story> <section number> [--near <km>] [--cache <dir>]

The places are the markers of the section's plan, .plan/<number>-<id>/pages.yaml, with the zones and the frame of
each page from map.yaml beside it, or, with no such plan, those of each page.yaml under pages/<number>-<id>/. A
zone's shape is the one the build drew, <cache>/stories/<story>/zones.topo.json (story/savedzones.py), else its
drawing in a zones folder, "uncut". One line per place and page, the places nearest a border first:

    <km>  <place>  <page>: in <zone>, <km> from its edge[, the coast], <km> from <the nearest other zone>

`points()` returns what the command prints, a text for each line, and raises Unreadable where it stops with
status 2."""

import json
import math
import os
import re
import sys

import numpy as np

from . import turf
from .. import yamlread, zonepatches
from ..savedzones import BrokenZones, saved_zones
from .common import story_dir

USAGE = ("usage: python -m story.validators.points <story> <section number> [--near <km>] [--cache <dir>], "
         "from the repo root")


class Unreadable(Exception):
    """The section cannot be read: the command prints the message to stderr and ends with status 2."""


def read(file):
    """A YAML file's value, {} for an empty one. Raises yamlread.YamlError."""
    value = yamlread.load(yamlread.read(file))
    return {} if value is None else value


def get(value, key, default=None):
    """value[key] where value is a mapping, else the default."""
    found = value.get(key) if isinstance(value, dict) else None
    return default if found is None else found


def numbered(folder, number):
    """The first folder in folder whose name starts with '<number>-', by name, or None."""
    names = sorted(os.listdir(folder)) if os.path.isdir(folder) else []
    return next((n for n in names if n.startswith(f"{number}-") and os.path.isdir(os.path.join(folder, n))), None)


def walk(folder, test, found=None):
    """Every file under folder that test(name, path) accepts, each folder's entries by name, case ignored."""
    found = [] if found is None else found
    for name in sorted(os.listdir(folder), key=str.casefold) if os.path.isdir(folder) else []:
        full = os.path.join(folder, name)
        if os.path.isdir(full) and not os.path.islink(full):
            walk(full, test, found)
        elif test(name, full):
            found.append(full)
    return found


def read_json(file):
    """JSON.parse of a file."""
    with open(file, encoding="utf-8", errors="replace") as f:
        return json.load(f)


def bare(name):
    """A folder's name without its number."""
    return re.sub(r"^[0-9]+-", "", name)


def km(v):
    """A distance as the lines print it: a tenth below 10 km, whole kilometres above."""
    return f"{v:.1f}" if v < 10 else f"{v:.0f}"


def _key(value):
    """A key that tells ids apart by type and value, a mapping or a list by itself."""
    return (type(value).__name__, value) if isinstance(value, (str, int, float, bool, type(None))) else ("o", id(value))


def _outside(p, box):
    """True where a point lies outside a page's bbox; a corner that is no number is no border."""
    if not isinstance(box, list):
        return False
    w, s, e, n = (box + [None] * 4)[:4]

    def number(v):
        """True for a number, which a bool is not."""
        return isinstance(v, (int, float)) and not isinstance(v, bool)

    return (number(w) and p[0] < w) or (number(e) and p[0] > e) or (number(s) and p[1] < s) or \
        (number(n) and p[1] > n)


def _section_pages(story, number):
    """The section's pages, [{id, markers, zones, bbox}], where they come from, and the notes printed first."""
    notes = []
    plan_name = numbered(os.path.join(story, ".plan"), number)
    if plan_name and os.path.exists(os.path.join(story, ".plan", plan_name, "pages.yaml")):
        folder = os.path.join(story, ".plan", plan_name)
        map_file = os.path.join(folder, "map.yaml")
        plan_map = read(map_file) if os.path.exists(map_file) else {}
        if not os.path.exists(map_file):
            notes.append(f"note: {folder} has no map.yaml yet, so no page has zones or a frame.\n")
        listed = read(os.path.join(folder, "pages.yaml"))
        added = zonepatches.recorded(story)  # a page is drawn with them, so a marker in one stands on no bare land
        pages = []
        for p in listed if isinstance(listed, list) else [listed]:
            if not get(p, "id") or get(p, "phase_of"):
                continue
            entry = get(plan_map, str(p["id"]))
            pages.append({"id": p["id"], "markers": get(p, "markers", []),
                          "zones": zonepatches.joined(get(entry, "zones", []), added.get(str(p["id"]))),
                          "bbox": get(entry, "bbox")})
        return pages, os.path.join(folder, "pages.yaml"), notes
    name = numbered(os.path.join(story, "pages"), number)
    if not name:
        raise Unreadable(f"{story} has no section numbered {number}, in .plan/ or in pages/")
    source = os.path.join(story, "pages", name)
    pages = []
    for file in walk(source, lambda n, full: n == "page.yaml"):
        page = read(file)
        if get(get(page, "emblem"), "kind") == "battle-plan":
            continue
        box = get(page, "bbox")
        pages.append({"id": bare(os.path.basename(os.path.dirname(file))),
                      "markers": get(page, "markers", []), "zones": get(page, "zones", []),
                      "bbox": box if isinstance(box, list) else None})
    return pages, source, notes


class _Story:
    """The places, zones and families of a story, each read at most once."""

    def __init__(self, story, cache):
        self.story = story
        self.points = {}
        for file in walk(story, lambda n, full: n == "markers.yaml"):
            markers = read(file)
            for ident, m in markers.items() if isinstance(markers, dict) else []:
                if isinstance(get(m, "lnglat"), list):
                    self.points.setdefault(ident, m["lnglat"])
        try:
            self.cache_file, saved = saved_zones(cache, story)
        except BrokenZones as error:
            raise Unreadable(str(error)) from error
        self.built = None if saved is None else saved["shapes"]
        self.drawings = self.aliases = None
        story_file = read(os.path.join(story, "story.yaml"))
        self.families = get(get(story_file, "harita"), "families", get(story_file, "families", {}))
        self.zones = {}
        self.coast = {}

    def rank(self, z):
        """The priority of a zone's family, Infinity for a family with none."""
        return get(get(self.families, str(z["family"])), "priority", math.inf)

    def drawing(self, ident, seen=None):
        """A zone's drawing from a zones folder, or of the zone it names in a zones.yaml: {feature, family}."""
        seen = set() if seen is None else seen
        if self.drawings is None:
            self.drawings, self.aliases = {}, {}
            for file in walk(self.story, lambda n, full: n.endswith(".geojson") and "zones" in full.split("/")):
                self.drawings.setdefault(os.path.basename(file)[: -len(".geojson")], file)
            for file in walk(os.path.join("content", "shared", "zones"), lambda n, full: n == "zone.geojson"):
                self.drawings.setdefault(os.path.basename(os.path.dirname(file)), file)
            for file in walk(self.story, lambda n, full: n == "zones.yaml"):
                zones = read(file)
                for k, v in zones.items() if isinstance(zones, dict) else []:
                    if get(v, "zone"):
                        self.aliases.setdefault(k, v)
        key = str(ident)
        if self.drawings.get(key):
            doc = read_json(self.drawings[key])
            f = doc["features"][0] if get(doc, "type") == "FeatureCollection" else doc
            return {"feature": f, "family": get(get(f, "properties"), "family")}
        if key not in self.aliases or key in seen:
            return None
        seen.add(key)
        alias = self.aliases[key]
        of = self.drawing(str(alias["zone"]), seen)
        return of and {"feature": of["feature"], "family": get(alias, "family", of["family"])}

    def zone(self, ident):
        """A zone ready to measure, {id, uncut, family, feature, box, rings}, or None for one with no shape."""
        key = str(ident)
        if key not in self.zones:
            cut = get(self.built, key)
            cut = cut if get(cut, "geometry") else None
            drawn = None if cut else self.drawing(ident)
            feature = cut if cut is not None else (drawn["feature"] if drawn else None)
            self.zones[key] = {
                "id": ident, "uncut": not cut, "family": drawn["family"] if drawn else None, "feature": feature,
                "box": turf.bbox(feature), "rings": rings(feature),
            } if get(feature, "geometry") else None
        return self.zones[key]

    def to_coast(self, p):
        """km from a point to the coast, by Natural Earth land within a degree and a half of it."""
        key = tuple(p)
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
    skipped, the rings taken nearest box first."""
    kx, ky = 111.32 * math.cos(p[1] * math.pi / 180), 110.57

    def floor(b):
        """No nearer than this to a ring in box b, by a flat earth and a margin."""
        return math.hypot(max(b[0] - p[0], 0, p[0] - b[2]) * kx, max(b[1] - p[1], 0, p[1] - b[3]) * ky) * 0.98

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
    """What the command prints for a section: a text for each line, notes first, then the lines within near km,
    then the places with no point, the zones with no shape and the count."""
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
        for ident in _items(page["zones"]):
            z = s.zone(ident)
            if z is None:
                shapeless.setdefault(_key(ident), ident)
            else:
                shown.append(z)
        for ident in _items(page["markers"]):
            p = s.points.get(str(ident))
            if p is None:
                missing.setdefault(_key(ident), ident)
                continue
            lines.append(_line(s, page, shown, ident, [float(p[0]), float(p[1])]))
    lines.sort(key=lambda line: line[0])
    kept = [text for key, text in lines if key <= near]
    if kept:
        out.append("\n".join(kept))
    if missing:
        out.append(f"\nno lnglat in any markers.yaml of {story}: {', '.join(str(m) for m in missing.values())}")
    if shapeless:
        out.append("\nno shape, in the build or in a zones folder: "
                   + ", ".join(str(z) for z in shapeless.values()))
    places = {_key(m): m for page in pages for m in (page["markers"] if isinstance(page["markers"], list)
                                                      else [page["markers"]])}
    out.append(f"\n{len(kept)} of {len(lines)} lines, from {source}: {len(pages)} pages, {len(places)} places.")
    return out


def _items(value):
    """The items of a list, the characters of a text, nothing for anything else: what a page's list holds."""
    return value if isinstance(value, (list, str)) else []


def _line(s, page, shown, ident, p):
    """The (key, text) of one place on one page."""
    def holds(z, among):
        """Whether among holds the very zone z."""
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
            text = f"bare, {km(nxt['km'])} km from {nxt['id']}"
        else:
            text = "bare, no zone of the page has a shape"
    else:
        edge = min(to_rings(p, z["rings"]) for z in holders)
        at_coast = cut and edge < 25 and abs(s.to_coast(p) - edge) <= max(1.5, edge * 0.2)
        key = next_km if at_coast else min(edge, next_km)
        text = (f"in {' and '.join(str(z['id']) for z in holders)}{'' if cut else ' (uncut)'}"
                + (f", drawn over {' and '.join(str(z['id']) for z in under)}" if under else "")
                + f", {km(edge)} km from its edge{', the coast' if at_coast else ''}"
                + (f", {km(nxt['km'])} km from {nxt['id']}" if nxt else ""))
    shown_key = ("-" if key == math.inf else km(key)).rjust(6)
    return key, f"{shown_key} km  {ident}  {page['id']}: {text}{off}"


def main(argv):
    """The command line: its arguments, its output, its status."""
    near, cache, names = math.inf, ".cache/kitap", []
    i = 0
    while i < len(argv):
        flag = argv[i][2:] if argv[i].startswith("--") else None
        if flag is None:
            names.append(argv[i])
        elif flag in ("near", "cache") and i + 1 < len(argv):
            i += 1
            if flag == "cache":
                cache = argv[i]
            else:
                try:
                    near = float(argv[i])
                except ValueError:
                    return _stop(f"--near takes a number\n{USAGE}")
        else:
            return _stop(f"unknown option {argv[i]}\n{USAGE}")
        i += 1
    if len(names) != 2:
        return _stop(USAGE)
    try:
        out = points(names[0], names[1], near, cache)
    except Unreadable as e:
        return _stop(str(e))
    except yamlread.YamlError as e:
        print(e.line, file=sys.stderr)
        return 1
    for text in out:
        print(text)
    return 0


def _stop(message):
    """Prints a message to stderr and gives the status 2."""
    print(message, file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
