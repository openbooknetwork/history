"""Where the units of a battle's phase pages stand on each other, before anyone builds or captures. Run from the
repository root:

    python -m story.validators.units_check <story> <section number> [page id ...]

A unit is a block: its place, its width along the front, its depth and the way it faces. For each page with a
battle plan it finds, from page.yaml and the page's markers alone:

    overlap   two blocks that share more than a tenth of the smaller one, with the share
    marker    a marker that stands on a block, where it hides the block's hover label
    small     a block whose short side is under 6 pixels on a phone at the page's opening view
    outside   a block whose centre lies outside the page's bbox

An overlap and an outside are faults, and the command ends with status 1 where it finds one; a marker and a small
block are notes. `units_check()` returns the lines it prints with the counts, and raises Unreadable where it stops
with status 2."""

import math
import os
import re
import sys

from . import turf
from .. import yamlread
from .common import story_dir
from .view import SCREENS, OffMap, merc

USAGE = "usage: python -m story.validators.units_check <story> <section number> [page id ...], from the repo root"


class Unreadable(Exception):
    """The arguments name no section: the command prints the message to stderr and ends with status 2."""


def load(file):
    """A YAML file's mapping, {} for one that is missing, empty, no YAML or no mapping."""
    try:
        value = yamlread.load(yamlread.read(file))
    except (OSError, yamlread.YamlError):
        return {}
    return value if isinstance(value, dict) else {}


def number(value):
    """A number from YAML as a float, NaN for anything else."""
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        return float(value)
    try:
        return float(value) if isinstance(value, str) else math.nan
    except ValueError:
        return math.nan


def depth_of(u):
    """A unit's depth, or a fifth of its width and 60 m at the least, as the engine draws one with none."""
    depth = u.get("depth")
    if number(depth) > 0:
        return depth
    fifth = number(u["width"]) / 5
    return math.nan if math.isnan(fifth) else max(60, fifth)


def block(u):
    """A unit as a polygon: its width across the way it faces, its depth along it."""
    facing = u.get("facing")
    facing = facing if isinstance(facing, (int, float)) and not isinstance(facing, bool) and math.isfinite(facing) \
        else 0
    at = [float(u["at"][0]), float(u["at"][1])]

    def ahead(d, heading):
        return turf.destination(at, d / 1000, heading)

    def corner(along, across):
        return turf.destination(ahead(along, facing), across / 1000, facing + 90)

    d, w = number(depth_of(u)) / 2, number(u["width"]) / 2
    c = [corner(d, -w), corner(d, w), corner(-d, w), corner(-d, -w)]
    return turf.polygon([[*c, c[0]]])


def label(u):
    """A unit as the lines name it: its id, else its name, and its side."""
    name = next((v for v in (u.get("id"), u.get("name")) if v is not None), "a unit with no id")
    side = u.get("side")
    return f"{name} ({'no side' if side is None else side})"


def _pages(story, section):
    """The section's pages: [(id, folder)] for each folder under pages/<section>-<id>/ that holds a page.yaml."""
    pages_dir = os.path.join(story, "pages")
    names = sorted(os.listdir(pages_dir)) if os.path.isdir(pages_dir) else []
    folder = next((n for n in names if n.startswith(f"{section}-")), None)
    pages = []

    def descend(d):
        for name in sorted(os.listdir(d), key=str.casefold):
            full = os.path.join(d, name)
            if os.path.isdir(full) and not os.path.islink(full):
                if os.path.exists(os.path.join(full, "page.yaml")):
                    pages.append((re.sub(r"^[0-9]+-", "", name), full))
                else:
                    descend(full)

    if folder:
        descend(os.path.join(pages_dir, folder))
    return pages


def _short(value):
    """A length in metres as a line prints it: 60, 62.5."""
    return f"{value:g}" if isinstance(value, float) else str(value)


