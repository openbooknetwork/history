"""Land that a plan would leave bare on a page and that the page before or after it colours, ported from
scripts/plan-zones.mjs, which scripts/plan-check.mjs called; both are retired.

For each page of a section's map.yaml it lays a grid of points over the page's frame on each screen of view.py.
A point a neighbour colours and the page leaves bare counts against the neighbour's zone that holds it, and a zone
with at least 0.2% of the frame's points is reported, once, for the screen that shows most of it. A zone's shape is
the one the last build cut, .cache/kitap/stories/<story>/zones.topo.json (story/savedzones.py), else its drawing
under a zones folder, else the drawing a zones.yaml entry names. A story with no build is tested on its drawings, and
a note says so. A build's file that cannot be read raises BrokenZones.

The script tests each point against each zone in turn. This tests a whole grid against a zone at once with numpy,
by the same arithmetic on the same doubles, so each point falls on the same side of each edge as in the script."""

import json
import math
import os
import re

import numpy as np

from .. import yamlread
from ..savedzones import saved_zones
from .view import frames

GRID, SHARE = (48, 30), 0.002


def read(file):
    """A YAML file's data, or None for one that is missing or does not parse."""
    try:
        return yamlread.load(yamlread.read(file))
    except (OSError, yamlread.YamlError):
        return None


def parse_json(text):
    """A JSON text's value."""
    return json.loads(text)


def walk(folder, test, found=None):
    """The files under a folder that pass test(name, path), each folder's entries sorted by name, skipping folders
    whose name starts with a dot. A link is a file here."""
    found = [] if found is None else found
    if not os.path.exists(folder):
        return found
    entries = {e.name: e for e in os.scandir(folder)}
    for name in sorted(entries):
        full = os.path.join(folder, name)
        if entries[name].is_dir(follow_symlinks=False):
            if not name.startswith("."):
                walk(full, test, found)
        elif test(name, full):
            found.append(full)
    return found


def _get(o, k):
    """A field of a mapping, None where o is no mapping or lacks it."""
    return o.get(k) if isinstance(o, dict) else None


def _list(v):
    """v where it is a list, else no items."""
    return v if isinstance(v, list) else []


def rings_of(g):
    """The rings of a geometry, each a list of [lng, lat], holes as rings too."""
    if not isinstance(g, dict):
        return []
    kind = g.get("type")
    if kind == "Polygon":
        return _list(g.get("coordinates"))
    if kind == "MultiPolygon":
        return [r for part in _list(g.get("coordinates")) for r in (part if isinstance(part, list) else [part])]
    if kind == "GeometryCollection":
        return [r for x in _list(g.get("geometries")) for r in rings_of(x)]
    return []


class Shape:
    """A zone's rings as edge arrays, and the box around them, which a point outside of is outside of the zone."""

    def __init__(self, rings):
        """A shape of rings, each a list of [lng, lat]."""
        arrays = [np.array([[float(p[0]), float(p[1])] for p in ring], dtype=float).reshape(-1, 2) for ring in rings]
        points = np.concatenate(arrays) if arrays else np.empty((0, 2))
        if len(points):
            self.box = (points[:, 0].min(), points[:, 1].min(), points[:, 0].max(), points[:, 1].max())
        else:
            self.box = (math.inf, math.inf, -math.inf, -math.inf)
        # each edge runs from the point before (j) to the point (i), the first point's from the ring's last
        edges = [a for a in arrays if len(a)]
        self.xi = np.concatenate([a[:, 0] for a in edges]) if edges else np.empty(0)
        self.yi = np.concatenate([a[:, 1] for a in edges]) if edges else np.empty(0)
        self.xj = np.concatenate([np.roll(a[:, 0], 1) for a in edges]) if edges else np.empty(0)
        self.yj = np.concatenate([np.roll(a[:, 1], 1) for a in edges]) if edges else np.empty(0)

    def holds(self, xs, ys):
        """Which points of the grid xs by ys the shape holds, by even-odd over all its rings, as [x, y] booleans."""
        w, s, e, n = self.box
        out = np.zeros((len(xs), len(ys)), dtype=bool)
        xin = ~((xs < w) | (xs > e))
        with np.errstate(divide="ignore", invalid="ignore"):
            for b, y in enumerate(ys):
                if y < s or y > n:
                    continue
                cross = (self.yi > y) != (self.yj > y)
                xi, yi, xj, yj = self.xi[cross], self.yi[cross], self.xj[cross], self.yj[cross]
                at = (xj - xi) * (y - yi) / (yj - yi) + xi
                at = np.sort(at[~np.isnan(at)])
                # a point is crossed by each edge whose crossing lies right of it: x < at
                right = len(at) - np.searchsorted(at, xs, side="right")
                out[:, b] = xin & (right % 2 == 1)
        return out


def state(ident):
    """A zone's state: its id without the year or the date it ends with, such as `-1918` or `-1918-10-25`. A state
    at another stage is the same state."""
    return re.sub(r"-[0-9]+(-[0-9]{2}){0,2}[a-z]?\Z", "", str(ident), count=1)


