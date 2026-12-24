"""The full plan of one section, in its folder of the plan: `pages.yaml`, completed with `rests_on`, and beside it
`map.yaml`, `text.yaml` and `battles.yaml`, in the forms of `scripts/plan-schemas/`. A battle with a card alone has
its card in `content/<story>/shared/battles/<battle id>/battle.yaml`. A battle with phases is planned by its own
task, in `battles/<battle id>.yaml`.

The files are read with JSON's rules, as the plan check of the old pipeline read them.
"""

import json
import re

from jsonschema import validators

from story.cards import forces, parties
from story.disk import ROOT, read_json_yaml
# The plan's files are only read: the checks build lists of lacks and never change what they parse, so the memo's
# own data is handed out with copy=False.
from story.reviews import digest
from story.rulings import Rulings
from story.validators.card_guard import against_plan, places_of

SCHEMAS = ROOT / "scripts" / "plan-schemas"
FILES = ("pages", "map", "text", "battles")
ICONS = 7  # a page's map shows seven icons at most, its battle card counted as one
CARD = ("name", "date", "site", "sides", "outcome")
COLOUR = re.compile(r"#[0-9a-fA-F]{6}")


def schema_lacks(name, data):
    """What a file lacks against its schema, a line each."""
    schema = json.loads((SCHEMAS / f"{name}.schema.json").read_text())
    validator = validators.validator_for(schema)(schema)
    errors = sorted(validator.iter_errors(data), key=lambda error: list(error.absolute_path))
    where = lambda error: ".".join(map(str, error.absolute_path)) or "the top"  # noqa: E731
    # A list that is too long would print whole.
    said = lambda error: (f"{len(error.instance)} entries, {error.validator_value} at most,"  # noqa: E731
                          if error.validator == "maxItems" else error.message)
    return [f"{name}.yaml: {said(error)} at `{where(error)}`" for error in errors]


def force_names(sides):
    """The names of each side's forces, a list for each side."""
    return [[force.get("name") for _, force in forces(side)] for side in sides]


def card_lacks(story, battle, design, planned, name=None, date=None):
    """What a battle's card lacks: it is there, with its name, date and result, its families and colours those of
    the map design, each side and each force coloured by one of them, and the forces of `planned`, the sides its plan
    gives the card, each of their figures without the author its plan gives and with `*` at its end. A battle
    plan gives the name and date the card must have."""
    file = story / "shared" / "battles" / battle / "battle.yaml"
    if not file.is_file():
        return [f"its card, shared/battles/{battle}/battle.yaml, for the battle `{battle}`"]
    card, problem = read_json_yaml(file, copy=False)
    if problem or not isinstance(card, dict):
        return [f"a card that reads, for the battle `{battle}`: {problem or 'it is no mapping'}"]
    lacks = [f"the card of `{battle}`: its `{part}`" for part in ("name", "date", "result") if not card.get(part)]
    lacks += [f"the card of `{battle}`: the {part} of its plan" for part, value in (("name", name), ("date", date))
              if value is not None and card.get(part) != value]
    designed = {f.get("id"): f for f in design.get("families") or [] if isinstance(f, dict)}
    families = card.get("families") if isinstance(card.get("families"), dict) else {}
    for family, colours in families.items():
        known = designed.get(family)
        same = known is not None and isinstance(colours, dict) and all(
            colours.get(part) == known.get(part) for part in ("color", "color_dark"))
        if not same:
            lacks.append(f"the card of `{battle}`: the family `{family}` with the colours of the map design")
    sides = card.get("sides") if isinstance(card.get("sides"), list) else []
    coloured = lambda side: side.get("color") in [*families] or COLOUR.fullmatch(str(side.get("color")))  # noqa: E731
    lacks += [f"the card of `{battle}`: a side coloured by one of its families, or by a colour of its own"
              for side in sides if not (isinstance(side, dict) and coloured(side))]
    lacks += [f"the card of `{battle}`: the force `{force.get('name')}` coloured by one of its families, or by a "
              "colour of its own" for side in sides for _, force in forces(side) if not coloured(force)]
    # a card that merges what the plan keeps apart, or leaves a force out
    wanted = force_names(planned) if isinstance(planned, list) else force_names(sides)
    if force_names(sides) != wanted and any(force_names(sides) + wanted):
        told = "; ".join(f"{side['name']}: {', '.join(names) or 'none'}" for side, names in zip(planned, wanted))
        lacks.append(f"the card of `{battle}`: the `forces` of each side, with the names and in the order of its plan: "
                     f"{told}")
    elif isinstance(planned, list):
        # agents/text.md, The note of a battle card: the plan keeps the authors, and the page's note names them
        lacks += [f"the card of `{battle}`: {line}" for line in against_plan(sides, planned, places_of(story))[0]]
    return lacks


