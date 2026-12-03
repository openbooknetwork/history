"""Finds land that blinks off between pages: coloured by a zone on the pages before and after, bare on this one.
Ported from scripts/zone-gaps.mjs. Run from the repo root, after a build of the story:

    python -m story.tools.zone_gaps <story> [--min <percent>] [--reach <pages>] [--cache <dir>]

It reads the shapes the build drew, .cache/kitap/stories/<story>/zones.json, where each zone is already cut by
the zones that outrank it. So it tests what the reader sees, not which ids a page lists: land that another
state's zone colours is not bare, and a zone a page lists but the build cut away there is.

For each page it lays a grid over the page's frame and takes the points no zone of the page colours. The frame
is wider than the page's bbox: a screen shows the bbox whole and whatever else its shape leaves room for, so the
frame is what any screen of scripts/view.mjs shows of the page, a laptop, a desktop and a phone, inside the
story's extent. A point counts when a zone colours it on one of the --reach pages before (2) and on one of the
--reach pages after, across section borders. A page is printed when such points make up --min percent of its
frame or more (1). Battle phase pages are left out, since they draw a battlefield with no zones.

It prints a list to confirm, and always ends with status 0: a land lost on this page and retaken on the next
is bare by right, and only the page's text says so. It does not find a zone missing on a story's first or last
pages, a zone dropped for good too early, or a zone of the wrong year. Those are the map-auditor's.

The zones are simplified as turf.simplify does it (tolerance 0.01, not high quality), its cleanCoords first, and
a point is tested as turf.booleanPointInPolygon tests it. The test runs on every point of a page's grid at once,
with numpy."""

import json
import math
import os
import sys
from fractions import Fraction

import numpy as np

from story.validators.common import story_dir
from story.yamlread import YamlError, load, read
from story.validators.turf import _CCW_ERRBOUND_A, bbox as turf_bbox
from story.validators.view import OffMap
from story.validators.view import reach as view_reach

COLS, ROWS = 48, 32
USAGE = ("usage: python -m story.tools.zone_gaps <story> [--min <percent>] [--reach <pages>] [--cache <dir>], "
         "from the repo root")


class Stop(Exception):
    """What stops it with status 2, and the line it prints."""


# --- turf.simplify ---------------------------------------------------------------------------------------------

def _on_segment(pt, start, end):
    """booleanPointOnLine's isPointOnLineSegment with no epsilon and the ends counted."""
    x, y = pt[0], pt[1]
    x1, y1, x2, y2 = start[0], start[1], end[0], end[1]
    dxl, dyl = x2 - x1, y2 - y1
    if (x - x1) * dyl - (y - y1) * dxl != 0:
        return False
    if abs(dxl) == abs(dyl) and abs(dxl) == 0:
        return x == x1 and y == y1
    if abs(dxl) >= abs(dyl):
        return x1 <= x <= x2 if dxl > 0 else x2 <= x <= x1
    return y1 <= y <= y2 if dyl > 0 else y2 <= y <= y1


def _same(a, b):
    return a[0] == b[0] and a[1] == b[1]


def _clean_ring(points):
    """cleanCoords of one ring of a polygon: the points that stand on a straight line between their neighbours
    dropped, and the first one too where it does."""
    if len(points) == 2 and not _same(points[0], points[1]):
        return points
    out = [points[0]]
    a, b, c = 0, 1, 2
    while c < len(points):
        if _on_segment(points[b], points[a], points[c]):
            b = c
        else:
            out.append(points[b])
            a = b
            b += 1
            c = b
        c += 1
    out.append(points[b])
    if _on_segment(out[0], out[1], out[-2]):
        out.pop(0)
        out.pop()
        out.append(out[0])
    if len(out) < 4:
        raise ValueError("invalid polygon, fewer than 4 points")
    if not _same(out[0], out[-1]):
        raise ValueError("invalid polygon, first and last points not equal")
    return out


def _sq_seg_dist(p, p1, p2):
    x, y = p1[0], p1[1]
    dx, dy = p2[0] - x, p2[1] - y
    if dx != 0 or dy != 0:
        t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy)
        if t > 1:
            x, y = p2[0], p2[1]
        elif t > 0:
            x += dx * t
            y += dy * t
    dx, dy = p[0] - x, p[1] - y
    return dx * dx + dy * dy


def _radial(points, sq):
    """simplifyRadialDist, which compares the last point it kept with the last point by identity: by index here."""
    kept, prev = [0], 0
    for i in range(1, len(points)):
        dx, dy = points[i][0] - points[prev][0], points[i][1] - points[prev][1]
        if dx * dx + dy * dy > sq:
            kept.append(i)
            prev = i
    if prev != len(points) - 1:
        kept.append(len(points) - 1)
    return [points[i] for i in kept]


