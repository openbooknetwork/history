"""Lists the countries of the engine's atlas that have ground inside a box, by the names `land` and `countries` of
a map design take. Run from the repo root:

    python -m story.tools.countries <west,south,east,north>

The map architect writes those two lists by the names of Natural Earth, which draws some ground under names nobody
would think of: Cyprus is five countries there, two of them British bases. The plan's check refuses a name the atlas
lacks (M11), and cannot say that a piece is missing: a piece left out of `land` is a gap in the zone that covers
it. So the names are listed before the design is written.

It prints the countries with ground in the box, each with that ground in km2, so that a base is told from a state;
then those with ground only in the margin the engine keeps round the box, which it still draws where a design lists
them, and beyond which it stops on a name; then the first group as one line to copy. The engine itself is asked,
`harita countries <west> <south> <east> <north> --json`: it joins some ground to the country round it and runs a
ring on past the 180th meridian, and no copy of that is kept here. Status 2 for a box that does not read, 1 where
the engine cannot be asked.
"""

import json
import sys

from story import atlas

USE = ("usage: python -m story.tools.countries <west,south,east,north>, in degrees: west under east from -180 to 180, "
       "south under north from -90 to 90")


def inside(west, south, east, north):
    """The countries with ground in the box, each with its km2 there, and those with ground only in the margin the
    engine keeps round it: two lists of (name, km2), by name. None where the engine cannot be asked."""
    answer = atlas.ask(west, south, east, north) or {}
    try:
        return tuple([(str(found["name"]), float(found["km2"])) for found in answer[group]]
                     for group in ("within", "near"))
    except (KeyError, TypeError, ValueError):
        return None


def main(argv):
    try:
        west, south, east, north = (float(part) for part in argv[0].split(","))
        if not (-180 <= west < east <= 180 and -90 <= south < north <= 90) or len(argv) != 1:
            raise ValueError
    except (IndexError, ValueError):
        print(USE, file=sys.stderr)
        return 2
    found = inside(west, south, east, north)
    if found is None:
        print(atlas.ABSENT, file=sys.stderr)
        return 1
    within, near = found
    wide = max(len(name) for name, _ in [*within, *near, ("", 0)]) + 2

    def lines(found):
        # a country the atlas draws as a line, or a rock at the edge, has ground and no whole km2 of it
        return [f"  {json.dumps(name, ensure_ascii=False):<{wide}} {f'{round(area):,}' if area >= 1 else '<1':>10} km2"
                for name, area in found]

    print(f"with ground in {argv[0]}, by the names `land` and `countries` take: {len(within)}")
    print("\n".join(lines(within)) if within else "  none")
    if near:
        print(f"with ground only in the margin the engine keeps round it: {len(near)}")
        print("\n".join(lines(near)))
    names = ", ".join(json.dumps(name, ensure_ascii=False) for name, _ in within)
    print(f"countries: [{names}]")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
