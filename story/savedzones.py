"""The zones of a story as the last build cut them, which harita keeps in <cache>/stories/<story>/. The one reader of
those files here: zone_gaps, points and plan_zones all take the zones from it.

`zones.topo.json` holds them as arcs, an edge that several zones share stored once, with no number rounded: harita's
docs/site.md describes the form, and its src/zonefile.mjs writes it. harita 0.20.3 and older wrote `zones.json`, each
zone in full. Both forms are read, and `saved_zones` gives the same value for the two. Where both files stand,
`zones.json` is read: harita removes it when it writes the new form, so an older harita wrote it since. The times of
the files are not asked, since a copy of a cache may set them anew."""

import json
import os

FORMAT = 1
NEW, OLD = "zones.topo.json", "zones.json"


class BrokenZones(Exception):
    """A file of saved zones that is there and cannot be read: its path and the reason. It is never taken for a story
    with no build, whose zones are their drawings."""


def saved_zones(cache, story):
    """The file the zones of a story's last build are in, and what it holds, {key, shapes, lines}: shapes maps a zone's
    id to its GeoJSON feature. (the file a build would write, None) for a story with no build. Raises BrokenZones."""
    folder = os.path.join(cache, "stories", os.path.basename(story))
    for _ in range(2):
        file = _used_last(folder)
        if file is None:
            return os.path.join(folder, NEW), None
        try:
            return file, _read(file)
        except FileNotFoundError:
            pass  # a build replaced it in between: its own file stands by now
    raise BrokenZones(f"{file} went away while it was read: run this again")


def _used_last(folder):
    """The file that holds the state used last, or None where there is none."""
    for name in (OLD, NEW):
        file = os.path.join(folder, name)
        try:
            os.stat(file)
            return file
        except FileNotFoundError:
            pass
        except OSError as error:
            raise _broken(file, error) from error
    return None


def _broken(file, error):
    """The error of a file that is there and cannot be read."""
    return BrokenZones(f"{file} cannot be read as the zones of a build ({type(error).__name__}: {error}): build the "
                       "story again, and where that does not help, this book does not know the form its harita writes")


def _read(file):
    """What a file of either form holds."""
    try:
        with open(file, encoding="utf-8") as f:
            saved = json.load(f)
        if file.endswith(".topo.json"):
            saved = _decoded(saved)
        if not isinstance(saved["shapes"], dict):
            raise TypeError("its shapes are no mapping")
        return saved
    except FileNotFoundError:
        raise
    except (OSError, ValueError, KeyError, IndexError, TypeError, AttributeError) as error:
        raise _broken(file, error) from error


def _decoded(saved):
    """{key, shapes, lines} from the arcs, as decode of harita's src/zonefile.mjs gives them."""
    if saved.get("format") != FORMAT:
        raise ValueError(f"format {saved.get('format')}, where format {FORMAT} is known")
    arcs = saved["arcs"]
    return {"key": saved["key"],
            "shapes": {zone["id"]: _feature(zone, arcs) for zone in saved["objects"]["zones"]["geometries"]},
            "lines": saved["lines"]}


def _feature(zone, arcs):
    """A zone's GeoJSON feature. An entry with no type holds it in full."""
    kind = zone["type"]
    if kind is None:
        return zone["feature"]
    if kind == "Polygon":
        coordinates = _rings(zone["arcs"], zone["starts"], arcs)
    elif kind == "MultiPolygon":
        coordinates = [_rings(lines, starts, arcs) for lines, starts in zip(zone["arcs"], zone["starts"], strict=True)]
    else:
        raise ValueError(f"the zone {zone['id']} is a {kind}")
    return {**zone["feature"], "geometry": {"type": kind, "coordinates": coordinates}}


def _rings(lines, starts, arcs):
    """The rings of a polygon, each from its arcs and the number of the point it starts at."""
    return [_ring(line, start, arcs) for line, start in zip(lines, starts, strict=True)]


def _ring(line, start, arcs):
    """One ring: its arcs joined, ~i being arc i from its end to its start, and turned to its start."""
    ring = []
    for i in line:
        arc = arcs[~i][::-1] if i < 0 else arcs[i]
        ring.extend(arc[1:] if ring else arc)
    return ring[start:-1] + ring[:start + 1] if start else ring