def bare_land(story, pages, before, after, notes, cache=os.path.join(".cache", "kitap")):
    """Land each page of a section would leave bare that a neighbour colours: [{page, zone, neighbour, screen,
    share}]. story: the story's folder. pages: the section's pages in order, each {id, bbox, zones, bare}.
    before, after: the neighbour of the first and of the last page, {id, zones}, or None. notes:
    a list that takes a line where a drawing stands in for a zone because the story has no build."""
    files, alias = {}, {}
    for f in walk(story, lambda n, full: n.endswith(".geojson") and "zones" in full.split("/")):
        files.setdefault(os.path.basename(f)[:-len(".geojson")], f)
    for f in walk(story, lambda n, full: n == "zones.yaml"):
        doc = read(f)
        for k, v in doc.items() if isinstance(doc, dict) else []:
            if _get(v, "zone") and k not in alias:
                alias[k] = v["zone"]
    file, saved = saved_zones(cache, story)
    built = {} if saved is None else saved["shapes"]
    shapes = {}

    def shape(ident, seen=None):
        """A zone's shape, or None for a zone with none yet."""
        seen = set() if seen is None else seen
        ident = str(ident)
        if ident in shapes:
            return shapes[ident]
        s = None
        geometry = _get(_get(built, ident), "geometry")
        if isinstance(geometry, dict):
            rings = rings_of(geometry)
            s = Shape(rings) if rings else None
        elif ident in files:
            if saved is None:
                note = (f"note: {file} is missing, so land left bare is tested on the zones' drawings, uncut. "
                        "Build the story to test what the reader sees.")
                if note not in notes:
                    notes.append(note)
            try:
                doc = parse_json(yamlread.read(files[ident]))
                parts = doc["features"] if doc.get("type") == "FeatureCollection" else [doc]
                geometries = [f["geometry"] if f.get("geometry") is not None else f for f in parts]
                rings = [r for g in geometries for r in rings_of(g)]
                if rings:
                    s = Shape(rings)
            except Exception:
                pass  # a drawing that does not parse is no shape
        elif alias.get(ident) and ident not in seen:
            seen.add(ident)
            s = shape(alias[ident], seen)
        shapes[ident] = s
        return s

    out = []
    for i, p in enumerate(pages):
        bbox = p["bbox"]
        if not isinstance(bbox, list) or len(bbox) != 4:
            continue
        zones = _list(p["zones"])
        own = [z for z in (shape(ident) for ident in zones) if z]
        neighbours = [nb for nb in (pages[i - 1] if i else before, pages[i + 1] if i < len(pages) - 1 else after) if nb]
        # a zone is reported once, for the screen that shows most of the land the page would leave bare
        worst = {}
        for screen in frames(bbox):
            w, s, e, n = screen["box"]
            xs = w + (e - w) * (np.arange(GRID[0]) + 0.5) / GRID[0]
            ys = s + (n - s) * (np.arange(GRID[1]) + 0.5) / GRID[1]
            held = {}

            def holds(z):
                """Which points of this screen's grid a shape holds, worked out once a screen."""
                if id(z) not in held:
                    held[id(z)] = z.holds(xs, ys)
                return held[id(z)]

            bare = np.ones((GRID[0], GRID[1]), dtype=bool)
            for z in own:
                bare &= ~holds(z)
            counts, first = {}, {}
            for rank, nb in enumerate(neighbours):
                # a point counts for the first zone of each neighbour that holds it
                left = bare.copy()
                for ident in _list(_get(nb, "zones")):
                    if ident in zones or (isinstance(p["bare"], dict) and str(ident) in p["bare"]) \
                            or any(state(z) == state(ident) for z in zones):
                        continue
                    z = shape(ident)
                    if not z:
                        continue
                    hit = left & holds(z)
                    c = int(hit.sum())
                    if not c:
                        continue
                    left &= ~hit
                    k = (str(ident), _get(nb, "id"))
                    counts[k] = counts.get(k, 0) + c
                    # the points are met column by column, so a zone comes first by its first point
                    at = (int(np.flatnonzero(hit)[0]), rank)
                    first[k] = min(first.get(k, at), at)
            for k in sorted(counts, key=lambda k: first[k]):
                ident, nb = k
                share = counts[k] / (GRID[0] * GRID[1])
                if share >= SHARE and share > (worst[ident]["share"] if ident in worst else 0):
                    worst[ident] = {"share": share, "nb": nb, "screen": screen["name"]}
        for ident, x in worst.items():
            out.append({"page": p["id"], "zone": ident, "neighbour": x["nb"], "screen": x["screen"],
                        "share": round(x["share"] * 100, 1)})
    return out


def built_neighbour(story, section_folder, side):
    """The page beside a section, from the story's built pages: the last of the section before (side < 0), the
    first of the one after. {id, zones}, or None."""
    folder = os.path.join(story, "pages")
    sections = sorted(n for n in os.listdir(folder) if re.match(r"[0-9]{3}-", n)) if os.path.exists(folder) else []
    at = next((i for i, n in enumerate(sections) if n[:3] == section_folder[:3]), -1)
    index = -1 if at < 0 else at - 1 if side < 0 else at + 1
    if not 0 <= index < len(sections):
        return None
    beside = sections[index]
    files = sorted(walk(os.path.join(folder, beside), lambda n, full: n == "page.yaml"))
    file = (files[-1] if side < 0 else files[0]) if files else None
    page = read(file) if file else None
    if not isinstance(page, dict):
        return None
    return {"id": f"{beside}/{os.path.basename(os.path.dirname(file))}", "zones": _list(page.get("zones"))}
