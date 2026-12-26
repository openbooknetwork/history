"""The zones `build` adds to pages by rule, and the one judgment of bare land that `plan` and `build` share.

`plan` judges a page's zones by the rough shapes and `build` by the drawings, so a drawing can show land of a zone
that a locked plan does not list. Where the map design gives that zone to the page, listing it is no judgment:
the task `stage-zones` writes it into `.plan/zone-patches.yaml`, a `map.yaml` that holds `zones` alone, and the
plan's own files are never written.

    "heligoland-bight": {"zones": ["austria-hungary-1914"]}

`bare` is the body of M7 (story/rules/plan.py), here because story/shapes.py imports the module the rule's other
parts are in. `joined` is the one way to read "the zones of this page": each reader of a page's list of the plan
that draws or checks a map goes through it.
"""

import json
from typing import NamedTuple

import numpy as np

from story.brief import earlier, moment
from story.forms.files import PLANNED_BEFORE_M7, Files, own
from story.forms.plan import ZONE_PATCHES as FILE
from story.shapes import Shapes
from story.validators.plan_zones import GRID, SHARE
from story.validators.view import OffMap, frames

HEAD = "# The zones build adds to pages, by the task stage-zones. Never by hand.\n"


class Bare(NamedTuple):
    """A zone a page leaves bare: the share of the screen that shows most of it, whether the shape is the rough
    one, and whether the design gives the zone to the page."""

    page: str
    when: str
    zone: str
    share: float
    screen: str
    rough: bool
    given: bool

    @property
    def added(self):
        """True where listing the zone is no judgment: the design gives it to the page, and a drawing shows the
        land. A rough shape is a guess, and a zone the design withholds is the map architect's to give."""
        return self.given and not self.rough


def joined(listed, more):
    """The zones of a page: the plan's, then each added one the plan does not list. In this order everywhere, so
    that the stages, the page check and the page generators agree on one list."""
    listed = list(listed or ())
    return [*listed, *(zone for zone in more or () if zone not in listed)]


def recorded(story):
    """The added zones by page, as the file gives them, for the code that reads the plan as plain data. Empty where
    the file is not written or does not parse, and without each page whose entry does not stand as its form:
    `Stages.stand` holds the file to the letter, so one with a fault is stale and is written anew."""
    patches = Files(story).zone_patches().value
    return {page: list(entry.zones) for page, entry in patches.root.items()} if patches else {}


def stands_on(design, zone, day):
    return any(
        not earlier(day, moment(span.start)) and (span.to is None or not earlier(moment(span.to), day))
        for span in design.spans(zone)
    )


def bare(files, section, patched):
    """Each zone a page of the section leaves bare, page by page, in the design's order: a zone of the design that
    stands on the page's `when` and has land in its frame, on any of the three screens, where the page lists no
    zone of its family and names none under `bare`. The page is judged alone, by the day, the design and the
    shapes. Land under a zone the page lists is coloured, so it counts for no other zone. A family gives one zone
    a page, its first in the design's order, so that the key of an ask holds when a shape moves.

    With `patched` the page's list is the plan's joined with the added zones, each for as long as the rule would
    add it again: `plan` renews no patch, so an added zone that a moved day or a changed design no longer gives
    must not colour land there."""
    design, plan, pages = files.design().value, files.map(section).value, own(files, section)
    if design is None or plan is None or files.story.name in PLANNED_BEFORE_M7:
        return
    shapes, family = Shapes(files, design), {zone.id: zone.family for zone in design.zones}
    patches = files.zone_patches().value if patched else None

    def judged(name, entry, page, listed):
        box = entry.bbox
        answered = {family.get(zone) for zone in (*listed, *(entry.bare or {}))}
        due = [
            zone
            for zone in design.zones
            if zone.family not in answered and stands_on(design, zone, moment(page.when)) and shapes.of(zone.id)[0]
        ]
        try:
            screens = frames(box) if due else ()
        except OffMap:  # a box that is no place on Earth lies outside the `extent`: M4 says so
            return []
        worst = {}
        for screen in screens:
            west, south, east, north = screen["box"]
            xs = west + (east - west) * (np.arange(GRID[0]) + 0.5) / GRID[0]
            ys = south + (north - south) * (np.arange(GRID[1]) + 0.5) / GRID[1]
            coloured = np.zeros(GRID, dtype=bool)
            for zone in listed:
                shape, _ = shapes.of(zone)
                if shape is not None:
                    coloured |= shape.holds(xs, ys)
            for zone in due:
                share = (shapes.of(zone.id)[0].holds(xs, ys) & ~coloured).mean()
                if share >= SHARE and share > worst.get(zone.id, (0, None))[0]:
                    worst[zone.id] = (share, screen["name"])
        said, found = set(), []
        for zone in due:
            if zone.id not in worst or zone.family in said:
                continue
            said.add(zone.family)
            (share, screen), rough = worst[zone.id], shapes.of(zone.id)[1]
            given = section in zone.sections and (zone.on(section) is None or name in zone.on(section))
            found.append(Bare(name, page.when, zone.id, share, screen, rough, given))
        return found

    for name, entry in plan.pages.items():
        page, box, listed = pages.get(name), entry.bbox, list(entry.zones or ())
        if page is None or not (box[0] < box[2] and box[1] < box[3]):  # M4 says the box
            continue
        found = judged(name, entry, page, listed)
        again = {one.zone for one in found if one.added}
        kept = [zone for zone in (patches.of(name) if patches else ()) if zone in again]
        yield from judged(name, entry, page, joined(listed, kept)) if kept else found


def added(files):
    """The zones the rule adds, by page, in the story's order: judged by the plan's own lists and never by the
    file as it stands, so the same plan, design and drawings give the same file."""
    found = {}
    for section in files.sections():
        for one in bare(files, section, patched=False):
            if one.added:
                found.setdefault(one.page, []).append(one.zone)
    return found


def text(found):
    """The file's text for these zones: empty where none is added, and then the story has no file. A page's id is
    in quotes: a bare id such as `1916` reads as a number, the form refuses the key, and the zone would be
    written and never read."""
    if not found:
        return ""
    return HEAD + "".join(f"{json.dumps(page)}: {json.dumps({'zones': zones})}\n" for page, zones in found.items())
