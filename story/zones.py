"""The zones of a story as the map keeper draws them, against the zones of its map design. A zone of the story is
a file `shared/zones/<id>.geojson`, which the zone generator `.plans/zones.mjs` writes, or an entry of
`shared/zones.yaml` that takes the outline of another zone, of the story or of the book's `content/shared/zones/`.
The generator also writes `.plan/ground.yaml`, the basis of each line it drew."""

import hashlib
import json
import subprocess

from .disk import CONTENT, ROOT, read_json_yaml
from .mapdesign import MapDesign
from .reviews import digest

BOOK = CONTENT / "shared" / "zones"


def properties(file):
    """The properties of a GeoJSON Feature, empty where the file does not read as one."""
    try:
        feature = json.loads(file.read_text())
    except (OSError, ValueError):
        return {}
    return (feature.get("properties") or {}) if isinstance(feature, dict) else {}


class Zones:
    """The zones of one story. It holds no state: every answer is read from the story's folder."""

    def __init__(self, story):
        self.story = story
        self.folder = story / "shared" / "zones"
        self.entries_file = story / "shared" / "zones.yaml"
        self.generator = story / ".plans" / "zones.mjs"
        self.ground = story / ".plan" / "ground.yaml"
        # the digest of the inputs of the last second run that changed nothing
        self.checked = story / ".plan" / "zones.checked"

    def entries(self):
        """The entries of zones.yaml by id, and what stops the file from parsing."""
        if not self.entries_file.is_file():
            return {}, None
        data, problem = read_json_yaml(self.entries_file)
        return (data if isinstance(data, dict) else {}), problem

    def resolve(self, ident, entries, families, seen=()):
        """How the map engine finds a zone: the story's file of this id, else its entry in zones.yaml through the
        zone it names, else the book's zone. Its family as the story names it, the ids it passed through, and how
        it ends: "file", "book", or None where nothing of that id stands. Ported from harita's engine.mjs, where
        a zone file names a family by its id, and an entry or a book zone by an id or an alias."""
        file = self.folder / f"{ident}.geojson"
        if file.is_file():
            return properties(file).get("family"), [ident], "file"
        entry = entries.get(ident)
        target = entry.get("zone") if isinstance(entry, dict) else None
        if isinstance(target, str) and target not in seen:
            family, chain, end = self.resolve(target, entries, families, (*seen, ident))
            if end:
                own = entry.get("family")
                return (families.get(own) if own else family), [ident, *chain], end
        book = BOOK / ident / "zone.geojson"
        if book.is_file():
            return families.get(properties(book).get("family")), [ident], "book"
        return None, [ident], None

    def drawn(self):
        """The zones the generator drew, as ground.yaml lists them."""
        data, _ = read_json_yaml(self.ground) if self.ground.is_file() else (None, None)
        zones = data.get("zones") if isinstance(data, dict) else None
        return set(zones) if isinstance(zones, dict) else set()

    def lacks(self):
        """What the zones lack against the map design, a line each: nothing where every zone stands."""
        design, _ = MapDesign(self.story).read()
        design = design if isinstance(design, dict) else {}
        zones = [z for z in design.get("zones") or [] if isinstance(z, dict) and z.get("id")]
        listed = [f for f in design.get("families") or [] if isinstance(f, dict) and f.get("id")]
        families = {name: f["id"] for f in listed for name in (f["id"], *(f.get("aliases") or []))}
        entries, problem = self.entries()
        lacks = [f"shared/zones.yaml is no YAML, {problem}"] if problem else []
        if any(not (z.get("same_as") or z.get("shared")) for z in zones) and not self.generator.is_file():
            lacks.append("the zone generator `.plans/zones.mjs`")
        drawn = self.drawn()
        for zone in zones:
            ident, shared, same = zone["id"], zone.get("shared"), zone.get("same_as")
            family, chain, end = self.resolve(ident, entries, families)
            if not end:
                lacks.append(f"the zone `{ident}`: its file in shared/zones/, or its entry in shared/zones.yaml")
                continue
            if shared and shared not in chain:
                lacks.append(f"the zone `{ident}`: the outline of the book's zone `{shared}`, through zones.yaml")
            elif same and same not in chain[1:]:
                lacks.append(f"the zone `{ident}`: the outline of `{same}`, through zones.yaml")
            elif end == "file" and len(chain) == 1 and ident not in drawn:
                lacks.append(f"the zone `{ident}`: drawn by the generator, which lists it in ground.yaml")
            if family != zone.get("family"):
                lacks.append(f"the zone `{ident}`: the family `{zone.get('family')}` of the map design, by its id")
        return lacks

    def fingerprint(self):
        """The fingerprint of the map keeper's work: the zones, their entries, the generator and its ground."""
        return digest(paths=[self.folder, self.entries_file, self.generator, self.ground])

    def inputs(self):
        """A digest of what a run of the generator rests on and of what it wrote: while it stands, a second run
        would show nothing new."""
        files = [self.generator, ROOT / "scripts" / "zones-lib.mjs", self.story / ".plan" / "research.md"]
        files += sorted((self.story / ".plan" / "ground").glob("*"))
        files += sorted((self.story / ".plans").glob("zones-base/*"))
        found = {str(f): hashlib.sha256(f.read_bytes()).hexdigest() for f in files if f.is_file()}
        return hashlib.sha256(json.dumps([found, self.written()], sort_keys=True).encode()).hexdigest()

    def written(self):
        """A digest of each file the generator writes, by its path."""
        files = [*sorted(self.folder.glob("*.geojson")), self.ground]
        return {str(f): hashlib.sha256(f.read_bytes()).hexdigest() for f in files if f.is_file()}

    def rerun(self):
        """What a second run of the generator shows, a line each: nothing where it runs and changes no file. It
        runs for real, so a file edited by hand goes back to what the generator writes."""
        if not self.generator.is_file():
            return []
        before = self.written()
        try:
            run = subprocess.run(["node", str(self.generator.relative_to(ROOT))], cwd=ROOT, capture_output=True,
                                 text=True, timeout=1800)
        except subprocess.TimeoutExpired:
            return ["a run of the zone generator within half an hour"]
        except FileNotFoundError:
            return ["node, to run the zone generator"]
        if run.returncode:
            said = (run.stderr.strip() or run.stdout.strip()).splitlines()[-3:]
            return [f"a run of the zone generator that ends well, not: {' '.join(said)}"]
        after = self.written()
        changed = sorted(f for f in before.keys() | after.keys() if before.get(f) != after.get(f))
        if not changed:
            self.checked.write_text(self.inputs())
        return [f"a second run of the generator that changes no file, not {f}" for f in changed]

    def rerun_wanted(self):
        """True unless a second run already changed nothing, with the same inputs and the same files."""
        return not (self.checked.is_file() and self.checked.read_text() == self.inputs())