def _douglas_peucker(points, sq):
    """simplifyDouglasPeucker. Its recursion is kept on a stack, in its order: the left half, the point, the right
    half, since a long ring would go deeper than Python lets a function recurse."""
    out = [points[0]]
    tasks = [(0, len(points) - 1, None)]
    while tasks:
        first, last, emit = tasks.pop()
        if emit is not None:
            out.append(points[emit])
            continue
        best, index = sq, None
        for i in range(first + 1, last):
            d = _sq_seg_dist(points[i], points[first], points[last])
            if d > best:
                index, best = i, d
        if best > sq:
            if last - index > 1:
                tasks.append((index, last, None))
            tasks.append((0, 0, index))
            if index - first > 1:
                tasks.append((first, index, None))
    out.append(points[-1])
    return out


def _simplify_line(points, tolerance):
    if len(points) <= 2:
        return points
    sq = tolerance * tolerance
    return _douglas_peucker(_radial(points, sq), sq)


def _valid(ring):
    return len(ring) >= 3 and not (len(ring) == 3 and _same(ring[2], ring[0]))


def _simplify_ring(ring, tolerance):
    if len(ring) < 4:
        raise ValueError("invalid polygon")
    t = tolerance
    simple = _simplify_line(ring, t)
    while not _valid(simple) and t >= sys.float_info.epsilon:
        t -= t * 0.01
        simple = _simplify_line(ring, t)
    if not _valid(simple):
        return ring
    if not _same(simple[-1], simple[0]):
        simple = simple + [simple[0]]
    return simple


def simplified_polygons(geometry, tolerance=0.01):
    """turf.simplify of a Polygon or MultiPolygon, highQuality false: its polygons, each a list of rings."""
    kind = geometry["type"]
    if kind == "Polygon":
        polygons = [geometry["coordinates"]]
    elif kind == "MultiPolygon":
        polygons = geometry["coordinates"]
    else:
        raise ValueError(f"{kind} geometry not supported")
    return [[_simplify_ring(_clean_ring(ring), tolerance) for ring in rings] for rings in polygons]


# --- turf.booleanPointInPolygon, on many points at once --------------------------------------------------------

def _inside_polygon(rings, x, y):
    """point-in-polygon-hao of each point (x[i], y[i]) in one polygon: True inside or on its edge. Its orient2d is
    robust-predicates', computed exactly where the fast sum's error bound does not trust it."""
    edge = np.zeros(len(x), dtype=bool)
    k = np.zeros(len(x), dtype=np.int64)
    for ring in rings:
        if ring[0][0] != ring[-1][0] and ring[0][1] != ring[-1][1]:
            raise ValueError("First and last coordinates in a ring must be the same")
        u = ring[None, :, 0] - x[:, None]
        v = ring[None, :, 1] - y[:, None]
        u1, v1, u2, v2 = u[:, :-1], v[:, :-1], u[:, 1:], v[:, 1:]
        flat = (v1 == 0) & (v2 == 0)
        edge |= np.any(flat & (((u2 <= 0) & (u1 >= 0)) | ((u1 <= 0) & (u2 >= 0))), axis=1)
        span = ~flat & (((v2 >= 0) & (v1 <= 0)) | ((v2 <= 0) & (v1 >= 0)))
        left, right = u2 * v1, u1 * v2
        det = left - right
        sign = np.sign(det)
        for i, j in zip(*np.nonzero(span & (np.abs(det) < _CCW_ERRBOUND_A * np.abs(left + right)))):
            exact = Fraction(float(u2[i, j])) * Fraction(float(v1[i, j])) \
                - Fraction(float(u1[i, j])) * Fraction(float(v2[i, j]))
            sign[i, j] = (exact > 0) - (exact < 0)
        edge |= np.any(span & (sign == 0), axis=1)
        k += np.count_nonzero(span & (((sign > 0) & (v2 > 0) & (v1 <= 0)) | ((sign < 0) & (v2 <= 0) & (v1 > 0))),
                              axis=1)
    return edge | (k % 2 == 1)


