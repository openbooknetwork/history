"""The phase pages of one battle as its implementor builds them: a generator `.plans/<battle id>.mjs` that writes a
folder for each phase page of the plan, with a battle plan as the page's emblem, and the text of each phase page."""

import hashlib
import json

from .battleplan import BattlePlan
from .claims import read_from
from .disk import ROOT, read_json_yaml
from .fullplan import section_list_lacks
from .mapdesign import MapDesign
from .pagelists import PageLists
from .reviews import digest
from .stages import Stages
from .maps import SectionMaps, ids, run
from .validators.names_check import NamesFileError, names_check
from .validators.rules_lint import lint
from .validators.units_check import Unreadable, units_check


class BattlePages:
    """The phase pages of one battle. It holds no state: every answer is read from the story's folder."""

    def __init__(self, story, page_list, battle):
        self.story, self.list, self.battle = story, page_list, battle
        self.maps = SectionMaps(story, page_list)
        self.generator = story / ".plans" / f"{battle}.mjs"
        self.plan_file = page_list.folder / "battles" / f"{battle}.yaml"
        # the digest of the inputs and files of the last second run that changed nothing
        self.checked = story / ".plan" / f"{battle}.checked"

    def fingerprint(self):
        """The fingerprint of the implementor's work: the generator and each phase page's files, of its texts
        `text/en.md` alone. The plan and the card are the plan's."""
        paths = [self.generator]
        for page in self.pages():
            folder = self.folders().get(page)
            if folder is not None:
                paths += sorted(f for f in folder.rglob("*") if f.is_file() and
                                ("text" not in f.relative_to(folder).parts[:-1] or f.name == "en.md"))
        return digest(self.pages(), paths)

    def plan_whole(self):
        """True when the battle's plan is whole, as the plan workflow's check of it says."""
        _, ids = read_from(self.story, [pages.number for pages in PageLists(self.story).lists])
        design, _ = MapDesign(self.story).read()
        lists = section_list_lacks(PageLists(self.story), self.list.number)
        plan = BattlePlan(self.story, self.list, self.battle)
        design = design if isinstance(design, dict) else {}
        return self.plan_file.is_file() and not (plan.lacks(lists, ids, design) or plan.lead_lacks())

    def pages(self):
        """The ids of the battle's phase pages, in the order of the plan."""
        return [p.get("id") for p in self.list.pages if isinstance(p, dict) and p.get("phase_of") == self.battle]

    def folders(self):
        """The folder of each phase page that has one, by its id."""
        return {page: folder for page in self.pages() if (folder := self.maps.page_folder(page))}

    def own(self, line):
        """True for a line about a file of one of the battle's phase pages."""
        return any(f"/{folder.name}/" in line for folder in self.folders().values())

    def lacks(self):
        """What the battle's phase pages lack against its plan, a line each: nothing where every page stands."""
        if not self.pages():
            return []
        lacks = [] if self.generator.is_file() else [f"its generator `.plans/{self.battle}.mjs`"]
        plan, _ = read_json_yaml(self.plan_file) if self.plan_file.is_file() else (None, None)
        planned = {unit.get("id") for side in (plan or {}).get("sides") or [] for unit in side.get("units") or []}
        drawn = set()
        folders = self.folders()
        for page in self.pages():
            folder = folders.get(page)
            if folder is None:
                lacks.append(f"the phase page `{page}`: its folder `<nnn>-{page}`, one only")
                continue
            data, _ = read_json_yaml(folder / "page.yaml") if (folder / "page.yaml").is_file() else (None, None)
            emblem = data.get("emblem") if isinstance(data, dict) else None
            units = emblem.get("units") if isinstance(emblem, dict) else None
            if not (isinstance(emblem, dict) and emblem.get("kind") == "battle-plan" and units):
                lacks.append(f"the phase page `{page}`: a page.yaml with a `battle-plan` emblem and its units")
            planned_page = next(p for p in self.list.pages if p.get("id") == page)
            days = self.maps.day_lacks(data, planned_page) if isinstance(data, dict) else []
            lacks += [f"the phase page `{page}`: {lack}" for lack in days]
            drawn |= {unit.get("id") for unit in units or [] if isinstance(unit, dict)}
            text = folder / "text" / "en.md"
            if not (text.is_file() and text.read_text().strip()):
                lacks.append(f"the phase page `{page}`: its text, text/en.md")
        missing = sorted(planned - drawn)
        lacks += [f"the unit `{unit}` of the battle's plan, on one of its phase pages" for unit in missing]
        return lacks + self.zone_lacks(folders)

    def zone_lacks(self, folders):
        """The zones a phase page lists that the battle's own page does not, a line each, in a story whose stages
        are made by rule. The engine cuts a zone by every zone that shares any page with it, a phase page too, and
        the rule reads the pages of `map.yaml` alone: a phase page that showed a zone beside one its battle's page
        does not pair them would cut that zone on every page of the story, and no stage would mend it."""
        if not Stages(self.story).ruled:
            return []
        home = next((b.get("page") for b in self.maps.plan("battles.yaml") or []
                     if isinstance(b, dict) and b.get("id") == self.battle), None)
        folder = self.maps.page_folder(home) if isinstance(home, str) else None
        if folder is None:
            return []  # the section's maps say what its page lacks
        data, _ = read_json_yaml(folder / "page.yaml") if (folder / "page.yaml").is_file() else (None, None)
        shown = set(ids(data.get("zones"))) if isinstance(data, dict) else set()
        lacks = []
        for page, folder in folders.items():
            data, _ = read_json_yaml(folder / "page.yaml") if (folder / "page.yaml").is_file() else (None, None)
            more = [z for z in ids(data.get("zones") if isinstance(data, dict) else None) if z not in shown]
            lacks += [f"the phase page `{page}`: no zone but those of the battle's page `{home}`, not `{zone}`"
                      for zone in more]
        return lacks

    def written(self):
        """A digest of each file a generator of the section could write: the section's pages and the story's shared
        files."""
        folders = [self.maps.folder, self.story / "shared"]
        files = sorted(f for folder in folders if folder.is_dir() for f in folder.rglob("*") if f.is_file())
        return {str(f): hashlib.sha256(f.read_bytes()).hexdigest() for f in files}

    def inputs(self):
        """A digest of what a run of the generator rests on and of what it wrote: while it stands, a second run
        would show nothing new."""
        files = [self.generator, self.plan_file] + sorted((self.story / ".plans").glob("*.mjs"))
        found = {str(f): hashlib.sha256(f.read_bytes()).hexdigest() for f in files if f.is_file()}
        return hashlib.sha256(json.dumps([found, self.written()], sort_keys=True).encode()).hexdigest()

    def rerun_wanted(self):
        """True unless a second run of the generator already changed nothing, with the same inputs and files."""
        return not (self.checked.is_file() and self.checked.read_text() == self.inputs())

    def rerun(self):
        """What a second run of the generator shows, a line each: nothing where it runs and changes no file. A
        file it changes outside the battle's phase pages counts too: a generator writes its own pages only."""
        before = self.written()
        said, ok = run(["node", str(self.generator.relative_to(ROOT))])
        if not ok:
            return [f"a run of the generator that ends well, not: {' '.join(said[-3:])}"]
        after = self.written()
        changed = sorted(f for f in before.keys() | after.keys() if before.get(f) != after.get(f))
        if not changed:
            self.checked.write_text(self.inputs())
        return [f"a second run of the generator that changes no file, not {f}" for f in changed]

    def check_lacks(self):
        """What the book's checks find in the battle's phase pages, a line each: a second run of the generator that
        changes a file, the units check, the engine's check, the names check and the linter."""
        name, number, ids = self.story.name, self.list.number, self.pages()
        # The generator runs once only for the same inputs: a reviewer's gate asks too, and two runs at once would
        # each see the other's writes.
        lacks = self.rerun() if self.rerun_wanted() else []
        if lacks:
            return lacks
        try:
            units = units_check(name, number, ids)
            # blocks on each other or outside the map are faults; a marker on a block or a thin block are notes
            faults = [line for line in units["lines"] if line.lstrip().startswith(("overlap", "outside"))]
            lacks += [f"units-check: {line.strip()}" for line in faults]
        except Unreadable as error:
            lacks.append(f"units-check: {error}")
        said, _ = run(["./node_modules/.bin/harita", "check", name, *ids, "--places"])
        lacks += [f"harita check: {line}" for line in said if self.own(line) and not line.startswith("waiting:")]
        try:
            lacks += [f"names-check: {line}" for line in names_check(name, [number]) if self.own(line)]
        except (NamesFileError, FileNotFoundError) as error:
            lacks.append(f"names-check: {error}")
        faults, _ = lint(name, [number])
        lacks += [f"rules-lint: {f.get('file')}: {f.get('field')}: {f.get('new') or f.get('old')}"
                  for f in faults if self.own(str(f.get("file")))]
        return lacks
