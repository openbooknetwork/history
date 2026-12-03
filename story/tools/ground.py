"""Gives the shape of each river, lake, region and mountain range inside a box, in one command. Run from the repo
root:
  uv run python -m story.tools.ground <west,south,east,north> [--name <name>,<name>,...]
      [--kind river|lake|region|range] [--out <file>] [--out-dir <folder>] [--osm] [--rows <n>]
      [--tolerance <degrees>]
Try: uv run python -m story.tools.ground 22.3,43.4,26.2,44.4 --name danube
Try (network): uv run python -m story.tools.ground 27.15,40.25,27.40,40.42 --name biga --osm

A border or a battle's ground often rests on something the story's own files lack: a river, a lake, a range, or a
land a source names that is a region of today. Two sources give them:
  Natural Earth   the data the map's coasts come from: rivers and lakes, with finer files for Europe and North
                  America, first-level regions (a state, a province) and named ranges, plateaus, plains and
                  peninsulas. Its nine files, some 70 MB, are downloaded once into .cache/natural-earth from the
                  project's asset store and read from disk: no server after that.
  OpenStreetMap   by the public Overpass servers, only with --osm: for what Natural Earth lacks, a small river, a
                  stream, a pond, a district. They are slow and fail often, and they give no ranges.
With no --name it lists what Natural Earth holds in the box, and with --osm what OpenStreetMap holds too. With
--name it keeps what has that text in a name of any language: several names go in one call, with commas. Each row
is one piece: its source, its kind, its size inside the box, its points and its names. A river is a line and its
size is km. A lake, a region and a range are areas and their size is km2. Each shape is cut to the box and
simplified (0.0003 degrees, about 30 m, unless --tolerance). It prints 40 rows at the most, the largest first,
unless --rows, and says how many it left out: the files of the data are never read by an agent.
--kind keeps one kind. A name is looked for in every kind. A box with no name lists no region: give --kind region.
With --osm every name is asked of the servers in one question, so five names wait as long as one.
--out writes every piece found to one GeoJSON file. --out-dir writes one file a name, <folder>/<name>.geojson:
  content/<story>/.plan/ground/                                         for a zone's border, read by zones-lib.mjs
  content/<story>/.plan/<section>/battles/<battle id>-ground.geojson    for a battle's field, with --out
A file written there is committed, so no later run asks anything for it.
Where a name is found nowhere, or no server answers, it says so and ends with status 1: draw that line as an
estimate and say so in your report. It does not wait long: two tries of 45 seconds for all the names together.
The shapes are today's. A river or a shore may have moved since: the plan says so where a source does. A range is
an area drawn round the mountains and no crest line.

The shapes are cut and simplified as turf 7.4 does it: bboxClip's lineclip and polygonclip, cleanCoords and
simplify's Douglas-Peucker are here, the rest comes from story/validators/turf.py. Points are rounded to five
decimals, lengths to 0.1 km and areas to 0.01 km2. Ported from scripts/ground.mjs."""

import hashlib
import json
import math
import os
import queue
import re
import socket
import sys
import threading
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request

import yaml

from story.validators import turf
from story.validators.common import number_text

KINDS = ["river", "lake", "region", "range"]
USAGE = ("usage: uv run python -m story.tools.ground <west,south,east,north> [--name <name>,<name>,...] "
         "[--kind river|lake|region|range] [--out <file>] [--out-dir <folder>] [--osm] [--rows <n>] "
         "[--tolerance <degrees>], from the repo root")
SOURCE = "Natural Earth and OpenStreetMap, by story/tools/ground.py"
NE = os.path.join(".cache", "natural-earth")
GITHUB = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson"
# the world's file of each kind, and Natural Earth's finer files for Europe and North America, which hold the
# smaller rivers and lakes of the two: the Timok, the Yantra, the Schuylkill
FILES = {"river": ["ne_10m_rivers_lake_centerlines", "ne_10m_rivers_europe", "ne_10m_rivers_north_america"],
         "lake": ["ne_10m_lakes", "ne_10m_lakes_europe", "ne_10m_lakes_north_america", "ne_10m_lakes_historic"],
         "region": ["ne_10m_admin_1_states_provinces"], "range": ["ne_10m_geography_regions_polys"]}
