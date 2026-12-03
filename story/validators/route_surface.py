"""Whether a route stays on its surface, a sea route on water and a land route on land. Run from the
repository root:

    python -m story.validators.route_surface <sea|land> <route.geojson>...
    python -m story.validators.route_surface <story> <section number> [--sea <route id>,...] [--land <route id>,...]

The line is sampled every 200 m against Natural Earth land at 1:10m, and each stretch on the wrong surface is
printed with its length and how far it runs from the coast. The second form tests every route of a section, the
surface read from the route's words: a word of ships makes a sea route. `stretches()` gives one route's stretches,
and `check_files()` and `check_section()` return what the command prints, a text for each line; a section that
cannot be read raises Unreadable, where it stops with status 2."""

import json
import os
import re
import sys

from . import turf
from .. import yamlread
from .common import story_dir
from .points import get, numbered, read, walk

USAGE = ("usage: python -m story.validators.route_surface <sea|land> <route.geojson>..., or <story> <section number> "
         "[--sea <route id>,...] [--land <route id>,...], from the repo root")
SEA = re.compile(r"\b(fleets?|ships?|warships?|triremes?|galleys?|sail(?:s|ed|ing)?|voyages?|ferr(?:y|ies|ied)|naval"
                 r"|squadrons?|by sea)\b", re.IGNORECASE | re.ASCII)
STEP = 0.2


class Unreadable(Exception):
    """The section cannot be read: the command prints the message to stderr and ends with status 2."""


def read_json(file):
    """JSON.parse of a file."""
    with open(file, encoding="utf-8", errors="replace") as f:
        return json.load(f)


def stretches(route, mode):
    """The stretches of a route on the wrong surface, mode 'sea' or 'land', and its length in km. route is a
    GeoJSON LineString feature or geometry. A stretch is {from, to, at, max, max_at}: kilometres along the route
    where it starts and ends, its first point, and the farthest it runs from the coast and where."""
    bb = turf.bbox(route)
    box = [bb[0] - 0.5, bb[1] - 0.5, bb[2] + 0.5, bb[3] + 0.5]
    near = [turf.bbox_clip(f, box) for f, b in turf.land_polygons()
            if b[2] > box[0] and b[0] < box[2] and b[3] > box[1] and b[1] < box[3]]
    near = [(f, turf.bbox(f)) for f in near if len(f["geometry"]["coordinates"])]
    rings = [line["geometry"]["coordinates"] for f, _ in near for line in turf.polygon_to_line(f)]
    coast = turf.Segments.of_lines(rings)

    def on_land(p):
        """True where Natural Earth's land holds the point."""
        # a polygon whose box does not hold the point cannot hold it, on its edge or inside
        return any(b[0] <= p[0] <= b[2] and b[1] <= p[1] <= b[3] and turf.boolean_point_in_polygon(p, f)
                   for f, b in near)

    path = turf.Polyline(turf.geometry_of(route)["coordinates"])
    bad, cur, k = [], None, 0
    while k <= path.length:
        p = path.along(k)
        wrong = on_land(p) if mode == "sea" else not on_land(p)
        if wrong:
            if not cur:
                cur = {"from": k, "at": p, "max": 0, "max_at": p}
            cur["to"] = k
            d = coast.distance(p)
            if d > cur["max"]:
                cur["max"], cur["max_at"] = d, p
        elif cur:
            bad.append(cur)
            cur = None
        k += STEP
    if cur:
        bad.append(cur)
    return bad, path.length


def report(route, mode, label, said=None):
    """The lines the command prints for one route: its label, surface and length, then each stretch."""
    bad, length = stretches(route, mode)
    out = [f"{label} ({said or mode}, {length:.0f} km): {'' if bad else 'clean'}"]
    for b in bad:
        span = b["to"] - b["from"] + STEP
        out.append(f"  km {b['from']:.1f}-{b['to']:.1f} ({span:.1f} km)"
                   f" from {','.join(f'{x:.3f}' for x in b['at'])}, max {b['max']:.2f} km at "
                   f"{','.join(f'{x:.3f}' for x in b['max_at'])}")
    return out, len(bad)


def surface(ident, words, forced):
    """The surface of a route from its words, (mode, said); --sea and --land overrule them."""
    if any(ident == f for f in forced["sea"]):
        return "sea", "sea, by --sea"
    if any(ident == f for f in forced["land"]):
        return "land", "land, by --land"
    text = ". ".join("" if w is None else str(w) for w in [str(ident).replace("-", " "), *words])
    hit = SEA.search(text)
    return ("sea", f'sea, by "{hit.group(0).lower()}"') if hit else ("land", "land, no word of the sea")