def units_check(story_name, section, only=()):
    """The lines the check prints for a section, and its faults and notes: {lines, faults, notes}."""
    if not story_name or not re.fullmatch(r"[0-9]{3}", section or ""):
        raise Unreadable(USAGE)
    story = story_dir(story_name)
    if not story:
        raise Unreadable(f"no story folder is named {story_name}")
    story = str(story)
    shared = load(os.path.join(story, "shared", "markers.yaml"))
    lines, faults, notes, seen = [], 0, 0, 0
    for ident, full in _pages(story, section):
        if only and ident not in only:
            continue
        page = load(os.path.join(full, "page.yaml"))
        emblem = page.get("emblem")
        listed = emblem.get("units") if isinstance(emblem, dict) else None
        units = [dict(u, depth=depth_of(u)) for u in (listed if isinstance(listed, list) else [])
                 if isinstance(u, dict) and isinstance(u.get("at"), list) and number(u.get("width")) > 0]
        if not units:
            continue
        seen += 1
        out, shapes = [], [block(u) for u in units]
        for i in range(len(units)):
            for j in range(i + 1, len(units)):
                both = turf.intersect_convex(shapes[i], shapes[j])
                if not both:
                    continue
                share = turf.area(both) / min(turf.area(shapes[i]), turf.area(shapes[j]))
                if share > 0.1:
                    faults += 1
                    apart = "" if units[i].get("side") == units[j].get("side") \
                        else ", the two sides in one place: draw a clash there, or part them"
                    out.append(f"overlap  {label(units[i])} and {label(units[j])} share {round(share * 100)}% of "
                               f"the smaller block{apart}")
        own = load(os.path.join(full, "markers.yaml"))
        markers = page.get("markers")
        for m in markers if isinstance(markers, list) else []:
            entry = own.get(str(m))
            entry = shared.get(str(m)) if entry is None else entry
            at = entry.get("lnglat") if isinstance(entry, dict) else None
            if not at:
                continue
            on = next((u for u, shape in zip(units, shapes) if turf.boolean_point_in_polygon(at, shape)), None)
            if on:
                notes += 1
                out.append(f"marker   {m} stands on {label(on)}: beside the block it leaves the hover label free")
        box = page.get("bbox")
        if isinstance(box, list):
            w, s, e, n = (number(v) for v in (box + [None] * 4)[:4])
            phone = next(x for x in SCREENS if x["name"] == "phone")
            try:
                (x0, y0), (x1, y1) = merc([w, n]), merc([e, s])
            except OffMap as err:
                faults += 1
                out.append(f"bbox     {err}")
                continue
            k = min((phone["pane"][0] - 2 * phone["pad"][0]) / (x1 - x0),
                    (phone["pane"][1] - 2 * phone["pad"][1]) / (y1 - y0))
            metre = k / (40075016.686 * math.cos((s + n) / 2 * math.pi / 180))     # pixels to a metre on a phone
            for u in units:
                x, y = number(u["at"][0]), number(u["at"][1])
                if x < w or x > e or y < s or y > n:
                    faults += 1
                    out.append(f"outside  {label(u)} has its centre outside the page's bbox")
                width, depth = number(u["width"]), number(u["depth"])
                short = math.nan if math.isnan(width) or math.isnan(depth) else min(width, depth)
                px = short * metre
                if px < 6:
                    notes += 1
                    raw = u["width"] if number(u["width"]) == short else u["depth"]
                    out.append(f"small    {label(u)} is {px:.1f} pixels on its short side on a phone "
                               f"({_short(raw)} m): under 6 it reads as a line")
        lines.append(f"{ident}: {len(units)} units{'' if out else ', ok'}")
        lines += [f"  {line}" for line in out]
    if not seen:
        among = f" among {', '.join(only)}" if only else ""
        lines.append(f"no page of section {section}{among} has a battle plan")
    else:
        lines.append(f"\n{faults} overlaps or blocks outside, {notes} notes.")
    return {"lines": lines, "faults": faults, "notes": notes}


def main(argv):
    """The command line: its arguments, its output, its status."""
    story, section, only = (argv + [None, None])[0], (argv + [None, None])[1], argv[2:]
    try:
        result = units_check(story, section, only)
    except Unreadable as e:
        print(e, file=sys.stderr)
        return 2
    for line in result["lines"]:
        print(line)
    return 1 if result["faults"] else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