SERVERS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter",
           "https://overpass.private.coffee/api/interpreter"]
# the note of a request that runs out of time, or finds no server
TIMED_OUT, FAILED = "timed out", "no answer"


class Stop(Exception):
    """A wrong argument: its message, then the usage line, and status 2."""


# --- how the files are written -----------------------------------------------------------------------------------

def compact_json(value):
    """A value as JSON with no spaces."""
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def _number(text, name):
    """The number an option was given; Stop where it is none."""
    try:
        return float(text)
    except ValueError:
        raise Stop(f"--{name} takes a number") from None


def fold(text):
    """A name as it is compared: without case and without the marks on its letters, so "iznik" finds "İznik"."""
    text = unicodedata.normalize("NFKD", str(text))
    return "".join(c for c in text if not "̀" <= c <= "ͯ").lower().replace("ı", "i")


def sha1(text):
    return hashlib.sha1(text.encode("utf-8")).hexdigest()


# --- turf's cutting and simplifying -----------------------------------------------------------------------------

def lineclip(points, box, result):
    """bbox-clip's lineclip: the parts of a line inside the box, added to result."""
    def code(p):
        c = 0
        if p[0] < box[0]:
            c |= 1
        elif p[0] > box[2]:
            c |= 2
        if p[1] < box[1]:
            c |= 4
        elif p[1] > box[3]:
            c |= 8
        return c

    def cross(a, b, edge):
        if edge & 8:
            return [a[0] + (b[0] - a[0]) * (box[3] - a[1]) / (b[1] - a[1]), box[3]]
        if edge & 4:
            return [a[0] + (b[0] - a[0]) * (box[1] - a[1]) / (b[1] - a[1]), box[1]]
        if edge & 2:
            return [box[2], a[1] + (b[1] - a[1]) * (box[2] - a[0]) / (b[0] - a[0])]
        return [box[0], a[1] + (b[1] - a[1]) * (box[0] - a[0]) / (b[0] - a[0])]

    count, code_a, part = len(points), code(points[0]), []
    for i in range(1, count):
        a, b = points[i - 1], points[i]
        code_b = last = code(b)
        while True:
            if not (code_a | code_b):
                part.append(a)
                if code_b != last:
                    part.append(b)
                    if i < count - 1:
                        result.append(part)
                        part = []
                elif i == count - 1:
                    part.append(b)
                break
            if code_a & code_b:
                break
            if code_a:
                a = cross(a, b, code_a)
                code_a = code(a)
            else:
                b = cross(a, b, code_b)
                code_b = code(b)
        code_a = last
    if part:
        result.append(part)
    return result


def on_segment(start, end, pt):
    """boolean-point-on-line's isPointOnLineSegment with its ends counted and no epsilon."""
    dxc, dyc = pt[0] - start[0], pt[1] - start[1]
    dxl, dyl = end[0] - start[0], end[1] - start[1]
    if dxc * dyl - dyc * dxl != 0:
        return False
    if abs(dxl) == abs(dyl) and abs(dxl) == 0:
        return pt[0] == start[0] and pt[1] == start[1]
    if abs(dxl) >= abs(dyl):
        return start[0] <= pt[0] <= end[0] if dxl > 0 else end[0] <= pt[0] <= start[0]
    return start[1] <= pt[1] <= end[1] if dyl > 0 else end[1] <= pt[1] <= start[1]