class Zones:
    """The zones as the build drew them, each simplified once, where it is first asked for."""

    def __init__(self, shapes):
        self.shapes = shapes
        self.light = {}

    def zone(self, zone_id):
        if zone_id not in self.light:
            f = self.shapes.get(zone_id)
            geometry = f.get("geometry") if isinstance(f, dict) else None
            if geometry:
                polygons = [[np.array([[c[0], c[1]] for c in ring], dtype=float).reshape(-1, 2) for ring in rings]
                            for rings in simplified_polygons(geometry)]
                own = f.get("bbox")
                boxes = [(min(r[:, 0].min() for r in rings), min(r[:, 1].min() for r in rings),
                          max(r[:, 0].max() for r in rings), max(r[:, 1].max() for r in rings)) for rings in polygons]
                self.light[zone_id] = {"polygons": polygons, "boxes": boxes, "box": turf_bbox(f), "own": own}
            else:
                self.light[zone_id] = None
        return self.light[zone_id]

    def colours(self, zone_id, x, y):
        """Which of the points (x[i], y[i]) the zone colours."""
        z = self.zone(zone_id)
        out = np.zeros(len(x), dtype=bool)
        if z is None:
            return out
        boxes = [z["box"]] + ([z["own"]] if z["own"] is not None else [])
        near = np.ones(len(x), dtype=bool)
        for box in boxes:
            near &= (x >= box[0]) & (x <= box[2]) & (y >= box[1]) & (y <= box[3])
        at = np.flatnonzero(near)
        if not len(at):
            return out
        hit = np.zeros(len(at), dtype=bool)
        px, py = x[at], y[at]
        for rings, (w, s, e, n) in zip(z["polygons"], z["boxes"]):
            # a point beyond every ring of a polygon crosses its edges an even number of times, and the crossings
            # are counted exactly, so only the points within the polygon's box are tested
            near = np.flatnonzero(~hit & (px >= w) & (px <= e) & (py >= s) & (py <= n))
            if len(near):
                hit[near] |= _inside_polygon(rings, px[near], py[near])
        out[at] = hit
        return out


# --- the pages and their gaps ----------------------------------------------------------------------------------

def read_pages(story):
    """The story's pages in reading order: {id, file, bbox, zones}, the battle phase pages left out."""
    root = os.path.join(story, "pages")
    pages = []

    def walk(folder):
        file = os.path.join(folder, "page.yaml")
        if os.path.exists(file):
            page = load(read(file))
            page = page if isinstance(page, dict) else {}
            emblem = page.get("emblem")
            box = page.get("bbox")
            if not (isinstance(emblem, dict) and emblem.get("kind") == "battle-plan") and isinstance(box, list):
                zones = page.get("zones")
                pages.append({"id": os.path.relpath(folder, root) if folder != root else "", "file": file,
                              "bbox": box, "zones": [] if zones is None else zones})
            return
        if not os.path.isdir(folder):
            raise FileNotFoundError(f"ENOENT: no such file or directory, scandir '{folder}'")
        names = (e.name for e in os.scandir(folder) if e.is_dir(follow_symlinks=False))
        for name in sorted(names, key=str.casefold):
            walk(os.path.join(folder, name))

    walk(root)
    return pages


def frame(bbox, extent):
    """What any screen can show of a page: the box that holds each of its frames, inside the extent."""
    box = view_reach(bbox)
    if not extent:
        return box
    return [max(box[0], extent[0]), max(box[1], extent[1]), min(box[2], extent[2]), min(box[3], extent[3])]


def gaps(pages, shapes, minimum=1, reach=2, extent=None):
    """Each page with bare land its neighbours colour: {page, share, before, after, at}, largest share first.
    shapes maps a zone id to its GeoJSON feature as the build drew it, and extent is the story's."""
    zones = shapes if isinstance(shapes, Zones) else Zones(shapes)
    cells = COLS * ROWS
    found = []
    for i, page in enumerate(pages):
        before = pages[max(0, i - reach):i][::-1]
        after = pages[i + 1:i + 1 + reach]
        if not before or not after:
            continue
        w, s, e, n = frame(page["bbox"], extent)
        points = [(w + (e - w) * (c + 0.5) / COLS, s + (n - s) * (r + 0.5) / ROWS)
                  for r in range(ROWS) for c in range(COLS)]
        x = np.array([p[0] for p in points], dtype=float)
        y = np.array([p[1] for p in points], dtype=float)
        masks = {}

        def colouring(pg):
            """The first zone of a page that colours each point, or None."""
            out = [None] * cells
            for zone_id in pg["zones"]:
                if zone_id not in masks:
                    masks[zone_id] = zones.colours(zone_id, x, y)
                for j in np.flatnonzero(masks[zone_id]):
                    if out[j] is None:
                        out[j] = zone_id
            return out

        here = colouring(page)
        befores = [(pg["id"], colouring(pg)) for pg in before]
        afters = [(pg["id"], colouring(pg)) for pg in after]
        hits = []
        for j in range(cells):
            if here[j] is not None:
                continue
            b = next(((ids[j], pid) for pid, ids in befores if ids[j] is not None), None)
            if b is None:
                continue
            a = next(((ids[j], pid) for pid, ids in afters if ids[j] is not None), None)
            if a is not None:
                hits.append((points[j], b, a))
        share = len(hits) / cells * 100
        if not hits or share < minimum:
            continue

        def tally(side):
            counts = {}
            for h in hits:
                key = f"{h[side][0]} on {h[side][1]}"
                counts[key] = counts.get(key, 0) + 1
            return [{"key": k, "share": v / cells * 100}
                    for k, v in sorted(counts.items(), key=lambda kv: -kv[1])]

        # the bare point nearest the middle of the bare points, to look at on a capture
        sx = sy = 0.0
        for h in hits:
            sx += h[0][0]
        for h in hits:
            sy += h[0][1]
        mid = (sx / len(hits), sy / len(hits))
        best = hits[0][0]
        for h in hits[1:]:
            if math.hypot(h[0][0] - mid[0], h[0][1] - mid[1]) < math.hypot(best[0] - mid[0], best[1] - mid[1]):
                best = h[0]
        found.append({"page": page["id"], "share": share, "before": tally(1), "after": tally(2), "at": list(best)})
    return sorted(found, key=lambda g: -g["share"])


