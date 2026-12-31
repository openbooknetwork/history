"""The maps of one section as the cartographer draws them, against the section's plan. The section has a folder
`pages/<number>-<section id>/` with its `group.yaml`, and each page of the plan that is no phase page a folder
`<nnn>-<page id>/` with its `page.yaml`, its `markers.yaml` and its `routes/`. The phase pages are the battle
implementor's."""

import json
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

from . import zonepatches
from .disk import ROOT, read_json_yaml
from .forms.files import old_form
# The plan and page files are only read here and by the callers of SectionMaps.plan, which build new mappings and
# digests from them, so the memo's own data is handed out with copy=False.
from .reviews import digest
from .stages import Stages
from .validators.generated_check import DATA, regenerated
from .validators.names_check import NamesFileError, names_check
from .validators.rules_lint import lint

PARTS = ("title", "date", "when", "bbox", "sources")


def ids(value):
    """The ids of a list of route entries or of a mapping of markers, in their order. A list inside the list is
    routes the engine draws at once, and gives each of its ids."""
    if isinstance(value, dict):
        return list(value)
    out = []
    for item in value or []:
        out += ids(item) if isinstance(item, list) else [item.get("id") if isinstance(item, dict) else item]
    return out


def route_ids(folder):
    """The ids of the routes of a folder, as the engine reads them: a route's `id`, else its file's name."""
    return route_ids_in(folder.glob("*.geojson") if folder.is_dir() else [])


def route_ids_of(file):
    """The id a route file gives, as the engine reads it, in a set."""
    return route_ids_in([file])


def route_ids_in(files):
    found = set()
    for file in files:
        try:
            feature = json.loads(file.read_text())
        except (OSError, ValueError):
            continue
        properties = (feature.get("properties") or {}) if isinstance(feature, dict) else {}
        found.add(properties.get("id") or file.stem)
    return found


def run(command, timeout=900):
    """What a command prints, and whether it ended well. A command that cannot run says so."""
    try:
        done = subprocess.run(command, cwd=ROOT, capture_output=True, text=True, timeout=timeout)
    except subprocess.TimeoutExpired:
        return [f"{command[0]} did not end within {timeout // 60} minutes"], False
    except FileNotFoundError:
        return [f"{command[0]} cannot be found"], False
    return (done.stdout + done.stderr).strip().splitlines(), done.returncode == 0


