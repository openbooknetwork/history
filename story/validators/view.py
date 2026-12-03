"""What a reader sees of a page as it opens, ported from scripts/view.mjs: a page shows a piece of land where any
of its frames holds it. SCREENS gives the map's pane on each screen and the room kept free beside the bbox, as
measured in a browser on 25 Nov 2026. A battle card docks at the end edge of a laptop's and a desktop's map."""

import math


SCREENS = [
    {"name": "laptop", "pane": [792, 818], "pad": [40, 40]},
    {"name": "desktop", "pane": [1116, 987], "pad": [40, 40]},
    {"name": "phone", "pane": [356, 571], "pad": [40, 156]},
]
# the screen of a capture, which the checks of what stands on what are made for
MAP, PAD, DOCK = SCREENS[0]["pane"], SCREENS[0]["pad"][0], 467
# how wide a marker draws: its icon, or the thumbnail of its image
ICON, THUMB = 20, 40


class OffMap(ValueError):
    """A point that is no place on Earth: a latitude past 90 degrees or a longitude past 180."""


# the edge of a web map: MapLibre draws no further north or south
EDGE = 85.0511


def merc(lnglat):
    """Web mercator, the world one unit wide. A point beyond the edge of a web map is drawn on the edge, as MapLibre
    draws it; a point that is no place on Earth raises OffMap."""
    lng, lat = lnglat
    if not (math.isfinite(lng) and math.isfinite(lat) and -180 <= lng <= 180 and -90 <= lat <= 90):
        raise OffMap(f"[{lng}, {lat}] is no place on Earth: a latitude lies between -90 and 90 and a longitude "
                     f"between -180 and 180. Are its lng and lat swapped? A point is written [lng, lat].")
    lat = max(-EDGE, min(EDGE, lat))
    return [lng / 360, -math.log(math.tan(math.pi / 4 + lat * math.pi / 360)) / (2 * math.pi)]


def scale(bbox, dock=DOCK):
    """Pixels to a mercator unit at a page's opening view."""
    w, s, e, n = bbox
    (x0, y0), (x1, y1) = merc([w, n]), merc([e, s])
    return min((MAP[0] - (dock or 2 * PAD)) / (x1 - x0), (MAP[1] - 2 * PAD) / (y1 - y0))


def _lat(y):
    return (2 * math.atan(math.exp(-y * 2 * math.pi)) - math.pi / 2) * 180 / math.pi


def frame_on(screen, bbox):
    """What one screen shows of a page with no docked card: its bbox grown to the pane's shape."""
    w, s, e, n = bbox
    (x0, y0), (x1, y1) = merc([w, n]), merc([e, s])
    pane, pad = screen["pane"], screen["pad"]
    k = min((pane[0] - 2 * pad[0]) / (x1 - x0), (pane[1] - 2 * pad[1]) / (y1 - y0))
    cx, cy, hx, hy = (x0 + x1) / 2, (y0 + y1) / 2, pane[0] / k / 2, pane[1] / k / 2
    return [(cx - hx) * 360, _lat(cy + hy), (cx + hx) * 360, _lat(cy - hy)]


def frames(bbox):
    """A page's frames, one a screen: [{name, box}]."""
    return [{"name": screen["name"], "box": frame_on(screen, bbox)} for screen in SCREENS]


def frame(bbox):
    """The frame of a capture."""
    return frame_on(SCREENS[0], bbox)


def reach(bbox):
    """The box that holds every frame of a page: what any screen can show of it."""
    boxes = [f["box"] for f in frames(bbox)]
    return [min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes)]


def crowded(bbox, places, card=False):
    """Each pair of places that stand on each other at the opening view: [id, id, pixels apart, pixels they need].
    Places are [id, lnglat, has an image]."""
    k = scale(bbox, DOCK if card else 0)
    at = [[ident, merc(lnglat), THUMB if image else ICON] for ident, lnglat, image in places]
    out = []
    for i in range(len(at)):
        for j in range(i + 1, len(at)):
            px = math.hypot(at[i][1][0] - at[j][1][0], at[i][1][1] - at[j][1][1]) * k
            room = (at[i][2] + at[j][2]) / 2
            if px < room:
                out.append([at[i][0], at[j][0], round(px), room])
    return out
