"""The stages of a story's zones, made by rule. The map engine cuts a zone once for the whole story, by every zone
of a family with a lower priority number that shares any page with it, so a state that loses land page by page
would show on each page all the land it loses in the story. A stage is an entry of `shared/zones.yaml` that takes
the zone's outline and stands on the pages of one cut alone: the engine then cuts it by those pages' zones only.

The stages follow from the plan's `map.yaml` files, the drawn outlines and the families' priorities, with no
judgment, so no agent makes them. `.plan/stages.yaml` records which page shows which stage.

A zone that the map design gives a page and a locked plan does not list is added by rule too, in the same run and
before the stages, since a zone a page gains can move a stage: story/zonepatches.py."""

import hashlib
import json
import os
import re
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import shape
from shapely.ops import unary_union

from . import zonepatches
from .disk import parse_json_rules, read_json_yaml
from .forms.files import Files
from .forms.rough import FILE as ROUGH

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
WAITS = "the stages, which the task stage-zones makes from the plan and the outlines as they stand"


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


def km2(geometry):
    """The land of a geometry drawn in degrees, in km2."""
    return 0.0 if geometry.is_empty else flat(geometry).area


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
    """A zones.yaml text without the block of the stages, in one form whether the block stands or not: the keeper's
    own lines, without the blank lines at the end, which a run of the task takes away where it writes the block."""
    lines, _ = split(text)
    while lines and not lines[-1].strip():
        lines.pop()
    return "".join(f"{line}\n" for line in lines)


def stage_id(zone, cutters, taken):
    """The id of the stage of a zone under these cutters: it holds while the cut holds, whatever pages come or go.
    Longer where six digits meet an id that stands."""
    digits = hashlib.sha256("\n".join(sorted(cutters)).encode()).hexdigest()
    return next(f"{zone}-cut-{digits[:n]}" for n in range(6, 65) if f"{zone}-cut-{digits[:n]}" not in taken)


def stages_of(pages, shapes, priority, family, taken=(), area=lambda geometry: geometry.area):
    """The rule alone. `pages` gives each page's zone ids in the story's order, `shapes` each zone's outline,
    `family` each zone's family and `priority` each family's number; `area` measures a geometry in km2, and `taken`
    holds the ids a stage may not take. The outlines are cut as they are drawn, as the engine cuts them, and only
    the result is measured: a border two zones share is one line in degrees and not on a projection. Returns the
    stages by id, each with its `zone`, its `cutters` and its `pages`."""
    over = {}

    def lies_over(upper, lower):
        if (upper, lower) not in over:
            over[(upper, lower)] = area(shapes[upper].intersection(shapes[lower])) > SLIVER
        return over[(upper, lower)]

    shown, order = {}, {page: n for n, page in enumerate(pages)}
    for page, zones in pages.items():
        for zone in zones:
            cutters = tuple(sorted(
                other for other in zones
                if other != zone and priority[family[other]] < priority[family[zone]] and lies_over(other, zone)))
            shown.setdefault(zone, {}).setdefault(cutters, []).append(page)
    taken, found = set(taken) | set(shapes), {}
    for zone in sorted(shown):
        groups = []  # the land left, the first set of cutters that leaves it, the pages, and the land's area
        for cutters in sorted(shown[zone]):
            left = shapes[zone].difference(unary_union([shapes[c] for c in cutters])) if cutters else shapes[zone]
            size = area(left)
            # Two lands differ by at least the difference of their areas, so most pairs are told apart by two
            # numbers. The cut of one land out of the other is the slow part of the rule, kept for the pairs
            # that the areas cannot tell apart.
            same = next((g for g in groups if abs(g[3] - size) <= SLIVER
                         and area(g[0].symmetric_difference(left)) <= SLIVER), None)
            if same:
                same[2].extend(shown[zone][cutters])
            else:
                groups.append((left, cutters, list(shown[zone][cutters]), size))
        if len(groups) < 2:
            continue
        for _, cutters, of, _ in groups:
            if not cutters:
                continue  # the zone itself stands on the pages where nothing lies over it
            ident = stage_id(zone, cutters, taken)
            taken.add(ident)
            found[ident] = {"zone": zone, "cutters": list(cutters), "pages": sorted(of, key=order.get)}
    return found