def clean_line(points, ring):
    """clean-coords' cleanLine: each point that lies on the line between its neighbours left out."""
    if len(points) == 2 and not (points[0][0] == points[1][0] and points[0][1] == points[1][1]):
        return points
    out, a, b, c = [points[0]], 0, 1, 2
    while c < len(points):
        if on_segment(points[a], points[c], points[b]):
            b = c
        else:
            out.append(points[b])
            a = b
            b += 1
            c = b
        c += 1
    out.append(points[b])
    if ring:
        if on_segment(out[1], out[-2], out[0]):
            out.pop(0)
            out.pop()
            out.append(out[0])
        if len(out) < 4:
            raise ValueError("invalid polygon, fewer than 4 points")
        if not (out[0][0] == out[-1][0] and out[0][1] == out[-1][1]):
            raise ValueError("invalid polygon, first and last points not equal")
    return out


def _seg_dist(p, p1, p2):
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


def douglas_peucker(points, sq_tolerance):
    """simplify's Douglas-Peucker without its radial pass, as highQuality asks. The script recurses; the points it
    keeps come out in their order along the line, so a stack and a sort give the same list."""
    kept, stack = [], [(0, len(points) - 1)]
    while stack:
        first, last = stack.pop()
        most, index = sq_tolerance, None
        for i in range(first + 1, last):
            d = _seg_dist(points[i], points[first], points[last])
            if d > most:
                index, most = i, d
        if most > sq_tolerance:
            kept.append(index)
            if index - first > 1:
                stack.append((first, index))
            if last - index > 1:
                stack.append((index, last))
    return [points[0]] + [points[i] for i in sorted(kept)] + [points[-1]]


def simplify_points(points, tolerance):
    if len(points) <= 2:
        return points
    return douglas_peucker(points, tolerance * tolerance)


def simplify(geometry, tolerance):
    """turf.simplify with highQuality of a LineString or a Polygon: its coordinates, cleaned and simplified."""
    def valid(ring):
        return len(ring) >= 3 and not (len(ring) == 3 and ring[2][0] == ring[0][0] and ring[2][1] == ring[0][1])

    if geometry["type"] == "LineString":
        return simplify_points(clean_line(geometry["coordinates"], False), tolerance)
    rings = []
    for ring in (clean_line(r, True) for r in geometry["coordinates"]):
        if len(ring) < 4:
            raise ValueError("invalid polygon")
        own = tolerance
        simple = simplify_points(ring, own)
        while not valid(simple) and own >= sys.float_info.epsilon:
            own -= own * 0.01
            simple = simplify_points(ring, own)
        if not valid(simple):
            rings.append(ring)
            continue
        if simple[-1][0] != simple[0][0] or simple[-1][1] != simple[0][1]:
            simple = simple + [simple[0]]
        rings.append(simple)
    return rings


def length(coords):
    """turf.length of a LineString, in km."""
    total = 0
    for a, b in zip(coords, coords[1:]):
        total += turf.distance(a, b)
    return total


def extent(geometry):
    """turf.bbox of a geometry read from a file."""
    if geometry.get("bbox") is not None:
        return geometry["bbox"]
    depth = {"Point": 0, "MultiPoint": 1, "LineString": 1, "MultiLineString": 2, "Polygon": 2, "MultiPolygon": 3}
    lines = [geometry["coordinates"]]
    for _ in range(depth[geometry["type"]] - 1):
        lines = [x for line in lines for x in line]
    if depth[geometry["type"]] == 0:
        lines = [[geometry["coordinates"]]]
    xs = [p[0] for line in lines for p in line]
    ys = [p[1] for line in lines for p in line]
    if not xs:
        return [math.inf, math.inf, -math.inf, -math.inf]
    return [min(xs), min(ys), max(xs), max(ys)]


# --- the tool ---------------------------------------------------------------------------------------------------

