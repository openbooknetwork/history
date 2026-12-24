"""The stages of a story's zones, made by rule. The map engine cuts a zone once for the whole story, by every zone
of a family with a lower priority number that shares any page with it, so a state that loses land page by page
would show on each page all the land it loses in the story. A stage is an entry of `shared/zones.yaml` that takes
the zone's outline and stands on the pages of one cut alone: the engine then cuts it by those pages' zones only.

The stages follow from the plan's `map.yaml` files, the drawn outlines and the families' priorities, with no
judgment, so no agent makes them. `.plan/stages.yaml` records which page shows which stage."""

import hashlib
import json
import os
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import shape
from shapely.ops import unary_union

from .disk import parse_json_rules, read_json_yaml

# The stories built before the rule, by folder name. Their stages were made by hand and their plans name them: by
# the ids those plans list, the rule would move pages of seven of them to new ids, and each moved page opens the
# audits of a finished story again. So they get no stage of the rule, no record and no gate.
BEFORE_STAGES = (
    "alexander-the-great", "expedition-of-the-thousand", "genpei-war", "joan-of-arc", "napoleonic-wars",
    "ottoman-bayezid-ii", "ottoman-selim-i", "ottoman-suleyman-i", "texas-revolution", "ww1-east-1914-1916",
    "ww1-east-1917-1918", "ww1-ottoman-1914-1918", "ww1-road-to-war", "ww1-south-1914-1918",
    "ww1-verdun-and-the-somme", "ww1-west-1914-1915", "ww1-west-1917", "ww1-west-1918",
)
# Land in km2 under which two zones only share a border line, and two cuts are one: the engine's own limit for an
# overlap it reports (harita docs/zones.md).
SLIVER = 1.0
EARTH = 6371.0088  # km, the mean radius
START = "# stages: made by the task stage-zones from the plan and the outlines, never by hand"
END = "# stages: the end"
HEAD = "# The stages of this story's zones, by the task stage-zones: which page shows which stage. Never by hand.\n"


class StageError(Exception):
    """What stops the rule, a line for each thing: a zone with no outline, an outline that is no polygon."""

    def __init__(self, lines):
        super().__init__("; ".join(lines))
        self.lines = list(lines)


def flat(geometry):
    """The geometry on Lambert's cylindrical equal-area projection, in km: an area of it is an area of the globe."""
    def project(points):
        points = np.asarray(points, dtype=float)
        return np.column_stack([EARTH * np.radians(points[:, 0]), EARTH * np.sin(np.radians(points[:, 1]))])
    return shapely.transform(geometry, project)


def split(text):
    """A zones.yaml text as the lines outside the block of the stages and the lines inside it: None for the inside
    where the two lines of the block do not both stand, in their order."""
    lines = text.splitlines()
    start = next((i for i, line in enumerate(lines) if line.strip() == START), None)
    end = next((i for i, line in enumerate(lines) if line.strip() == END), None)
    if start is None or end is None or end < start:
        return lines, None
    return lines[:start] + lines[end + 1:], lines[start + 1:end]


def outside(text):
    """A zones.yaml text without the block of the stages: the keeper's own entries, as they were written. A text
    with no block is given back as it is."""
    lines, inside = split(text)
    return text if inside is None else "".join(f"{line}\n" for line in lines)


def stage_id(zone, cutters, taken):
    """The id of the stage of a zone under these cutters: it holds while the cut holds, whatever pages come or go.
    Longer where six digits meet an id that stands."""
    digits = hashlib.sha256("\n".join(sorted(cutters)).encode()).hexdigest()
    return next(f"{zone}-cut-{digits[:n]}" for n in range(6, 65) if f"{zone}-cut-{digits[:n]}" not in taken)


def write(file, text):
    """Writes a file whole or not at all: a page generator's check copies the folder while a task runs."""
    file.parent.mkdir(parents=True, exist_ok=True)
    temporary = file.with_name(f"{file.name}.{os.getpid()}.tmp")
    temporary.write_text(text)
    temporary.replace(file)


def stages_of(pages, shapes, priority, family):
    """The rule alone. `pages` gives each page's zone ids in the story's order, `shapes` each zone's outline in km,
    `family` each zone's family and `priority` each family's number. Returns the stages by id, each with its `zone`,
    its `cutters` and its `pages`."""
    over = {}

    def lies_over(upper, lower):
        if (upper, lower) not in over:
            over[(upper, lower)] = shapes[upper].intersection(shapes[lower]).area > SLIVER
        return over[(upper, lower)]

    shown = {}
    for page, zones in pages.items():
        for zone in zones:
            cutters = tuple(sorted(
                other for other in zones
                if other != zone and priority[family[other]] < priority[family[zone]] and lies_over(other, zone)))
            shown.setdefault(zone, {}).setdefault(cutters, []).append(page)
    taken, found = set(shapes), {}
    for zone in sorted(shown):
        groups = []  # the land left, the first set of cutters that leaves it, and the pages
        for cutters in sorted(shown[zone]):
            left = shapes[zone].difference(unary_union([shapes[c] for c in cutters])) if cutters else shapes[zone]
            same = next((g for g in groups if g[0].symmetric_difference(left).area <= SLIVER), None)
            if same:
                same[2].extend(shown[zone][cutters])
            else:
                groups.append((left, cutters, list(shown[zone][cutters])))
        if len(groups) < 2:
            continue
        for _, cutters, of in groups:
            if not cutters:
                continue  # the zone itself stands on the pages where nothing lies over it
            ident = stage_id(zone, cutters, taken)
            taken.add(ident)
            order = {page: n for n, page in enumerate(pages)}
            found[ident] = {"zone": zone, "cutters": list(cutters), "pages": sorted(of, key=order.get)}
    return found


