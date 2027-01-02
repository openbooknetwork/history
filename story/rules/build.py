"""The validation of `build`, `held-places`: the drawn maps against the `holder` the plan gives each marker.
H1 and H2 of story/rules/plan.py hold the word itself, and no rule here judges it again.

It speaks once every section's maps stand: no marker has a point before, and the zones are one work of the story, so
the map keeper is asked once for all the lines and the passed audit of the zones is opened once.
"""

import math
import re

import shapely
from shapely.ops import unary_union

from story.forms.base import Fault
from story.forms.design import Design
from story.forms.files import own
from story.rules import validation
from story.rules.plan import CONTESTED, NOBODY, OVERSEER, plan
from story.shapes import Shapes
from story.zonepatches import joined

# The km a point may lie outside its holder's land. Bridges, fords and hills of a front stand on the border itself, and
# a river that is one is simplified by some 0.2 km. At 1 km a real fault would pass: one that was built lay 0.9 km in.
EDGE = 0.5
KM_LNG, KM_LAT = 111.32, 110.57  # the km of a degree of longitude at the equator, and of one of latitude


def page_folder(files, section, page):
    """The folder of a built page, `pages/<number>-*/<nnn>-<page id>`, or None. The folders are listed through `files`,
    so that a new one is seen."""
    pages = files.story / "pages"
    for group in files.names(pages):
        if group.startswith(f"{section}-"):
            for name in files.names(pages / group):
                if re.fullmatch(rf"\d{{3}}-{re.escape(page)}", name):
                    return pages / group / name
    return None


def every_page_drawn(files):
    """Each section's page list, and the page file of each page that is no phase page."""
    for section in files.sections():
        yield files.plan_file(section, "pages")
        for page in own(files, section):
            folder = page_folder(files, section, page) or files.story / "pages" / f"{section}-" / page
            yield folder / "page.yaml"


def point_of(files, folder, marker):
    """A marker's point as it is drawn, or None: from the page's own `markers.yaml`, else from the shared one."""
    for file in (folder / "markers.yaml", files.story / "shared" / "markers.yaml"):
        data, _ = files.data(file)
        entry = data.get(marker) if isinstance(data, dict) else None
        if isinstance(entry, dict):
            try:
                lng, lat = map(float, entry["lnglat"])
            except (KeyError, TypeError, ValueError):  # draw-maps says what a marker lacks
                return None
            return lng, lat
    return None


def km_to(land, lng, lat):
    """The km from a point to the nearest land, by the degrees at the point's latitude."""
    scale = (KM_LNG * math.cos(math.radians(lat)), KM_LAT)
    return shapely.transform(land, lambda points: (points - [lng, lat]) * scale).distance(shapely.Point(0, 0))


def misplaced(files):
    """H3: a marker that lies in a zone lies in the land its page shows of its holder, or within EDGE km of it. The
    zones run under each other, and the one of the lowest priority number shows: so a place that lies in its holder's
    zone under another's is a fault too. A zone of a family with `holds_land: false` is a name drawn over the land of
    others, so the land below it counts as what shows. The distance is to the land and not to the nearest edge, which
    for a port is the coast."""
    design = files.design().value
    if design is None:
        return
    shapes, patches = Shapes(files, design), files.zone_patches().value
    priority = {family.id: family.priority for family in design.families}
    names = {family.id for family in design.families if family.holds_land is False}
    for section in files.sections():
        planned, pages = files.map(section).value, own(files, section)
        for name, entry in planned.pages.items() if planned else ():
            held = {
                marker: its.holder
                for marker, its in (entry.markers or {}).items()
                if its.holder not in (None, CONTESTED, NOBODY)
            }
            folder = page_folder(files, section, name) if held and name in pages else None
            if folder is None:
                continue
            listed = [design.zone(zone) for zone in joined(entry.zones, patches.of(name) if patches else ())]
            # a page with a zone that is not drawn, or not the design's, cannot say whose land a place is in
            if any(zone is None or zone.family not in priority or shapes.outline(zone.id) is None for zone in listed):
                continue
            listed = sorted((zone for zone in listed if zone.family not in names), key=lambda z: priority[z.family])
            shown = {}
            for marker, holder in held.items():
                point = point_of(files, folder, marker)
                at = shapely.Point(point) if point else None
                top = next((zone for zone in listed if at and shapes.outline(zone.id).covers(at)), None)
                if top is None:
                    continue
                if holder not in shown:
                    mine = unary_union([shapes.outline(zone.id) for zone in listed if zone.family == holder])
                    over = [
                        shapes.outline(zone.id)
                        for zone in listed
                        if holder in priority and priority[zone.family] < priority[holder]
                    ]
                    shown[holder] = mine.difference(unary_union(over))
                lies = f"and it lies in `{top.id}`"
                if shown[holder].is_empty:
                    lies += ", and the page shows no land of that family"
                else:
                    far = km_to(shown[holder], *point)
                    if far <= EDGE:
                        continue
                    lies += f", {far:.1f} km from that land"
                # the key names the holder: once `plan` has changed the word, a line on the new one is the keeper's
                yield Fault(
                    f"shared/zones: the point {point[0]}, {point[1]} of the marker `{marker}` in land of `{holder}`, "
                    f"its `holder`, {lies}, for the page `{name}`",
                    "H3",
                    OVERSEER,
                    f"H3 {marker} {name} {holder}",
                )


validation(
    "held-places",
    Design,
    plan("map-design.yaml"),
    lambda files: [],  # `map-design` gives the lines of the design's form
    (misplaced,),
    says="the held places of the maps",
    needs=every_page_drawn,
)
