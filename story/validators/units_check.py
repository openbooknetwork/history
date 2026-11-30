"""Where the units of a battle's phase pages stand on each other, before anyone builds or captures. Ported from
scripts/units-check.mjs, whose header says it all; run from the repository root:

    python -m story.validators.units_check <story> <section number> [page id ...]

A unit is a block: its place, its width along the front, its depth and the way it faces. For each page with a
battle plan it finds, from page.yaml and the page's markers alone:

    overlap   two blocks that share more than a tenth of the smaller one, with the share
    marker    a marker that stands on a block, where it hides the block's hover label
    small     a block whose short side is under 6 pixels on a phone at the page's opening view
    outside   a block whose centre lies outside the page's bbox

An overlap and an outside are faults, and the command ends with status 1 where it finds one; a marker and a small
block are notes. `units_check()` returns the lines the script prints with the counts, and raises Unreadable where
the script stops with status 2."""

import math
import os
import posixpath
import re
import sys

from . import turf
from .common import js_round, story_dir
from .js_like import (UNDEFINED, entries, js_cos, js_fixed, js_get, js_iter, js_join, js_number, js_strict_equal,
                      js_string, js_to_number, js_truthy, load_yaml, locale_key, nullish, read_text)
from .view import SCREENS, merc

USAGE = "usage: node scripts/units-check.mjs <story> <section number> [page id ...], from the repo root"


class Unreadable(Exception):
    """The arguments name no section: the script prints the message to stderr and ends with status 2."""


def load(file):
    """A YAML file's value, {} for one that is missing, empty or no YAML."""
    try:
        value = load_yaml(read_text(file))
    except Exception:       # the script's catch takes every error, a missing file's too
        return {}
    return {} if nullish(value) else value


def number(value):
    """JavaScript's ToNumber of a value from YAML, as > and / and Math.min apply it."""
    if isinstance(value, bool):
        return 1.0 if value else 0.0
    if isinstance(value, (int, float)):
        return float(value)
    if value is None:
        return 0.0
    if isinstance(value, str):
        return js_to_number(value)
    if isinstance(value, list) and len(value) <= 1:
        return number(js_string(value)) if value else 0.0
    return math.nan


def js_min(*values):
    """Math.min: NaN where any value is NaN."""
    values = [number(v) for v in values]
    return math.nan if any(math.isnan(v) for v in values) else min(values)


def depth_of(u):
    """A unit's depth, or a fifth of its width and 60 m at the least, as the engine draws one with none."""
    depth = js_get(u, "depth")
    if number(depth) > 0:
        return depth
    fifth = number(u["width"]) / 5
    return math.nan if math.isnan(fifth) else max(60, fifth)


def block(u):
    """A unit as a polygon: its width across the way it faces, its depth along it."""
    facing = u.get("facing", UNDEFINED)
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
    name = next((v for v in (js_get(u, "id"), js_get(u, "name")) if not nullish(v)), "a unit with no id")
    side = js_get(u, "side")
    return f"{js_string(name)} ({'no side' if nullish(side) else js_string(side)})"


def _pages(story, section):
    """The section's pages: [(id, folder)] for each folder under pages/<section>-<id>/ that holds a page.yaml."""
    pages_dir = js_join(story, "pages")
    names = sorted(os.listdir(pages_dir), key=str.encode) if posixpath.isdir(pages_dir) else []
    folder = next((n for n in names if n.startswith(f"{section}-")), None)
    pages = []

    def descend(d):
        for name, is_dir in sorted(entries(d), key=lambda e: locale_key(e[0])):
            if is_dir:
                full = js_join(d, name)
                if posixpath.exists(js_join(full, "page.yaml")):
                    pages.append((re.sub(r"^[0-9]+-", "", name), full))
                else:
                    descend(full)

    if folder:
        descend(js_join(pages_dir, folder))
    return pages


def units_check(story_name, section, only=()):
    """The lines units-check.mjs prints for a section, and its faults and notes: {lines, faults, notes}."""
    if not story_name or not re.fullmatch(r"[0-9]{3}", section or ""):
        raise Unreadable(USAGE)
    story = story_dir(story_name)
    if not story:
        raise Unreadable(f"no story folder is named {story_name}")
    story = str(story)
    shared = load(js_join(story, "shared", "markers.yaml"))
    lines, faults, notes, seen = [], 0, 0, 0
    for ident, full in _pages(story, section):
        if only and ident not in only:
            continue
        page = load(js_join(full, "page.yaml"))
        listed = js_get(js_get(page, "emblem"), "units")
        units = [dict(u, depth=depth_of(u)) for u in js_iter([] if nullish(listed) else listed)
                 if isinstance(js_get(u, "at"), list) and number(js_get(u, "width")) > 0]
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
                    apart = "" if js_strict_equal(js_get(units[i], "side"), js_get(units[j], "side")) \
                        else ", the two sides in one place: draw a clash there, or part them"
                    out.append(f"overlap  {label(units[i])} and {label(units[j])} share {js_round(share * 100)}% of "
                               f"the smaller block{apart}")
        own = load(js_join(full, "markers.yaml"))
        markers = js_get(page, "markers")
        for m in js_iter([] if nullish(markers) else markers):
            entry = js_get(own, js_string(m))
            at = js_get(js_get(shared, js_string(m)) if nullish(entry) else entry, "lnglat")
            if not js_truthy(at):
                continue
            on = next((u for u, shape in zip(units, shapes) if turf.boolean_point_in_polygon(at, shape)), None)
            if on:
                notes += 1
                out.append(f"marker   {js_string(m)} stands on {label(on)}: beside the block it leaves the hover "
                           "label free")
        box = js_get(page, "bbox")
        if isinstance(box, list):
            w, s, e, n = (number(v) for v in (box + [UNDEFINED] * 4)[:4])
            phone = next(x for x in SCREENS if x["name"] == "phone")
            (x0, y0), (x1, y1) = merc([w, n]), merc([e, s])
            k = min((phone["pane"][0] - 2 * phone["pad"][0]) / (x1 - x0),
                    (phone["pane"][1] - 2 * phone["pad"][1]) / (y1 - y0))
            metre = k / (40075016.686 * js_cos((s + n) / 2 * math.pi / 180))     # pixels to a metre on a phone
            for u in units:
                x, y = number(u["at"][0]), number(u["at"][1])
                if x < w or x > e or y < s or y > n:
                    faults += 1
                    out.append(f"outside  {label(u)} has its centre outside the page's bbox")
                short = js_min(u["width"], u["depth"])
                px = short * metre
                if px < 6:
                    notes += 1
                    out.append(f"small    {label(u)} is {js_fixed(px, 1)} pixels on its short side on a phone "
                               f"({js_number(short)} m): under 6 it reads as a line")
        lines.append(f"{ident}: {len(units)} units{'' if out else ', ok'}")
        lines += [f"  {line}" for line in out]
    if not seen:
        among = f" among {', '.join(only)}" if only else ""
        lines.append(f"no page of section {section}{among} has a battle plan")
    else:
        lines.append(f"\n{faults} overlaps or blocks outside, {notes} notes.")
    return {"lines": lines, "faults": faults, "notes": notes}


def main(argv):
    """The command line: the script's arguments, its output, its status."""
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
