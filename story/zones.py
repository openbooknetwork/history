"""The zones of a story as the map keeper draws them, against the zones of its map design. A zone of the story is
a file `shared/zones/<id>.geojson`, which the zone generator `.plans/zones.mjs` writes, or an entry of
`shared/zones.yaml` that takes the outline of another zone, of the story or of the book's `content/shared/zones/`.
The generator also writes `.plan/ground.yaml`, the basis of each line it drew."""

import hashlib
import json
import os
import re
import subprocess
import tempfile

from . import atlas
from .disk import CONTENT, ROOT, read_json_yaml
from .mapdesign import MapDesign
from .reviews import digest
from .stages import Stages, outside

BOOK = CONTENT / "shared" / "zones"
# The package a generator does not open: the map's countries are the engine's, which joins some ground of Natural
# Earth to the country round it, and the library gives them (scripts/zones-lib.mjs). A generator that reads the
# files of the atlas itself meets such ground as a country, and a clip by its name stops the build.
OWN_ATLAS = "world-atlas"
# The generators written before the library, each of a story that is built: they stay as they are. The list never
# grows: a new generator draws with the library. tests/test_one_atlas.py holds its length.
EXEMPT = frozenset({
    "hussite-wars", "maya-civilization", "napoleonic-wars", "viking-age",
    "ottoman/ottoman-bayezid-i-mehmed-i", "ottoman/ottoman-mehmed-ii", "ottoman/ottoman-murad-ii",
    "ottoman/ottoman-osman-orhan-murad-i",
})
# In any other code file of a story's `.plans/` the land of the atlas may be read, which holds no names: the files
# of its countries may not.
OWN_COUNTRIES = OWN_ATLAS + "/countries"
# A generator of the first form, in a file of its own name, of a story that is built. This list never grows either.
OLD_CODE = frozenset({"alexander-the-great/.plans/zones.cjs"})


def properties(file):
    """The properties of a GeoJSON Feature, empty where the file does not read as one."""
    try:
        feature = json.loads(file.read_text())
    except (OSError, ValueError):
        return {}
    return (feature.get("properties") or {}) if isinstance(feature, dict) else {}


# two zones are one outline where they are one drawing, or have this share of their land in common with borders
# no further apart than this, in km
WHOLE, CLOSE = 0.995, 5


