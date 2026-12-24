"""Lists the countries of the engine's atlas that have ground inside a box, by the names `land` and `countries` of
a map design take. Run from the repo root:

    python -m story.tools.countries <west,south,east,north>

The map architect writes those two lists by the names of Natural Earth, which draws some ground under names nobody
would think of: Cyprus is five countries there, two of them British bases. The plan's check refuses a name the atlas
lacks (M11), and cannot say that a piece is missing: a piece left out of `land` is a gap in the zone that covers
it. So the names are listed before the design is written.

It prints the countries with ground in the box, each with that ground in km2, so that a base is told from a state;
then those with ground only within five degrees of the box, which the engine still draws where a design lists
them, and beyond which it stops on a name; then the first group as one line to copy. The shapes are read as the
engine reads them (harita src/world.mjs): Baikonur joined to Kazakhstan, and a ring that crosses the 180th
meridian run on past it, else
Russia has ground in the Atlantic. Status 2 for a box that does not read, 1 where the atlas is not installed.
"""

import json
import sys

import shapely
from shapely.geometry import box, shape
from shapely.ops import unary_union

from story.rules.plan import ATLAS, JOINED
from story.stages import km2
from story.validators.turf import _topojson_feature

MARGIN = 5  # degrees round the extent inside which the engine keeps a country (harita src/engine.mjs, bundle)
USE = ("usage: python -m story.tools.countries <west,south,east,north>, in degrees: west under east from -180 to 180, "
       "south under north from -90 to 90")


def unwrap_ring(ring):
    """A ring that jumps from 180 to -180 and back, run on past 180 instead: world.mjs, unwrapRing. A ring round a
    pole does not close when unwrapped, and stays as it is."""
    shift, out = 0, []
    for x, y in ring:
        step = x + shift - (out[-1][0] if out else x + shift)
        if abs(step) > 180:
            shift -= (1 if step > 0 else -1) * 360
        out.append([x + shift, y])
    return out if shift == 0 else ring


def unwrap(geometry):
    """A country with each ring unwrapped, and a copy a turn away of each part beyond the 180th meridian:
    world.mjs, unwrap."""
    polygons = []
    for polygon in [geometry["coordinates"]] if geometry["type"] == "Polygon" else geometry["coordinates"]:
        rings = [unwrap_ring(ring) for ring in polygon]
        polygons.append(rings)
        east, west = max(x for x, _ in rings[0]), min(x for x, _ in rings[0])
        if east > 180:
            polygons.append([[[x - 360, y] for x, y in ring] for ring in rings])
        if west < -180:
            polygons.append([[[x + 360, y] for x, y in ring] for ring in rings])
    return {"type": "MultiPolygon", "coordinates": polygons}


def shapes(wide):
    """Each country of the atlas whose box meets `wide`, by its name, as the engine draws it. The others are not
    mended: a tenth of the shapes of the atlas are no valid polygon as it gives them, and mending all takes five
    seconds of the six."""
    features = _topojson_feature(json.loads(ATLAS.read_text(encoding="utf-8")), "countries")["features"]
    drawn = {}
    for feature in features:
        raw, name = shape(unwrap(feature["geometry"])), feature["properties"]["name"]
        if box(*raw.bounds).intersects(wide):
            name = JOINED.get(name, name)
            drawn[name] = unary_union([drawn[name], shapely.make_valid(raw)]) if name in drawn \
                else shapely.make_valid(raw)
    return drawn


def inside(west, south, east, north):
    """The countries with ground in the box, each with its km2 there, and those with ground only in the margin the
    engine keeps round it: two lists of (name, km2), by name."""
    frame = box(west, south, east, north)
    wide = box(max(-180, west - MARGIN), max(-90, south - MARGIN), min(180, east + MARGIN), min(90, north + MARGIN))
    within, near = [], []
    for name, drawn in sorted(shapes(wide).items()):
        if drawn.intersects(frame):
            within.append((name, km2(drawn.intersection(frame))))
        elif drawn.intersects(wide):
            near.append((name, km2(drawn.intersection(wide))))
    return within, near


def main(argv):
    try:
        west, south, east, north = (float(part) for part in argv[0].split(","))
        if not (-180 <= west < east <= 180 and -90 <= south < north <= 90) or len(argv) != 1:
            raise ValueError
    except (IndexError, ValueError):
        print(USE, file=sys.stderr)
        return 2
    if not ATLAS.is_file():
        print("the engine's atlas, node_modules/world-atlas, is not installed: `npm ci` installs it", file=sys.stderr)
        return 1
    within, near = inside(west, south, east, north)
    wide = max(len(name) for name, _ in [*within, *near, ("", 0)]) + 2

    def lines(found):
        # a country the atlas draws as a line, or a rock at the edge, has ground and no whole km2 of it
        return [f"  {json.dumps(name, ensure_ascii=False):<{wide}} {f'{round(area):,}' if area >= 1 else '<1':>10} km2"
                for name, area in found]

    print(f"with ground in {argv[0]}, by the names `land` and `countries` take: {len(within)}")
    print("\n".join(lines(within)) if within else "  none")
    if near:
        print(f"with ground within {MARGIN} degrees of it and none in it: {len(near)}")
        print("\n".join(lines(near)))
    names = ", ".join(json.dumps(name, ensure_ascii=False) for name, _ in within)
    print(f"countries: [{names}]")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