class SectionMaps:
    """The maps of one section. It holds no state: every answer is read from the story's folder."""

    def __init__(self, story, page_list):
        self.story, self.list = story, page_list
        self.folder = story / "pages" / f"{page_list.number}-{page_list.name}"
        # the digest of the generator and the section's files at the last run that changed nothing
        self.checked = story / ".plan" / f"pages{page_list.number}.checked"

    @property
    def generator(self):
        """The section's page generator, `.plans/pages<number>.mjs`, or None where the maps have none."""
        found = sorted((self.story / ".plans").glob(f"pages{self.list.number}.*js"))
        return found[0] if found else None

    def fingerprint(self):
        """The fingerprint of the cartographer's work: group.yaml, each page that is no phase page with its
        page.yaml but its `sources` (the writer's), its markers and its routes, the section's page generator, and
        the shared markers and routes its pages name."""
        parts, paths = {}, [self.folder / "group.yaml"]
        planned = self.plan("map.yaml")
        planned = planned if isinstance(planned, dict) else {}
        named_markers, named_routes = set(), set()
        for page in (p for p in self.pages() if isinstance(p.get("id"), str)):
            named_markers |= set(ids(page.get("markers")))
            entry = planned.get(page["id"])
            named_routes |= set(ids(entry.get("routes"))) if isinstance(entry, dict) else set()
            folder = self.page_folder(page["id"])
            if folder is None:
                parts[page["id"]] = None
                continue
            data, _ = read_json_yaml(folder / "page.yaml", copy=False) if (folder / "page.yaml").is_file() \
                else (None, None)
            parts[page["id"]] = {k: v for k, v in data.items() if k != "sources"} if isinstance(data, dict) else data
            paths += [folder / "markers.yaml", folder / "routes"]
        shared, _ = read_json_yaml(self.story / "shared" / "markers.yaml", copy=False) \
            if (self.story / "shared" / "markers.yaml").is_file() else (None, None)
        shared = shared if isinstance(shared, dict) else {}
        parts["shared markers"] = {m: shared[m] for m in sorted(named_markers) if m in shared}
        routes = self.story / "shared" / "routes"
        paths += [f for f in sorted(routes.glob("*.geojson")) if route_ids_of(f) & named_routes] if routes.is_dir() \
            else []
        return digest(parts, paths + ([self.generator] if self.generator else []))

    def inputs(self):
        """A digest of what a run of the generator can read and of the section's data files: the plan and its
        records but the run records, every script of .plans/, and the section's pages. While it stands, a second run
        shows nothing new."""
        plan = self.story / ".plan"
        files = sorted(f for f in plan.rglob("*") if f.is_file() and f.suffix != ".checked") if plan.is_dir() else []
        files += sorted((self.story / ".plans").rglob("*.*js"))
        files += sorted(f for f in self.folder.rglob("*") if f.is_file() and DATA.search(f.name)) \
            if self.folder.is_dir() else []
        return digest(paths=files) if files else ""

    def regenerate_wanted(self):
        """True where the section has a page generator and no run of it with these inputs changed nothing."""
        return self.generator is not None and not (self.checked.is_file() and self.checked.read_text() == self.inputs())

    def regenerate(self):
        """What a run of the section's page generator shows, a line each: nothing where it writes the files as they
        stand. It runs in a copy of the story, so the check writes nothing in the story and two checks at once see
        nothing of each other. The copy is under the repository, where node finds the generators' packages."""
        scratch = ROOT / ".winslow" / "local"
        scratch.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=scratch, prefix="generator-") as root:
            copy = Path(root) / "content" / self.story.name
            for part in (".plan", ".plans", "pages", "shared"):
                if (self.story / part).is_dir():
                    # the image files are no generator's input, and the bulk of a story
                    skip = shutil.ignore_patterns("images") if part == "shared" else None
                    shutil.copytree(self.story / part, copy / part, ignore=skip)
            parts = (f"pages/{self.folder.name}", "shared")
            problems = regenerated(str(copy), [self.generator.name], cwd=root, parts=parts)
        if not problems:
            self.checked.write_text(self.inputs())
        return [f"page generator: {line.replace(str(copy), str(self.story.relative_to(ROOT)))}" for line in problems]

    def pages(self):
        """The pages of the plan that are the cartographer's: every page but the phase pages."""
        return [page for page in self.list.pages if isinstance(page, dict) and not page.get("phase_of")]

    def page_folder(self, ident):
        """The folder of a page, whatever its number, or None."""
        name = re.compile(rf"\d{{3}}-{re.escape(ident)}")
        found = [f for f in self.folder.glob("*") if f.is_dir() and name.fullmatch(f.name)]
        return found[0] if len(found) == 1 else None

    def plan(self, name):
        """A file of the section's plan as it parses, empty where it does not."""
        file = self.list.folder / name
        data, _ = read_json_yaml(file, copy=False) if file.is_file() else (None, None)
        return data

    def markers_of(self, folder):
        """The marker ids the page's folder and the story's shared markers define."""
        found = set()
        for file in (folder / "markers.yaml", self.story / "shared" / "markers.yaml"):
            data, _ = read_json_yaml(file, copy=False) if file.is_file() else (None, None)
            found |= set(data) if isinstance(data, dict) else set()
        return found

    def day_lacks(self, data, page):
        """The `when` of a built page is the plan's: the order was held on the plan, and the engine reads the page. A
        story of the old form was built before anything compared the two."""
        when = data.get("when")
        if not (when and page.get("when")) or old_form(self.story):  # PARTS names a `when` that is missing
            return []
        starts = when.get("from") if isinstance(when, dict) else when
        return [] if str(starts) == str(page.get("when")) else [f"the `when` of pages.yaml, {page.get('when')}"]

    def page_lacks(self, page, planned, battles):
        """What one page's files lack against its plan, each as the part of a line after the page's id."""
        folder = self.page_folder(page["id"])
        if folder is None:
            return [f"its folder `<nnn>-{page['id']}`, one only"]
        data, problem = read_json_yaml(folder / "page.yaml", copy=False) if (folder / "page.yaml").is_file() \
            else (None, None)
        if not isinstance(data, dict):
            return [f"a page.yaml that reads as a mapping{f', not: {problem}' if problem else ''}"]
        lacks = [f"its `{part}`" for part in PARTS if not data.get(part)]
        bbox = data.get("bbox")
        if bbox and not (isinstance(bbox, list) and len(bbox) == 4):
            lacks.append("a `bbox` of four numbers, west, south, east, north")
        # a zone that has a stage on this page is listed as that stage: the engine cuts a zone once for the story
        stages, listed = Stages(self.story).of(page["id"]), ids(planned.get("zones"))
        due = zonepatches.joined(listed, zonepatches.recorded(self.story).get(page["id"]))
        if sorted(ids(data.get("zones")), key=str) != sorted((stages.get(zone, zone) for zone in due), key=str):
            # each file that gives the page a zone map.yaml does not hold is named: the page is put right from it
            added = ", ".join(f"`{zone}`" for zone in due[len(listed):])
            swaps = ", ".join(f"`{stages[zone]}` for `{zone}`" for zone in due if zone in stages)
            given = [f"with {added} of .plan/{zonepatches.FILE}"] if added else []
            given += [f"with {swaps}, as .plan/stages.yaml gives"] if swaps else []
            lacks.append("the `zones` of map.yaml" + (", " + ", and ".join(given) if given else ""))
        if sorted(ids(data.get("routes"))) != sorted(ids(planned.get("routes"))):
            lacks.append("the `routes` of map.yaml")
        lacks += self.day_lacks(data, page)
        if ids(data.get("markers")) != ids(page.get("markers")):
            lacks.append("the `markers` of pages.yaml, in their order, each id as planned")
        if "tally" in planned and data.get("tally") != planned["tally"]:
            lacks.append("the `tally` of map.yaml")
        if data.get("battle") != battles.get(page["id"]):
            lacks.append(f"the `battle` of battles.yaml, `{battles.get(page['id'])}`")
        drawn = route_ids(folder / "routes") | route_ids(self.story / "shared" / "routes")
        lacks += [f"the route `{r}` in routes/" for r in ids(planned.get("routes")) if r not in drawn]
        defined = self.markers_of(folder)
        lacks += [f"the marker `{m}` in markers.yaml" for m in ids(page.get("markers")) if m not in defined]
        return lacks

    def lacks(self):
        """What the section's maps lack against its plan, a line each: nothing where every page stands."""
        file = self.folder / "group.yaml"
        group, _ = read_json_yaml(file, copy=False) if file.is_file() else (None, None)
        whole = isinstance(group, dict) and group.get("title")
        lacks = [] if whole else [f"`{self.folder.name}/group.yaml` with a title"]
        planned = self.plan("map.yaml") or {}
        battles = {b.get("page"): b.get("id") for b in self.plan("battles.yaml") or [] if isinstance(b, dict)}
        for page in self.pages():
            own = self.page_lacks(page, planned.get(page["id"]) or {}, battles)
            lacks += [f"the page `{page['id']}`: {lack}" for lack in own]
        return lacks

    def own(self, line):
        """True for a line about a file of the section's maps: in its pages' folders, outside a text and outside
        a phase page, which are the writers' and the battle implementor's."""
        phases = [page.get("id") for page in self.list.pages if isinstance(page, dict) and page.get("phase_of")]
        inside = str(self.folder.relative_to(ROOT)) in line and "/text/" not in line
        if any(f"shared/routes/{file.name}" in line for file in self.shared_routes()):
            return True
        return inside and not any(re.search(rf"/\d{{3}}-{re.escape(p)}/", line) for p in phases)

    def shared_routes(self):
        """The files of `shared/routes/` that hold a route the section's plan names: the cartographer's too, where
        two of its pages show one route. A fault in one is the section's to hear of, not the story's last check's."""
        planned, routes = self.plan("map.yaml"), self.story / "shared" / "routes"
        named = {r for entry in (planned.values() if isinstance(planned, dict) else ()) if isinstance(entry, dict)
                 for r in ids(entry.get("routes"))}
        return [f for f in sorted(routes.glob("*.geojson")) if route_ids_of(f) & named] if routes.is_dir() else []

    def check_lacks(self):
        """What the book's checks find in the section's maps, a line each: the engine's check of its pages, the
        names check and the linter. Each says only what is about the section's map files. A page that waits for
        its text or an image passes. The plan check is the plan's, which no file of the maps puts right."""
        name, number = self.story.name, self.list.number
        said, _ = run(["./node_modules/.bin/harita", "check", name, *(p["id"] for p in self.pages())])
        lacks = [f"harita check: {line}" for line in said if self.own(line) and not line.startswith("waiting:")]
        try:
            names = names_check(name, [number])
        except (NamesFileError, FileNotFoundError) as error:
            names = [f"{self.folder.relative_to(ROOT)}: {error}"]
        lacks += [f"names-check: {line}" for line in names if self.own(line)]
        faults, _ = lint(name, [number])
        lacks += [f"rules-lint: {f.get('file')}: {f.get('field')}: {f.get('new') or f.get('old')}"
                  for f in faults if f.get("owner") == "cartographer" and self.own(str(f.get("file")))]
        return lacks