def pairs_of(story, report):
    """The pairs of a report of `harita zones --json` that name a zone of the story, each with its two zones, its
    overlap in percent, the widest gap of its borders in km, and whether the two are one outline."""
    pairs = []
    for pair in report["pairs"]:
        zones = [str(z) for z in pair["zones"]]
        if story not in (z.split("/")[0] for z in zones):
            continue
        # the gap is measured on the outer outlines alone, so two drawings with other holes are not one outline
        whole = pair["overlap"] >= WHOLE and pair["gap_km"] <= CLOSE and pair["rings"][0] == pair["rings"][1]
        same = bool(pair["same_drawing"]) or whole
        pairs.append({"zones": zones, "overlap": round(pair["overlap"] * 100), "km": round(pair["gap_km"]),
                      "same": same, "drawing": bool(pair["same_drawing"])})
    return pairs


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
        # the pairs the last report of zones alike listed, with the digest of what it read
        self.pairs = story / ".plan" / "zones.alike"
        # what the task share-zones last did, with the digest of the zones it left
        self.log = story / ".plan" / "zones.shared"
        # what the engine last said of the zones as the build reads them, with the digest of what it read
        self.loaded = story / ".plan" / "zones.loaded"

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

    def opens_atlas(self):
        """What the generator must lose, in one line: nothing unless it names the atlas's package, or a code file
        beside it, which the generator may load, opens the atlas's countries. A rule of text, which guards against
        a habit and not against intent. It is no part of `lacks`, which also blocks the tasks that only read the
        zones: this line is for the one who wrote the generator."""
        name = self.story.relative_to(CONTENT).as_posix()
        if name in EXEMPT or not self.generator.parent.is_dir():
            return []
        at = []
        for file in sorted(self.generator.parent.iterdir()):
            if file.suffix not in (".mjs", ".cjs", ".js") or f"{name}/.plans/{file.name}" in OLD_CODE:
                continue
            refused = OWN_ATLAS if file == self.generator else OWN_COUNTRIES
            at += [f"{file.name}:{number}" for number, line in
                   enumerate(file.read_text(errors="replace").splitlines(), 1) if refused in line]
        if not at:
            return []
        return [f"a zone generator that does not read the atlas itself, as it does at {', '.join(at)}: take the "
                "countries from the library, with z.country, z.countries, z.borders and z.border, and land with "
                "z.landAt"]

    def load_inputs(self):
        """A digest of what `harita zones --check` reads of this story: the zone files and story.yaml by what they
        hold, the engine and its atlas by their package.json, and the rest by size and time, as `alike_inputs`
        reads the book's zones: the zones and the zone lists of the page folders, and the zones of the book a page
        may name."""
        held = [self.story / "story.yaml", self.entries_file, *atlas.PACKAGES]
        found = {str(f): hashlib.sha256(f.read_bytes()).hexdigest() for f in held if f.is_file()}
        rest = []
        for top in (self.story, BOOK):
            for folder, folders, names in os.walk(top):
                # no zone and no page lies in a folder of working files
                folders[:] = sorted(name for name in folders if not name.startswith("."))
                for name in sorted(names):
                    if name.endswith(".geojson") or name in ("zones.yaml", "page.yaml", "include.yaml"):
                        stat = os.stat(os.path.join(folder, name))
                        rest.append((os.path.join(folder, name), stat.st_size, stat.st_mtime_ns))
        return hashlib.sha256(json.dumps([found, self.written(), rest], sort_keys=True).encode()).hexdigest()

    def loads(self):
        """What stops the zones from loading as the build reads them, a line each: nothing where they load. The
        engine itself is asked, `harita zones --check --story <id>`, which cuts nothing and reads a story with no
        page yet: the build's own check waits for the pages, hours after a zone is drawn. A review cycle's task is
        checked in every batch, so the answer is kept for as long as nothing the engine read has changed."""
        inputs = self.load_inputs()
        try:
            held = json.loads(self.loaded.read_text())
        except (OSError, ValueError):
            held = {}
        if held.get("inputs") == inputs and isinstance(held.get("lines"), list):
            return held["lines"]
        try:
            run = subprocess.run(["./node_modules/.bin/harita", "zones", "--check", "--story", self.story.name],
                                 cwd=ROOT, capture_output=True, text=True, timeout=300)
        except subprocess.TimeoutExpired:
            return ["a check of the zones by `harita zones --check` that ends within five minutes"]
        except OSError:
            return ["./node_modules/.bin/harita, to check that the zones load"]
        # its faults are lines of stdout with status 1; what stopped the check itself is on stderr
        faults = [line.strip() for line in run.stdout.splitlines() if line.strip()] if run.returncode else []
        if run.returncode and (run.returncode != 1 or not faults):
            said = " ".join((run.stderr.strip() or run.stdout.strip()).splitlines()[-3:])
            return [f"a check of the zones by `harita zones --check` that ends well, not: {said}"]
        lines = [f"zones that load as the build reads them, not {fault}" for fault in faults]
        if self.loaded.parent.is_dir():  # a story with no plan folder is asked each time
            self.loaded.write_text(json.dumps({"inputs": inputs, "lines": lines}, indent=1) + "\n")
        return lines

    def fingerprint(self):
        """The fingerprint of the map keeper's work: the zones, their entries, the generator and its ground. The
        stages are the work of stage-zones, made by rule from this work and the plan: a stage that changes is no
        change of the keeper's, so the keeper's own entries are read without the block. A story built before the
        rule keeps the fingerprint its reviews were written for, of the file whole."""
        stages = Stages(self.story)
        if not stages.ruled:
            return digest(paths=[self.folder, self.entries_file, self.generator, self.ground])
        return digest({"zones.yaml": stages.entries()}, [self.folder, self.generator, self.ground])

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

    def alike_inputs(self):
        """A digest of what the report of zones alike rests on for this story: its zones and their entries, the
        book's zones, and the pairs kept apart."""
        # every zone file of every story and of the book, by its size and the time it was written: a pair changes
        # when either of its zones does, and reading them all on each check would cost what the report costs
        book = sorted((str(f.relative_to(CONTENT)), f.stat().st_size, f.stat().st_mtime_ns)
                      for f in CONTENT.rglob("*.geojson") if ".plan" not in f.parts and ".plans" not in f.parts)
        apart = BOOK / "apart.yaml"
        kept = hashlib.sha256(apart.read_bytes()).hexdigest() if apart.is_file() else ""
        # Without the stages, where the rule makes them: no stage is a zone file, so none can pair with a zone of
        # another story, and a report that takes half an hour is not asked again for one. A story built before
        # the rule keeps the digest of its file whole, which its kept report was made for.
        entries = ""
        if self.entries_file.is_file():
            ruled = Stages(self.story).ruled
            entries = hashlib.sha256(outside(self.entries_file.read_text()).encode() if ruled
                                     else self.entries_file.read_bytes()).hexdigest()
        return hashlib.sha256(json.dumps([self.written(), entries, book, kept], sort_keys=True).encode()).hexdigest()

    def harita(self, *args):
        """A run of `harita zones` from the book's folder: what it printed, and what went wrong or None."""
        try:
            run = subprocess.run(["./node_modules/.bin/harita", "zones", *args], cwd=ROOT, capture_output=True,
                                 text=True, timeout=1800)
        except subprocess.TimeoutExpired:
            return "", "it did not end within half an hour"
        except FileNotFoundError:
            return "", "./node_modules/.bin/harita is not there"
        if run.returncode:
            return run.stdout, " ".join((run.stderr.strip() or run.stdout.strip()).splitlines()[-3:])
        return run.stdout, None

    def standing_pairs(self, fresh=False):
        """The pairs of zones of this story and of another that cover the same land and are neither one outline nor
        kept apart, and what stopped the report. The report is the engine's, of this story's zones alone
        (`--story`): it measures what can pair with them and leaves the rest of the book out. It runs once for the
        same zones unless a fresh one is asked."""
        inputs = self.alike_inputs()
        try:
            held = json.loads(self.pairs.read_text())
        except (OSError, ValueError):
            held = {}
        if fresh or held.get("inputs") != inputs:
            said, problem = self.harita("--json", "--story", self.story.name)
            if problem:
                return [], problem
            try:
                report = json.loads(said)
                held = {"inputs": inputs, "pairs": pairs_of(self.story.name, report)}
            except (ValueError, KeyError, TypeError, AttributeError) as error:
                # a report this code cannot read is no report of no pairs
                return [], f"its --json does not read, {type(error).__name__}: {error}"
            self.pairs.write_text(json.dumps(held, indent=1) + "\n")
        return held["pairs"], None

    def alike(self, found=None):
        """What stands between the story's zones and those of other stories, a line each: nothing where every pair
        is one outline or kept apart. `found` is the pairs and the problem a caller already read."""
        pairs, problem = found or self.standing_pairs()
        if problem:
            return [f"a report of `harita zones` that ends well, not: {problem}"]
        return [f"a zone like a zone of another story, to share or to keep apart: {' ~ '.join(p['zones'])}"
                for p in pairs]

    def take(self, ident, book):
        """The story's zone takes the outline of a zone of the book: an entry of zones.yaml with its own name and
        family, in place of its file. What went wrong, or None."""
        file = next(iter(sorted(self.folder.rglob(f"{ident}.geojson"))), None)
        entries, problem = self.entries()
        if problem or ident in entries or file is None:
            return problem or f"{ident} has an entry in zones.yaml already, or no file in shared/zones/"
        props = properties(file)
        entry = {"zone": book, "name": props.get("name"), "family": props.get("family"),
                 **({"clip": props["clip"]} if props.get("clip") else {})}
        head = "# zones that take their outline from another zone, with their own name and family\n"
        text = self.entries_file.read_text() if self.entries_file.is_file() else head
        self.entries_file.write_text(text.rstrip("\n") + f"\n{ident}: {json.dumps(entry, ensure_ascii=False)}\n")
        file.unlink()
        return None

    def settle(self):
        """Settles each pair that stands, with no one's judgment: two zones that are one outline become one zone of
        the book, which each story shows under its own name and family, and every other pair is kept apart with
        what the report measured. Each round reads a fresh report, never a list
        a check read before. Writes the log, and returns what it did and what it could not do, a line each."""
        for ident in self.twice():  # a file of a zone that takes another's outline hides that outline
            next(iter(sorted(self.folder.rglob(f"{ident}.geojson")))).unlink()
        did, failed = self.settled()
        if any("takes the outline" in line for line in did):
            # the generator writes the ground of a zone that now reads another's outline from the book: one run
            # brings ground.yaml up to date, and a second shows it stands, so draw-zones is not asked for nothing
            self.rerun()
            failed += [f"the zone generator after sharing: {line}" for line in self.rerun()]
        self.log.write_text(json.dumps({"zones": self.alike_inputs(), "did": did, "failed": failed}, indent=1) + "\n")
        return did, failed

    def failed(self):
        """What the last run of share-zones could not do, where the zones still stand as it left them: nothing
        where it was never run, where it did all it tried, or where a zone changed since."""
        try:
            log = json.loads(self.log.read_text())
        except (OSError, ValueError):
            return []
        return list(log.get("failed") or []) if log.get("zones") == self.alike_inputs() else []

    def file_of(self, zone):
        """The file of a zone named as a report names it, `<story>/<id>` or `shared/<id>`, or None."""
        story, ident = zone.split("/", 1)
        if story == "shared":
            found = [f for f in BOOK.rglob("zone.geojson") if f.parent.name == ident]
        else:
            found = [f for f in CONTENT.rglob(f"{ident}.geojson") if story in f.relative_to(CONTENT).parts[:-1]
                     and ".plan" not in f.parts and ".plans" not in f.parts]
        return found[0] if len(found) == 1 else None

    def builds(self):
        """Whether the story builds with its zones as they stand: None where it does, the two zones the build finds
        overlapping, or what else stopped it. The overlap of two zones is tested by the build alone."""
        with tempfile.TemporaryDirectory() as out:
            try:
                run = subprocess.run(["./node_modules/.bin/harita", "build", "--story", self.story.name, "--out", out],
                                     cwd=ROOT, capture_output=True, text=True, timeout=3600)
            except subprocess.TimeoutExpired:
                return "the build did not end within an hour"
        if not run.returncode:
            return None
        said = run.stderr + run.stdout
        clash = re.search(r'zones "([^"]+)" and "([^"]+)" overlap by [\d.]+ km2', said)
        return clash.groups() if clash else " ".join(said.strip().splitlines()[-2:])[:300]

    def tried(self, wanted):
        """Tries the outlines the story's zones would take, before any zone moves: each zone's file gets the drawing
        of the other zone, the story is built, and a zone the build finds overlapping another goes back to its own
        drawing. Every file is as it was at the end. Returns the pairs that build, the zone each refused pair
        overlapped, by the story's zone, and what stopped the test."""
        name, own, refused = self.story.name, {}, {}
        for pair in wanted:
            mine = next(z for z in pair["zones"] if z.startswith(f"{name}/"))
            file, other = self.file_of(mine), self.file_of(next(z for z in pair["zones"] if z != mine))
            if not file or not other:
                refused[mine] = "its file or the other zone's was not found"
                continue
            own[mine] = (file, file.read_text())
            drawn = json.loads(file.read_text())
            file.write_text(json.dumps({**drawn, "geometry": json.loads(other.read_text())["geometry"]}) + "\n")
        problem = None
        try:
            while any(mine not in refused for mine in own):
                found = self.builds()
                if found is None:
                    break
                hit = [m for m in own if m not in refused and m.split("/")[1] in found] if isinstance(found, tuple) else []
                if not hit:
                    problem = (f"the story's own zones {found[0]} and {found[1]} overlap" if isinstance(found, tuple)
                               else f"the story does not build: {found}")
                    break
                for mine in hit:
                    refused[mine] = f"the build finds {found[0]} and {found[1]} overlapping"
                    own[mine][0].write_text(own[mine][1])
        finally:
            for file, text in own.values():
                file.write_text(text)
        kept = [p for p in wanted if not any(z in refused for z in p["zones"])]
        return ([] if problem else kept), refused, problem

    def settled(self):
        name, did, failed, pairs, refused = self.story.name, [], [], [], {}
        for _ in range(20):
            pairs, problem = self.standing_pairs(fresh=True)
            if problem:
                return did, [f"a report of `harita zones`: {problem}"]
            same, used = [], set()
            for pair in pairs:  # one outline for a zone in a round, and none for a zone the build refused one for
                if pair["same"] and not used & set(pair["zones"]) and not any(z in refused for z in pair["zones"]):
                    used |= set(pair["zones"])
                    same.append(pair)
            if not same:
                break
            # a copy of one drawing changes no map; any other outline is tried in a build before a zone moves
            near = [p for p in same if not p["drawing"]]
            builds, turned, problem = self.tried(near) if near else ([], {}, None)
            if problem:
                return did, [f"a build that tries the shared outlines: {problem}"]
            refused.update(turned)
            for pair in [p for p in same if p["drawing"] or p in builds]:
                mine = next(z for z in pair["zones"] if z.startswith(f"{name}/"))
                other = next(z for z in pair["zones"] if z != mine)
                if other.startswith("shared/"):
                    problem = self.take(mine.split("/")[1], other.split("/")[1])
                else:
                    _, problem = self.harita("--share", other, "--replace", mine)
                    if problem:  # the other zone's id is taken in the book or by a third story: share mine
                        _, second = self.harita("--share", mine, "--replace", other)
                        problem = second and f"{problem}; and the other way: {second}"
                (failed if problem else did).append(f"{mine} takes the outline of {other}"
                                                    + (f": {problem}" if problem else ""))
            if failed:
                break
        else:
            pairs, problem = self.standing_pairs(fresh=True)
            if problem:
                return did, [f"a report of `harita zones`: {problem}"]
        for pair in [] if failed else pairs:
            turned = next((refused[z] for z in pair["zones"] if z in refused), None)
            why = (f"measured by share-zones: {pair['overlap']}% of the land in common, borders up to {pair['km']} km "
                   + (f"apart, and as one outline {turned}" if pair["same"] and turned else "apart, not one outline"))
            _, problem = self.harita("--apart", *pair["zones"], "--why", why)
            (failed if problem else did).append(f"{' ~ '.join(pair['zones'])} kept apart"
                                                + (f": {problem}" if problem else ""))
        return did, failed

    def twice(self):
        """The zones the story holds as a file and takes from another zone too, by an entry or by the book's zone
        of the same id: the map would read the file and the shared outline would never show."""
        entries, _ = self.entries()
        book = {f.parent.name for f in BOOK.rglob("zone.geojson")} if BOOK.is_dir() else set()
        return sorted(f.stem for f in self.folder.rglob("*.geojson") if f.stem in entries or f.stem in book)

    def rerun_wanted(self):
        """True unless a second run already changed nothing, with the same inputs and the same files."""
        return not (self.checked.is_file() and self.checked.read_text() == self.inputs())