def phase_pages(pages):
    """The ids of the phase pages of a page list."""
    return {page.get("id") for page in pages if isinstance(page, dict) and page.get("phase_of")}


def about(lacks, ids):
    """The lacks that name one of the pages."""
    return [lack for lack in lacks if any(f"`{name}`" in lack for name in ids)]


def section_list_lacks(page_lists, section):
    """What the section's page list lacks, with the faults across sections that name it."""
    across = [f for f in page_lists.across() if section in (f.get("section"), *f.get("sections", []))]
    return page_lists.lacks(section) + [f"from one section to another: {fault['says']}" for fault in across]


def section_plan_lacks(story, page_lists, claims, section, ids):
    """What the section's plan lacks, without what concerns its phase pages, which are its battles' work."""
    from story.mapdesign import MapDesign

    pages = page_lists.of(section)
    data, _ = claims.read() if claims.file.is_file() else (None, None)
    entries = data.get("not_found") if isinstance(data, dict) else None
    not_found = {entry.get("page") for entry in entries or [] if isinstance(entry, dict)}
    # a gate asks this before the map is designed: no design then, and the plan it would hold is not written either
    design = MapDesign(story)
    design, _ = design.read() if design.file.is_file() else (None, None)
    own = section_list_lacks(page_lists, section)
    theirs = set(about(own, phase_pages(pages.pages)))
    design = design if isinstance(design, dict) else {}
    return FullPlan(story, pages).lacks([lack for lack in own if lack not in theirs], ids, not_found, design)


