"""The maps of one section as the cartographer draws them, against the section's plan. The section has a folder
`pages/<number>-<section id>/` with its `group.yaml`, and each page of the plan that is no phase page a folder
`<nnn>-<page id>/` with its `page.yaml`, its `markers.yaml` and its `routes/`. The phase pages are the battle
implementor's."""

import json
import re
import subprocess

from .disk import ROOT, read_json_yaml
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
    found = set()
    for file in folder.glob("*.geojson") if folder.is_dir() else []:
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
        data, _ = read_json_yaml(self.list.folder / name) if (self.list.folder / name).is_file() else (None, None)
        return data

    def markers_of(self, folder):
        """The marker ids the page's folder and the story's shared markers define."""
        found = set()
        for file in (folder / "markers.yaml", self.story / "shared" / "markers.yaml"):
            data, _ = read_json_yaml(file) if file.is_file() else (None, None)
            found |= set(data) if isinstance(data, dict) else set()
        return found

    def page_lacks(self, page, planned, battles):
        """What one page's files lack against its plan, each as the part of a line after the page's id."""
        folder = self.page_folder(page["id"])
        if folder is None:
            return [f"its folder `<nnn>-{page['id']}`, one only"]
        data, problem = read_json_yaml(folder / "page.yaml") if (folder / "page.yaml").is_file() else (None, None)
        if not isinstance(data, dict):
            return [f"a page.yaml that reads as a mapping{f', not: {problem}' if problem else ''}"]
        lacks = [f"its `{part}`" for part in PARTS if not data.get(part)]
        bbox = data.get("bbox")
        if bbox and not (isinstance(bbox, list) and len(bbox) == 4):
            lacks.append("a `bbox` of four numbers, west, south, east, north")
        lacks += [f"the `{part}` of map.yaml" for part in ("zones", "routes")
                  if sorted(ids(data.get(part))) != sorted(ids(planned.get(part)))]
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
        group, _ = read_json_yaml(file) if file.is_file() else (None, None)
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
        return inside and not any(re.search(rf"/\d{{3}}-{re.escape(p)}/", line) for p in phases)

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