class Ground:
    def __init__(self, argv):
        args = list(argv)

        def flag(name):
            if f"--{name}" not in args:
                return False
            args.remove(f"--{name}")
            return True

        def value(name):
            if f"--{name}" not in args:
                return None
            i = args.index(f"--{name}")
            v = args[i + 1] if i + 1 < len(args) else None
            del args[i:i + 2]
            if v is None or v.startswith("--"):
                raise Stop(f"--{name} takes a value")
            return v

        name = value("name")
        self.wants = [x for x in (x.strip() for x in (name or "").split(",")) if x]
        self.kind = value("kind")
        self.out_file = value("out")
        self.out_dir = value("out-dir")
        self.osm = flag("osm")
        tolerance, rows = value("tolerance"), value("rows")
        self.tolerance = 0.0003 if tolerance is None else _number(tolerance, "tolerance")
        if rows is not None and not rows.strip().isdigit():
            raise Stop("--rows takes a whole number")
        self.rows = 40 if rows is None else int(rows)
        # a box may begin with a minus sign: it is the one argument that is left
        try:
            box = [float(x) for x in (args[0] if args else "").split(",")]
        except ValueError:
            box = []
        if len(args) != 1 or len(box) != 4 or not all(math.isfinite(x) for x in box):
            raise Stop("give one box, as west,south,east,north")
        if self.kind and self.kind not in KINDS:
            raise Stop(f"--kind is one of {', '.join(KINDS)}")
        if self.out_dir and not self.wants:
            raise Stop("--out-dir writes one file a name: give --name")
        self.box = box
        w, s, e, n = box
        if not (w < e and s < n):
            raise Stop("the box is west,south,east,north, with west under east and south under north")
        self.notes = []

    # a line or an area cut to the box, as the features of the result
    def pieces(self, source, kind, names, geometry):
        out, box = [], self.box
        head = {"name": names[0]} if names else {}

        def round_point(p):
            return [round(x, 5) for x in p]

        if "LineString" in geometry["type"]:
            lines = [geometry["coordinates"]] if geometry["type"] == "LineString" else geometry["coordinates"]
            for line in join(lines):
                if len(line) < 2:
                    continue
                for part in [p for p in lineclip(line, box, []) if len(p) > 1]:
                    km = round(length(part), 1)
                    coords = simplify({"type": "LineString", "coordinates": part}, self.tolerance)
                    out.append({"type": "Feature", "properties": {**head, "names": names, "kind": kind,
                                                                  "source": source, "km": km},
                                "geometry": {"type": "LineString", "coordinates": [round_point(p) for p in coords]}})
        elif "Polygon" in geometry["type"]:
            polys = [geometry["coordinates"]] if geometry["type"] == "Polygon" else geometry["coordinates"]
            for rings in polys:
                whole = turf.polygon(rings)
                cut = [r.tolist() for r in turf.bbox_clip(whole, box)["geometry"]["coordinates"]]
                for part in [cut] if cut and len(cut[0]) > 3 else []:
                    f = turf.polygon(part)
                    km2 = round(turf.area(f) / 1e6, 2)
                    if km2 > 0:
                        coords = simplify(f["geometry"], self.tolerance)
                        out.append({"type": "Feature", "properties": {
                            **head, "names": names, "kind": kind, "source": source, "km2": km2,
                            "whole": turf.area(whole) - turf.area(f) < 1},
                            "geometry": {"type": "Polygon",
                                         "coordinates": [[round_point(p) for p in r] for r in coords]}})
        return out

    # ---- Natural Earth, kept on disk
    def froms(self):
        """Where the files are downloaded from, in this order: GROUND_DATA_URL, then the project's own copy in its
        asset store, the folder dev/natural-earth/ under `assets.url` of site.yaml, then the project that publishes
        Natural Earth."""
        try:
            with open("site.yaml", encoding="utf-8") as f:
                url = ((yaml.safe_load(f) or {}).get("assets") or {}).get("url")
            own = f"{url.rstrip('/')}/dev/natural-earth" if url else None
        except Exception:
            own = None
        return [u.rstrip("/") for u in (os.environ.get("GROUND_DATA_URL"), own, GITHUB) if u]

    def natural(self, kind):
        return [f for name in FILES[kind] for f in self.natural_file(kind, name)]

    def natural_file(self, kind, name):
        file = os.path.join(NE, f"{name}.geojson")
        if not os.path.exists(file):
            text, tried = None, []
            for origin in self.froms():
                try:
                    body = fetch(f"{origin}/{name}.geojson", timeout=240)
                    json.loads(body)
                    text = body
                    break
                except Exception as err:
                    tried.append(f"{origin}: {message(err)}")
            if text is None:
                self.notes.append(f"Natural Earth's {kind} file, {name}.geojson, could not be downloaded into {NE}/ "
                                  f"({'; '.join(tried)})")
                return []
            os.makedirs(NE, exist_ok=True)
            with open(file, "w", encoding="utf-8") as f:
                f.write(text)
        with open(file, encoding="utf-8") as f:
            features = json.load(f)["features"]
        w, s, e, n = self.box
        out = []
        for f in features:
            if not f.get("geometry"):
                continue
            p = f.get("properties") or {}
            found = []
            for key in ("name", "name_en", "NAME", "name_alt", "gn_name", "woe_name", "name_local", "region"):
                x = p.get(key)
                if isinstance(x, str) and x.strip():
                    for y in x.replace("|", ";").split(";"):
                        y = y.strip()
                        if y and y not in found:
                            found.append(y)
            if not found:
                continue
            if kind == "range":
                cla = next((p[k] for k in ("featurecla", "FEATURECLA") if p.get(k) is not None), "range")
                own = fold(cla).replace("range/mtn", "range", 1)
            elif kind == "river" and "lake" in str(p.get("featurecla") if p.get("featurecla") is not None
                                                  else "").lower():
                own = "lake line"
            else:
                own = kind
            b = extent(f["geometry"])
            if b[0] <= e and b[2] >= w and b[1] <= n and b[3] >= s:
                out.append({"names": found, "kind": own, "geometry": f["geometry"]})
        return out

    # ---- OpenStreetMap, by Overpass: one name, or everything named in the box
    def overpass(self, want_list):
        want = want_list or None
        w, s, e, n = (number_text(x) for x in self.box)
        b = f"({s},{w},{n},{e})"
        # the name is text and no pattern: each character a pattern reads is escaped, and the servers match it
        # against every name key
        if want:
            literal = "|".join("".join("\\" + c if c in ".*+?^${}()|[]\\" else c for c in x).replace('"', "")
                               for x in want)
            named = f'[~"^(name|name:.*|alt_name|old_name|int_name)$"~"{literal}",i]'
        else:
            named = '["name"]'
        water = (f'way["waterway"~"^(river|stream|canal)$"]{named}{b};way["natural"="water"]{named}{b};'
                 f'relation["natural"="water"]{named}{b};')
        regions = f'relation["boundary"="administrative"]["admin_level"~"^[3-8]$"]{named}{b};'
        query = f"[out:json][timeout:40];({regions if self.kind == 'region' else water});out geom;"
        key = "_".join(number_text(x) for x in self.box) + ("_region" if self.kind == "region" else "")
        if want:
            key += "_" + sha1("|".join(sorted(fold(x) for x in want)))[:12]
        kept = os.path.join(".cache", "ground", f"{key}.json")
        data = None
        if os.path.exists(kept):
            with open(kept, encoding="utf-8") as f:
                data = json.load(f)
        if isinstance(data, dict) and data.get("remark"):
            data = None
        fetched, refused = data is None, []
        for turn in range(2):
            if data is not None or refused:
                break
            if turn:
                time.sleep(4)
            data, errors = first_answer(SERVERS, query, refused)
            if data is None:
                what = f" for {', '.join(want)}" if want else ""
                self.notes.append(f"OpenStreetMap, try {turn + 1}{what}: {'; '.join(errors)[:300]}")
        if data is None:
            what = f" for {', '.join(want)}" if want else ""
            self.notes.append(f"the query{what} was refused, and no later try would differ" if refused
                              else f"no Overpass server answered{what}")
            return None
        if fetched:
            os.makedirs(os.path.dirname(kept), exist_ok=True)
            with open(kept, "w", encoding="utf-8") as f:
                f.write(compact_json(data))
        return self.osm_pieces(data, want)

    def osm_pieces(self, data, want):
        def names_of(tags):
            found = []
            for k, v in tags.items():
                if k == "name" or k.startswith(("name:", "alt_name", "old_name", "int_name")):
                    for x in v.split(";"):
                        x = x.strip()
                        if x not in found:
                            found.append(x)
            return found

        def coords(g):
            return [[p["lon"], p["lat"]] for p in g]

        def closed(r):
            return len(r) > 3 and same(r[0], r[-1])

        rivers, out = {}, []
        for el in data.get("elements") or []:
            tags = el["tags"]
            names = names_of(tags)
            if want and not any(fold(y) in fold(x) for x in names for y in want):
                continue
            if tags.get("waterway"):
                key = tags["name"] if tags.get("name") is not None else (names[0] if names else None)
                if key not in rivers:
                    rivers[key] = {"names": [], "lines": [], "kind": tags["waterway"]}
                g = rivers[key]
                g["names"] += [x for x in names if x not in g["names"]]
                g["lines"].append(coords(el["geometry"]))
            else:
                kind = "region" if tags.get("boundary") else tags["water"] if tags.get("water") is not None \
                    else "water"
                if kind in ("river", "stream", "canal"):
                    continue  # a river's own surface: its line is enough
                ways = [m for m in el.get("members") or [] if m["type"] == "way" and m.get("geometry")]
                if el["type"] == "way":
                    outer, inner = [coords(el["geometry"])], []
                else:
                    outer = join([coords(m["geometry"]) for m in ways if m.get("role") != "inner"])
                    inner = join([coords(m["geometry"]) for m in ways if m.get("role") == "inner"])
                for ring in filter(closed, outer):
                    shell = turf.polygon([ring])
                    holes = [h for h in filter(closed, inner) if turf.boolean_point_in_polygon(h[0], shell)]
                    out += self.pieces("OpenStreetMap", kind, names, {"type": "Polygon",
                                                                      "coordinates": [ring, *holes]})
        for g in rivers.values():
            out += self.pieces("OpenStreetMap", g["kind"], g["names"],
                               {"type": "MultiLineString", "coordinates": g["lines"]})
        return out

    def run(self):
        kind = self.kind
        held = {"river": self.natural("river"), "lake": self.natural("lake"),
                "region": self.natural("region") if kind == "region" or (self.wants and not kind) else [],
                "range": []}
        if kind == "range" or not kind:
            held["range"] = self.natural("range")

        # a name is looked for in every kind, a region too. A box with no name lists no region unless --kind region
        def local(want):
            return [(k, x) for k in KINDS if not kind or k == kind for f in held[k]
                    if want is None or any(fold(want) in fold(x) for x in f["names"])
                    for x in self.pieces("Natural Earth", f["kind"], f["names"], f["geometry"])]

        def remote(names):
            got = [(("river" if x["geometry"]["type"] == "LineString" else
                     "region" if x["properties"]["kind"] == "region" else "lake"), x)
                   for x in self.overpass(names) or []]
            return [(k, x) for k, x in got if not kind or k == kind]

        by_name, missing = {}, []
        if not self.wants:
            found = local(None)
            if self.osm and kind != "range":
                found += remote(None)
            by_name[""] = found
        else:
            for want in self.wants:
                by_name[want] = [] if self.osm else local(want)
            # with --osm the servers are asked, once for all the names together. Without it no server is asked
            lacking = [x for x in self.wants if not by_name[x]]
            if self.osm and lacking and kind != "range":
                got = remote(lacking)
                for want in lacking:
                    by_name[want] = [(k, f) for k, f in got
                                     if any(fold(want) in fold(x) for x in f["properties"]["names"])]
            for want in self.wants:
                if self.osm and not by_name[want]:
                    by_name[want] = local(want)
                if not by_name[want]:
                    missing.append(want)

        def size(f):
            p = f["properties"]
            return p["km"] if p.get("km") is not None else p["km2"]

        def ordered(found):
            return [f for _, f in sorted(found, key=lambda kf: (kf[1]["geometry"]["type"] != "LineString",
                                                                -size(kf[1])))]

        features = [f for found in by_name.values() for f in ordered(found)]
        # a wide box holds hundreds of pieces: the list stops at 40 rows, or at --rows, and says how many it left
        # out. What is written with --out and --out-dir is never cut
        shown = features[:self.rows]
        lines = []
        for f in shown:
            p, line = f["properties"], f["geometry"]["type"] == "LineString"
            points = len(f["geometry"]["coordinates"]) if line else sum(len(r) for r in f["geometry"]["coordinates"])
            own = p.get("kind") or ""
            own += " " * max(0, 10 - len(own))
            got = number_text(size(f))
            got = " " * max(0, 9 - len(got)) + got
            lines.append(f"{'NE ' if p['source'] == 'Natural Earth' else 'OSM'}  {own} {got} "
                         f"{'km ' if line else 'km2'}  {str(points).rjust(4)} points  {' / '.join(p['names'][:8])}"
                         f"{'  (cut at the box)' if not line and not p['whole'] else ''}")
        if len(features) > len(shown):
            lines.append(f"... and {len(features) - len(shown)} more, smaller ones. Give --name or --kind, or a "
                         f"smaller box, to see fewer, or --rows <n> to see more.")
        out(lines)

        def collection(found):
            return compact_json({"type": "FeatureCollection", "source": SOURCE, "box": self.box,
                                 "features": found}) + "\n"

        if self.out_file and features:
            os.makedirs(os.path.dirname(self.out_file) or ".", exist_ok=True)
            write(self.out_file, collection(features))
            out([f"\nwritten to {self.out_file}"])
        if self.out_dir:
            for want, found in by_name.items():
                own = ordered(found)
                if not own:
                    continue
                stem = "".join(c if "a" <= c <= "z" or "0" <= c <= "9" else "-" for c in fold(want))
                while "--" in stem:
                    stem = stem.replace("--", "-")
                stem = stem[1:] if stem.startswith("-") else stem
                stem = stem[:-1] if stem.endswith("-") else stem
                file = os.path.normpath(os.path.join(self.out_dir, f"{stem or sha1(want)[:8]}.geojson"))
                os.makedirs(self.out_dir, exist_ok=True)
                write(file, collection(own))
                out([f"written to {file}"])
        for note in self.notes:
            err(note)
        if not features:
            names = f" holds {' or '.join(chr(34) + x + chr(34) for x in self.wants)}" if self.wants else ""
            out([f"nothing named in {','.join(number_text(x) for x in self.box)}{names}"
                 f"{f' as a {kind}' if kind else ''}"])
        if missing:
            err(f"not found: {', '.join(missing)}. Draw such a line as an estimate, and say so in your report."
                if self.osm else
                f"not in Natural Earth: {', '.join(missing)}. For a small river or a pond, run it again for those "
                f"names with --osm, which asks the OpenStreetMap servers and may wait a minute and a half. Or draw "
                f"the line as an estimate, and say so in your report.")
        elif not self.out_file and not self.out_dir and features:
            out(["\nGive --out <file> or --out-dir <folder> to keep the shapes, and --name or --kind to keep some of "
                 "them."])
        return 1 if missing or (not features and self.wants) else 0