def properties(file):
    """The properties of a GeoJSON Feature, empty where the file does not read as one."""
    try:
        feature = json.loads(file.read_text())
    except (OSError, ValueError):
        return {}
    props = feature.get("properties") if isinstance(feature, dict) else None
    return props if isinstance(props, dict) else {}


class Stages:
    """The stages of one story. It holds no state: every answer is read from the story's folder."""

    def __init__(self, story):
        self.story = Path(story)
        self.folder = self.story / "shared" / "zones"
        self.entries_file = self.story / "shared" / "zones.yaml"
        self.book = self.story.parent / "shared" / "zones"
        self.record = self.story / ".plan" / "stages.yaml"
        self.patches = self.story / ".plan" / zonepatches.FILE
        # The digests of the inputs of the last run and of the record it wrote. Kept out of the record, which so
        # changes with a stage alone: every page generator is run again when a file of .plan/ changes.
        self.checked = self.story / ".plan" / "stages.checked"

    @property
    def ruled(self):
        """True for a story the rule holds for: any story but those built before it."""
        return self.story.name not in BEFORE_STAGES

    def text(self):
        return self.entries_file.read_text() if self.entries_file.is_file() else ""

    def entries(self):
        """The keeper's entries of zones.yaml by id: those outside the block of the stages."""
        try:
            data = parse_json_rules(outside(self.text()))
        except Exception:  # noqa: BLE001 - a text that does not parse has no entries, as Zones.entries reads one
            data = None
        return data if isinstance(data, dict) else {}

    def maps(self):
        """The plan's map.yaml files, in the order of the sections."""
        return sorted((self.story / ".plan").glob("*/map.yaml"))

    def pages(self):
        """Each page's zone ids as the plan lists them, with the zones added by rule, in the story's order: a page
        is drawn with both, and the engine cuts by what a page shows. A phase page is in no map.yaml: the check of
        a battle's pages holds it to the zones of its battle's page, so it adds no pair of zones."""
        found, added = {}, zonepatches.recorded(self.story)
        for file in self.maps():
            data, _ = read_json_yaml(file, copy=False)
            for page, entry in (data.items() if isinstance(data, dict) else ()):
                zones = entry.get("zones") if isinstance(entry, dict) else None
                listed = [z.get("id") if isinstance(z, dict) else z for z in zones] if isinstance(zones, list) else None
                if listed is not None or page in added:  # a page that lists no zone can gain one
                    found[page] = zonepatches.joined(listed, added.get(page))
        return found

    def families(self):
        """The families of story.yaml, which the engine reads, each with its priority number and its aliases."""
        data, _ = read_json_yaml(self.story / "story.yaml", copy=False) if (self.story / "story.yaml").is_file() \
            else (None, None)
        families = data.get("families") if isinstance(data, dict) else None
        return {ident: {"priority": entry.get("priority", 0), "aliases": list(entry.get("aliases") or [])}
                for ident, entry in (families.items() if isinstance(families, dict) else ())
                if isinstance(entry, dict)}

    def files(self):
        """The story's zone files by the id the engine gives each: its `id`, else its name without a number that
        leads it. A folder whose name starts with a dot is not read."""
        found = {}
        for file in sorted(self.folder.rglob("*.geojson")) if self.folder.is_dir() else ():
            if any(part.startswith(".") for part in file.relative_to(self.folder).parts):
                continue
            found.setdefault(properties(file).get("id") or re.sub(r"^\d+-", "", file.stem), file)
        return found

    def source(self, ident, entries, files, seen=()):
        """How the engine finds a zone: the story's file of the id, else the entry of zones.yaml through the zone
        it names, else the book's zone. The file, the family it or an entry on the way names, and the zone's own
        `clip`: (None, None, None) where nothing of that id stands."""
        if ident in files:
            props = properties(files[ident])
            return files[ident], props.get("family"), props.get("clip")
        entry = entries.get(ident)
        target = entry.get("zone") if isinstance(entry, dict) else None
        if isinstance(target, str) and target not in seen:
            file, family, _ = self.source(target, entries, files, (*seen, ident))
            if file:
                return file, entry.get("family") or family, entry.get("clip")
        book = self.book / ident / "zone.geojson"
        if book.is_file():
            props = properties(book)
            return book, props.get("family"), props.get("clip")
        return None, None, None

    def designed(self):
        """The ids of the zones of the map design, none where it does not read: the rule that adds a zone judges
        each of them, listed by a page or not."""
        data, _ = read_json_yaml(self.story / ".plan" / "map-design.yaml", copy=False) \
            if (self.story / ".plan" / "map-design.yaml").is_file() else (None, None)
        zones = data.get("zones") if isinstance(data, dict) else None
        return [z["id"] for z in zones if isinstance(z, dict) and isinstance(z.get("id"), str)] \
            if isinstance(zones, list) else []

    def read(self):
        """The files the two rules read, those that stand: the plan's map.yaml files and the outline of each zone
        a page lists, for the stages; and for the added zones the design, the rough zones, each section's slice
        and page list, and the outline of each zone of the design."""
        plan, entries, files = self.story / ".plan", self.entries(), self.files()
        zones = {z for zones in self.pages().values() for z in zones if isinstance(z, str)} | set(self.designed())
        outlines = [self.source(zone, entries, files)[0] for zone in sorted(zones)]
        named = [plan / "map-design.yaml", plan / ROUGH, *plan.glob("brief/*.yaml"), *plan.glob("*/pages.yaml")]
        return sorted({*self.maps(), *(file for file in (*outlines, *named) if file and file.is_file())})

    def inputs(self):
        """A digest of what the rules read and of nothing else: the keeper's entries, the families, the listed
        zones and the files of `read`. Never the block the task writes, so a run leaves it as it found it, and
        never a path above the book's folder, so another checkout gives the same."""
        zones = sorted({z for zones in self.pages().values() for z in zones if isinstance(z, str)})
        found = {str(f.relative_to(self.story.parent)): hashlib.sha256(f.read_bytes()).hexdigest()
                 for f in self.read()}
        parts = [found, zones, outside(self.text()), self.families()]
        return hashlib.sha256(json.dumps(parts, sort_keys=True).encode()).hexdigest()

    def compute(self):
        """The stages the rule gives the story as it stands. Raises StageError with a line for each zone of a
        map.yaml that the rule cannot read."""
        pages, entries, files, families = self.pages(), self.entries(), self.files(), self.families()
        ids = {name: ident for ident, entry in families.items() for name in (ident, *entry["aliases"])}
        numbers = {ident: entry["priority"] for ident, entry in families.items()}
        shapes, family, clips, lacks = {}, {}, {}, []
        for zone in sorted({z for zones in pages.values() for z in zones}, key=str):
            file, named, clip = self.source(zone, entries, files) if isinstance(zone, str) else (None, None, None)
            if file is None:
                lacks.append(f"the zone `{zone}` of a map.yaml: its file in shared/zones/, or its entry in zones.yaml")
                continue
            try:
                feature = json.loads(file.read_text())
                drawn = shapely.make_valid(shape(feature.get("geometry") or feature))
                polygons = [g for g in getattr(drawn, "geoms", [drawn]) if g.geom_type in ("Polygon", "MultiPolygon")]
                if not polygons:
                    raise ValueError("no polygon")
                shapes[zone] = unary_union(polygons)
            except Exception as error:  # noqa: BLE001 - whatever stops the reading, the line names the zone
                lacks.append(f"the zone `{zone}`: an outline that reads as a polygon, not: {error}")
                continue
            if ids.get(named) not in numbers:
                lacks.append(f"the zone `{zone}`: a family of story.yaml, not `{named}`")
                continue
            family[zone], clips[zone] = ids[named], clip
        if lacks:
            raise StageError(lacks)
        try:
            found = stages_of(pages, shapes, numbers, family, taken={*entries, *files}, area=km2)
        except shapely.errors.GEOSException as error:
            raise StageError([f"outlines that can be cut by each other, not: {error}"]) from error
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

    def block(self, found):
        """The lines of the block that hold these stages, without its two lines. A stage names its zone and the
        zone's own clip, and no name or family: the engine takes both from the zone, and a name of its own would
        be a key of the catalogue for each stage and each language."""
        return [f"{ident}: " + json.dumps({"zone": s["zone"], **({"clip": s["clip"]} if s.get("clip") else {})},
                                          ensure_ascii=False) for ident, s in sorted(found.items())]

    def record_text(self, found):
        return HEAD + "".join(f"{ident}: {json.dumps(stage, ensure_ascii=False)}\n"
                              for ident, stage in sorted(found.items()))

    def stand(self, found, added=None):
        """True where the record and the block are those of these stages, to the letter: a record a hand changed
        would hold a page to a stage that is not its own. With `added`, the zones the rule adds, the file of the
        added zones is held to them in the same way; without, its digest in `marks` holds it."""
        _, inside = split(self.text())
        return (self.record.is_file() and self.record.read_text() == self.record_text(found)
                and [line for line in inside or [] if line.strip()] == self.block(found)
                and (added is None or self.patched(added)))

    def patched(self, added):
        """True where the file of the added zones is the one these zones give, and is not there where none is."""
        return (self.patches.read_text() if self.patches.is_file() else "") == zonepatches.text(added)

    def marks(self):
        """What `stages.checked` holds where the stages stand: the digest of the inputs, of the record and of the
        file of the added zones."""
        record, patches = (hashlib.sha256(file.read_bytes()).hexdigest() if file.is_file() else ""
                           for file in (self.record, self.patches))
        return json.dumps({"inputs": self.inputs(), "record": record, "patches": patches})

    def stale(self):
        """What the stages wait for, a line each: nothing where the record and the block are what the rule gives the
        story as it stands, and nothing for a story built before the rule. Where the digests do not say so, as in
        a new checkout, which has none, the rule is run: stages that stand as it gives them get their digests."""
        if not self.ruled:
            return []
        if self.checked.is_file() and self.checked.read_text() == self.marks() and self.stand(self.recorded()):
            return []
        # the added zones first: the stages are cut by them, and they are read in seconds where the stages take
        # minutes
        added = zonepatches.added(Files(self.story))
        if not self.patched(added):
            return [WAITS]
        try:
            found = self.compute()
        except StageError:
            return [WAITS]
        if not self.stand(found, added):
            return [WAITS]
        write(self.checked, self.marks(), self.story)
        return []

    def settle(self):
        """Writes the file of the added zones, then computes the stages and writes the block, the record and the
        digests: what stopped it, a line each. A story with no stage gets no block, and a file with none is not
        written. A story with no added zone has no file of them: one that has emptied is taken away."""
        if not self.ruled:
            return []
        # before the stages, which are cut by what each page shows
        patches = zonepatches.text(zonepatches.added(Files(self.story)))
        if not patches:
            self.patches.unlink(missing_ok=True)
        elif not (self.patches.is_file() and self.patches.read_text() == patches):
            write(self.patches, patches, self.story)
        # A stage that stands outside the block, as a block that lost one of its lines or was written twice leaves
        # it, goes before anything is read: to the rule it would be an entry of the keeper's, whose id no stage may
        # take, and every stage of that cut would get a longer id. The record says which lines were the block's.
        lines, inside = split(self.text())
        known, form = set(self.recorded()), set(self.block(self.recorded()))
        kept = [line for line in lines if line.strip() not in form and not (
            inside is None and (line.strip() in (START, END) or line.split(":", 1)[0].strip() in known))]
        if kept != lines:
            block = [] if inside is None else [START, *inside, END]
            write(self.entries_file, "".join(f"{line}\n" for line in [*kept, *block]), self.story)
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
                write(self.entries_file, new, self.story)
        if not (self.record.is_file() and self.record.read_text() == self.record_text(found)):
            write(self.record, self.record_text(found), self.story)
        write(self.checked, self.marks(), self.story)
        return []


def write(file, text, story):
    """Writes a file whole or not at all. The temporary file is in the story's folder itself: a page generator's
    check copies `.plan/` and `shared/` while a task runs, and digests every file of `.plan/`."""
    file.parent.mkdir(parents=True, exist_ok=True)
    temporary = Path(story) / f".{file.name}.{os.getpid()}.tmp"
    temporary.write_text(text)
    temporary.replace(file)