class Stages:
    """The stages of one story. It holds no state: every answer is read from the story's folder."""

    def __init__(self, story):
        self.story = Path(story)
        self.folder = self.story / "shared" / "zones"
        self.entries_file = self.story / "shared" / "zones.yaml"
        self.book = self.story.parent / "shared" / "zones"
        self.record = self.story / ".plan" / "stages.yaml"
        # the digest of the inputs of the last run, kept out of the record so that it changes with a stage alone
        self.checked = self.story / ".plan" / "stages.checked"

    @property
    def ruled(self):
        """True for a story the rule holds for: any story but those built before it."""
        return self.story.name not in BEFORE_STAGES

    def text(self):
        return self.entries_file.read_text() if self.entries_file.is_file() else ""

    def entries(self):
        """The keeper's entries of zones.yaml by id: those outside the block of the stages."""
        data, _ = read_json_yaml_text(outside(self.text()))
        return data if isinstance(data, dict) else {}

    def maps(self):
        """The plan's map.yaml files, in the order of the sections."""
        return sorted((self.story / ".plan").glob("*/map.yaml"))

    def pages(self):
        """Each page's zone ids as the plan lists them, in the story's order. A phase page is in no map.yaml."""
        found = {}
        for file in self.maps():
            data, _ = read_json_yaml(file, copy=False)
            for page, entry in (data.items() if isinstance(data, dict) else ()):
                zones = entry.get("zones") if isinstance(entry, dict) else None
                if isinstance(zones, list):
                    found[page] = [z.get("id") if isinstance(z, dict) else z for z in zones]
        return found

    def priorities(self):
        """Each family's priority number by its id and by each alias, from story.yaml, which the engine reads."""
        data, _ = read_json_yaml(self.story / "story.yaml", copy=False) if (self.story / "story.yaml").is_file() \
            else (None, None)
        families = data.get("families") if isinstance(data, dict) else None
        ids, numbers = {}, {}
        for ident, entry in (families.items() if isinstance(families, dict) else ()):
            entry = entry if isinstance(entry, dict) else {}
            numbers[ident] = entry.get("priority", 0)
            for name in (ident, *(entry.get("aliases") or [])):
                ids[name] = ident
        return ids, numbers

    def source(self, ident, entries, seen=()):
        """How the engine finds a zone: the story's file of the id anywhere under shared/zones/, else the entry of
        zones.yaml through the zone it names, else the book's zone. The file, the family it or an entry on the way
        names, and the zone's own `clip`: (None, None, None) where nothing of that id stands."""
        files = sorted(self.folder.rglob(f"{ident}.geojson")) if self.folder.is_dir() else []
        if files:
            props = properties(files[0])
            return files[0], props.get("family"), props.get("clip")
        entry = entries.get(ident)
        target = entry.get("zone") if isinstance(entry, dict) else None
        if isinstance(target, str) and target not in seen:
            file, family, _ = self.source(target, entries, (*seen, ident))
            if file:
                return file, entry.get("family") or family, entry.get("clip")
        book = self.book / ident / "zone.geojson"
        if book.is_file():
            props = properties(book)
            return book, props.get("family"), props.get("clip")
        return None, None, None

    def inputs(self):
        """A digest of what the rule reads: the keeper's entries, the outline files, the plan's map.yaml files and
        the families of story.yaml. Never the block the task writes, so a run leaves it as it found it."""
        files = [*self.maps(), self.story / "story.yaml"]
        files += sorted(self.folder.rglob("*.geojson")) if self.folder.is_dir() else []
        files += sorted(self.book.rglob("zone.geojson")) if self.book.is_dir() else []
        found = {str(f): hashlib.sha256(f.read_bytes()).hexdigest() for f in files if f.is_file()}
        return hashlib.sha256(json.dumps([found, outside(self.text())], sort_keys=True).encode()).hexdigest()

    def compute(self):
        """The stages the rule gives the story as it stands. Raises StageError with a line for each zone of a
        map.yaml that has no outline the rule can read."""
        pages, entries = self.pages(), self.entries()
        ids, numbers = self.priorities()
        shapes, family, clips, lacks = {}, {}, {}, []
        for zone in sorted({z for zones in pages.values() for z in zones}, key=str):
            file, named, clip = self.source(zone, entries) if isinstance(zone, str) else (None, None, None)
            if file is None:
                lacks.append(f"the zone `{zone}` of a map.yaml: its file in shared/zones/, or its entry in zones.yaml")
                continue
            try:
                feature = json.loads(file.read_text())
                drawn = shapely.make_valid(shape(feature.get("geometry") or feature))
                polygons = [g for g in getattr(drawn, "geoms", [drawn]) if g.geom_type in ("Polygon", "MultiPolygon")]
                if not polygons:
                    raise ValueError("no polygon")
                shapes[zone] = flat(unary_union(polygons))
            except Exception as error:  # noqa: BLE001 - whatever stops the reading, the line names the zone
                lacks.append(f"the zone `{zone}`: an outline that reads as a polygon, not: {error}")
                continue
            if ids.get(named) not in numbers:
                lacks.append(f"the zone `{zone}`: a family of story.yaml, not `{named}`")
                continue
            family[zone], clips[zone] = ids[named], clip
        if lacks:
            raise StageError(lacks)
        found = stages_of(pages, shapes, numbers, family)
        for stage in found.values():
            if clips.get(stage["zone"]):
                stage["clip"] = clips[stage["zone"]]
        return found

    def recorded(self):
        """The stages of the record by id, empty where it is not written."""
        data, _ = read_json_yaml(self.record, copy=False) if self.record.is_file() else (None, None)
        return {k: v for k, v in data.items() if isinstance(v, dict)} if isinstance(data, dict) else {}

    def of(self, page):
        """The stage a page shows for each zone that has one there, by the zone's id: empty for a story built
        before the rule."""
        if not self.ruled:
            return {}
        return {stage["zone"]: ident for ident, stage in self.recorded().items() if page in (stage.get("pages") or ())}

    def base(self, ident):
        """The zone a stage of the record is a stage of, else the id itself."""
        stage = self.recorded().get(ident) if self.ruled else None
        return stage.get("zone", ident) if stage else ident

    def block(self, found):
        """The lines of the block that hold these stages, without its two lines."""
        return [f"{ident}: " + json.dumps({"zone": s["zone"], **({"clip": s["clip"]} if s.get("clip") else {})},
                                          ensure_ascii=False) for ident, s in sorted(found.items())]

    def stale(self):
        """What the stages wait for, a line each: nothing where the record and the block are what the rule gives the
        story as it stands, and nothing for a story built before the rule."""
        if not self.ruled:
            return []
        if not (self.checked.is_file() and self.checked.read_text() == self.inputs()):
            return ["the stages, which the task stage-zones makes from the plan and the outlines as they stand"]
        _, inside = split(self.text())
        if [line for line in inside or [] if line.strip()] != self.block(self.recorded()):
            return ["the block of the stages in shared/zones.yaml, as .plan/stages.yaml gives it"]
        return []

    def settle(self):
        """Computes the stages and writes the record, the block and the digest: what stopped it, a line each. A
        story with no stage gets no block, and a file with none is not written."""
        if not self.ruled:
            return []
        lines, inside = split(self.text())
        if inside is None:
            # A block that lost one of its lines: its entries are taken out by the ids the record names, before
            # anything is read, so that they are no entries of the keeper's to the rule or to the digest.
            known = set(self.recorded())
            kept = [line for line in lines if line.strip() not in (START, END)
                    and line.split(":", 1)[0].strip() not in known]
            if kept != lines:
                write(self.entries_file, "".join(f"{line}\n" for line in kept))
        inputs = self.inputs()
        try:
            found = self.compute()
        except StageError as error:
            return error.lines
        text = self.text()
        lines, inside = split(text)
        if found or inside is not None:
            while lines and not lines[-1].strip():
                lines.pop()
            block = [START, *self.block(found), END] if found else []
            new = "".join(f"{line}\n" for line in [*lines, *block])
            if new != text:
                write(self.entries_file, new)
        record = HEAD + "".join(f"{ident}: {json.dumps(stage, ensure_ascii=False)}\n"
                                for ident, stage in sorted(found.items()))
        if not (self.record.is_file() and self.record.read_text() == record):
            write(self.record, record)
        write(self.checked, inputs)
        return []


def properties(file):
    """The properties of a GeoJSON Feature, empty where the file does not read as one."""
    try:
        feature = json.loads(file.read_text())
    except (OSError, ValueError):
        return {}
    return (feature.get("properties") or {}) if isinstance(feature, dict) else {}


def read_json_yaml_text(text):
    """A YAML text as data, and what stops it from parsing."""
    try:
        return parse_json_rules(text), None
    except Exception as error:  # noqa: BLE001 - a text that does not parse has no entries, as Zones.entries reads one
        return None, str(error)