def same(a, c):
    return abs(a[0] - c[0]) < 1e-6 and abs(a[1] - c[1]) < 1e-6


def join(pieces):
    """Joins pieces that meet at their ends into the longest chains, turning a piece round where it meets
    backwards."""
    left, chains = [list(p) for p in pieces], []
    while left:
        line, grew = left.pop(0), True
        while grew:
            grew = False
            for i, p in enumerate(left):
                end, start = line[-1], line[0]
                if same(p[0], end):
                    line = line + p[1:]
                elif same(p[-1], end):
                    line = line + p[::-1][1:]
                elif same(p[-1], start):
                    line = p + line[1:]
                elif same(p[0], start):
                    line = p[::-1] + line[1:]
                else:
                    continue
                del left[i]
                grew = True
                break
        chains.append(line)
    return chains


# --- the network ------------------------------------------------------------------------------------------------

class HttpStatus(Exception):
    def __init__(self, status, body):
        super().__init__(str(status))
        self.status, self.body = status, body


def message(err):
    """An error as a note words it."""
    if isinstance(err, HttpStatus):
        return str(err.status)
    if isinstance(err, (TimeoutError, socket.timeout)) or "timed out" in str(err):
        return TIMED_OUT
    if isinstance(err, (urllib.error.URLError, OSError)):
        return FAILED
    return str(err)