def _mtime_ms(file):
    """A file's time of change in nanoseconds."""
    return os.stat(file).st_mtime_ns


def _number(flag, text):
    """An option's number: a whole number for --reach. Raises Stop where it is none."""
    try:
        return int(text) if flag == "reach" else float(text)
    except ValueError:
        raise Stop(USAGE) from None


def run(argv):
    """The lines it prints, for its arguments. Raises Stop where it stops with status 2."""
    opts = {"min": 1, "reach": 2, "cache": ".cache/kitap"}
    names = []
    i = 0
    while i < len(argv):
        flag = argv[i][2:] if argv[i].startswith("--") else None
        if flag is None:
            names.append(argv[i])
        elif flag in opts and i + 1 < len(argv):
            i += 1
            opts[flag] = argv[i] if flag == "cache" else _number(flag, argv[i])
        else:
            raise Stop(f"unknown option {argv[i]}")
        i += 1
    if len(names) != 1 or opts["reach"] < 1:
        raise Stop(USAGE)
    story = story_dir(names[0])
    if not story:
        raise Stop(f"{names[0]}: no story folder has that name")
    story = str(story)
    file = os.path.join(opts["cache"], "stories", os.path.basename(story), "zones.json")
    if not os.path.exists(file):
        raise Stop(f"{file} is missing: build the story first, the build writes its zones there")
    with open(file, encoding="utf-8") as f:
        shapes = json.load(f)["shapes"]
    pages = read_pages(story)
    unknown = list(dict.fromkeys(z for p in pages for z in p["zones"]))
    unknown = [z for z in unknown if not shapes.get(z)]
    if unknown:
        raise Stop(f"{file} has no shape for {', '.join(unknown)}: build the story again, its zones changed since")
    lines = []
    built = _mtime_ms(file)
    newer = next((p for p in pages if _mtime_ms(p["file"]) > built), None)
    if newer:
        lines.append(f"note: {newer['file']} changed after the build that drew the zones. "
                     "Build the story again if its zones changed.\n")

    story_map = load(read(os.path.join(story, "story.yaml")))
    story_map = story_map if isinstance(story_map, dict) else {}
    harita = story_map.get("harita")
    extent = harita.get("extent") if isinstance(harita, dict) else None
    if extent is None:
        extent = story_map.get("extent")
    found = gaps(pages, shapes, minimum=opts["min"], reach=opts["reach"], extent=extent)

    def pct(v):
        return f"{v:.1f}%"

    for g in found:
        at = ", ".join(f"{v:.2f}" for v in g["at"])
        lines.append(f"{g['page']}: {pct(g['share'])} of the frame is bare here and coloured on the pages around it, "
                     f"near [{at}]")
        lines.append(f"  before: {', '.join(t['key'] + ' (' + pct(t['share']) + ')' for t in g['before'])}")
        lines.append(f"  after:  {', '.join(t['key'] + ' (' + pct(t['share']) + ')' for t in g['after'])}")
    lines.append(f"\n{len(found)} of {len(pages)} pages to confirm: add the zone, or leave the page where its text "
                 "tells the land changing hands." if found
                 else f"ok: no page of {len(pages)} leaves bare what the pages around it colour")
    return lines


def main(argv=None):
    try:
        lines = run(sys.argv[1:] if argv is None else argv)
    except (Stop, OffMap) as stop:
        sys.stderr.buffer.write((str(stop) + "\n").encode())
        return 2
    except YamlError as error:
        # where node throws, its stack trace is not ported: the port prints the line of it that names the error
        sys.stderr.buffer.write((error.line + "\n").encode())
        return 1
    except FileNotFoundError as error:
        sys.stderr.buffer.write(f"Error: {error}\n".encode())
        return 1
    sys.stdout.buffer.write("".join(line + "\n" for line in lines).encode())
    return 0


if __name__ == "__main__":
    sys.exit(main())
