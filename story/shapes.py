"""A zone's shape as the plan can know it: its drawing where one is there, else the zone planner's rough polygon.

The drawing is the last word, so it is read first: the story's own file, the outline its `zones.yaml` entry names,
the design's `same_as` and `shared`, the book's zone of the id. Never the shape the last build cut: it is cut by
the zones of the pages as they were built, so a rule that read it would judge a plan by the plan before it.

Each file is read through `Files`, so that a validation is judged anew once a drawing is written or changed.
"""

import json

import shapely
from shapely.geometry import shape
from shapely.ops import unary_union

from story.forms.rough import FILE
from story.validators.plan_zones import Shape, rings_of


class Shapes:
    def __init__(self, files, design):
        self.files, self.design = files, design
        self.own = files.story / "shared" / "zones"
        self.book = files.story.parent / "shared" / "zones"
        entries, _ = files.data(files.story / "shared" / "zones.yaml")
        self.entries = entries if isinstance(entries, dict) else {}
        self.rings = files.closed()[0] if files.written(files.plan / FILE) else {}
        self.kept, self.outlines = {}, {}

    def read(self, file):
        text = self.files.text(file)
        if text is None:
            return None
        try:
            doc = json.loads(text)
            parts = doc["features"] if doc.get("type") == "FeatureCollection" else [doc]
            rings = [ring for part in parts for ring in rings_of(part.get("geometry") or part)]
            return Shape(rings) if rings else None
        except Exception:  # noqa: BLE001 - a drawing that does not parse is no shape, as plan_zones reads one
            return None

    def geometry(self, file):
        """A drawing as one geometry, or None. It is made of the file's own parts and not of `rings_of`, which loses
        which ring is a hole."""
        text = self.files.text(file)
        if text is None:
            return None
        try:
            doc = json.loads(text)
            parts = doc["features"] if doc.get("type") == "FeatureCollection" else [doc]
            whole = unary_union([shapely.make_valid(shape(part.get("geometry") or part)) for part in parts])
            return None if whole.is_empty else whole
        except Exception:  # noqa: BLE001 - as `read`
            return None

    def drawing(self, name, read=None, seen=()):
        """A zone's drawing as `read` gives it, `self.read` or `self.geometry`: the order of the files stands once."""
        read = read or self.read
        found = read(self.own / f"{name}.geojson")
        entry, zone = self.entries.get(name), self.design.zone(name)
        outline = entry.get("zone") if isinstance(entry, dict) else None
        named = [outline if isinstance(outline, str) and outline != name else None, zone.same_as if zone else None]
        for other in named:
            if found is None and other and other not in seen:
                found = self.drawing(other, read, (*seen, name))
        if found is None and zone is not None and zone.shared:
            found = read(self.book / zone.shared / "zone.geojson")
        return found if found is not None else read(self.book / name / "zone.geojson")

    def rough(self, name, seen=()):
        zone = self.design.zone(name)
        if name in self.rings:
            return Shape(self.rings[name])
        if zone is not None and zone.same_as and zone.same_as not in seen:
            return self.rough(zone.same_as, (*seen, name))
        return None

    def of(self, name):
        """(shape, rough): a zone's shape, and whether it is the rough one. (None, False) for a zone with none."""
        if name not in self.kept:
            drawn = self.drawing(name)
            rough = None if drawn is not None else self.rough(name)
            self.kept[name] = (drawn if drawn is not None else rough, rough is not None)
        return self.kept[name]

    def outline(self, name):
        """A zone's drawing as one shapely geometry, or None where it has none yet, a rough shape or not."""
        if name not in self.outlines:
            self.outlines[name] = self.drawing(name, self.geometry)
        return self.outlines[name]