def fetch(url, timeout, data=None, headers=None):
    """The body of an answer of status 200 to 299, as text; HttpStatus for any other status."""
    request = urllib.request.Request(url, data=data, headers=headers or {}, method="POST" if data else "GET")
    try:
        with urllib.request.urlopen(request, timeout=timeout) as r:
            return r.read().decode("utf-8")
    except urllib.error.HTTPError as e:
        raise HttpStatus(e.code, e.read().decode("utf-8", "replace")) from None


def first_answer(servers, query, refused):
    """Every server asked at once and the first answer taken, as Promise.any: (data, None), or (None, the error of
    each server in order). A server that refuses the query is added to refused."""
    answers = queue.Queue()
    body = ("data=" + urllib.parse.quote(query, safe="-_.!~*'()")).encode()
    headers = {"content-type": "application/x-www-form-urlencoded", "user-agent": "ground-lookup"}

    def ask(i, url):
        try:
            try:
                text = fetch(url, 45, body, headers)
            except HttpStatus as e:
                if e.status == 400:
                    words = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", e.body)).strip()[:200]
                    refused.append(f"{url}: {words}")
                    raise Exception(refused[-1]) from None
                raise Exception(f"{url}: {e.status}") from None
            except Exception as e:
                if str(e).startswith(url):
                    raise
                raise Exception(message(e)) from None
            answer = json.loads(text)
            # a server that ran out of time or of memory answers with what it had and a remark: that is no answer
            if isinstance(answer, dict) and answer.get("remark"):
                raise Exception(f"{url}: {str(answer['remark'])[:120]}")
            answers.put((i, answer, None))
        except Exception as e:
            answers.put((i, None, str(e)))

    for i, url in enumerate(servers):
        threading.Thread(target=ask, args=(i, url), daemon=True).start()
    errors = [None] * len(servers)
    for _ in servers:
        i, answer, error = answers.get()
        if error is None:
            return answer, None
        errors[i] = error
    return None, errors


# --- output -----------------------------------------------------------------------------------------------------

def out(lines):
    for line in lines:
        sys.stdout.write(line + "\n")


def err(line):
    sys.stderr.write(line + "\n")


def write(file, text):
    with open(file, "w", encoding="utf-8") as f:
        f.write(text)


def main(argv=None):
    try:
        ground = Ground(sys.argv[1:] if argv is None else argv)
    except Stop as e:
        err(f"{e}\n{USAGE}")
        return 2
    code = ground.run()
    sys.stdout.flush()
    return code


if __name__ == "__main__":
    sys.exit(main())