def check_files(mode, files):
    """What the first form prints: each file, or an inline array of coordinates, as one route of mode."""
    out = []
    for file in files:
        inline = file.startswith("[")
        route = turf.line_string(json.loads(file)) if inline else read_json(file)
        out += report(route, mode, "inline" if inline else file.split("/")[-1])[0]
    return out


def _routes(story, number):
    """The routes of a section in page order, [{id, page, words}], and the file they come from."""
    routes = []
    plan_name = numbered(os.path.join(story, ".plan"), number)
    source = plan_name and os.path.join(story, ".plan", plan_name, "map.yaml")
    if source and os.path.exists(source):
        plan = read(source)
        for page, entry in plan.items() if isinstance(plan, dict) else []:
            listed = get(entry, "routes", [])
            for r in listed if isinstance(listed, list) else []:
                if get(r, "id"):
                    routes.append({"id": r["id"], "page": page, "words": get(r, "stations", [])})
        return routes, source
    name = numbered(os.path.join(story, "pages"), number)
    if not name:
        raise Unreadable(f"{story} has no section numbered {number}, in .plan/ or in pages/")
    source = os.path.join(story, "pages", name)
    for file in walk(source, lambda n, full: n == "page.yaml"):
        page = re.sub(r"^[0-9]+-", "", os.path.basename(os.path.dirname(file)))
        for ident in _flat(get(read(file), "routes", [])):
            routes.append({"id": ident, "page": page, "words": []})
    return routes, source


def _flat(value):
    """Every item of nested lists, a value that is no list as itself."""
    if isinstance(value, list):
        return [item for v in value for item in _flat(v)]
    return [value]


def check_section(story_name, number, sea=(), land=()):
    """What the second form prints for a section: a line or more for each route, then the count. sea and land
    are route ids that overrule the words."""
    forced = {"sea": list(sea), "land": list(land)}
    story = story_dir(story_name)
    if not story:
        raise Unreadable(f"{story_name}: no story folder has that name")
    story = str(story)
    routes, source = _routes(story, number)
    drawn = {}
    for file in walk(story, lambda n, full: n.endswith(".geojson") and "routes" in full.split("/")):
        drawn.setdefault(os.path.basename(file)[: -len(".geojson")], file)
    for ident in forced["sea"] + forced["land"]:
        if not any(r["id"] == ident for r in routes):
            raise Unreadable(f"{ident} is no route of {source}")
    out, off, missing, seen = [], 0, 0, []
    for r in routes:
        if any(_same(r["id"], s) for s in seen):
            continue
        seen.append(r["id"])
        label, key = f"{r['page']}/{r['id']}", str(r["id"])
        if not drawn.get(key):
            out.append(f"{label}: not drawn, no {key}.geojson in a routes folder of {story}")
            missing += 1
            continue
        doc = read_json(drawn[key])
        feature = doc["features"][0] if get(doc, "type") == "FeatureCollection" else doc
        if get(get(feature, "geometry"), "type") != "LineString":
            out.append(f"{label}: {drawn[key]} is no LineString")
            missing += 1
            continue
        name = get(get(feature, "properties"), "name", "")
        words = r["words"] if isinstance(r["words"], (list, str)) else []
        mode, said = surface(r["id"], [name, *words], forced)
        lines, count = report(feature, mode, label, said)
        out += lines
        off += 1 if count else 0
    out.append(f"\n{len(seen)} routes of {source}: {off} with a stretch to judge"
               f"{f', {missing} not tested' if missing else ''}.")
    return out


def _same(a, b):
    """Whether two ids are the same: by type and value, a mapping or a list by itself."""
    if isinstance(a, (dict, list)) or isinstance(b, (dict, list)):
        return a is b
    return type(a) is type(b) and a == b or a is b


def main(argv):
    """The command line: its arguments, its output, its status."""
    first, rest = (argv[0], argv[1:]) if argv else (None, [])
    try:
        if first in ("sea", "land"):
            out = check_files(first, rest)
        elif first:
            out = _section_argv(argv)
        else:
            return _stop(USAGE)
    except Unreadable as e:
        return _stop(str(e))
    except yamlread.YamlError as e:
        print(e.line, file=sys.stderr)
        return 1
    for text in out:
        print(text)
    return 0


def _section_argv(argv):
    """The second form's arguments."""
    forced, names = {"sea": [], "land": []}, []
    i = 0
    while i < len(argv):
        flag = argv[i][2:] if argv[i].startswith("--") else None
        if flag is None:
            names.append(argv[i])
        elif flag in forced and i + 1 < len(argv):
            i += 1
            forced[flag] += [x for x in argv[i].split(",") if x]
        else:
            raise Unreadable(f"unknown option {argv[i]}\n{USAGE}")
        i += 1
    if len(names) != 2:
        raise Unreadable(USAGE)
    return check_section(names[0], names[1], forced["sea"], forced["land"])


def _stop(message):
    """Prints a message to stderr and gives the status 2."""
    print(message, file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