class FullPlan:
    """The full plan of one section. It holds no state: every answer is read from the story's folder."""

    def __init__(self, story, page_list):
        self.story, self.list = story, page_list
        self.folder = page_list.folder

    def fingerprint(self):
        """The fingerprint of the coordinator's work: map.yaml, text.yaml and battles.yaml, each page of pages.yaml
        that is no phase page, and the card of each battle with a card alone. The page list's parts and the phase
        pages are written by the page list's coordinator and the battles' tasks, but a change to a page of its own
        counts."""
        data, _ = read_json_yaml(self.list.file, copy=False) if self.list.file.is_file() else (None, None)
        own = [p for p in data if isinstance(p, dict) and not p.get("phase_of")] if isinstance(data, list) else data
        battles_file = self.folder / "battles.yaml"
        battles, _ = read_json_yaml(battles_file, copy=False) if battles_file.is_file() else (None, None)
        cards = [self.story / "shared" / "battles" / str(b.get("id")) / "battle.yaml"
                 for b in battles if isinstance(b, dict) and not b.get("phases")] if isinstance(battles, list) else []
        return digest(own, [self.folder / f"{name}.yaml" for name in FILES if name != "pages"] + cards)

    def read(self):
        """The four files as they parse, by name, and what keeps each from being read."""
        files, lacks = {}, []
        for name in FILES:
            file = self.folder / f"{name}.yaml"
            if not file.is_file():
                lacks.append(f"{name}.yaml is not written")
                continue
            data, problem = read_json_yaml(file, copy=False)
            if problem:
                lacks.append(f"{name}.yaml is no YAML, {problem}")
            else:
                files[name] = data
        return files, lacks

    def lacks(self, list_lacks, ids, not_found, design):
        """What the plan lacks, a line each: nothing where it is whole. `ids` are the ids of every claim of the
        story, `not_found` the pages of the section no source gives, and `design` the map design as it parses.
        `list_lacks` is what the page list lacks by the rules of the page lists."""
        self.design = design
        files, lacks = self.read()
        lacks += list_lacks
        for name, data in files.items():
            # A phase page is its battle's work, and the battle's plan checks it.
            phased = name == "pages" and isinstance(data, list)
            own = [page for page in data if not (isinstance(page, dict) and page.get("phase_of"))] if phased else data
            lacks += schema_lacks(name, own)
        if len(files) < len(FILES) or any(line.startswith(tuple(f"{n}.yaml: " for n in FILES)) for line in lacks):
            return lacks
        pages, plan, text, battles = (files[name] for name in FILES)
        return lacks + self.page_lacks(pages, plan, text, ids, not_found) + self.battle_lacks(pages, battles) + \
            self.map_lacks(pages, plan, battles, design) + self.text_lacks(text)

    def page_lacks(self, pages, plan, text, ids, not_found):
        lacks, own = [], [page for page in pages if "phase_of" not in page]
        for page in own:
            if not page.get("rests_on") and page["id"] not in not_found:
                lacks.append(f"pages.yaml: `rests_on` for the page `{page['id']}`")
        cited = [claim for page in pages for claim in page.get("rests_on") or []]
        cited += [d["claim"] for entry in text["pages"].values() for d in entry.get("disputes") or []]
        lacks += [f"a claim of the story for the id {claim}" for claim in dict.fromkeys(cited) if claim not in ids]
        doubted = Rulings(self.story).thin_ruled("doubt")
        for page in own:
            told = {d["claim"] for d in (text["pages"].get(page["id"]) or {}).get("disputes") or []}
            lacks += [f"text.yaml: under `disputes` of the page `{page['id']}`, how the text tells the doubt of the "
                      f"claim {claim}" for claim in page.get("rests_on") or [] if claim in doubted - told]
        names = {page["id"] for page in own}
        for file, keys in (("map.yaml", set(plan)), ("text.yaml", set(text["pages"]))):
            lacks += [f"{file}: an entry for the page `{name}`" for name in sorted(names - keys)]
            lacks += [f"{file}: no entry for `{name}`, which is no page of pages.yaml" for name in sorted(keys - names)]
        return lacks

    def battle_lacks(self, pages, battles):
        lacks, by_id = [], {battle["id"]: battle for battle in battles}
        # a ruling `no-phases` leaves a battle the page list gives phases a card alone: the list stays as agreed
        ruled = Rulings(self.story).no_phases
        named = {b["id"]: (page["id"], b["phases"] and not ruled(b["id"]))
                 for page in pages for b in page.get("battles") or []}
        for battle in battles:
            name = battle["id"]
            if name not in named:
                lacks.append(f"battles.yaml: a page of pages.yaml that names the battle `{name}`")
            elif named[name] != (battle["page"], battle["phases"]) and ruled(name):
                lacks.append(f"battles.yaml: `phases: false`, on its page of pages.yaml, with its card, for the "
                             f"battle `{name}`, which its ruling `no-phases` leaves a card alone")
            elif named[name] != (battle["page"], battle["phases"]):
                lacks.append(f"battles.yaml: the page and the phases pages.yaml gives the battle `{name}`")
            own_file = self.folder / "battles" / f"{name}.yaml"
            if battle["phases"]:
                if set(battle) - {"id", "page", "phases"}:
                    lacks.append(f"battles.yaml: `id`, `page` and `phases` alone for `{name}`, which has phases")
                continue
            lacks += [f"battles.yaml: its `{part}` for the battle `{name}`" for part in CARD if part not in battle]
            lacks += card_lacks(self.story, name, self.design, battle.get("sides"))
            if own_file.is_file():
                lacks.append(f"no battles/{name}.yaml, since the battle `{name}` has a card alone")
        lacks += [f"battles.yaml: the battle `{name}` that pages.yaml names" for name in named if name not in by_id]
        phased = {battle["id"] for battle in battles if battle["phases"]}
        lacks += [f"pages.yaml: a battle with phases as `phase_of` for the page `{page['id']}`"
                  for page in pages if "phase_of" in page and page["phase_of"] not in phased]
        return lacks

    def map_lacks(self, pages, plan, battles, design):
        lacks, number = [], self.list.number
        zones = {zone.get("id"): zone for zone in design.get("zones") or [] if isinstance(zone, dict)}
        families = {family.get("id"): family for family in design.get("families") or [] if isinstance(family, dict)}
        aliases = {alias for family in families.values() for alias in family.get("aliases") or []}
        carded = {battle["page"] for battle in battles}
        for page in (page for page in pages if "phase_of" not in page and page["id"] in plan):
            name, entry = page["id"], plan[page["id"]]
            markers = set(entry.get("markers") or {})
            if markers != set(page.get("markers") or []):
                lacks.append(f"map.yaml: the markers pages.yaml gives the page `{name}`, and no others")
            if len(markers) + (name in carded) > ICONS:
                lacks.append(f"map.yaml: at most {ICONS} icons, a battle card counted as one, on the page `{name}`")
            for zone_id in entry.get("zones") or []:
                zone = zones.get(zone_id)
                if zone is None or number not in (zone.get("sections") or []):
                    lacks.append(f"map.yaml: a zone of the map design for this section, in place of `{zone_id}`")
                elif number in (zone.get("pages") or {}) and name not in zone["pages"][number]:
                    lacks.append(f"map.yaml: `{zone_id}` only on the pages the map design gives it")
            for route in entry.get("routes") or []:
                family = families.get(route["family"])
                if family is None or number not in (family.get("sections") or []):
                    lacks.append(f"map.yaml: a family of the map design for this section, not `{route['family']}`")
        for battle in battles:
            for _, party in parties(battle.get("sides")):
                if party["family"] not in families and party["family"] not in aliases:
                    lacks.append(f"battles.yaml: a family or an alias of the map design, not `{party['family']}`")
        return lacks

    def text_lacks(self, text):
        files = {f["file"] for entry in text["pages"].values() for f in entry.get("files") or []}
        return [f"text.yaml: a source file that is there, in place of `{file}`"
                for file in sorted(files) if not (self.story / file).is_file()]
