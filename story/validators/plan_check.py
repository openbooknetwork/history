"""Checks the plans of a story against their schemas and against each other, ported from scripts/plan-check.mjs,
now retired. From the root of the repository:

    python -m story.validators.plan_check <story> [section number ...]

A section's plan is four files in content/<story>/.plan/<number>-<section id>/: pages.yaml, map.yaml, text.yaml
and battles.yaml, with battles/<battle id>.yaml beside them for a battle with phases. scripts/plan-schemas/ holds
a schema for each. A section with pages.yaml alone is a pre-plan, and its pages have no rests_on yet. Beyond the
schemas it checks that one fact stands in one file, that the pages run in time order, that no page leaves land bare
that its neighbours colour, and notes the places an account names and its map does not mark and the markers that
stand on each other at a page's opening view. Prints the notes, then ok or each problem.

For a story of the new form, one whose brief has `form`, it prints first what the validations say
(story/rules), under the name of each: the same function and the same lines as the tasks of `outline`,
`pre-plan`, `plan` and `build` hold their files to. The one of `build`, `held-places`, speaks once the maps
are drawn. Two rules that stood here alone are theirs for such a story: a battle id in the `battles.yaml` of
two sections (S8), and a page list with `rests_on` before its plan (P2). One rule has one place."""

import json
import os
import re
import sys
from pathlib import Path

import regex

from .. import rules, yamlread
from ..forms.files import PLANNED_BEFORE_M7, old_form
from ..leadpage import accounts_of, early, late
from ..pageorder import Step, key, steps_back
from ..rulings import Rulings
from ..savedzones import BrokenZones
from .common import say, story_dir
from .plan_zones import bare_land, built_neighbour, parse_json, walk
from .view import OffMap, crowded

SCHEMAS = Path(__file__).resolve().parents[2] / "scripts" / "plan-schemas"
USAGE = "usage: python -m story.validators.plan_check <story> [section number ...], from the repo root"
MISSING = object()  # a plan file that is not there, or a field a mapping lacks


class Stop(Exception):
    """A run that cannot check anything: the message, and exit code 2."""


def kind(v):
    """A value's JSON Schema type, where a number with no fraction is an integer."""
    if isinstance(v, list):
        return "array"
    if v is None:
        return "null"
    if isinstance(v, bool):
        return "boolean"
    if isinstance(v, (int, float)):
        return "integer" if v == v and abs(v) != float("inf") and float(v).is_integer() else "number"
    return {str: "string", dict: "object"}[type(v)]


def show(v):
    """A value as a message prints it."""
    if v is None or v is MISSING:
        return "none"
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, list):
        return ", ".join(show(x) for x in v)
    return str(v)


def get(o, k, default=None):
    """A field of a mapping; default where o is no mapping or lacks it."""
    return o.get(k, default) if isinstance(o, dict) else default


def listed(v):
    """v where it is a list, else no items."""
    return v if isinstance(v, list) else []


def same(a, b):
    """Equal and of the same kind: true is not 1."""
    return a == b and isinstance(a, bool) == isinstance(b, bool)


def among(items, v):
    """Whether v is one of items, by same()."""
    return any(same(x, v) for x in items)


def hashable(v):
    """A value as a key of a set: a mapping or a list by its identity."""
    return id(v) if isinstance(v, (dict, list)) else (type(v) is bool, v)


def entries(v):
    """The (key, value) pairs of a mapping, or of a list by its indexes as text."""
    if isinstance(v, dict):
        return list(v.items())
    if isinstance(v, list):
        return [(str(i), x) for i, x in enumerate(v)]
    return []


_patterns = {}


def pattern(source):
    """A schema's pattern as JSON Schema reads it, an ECMA regex: \\d is ASCII and $ ends the string."""
    if source not in _patterns:
        out, i, in_class = [], 0, False
        while i < len(source):
            c = source[i]
            if c == "\\":
                out.append(source[i:i + 2])
                i += 2
                continue
            in_class = (in_class and c != "]") or c == "["
            out.append(r"\Z" if c == "$" and not in_class else c)
            i += 1
        _patterns[source] = re.compile("".join(out), re.ASCII)
    return _patterns[source]


def escape(s):
    """A string as a literal of a regex."""
    return re.sub(r"[.*+?^${}()|[\]\\]", lambda m: "\\" + m[0], s)


class Checker:
    """One run over a story's plans: the problems and notes it finds."""

    def __init__(self, folder, only):
        """A checker of the story in folder, for the sections numbered in only, or all."""
        self.dir, self.only = folder, list(only)
        self.problems, self.notes = [], []
        self.zone_names = {}
        self.schemas = {}
        # for a story the validations of story.rules judge, they hold S8 and P2
        self.old = not validated(Path(folder))

    def schema(self, name):
        """A plan schema of scripts/plan-schemas/."""
        if name not in self.schemas:
            self.schemas[name] = parse_json(yamlread.read(SCHEMAS / f"{name}.schema.json"))
        return self.schemas[name]

    def validate(self, v, s, at, file):
        """The part of JSON Schema the plan schemas use."""
        def say_(text):
            """Notes a problem of the value at `at`."""
            self.problems.append(f"{file}: {at or 'the file'} {text}")
        if not isinstance(s, dict):
            return None
        enum = s.get("enum")
        if isinstance(enum, list) and not among(enum, v):
            return say_(f"is {json.dumps(v, ensure_ascii=False, separators=(",", ":"))}, not one of {show(enum)}")
        if s.get("type"):
            t = s["type"]
            types, k = (t if isinstance(t, list) else [t]), kind(v)
            if k not in types and not (k == "integer" and "number" in types):
                shown = ("a list" if k == "array" else "a mapping") if k in ("object", "array") else \
                    json.dumps(v, ensure_ascii=False, separators=(",", ":"))
                return say_(f"is {shown}, not {' or '.join(map(str, types))}")
        if isinstance(v, str) and s.get("pattern") and not pattern(s["pattern"]).search(v):
            say_(f'is "{v}", which is not of the form {s["pattern"]}')
        if isinstance(v, list):
            low, high = s.get("minItems"), s.get("maxItems")
            if low and len(v) < low:
                say_(f"has {len(v)} entries, fewer than {low}")
            if high and len(v) > high:
                say_(f"has {len(v)} entries, more than {high}")
            if isinstance(s.get("items"), dict):
                for i, x in enumerate(v):
                    ident = get(x, "id")
                    self.validate(x, s["items"], f"{at}[{show(i if ident is None else ident)}]", file)
        elif isinstance(v, dict):
            fewest = s.get("minProperties")
            if fewest and len(v) < fewest:
                say_(f"has {len(v)} entries, fewer than {fewest}")
            for k in listed(s.get("required")):
                if k not in v:
                    say_(f"has no {k}")
            more = s.get("additionalProperties")
            for k, x in v.items():
                sub = get(s.get("properties"), k)
                if sub is None:
                    sub = more if isinstance(more, dict) else None
                if isinstance(sub, dict):
                    self.validate(x, sub, f"{at}.{k}" if at else k, file)
                elif more is False:
                    say_(f"has an unknown field {k}")
        return None

    def load(self, file, name):
        """A plan file, checked against its schema: MISSING where it is not there, None where it is no YAML."""
        if not os.path.exists(file):
            return MISSING
        try:
            doc = yamlread.load(yamlread.read(file))
        except yamlread.YamlError as e:
            self.problems.append(f"{file}: is not valid YAML, {e.reason}")
            return None
        self.validate(doc, self.schema(name), "", file)
        return doc

    def zone_name(self, ident):
        """A zone's legend name: its zones.yaml entry's, else its drawing's, else nothing."""
        if not self.zone_names:
            files = walk(self.dir, lambda n, full: True)
            for f in files:
                if not (f.endswith(".geojson") and "zones" in f.split("/")):
                    continue
                try:
                    doc = parse_json(yamlread.read(f))
                    features = get(doc, "features")
                    first = features[0] if isinstance(features, list) and features and features[0] is not None \
                        else doc
                    n = get(get(first, "properties"), "name")
                    if isinstance(n, dict):
                        n = n["en"] if n.get("en") is not None else next(iter(n.values()), None)
                    elif isinstance(n, list):
                        n = n[0] if n else None
                    if n:
                        self.zone_names[os.path.basename(f)[:-len(".geojson")]] = show(n)
                except Exception:
                    pass  # no drawing
            for f in files:
                if os.path.basename(f) != "zones.yaml":
                    continue
                try:
                    doc = yamlread.load(yamlread.read(f))
                except yamlread.YamlError:
                    continue  # not a list of zones
                for k, v in entries(doc):
                    if get(v, "name"):
                        self.zone_names[k] = show(v["name"])
            self.zone_names[""] = ""
        return self.zone_names.get(ident, "") if isinstance(ident, str) else ""

    def run(self):
        """Checks the story's sections, and returns (notes, problems), each once, in the order found."""
        plan = os.path.join(self.dir, ".plan")
        sections = sorted(n for n in os.listdir(plan)
                          if re.match(r"[0-9]{3}-", n) and os.path.isdir(os.path.join(plan, n))) \
            if os.path.exists(plan) else []
        checked = [n for n in sections if not self.only or n[:3] in self.only]
        if not checked:
            raise Stop(f"{plan} holds no section folder{f' numbered {", ".join(self.only)}' if self.only else ''}")
        md = os.path.join(plan, "names.md")
        places = self.places(md) if os.path.exists(md) else self.yaml_places(os.path.join(plan, "names.yaml"))
        last = None  # the page ahead, across sections
        marked, battle_home = {}, {}
        for name in sections:
            folder, check, before = os.path.join(plan, name), name in checked, len(self.problems)
            pages = self.load(os.path.join(folder, "pages.yaml"), "pages")
            if pages is MISSING:
                if check:
                    self.problems.append(f"{folder}: has no pages.yaml")
                continue
            last = self.section(folder, name, check, pages, places, last, marked, battle_home)
            if not check:
                del self.problems[before:]
        return list(dict.fromkeys(self.notes)), list(dict.fromkeys(self.problems))

    @staticmethod
    def places(file):
        """The places of names.md: the first cell of each row of the tables under its "Places" heading."""
        found, in_places = {}, False
        for line in yamlread.read(file).split("\n") if os.path.exists(file) else []:
            if line.startswith("## "):
                in_places = re.match(r"## Places\b", line, re.ASCII) is not None
                continue
            m = re.match(r"\| *([^|]+?) *\|", line) if in_places else None
            cell = m[1] if m else None
            if cell and cell != "Name" and not re.fullmatch(r"-+", cell):
                found[re.sub(r'^"|"\Z', "", cell)] = True
        return list(found)

    @staticmethod
    def yaml_places(file):
        """The places of names.yaml, the name of each entry of its list places: the file names.md is made from,
        which alone stands before the build's task export-plan."""
        try:
            data = yamlread.load(yamlread.read(file)) if os.path.exists(file) else None
        except yamlread.YamlError:
            return []
        entries = data.get("places") if isinstance(data, dict) else None
        found = (str(e["name"]) for e in entries or [] if isinstance(e, dict) and e.get("name"))
        return list(dict.fromkeys(found)) if isinstance(entries, list) else []

    def section(self, folder, name, check, pages, places, last, marked, battle_home):
        """Checks one section's plan, and returns the last dated page, which the next section's must follow."""
        problems = self.problems

        def f(n):
            """A file of the section's folder."""
            return os.path.join(folder, n)

        items = [p for p in pages if isinstance(p, (dict, list))] if isinstance(pages, list) else []
        ids = {hashable(get(p, "id")) for p in items}
        steps = [Step(get(p, "id"), yamlread.text(get(p, "when"))) for p in items]
        back = {id(step): ahead for step, ahead in steps_back(steps, last)}
        last = next((step for step in reversed(steps) if key(step.when) is not None), last)
        for p, step in zip(items, steps):
            pid = step.name
            if id(step) in back:
                ahead = back[id(step)]
                problems.append(f"{f('pages.yaml')}: {show(pid)} starts at {show(step.when)}, before "
                                f"{show(ahead.name)} ahead of it at {show(ahead.when)}")
            if sum(1 for q in items if same(get(q, "id"), pid)) > 1:
                problems.append(f"{f('pages.yaml')}: the id {show(pid)} stands twice")
            for m in listed(get(p, "markers")):
                if hashable(m) in marked and marked[hashable(m)] != name:
                    problems.append(f"{f('pages.yaml')}: {show(pid)} marks {show(m)}, which "
                                    f"{marked[hashable(m)]} marks too")
                else:
                    marked[hashable(m)] = name
        plan_map, text, battles = self.load(f("map.yaml"), "map"), self.load(f("text.yaml"), "text"), \
            self.load(f("battles.yaml"), "battles")
        if plan_map is MISSING and text is MISSING and battles is MISSING:
            for p in items if self.old else ():
                rests_on = get(p, "rests_on")
                if isinstance(rests_on, (dict, list)) or rests_on:
                    problems.append(f"{f('pages.yaml')}: {show(get(p, 'id'))} has rests_on, and the section "
                                    "has no map.yaml, text.yaml and battles.yaml yet")
            return last
        for n, doc in (("map.yaml", plan_map), ("text.yaml", text), ("battles.yaml", battles)):
            if doc is MISSING:
                problems.append(f"{folder}: has no {n}")
        for p in items:
            rests_on = get(p, "rests_on")
            if not (isinstance(rests_on, (list, str)) and rests_on) and not get(p, "phase_of"):
                problems.append(f"{f('pages.yaml')}: {show(get(p, 'id'))} has no rests_on")
        is_map = isinstance(plan_map, (dict, list))
        text_pages = get(text, "pages")
        refs = [("map.yaml", plan_map if is_map else {}),
                ("text.yaml", text_pages if isinstance(text_pages, (dict, list)) else {})]
        for n, doc in refs:
            keys = [k for k, _ in entries(doc)]
            for ident in keys:
                if hashable(ident) not in ids:
                    problems.append(f"{f(n)}: {ident} is no page of pages.yaml")
            given = plan_map if n == "map.yaml" else text
            for p in items:
                if show(get(p, "id")) not in keys and not get(p, "phase_of") \
                        and given is not MISSING and given is not None:
                    problems.append(f"{f(n)}: has no entry for the page {show(get(p, 'id'))}")
        bl = [b for b in battles if isinstance(b, (dict, list))] if isinstance(battles, list) else []
        # M7 of the validation `plan` holds each page alone, in a story planned since it that has a map design:
        # every other story keeps this check, which holds a page against its neighbours
        held = Path(self.dir).name not in PLANNED_BEFORE_M7 and Path(self.dir, ".plan", "map-design.yaml").is_file()
        if check and isinstance(plan_map, dict) and not held:
            self.bare(f, name, items, plan_map)
        if check and places:
            self.unmarked(f, items, plan_map, text, places)
        self.stacked(f, check, items, plan_map, text, bl)
        self.battles(f, items, ids, bl, name, battle_home)
        if check:
            plain = [{**p, "when": yamlread.text(p.get("when"))} for p in items if isinstance(p, dict)]
            accounts = accounts_of(text)
            lines = late(plain, accounts)
            for bid, doc in self.dated.items():
                lines += early(plain, accounts, bid, get(doc, "date"), get(doc, "prelude"))
            # notes: the gate is the check of write-battle-plan, and a problem here would fail the plan of a story
            # planned before the rule, for the hook and the auditors, who do not own it
            self.notes.extend(f"note: {f('pages.yaml')}: {line}" for line in lines)
        return last

    def bare(self, f, name, items, plan_map):
        """Land a page would leave bare that the page before or after it colours."""
        planned = []
        for p in items:
            entry = get(plan_map, get(p, "id"))
            if not get(p, "phase_of") and isinstance(entry, dict):
                planned.append({"id": get(p, "id"), "bbox": entry.get("bbox"),
                                "zones": entry.get("zones") or [], "bare": entry.get("bare")})
        for b in bare_land(self.dir, planned, built_neighbour(self.dir, name, -1), built_neighbour(self.dir, name, 1),
                           self.notes):
            zone = b["zone"]
            self.problems.append(
                f"{f('map.yaml')}: {show(b['page'])} leaves bare {b['share']:g}% of what a "
                f"{b['screen']} shows of it, land that {zone} colours on {show(b['neighbour'])}. List {zone} in "
                f"its zones, or another stage of that state, or say why under bare: {{ {zone}: <why> }}")

    def unmarked(self, f, items, plan_map, text, places):
        """A place a page's account names and its map does not mark. A text checker that finds one after the maps
        have passed their audit costs a round of drawing and a recheck, so the plan says it here."""
        for p in items:
            pid = get(p, "id")
            account = get(get(get(text, "pages"), pid), "account")
            tells = get(p, "tells")
            told = f"{'' if tells is None else show(tells)} {'' if account is None else show(account)}"
            m = get(plan_map, pid)
            if not told.strip() or not (isinstance(m, (dict, list)) or m):
                continue
            markers = [x for _, x in entries(get(m, "markers"))]
            names = " | ".join("" if get(x, "name") is None else show(get(x, "name")) for x in markers)
            left = get(m, "unmarked")
            # a region a zone of the page shows by name needs no marker: Macedon under "Macedon and Thrace"
            shown = " | ".join(self.zone_name(z) for z in listed(get(m, "zones"))).lower()
            missing = [place for place in places
                       if place.lower()[:max(5, len(place) - 2)] not in shown
                       and named(place).search(told) and place not in names
                       and not (isinstance(left, dict) and place in left)]
            if missing:
                self.notes.append(
                    f"note: {f('map.yaml')}: the account of {show(pid)} names {', '.join(missing)}, and the page "
                    f"{'does not mark it' if len(missing) == 1 else 'marks none of them'}. Mark what a reader has to "
                    "find on the map, and name the rest under unmarked: { <place>: <why> }")

    def stacked(self, f, check, items, plan_map, text, bl):
        """Two markers of a page that would stand on each other at its opening view: a note, since the viewer
        shows one at a time and the plan says which leads, by a rank. A marker's point is the "about 43.70 N
        24.48 E" of its `what`."""
        imaged = set()
        for _, e in entries(get(text, "pages")):
            for i in listed(get(e, "images")):
                m = re.match(r"marker (\S+)\Z", show(get(i, "on", "")))
                if m:
                    imaged.add(m[1])
        for p in items:
            pid = get(p, "id")
            m = get(plan_map, pid)
            bbox, markers = get(m, "bbox"), get(m, "markers")
            if not isinstance(bbox, list) or len(bbox) != 4 or not isinstance(markers, (dict, list)):
                continue
            spots = []
            for ident, x in entries(markers):
                if ident not in (get(p, "markers") or []):
                    continue
                at = re.search(r"([0-9]+(?:\.[0-9]+)?) ([NS]),? ([0-9]+(?:\.[0-9]+)?) ([EW])",
                               show(get(x, "what", "")))
                if at:
                    spots.append([ident, [(-1 if at[4] == "W" else 1) * float(at[3]),
                                          (-1 if at[2] == "S" else 1) * float(at[1])], ident in imaged])
            card = any(same(get(x, "page", MISSING), pid) for x in bl)
            for a, b, px, _ in crowded(bbox, spots, card):
                def rank(ident):
                    """A marker's rank, 0 where it has none."""
                    r = get(get(markers, ident), "rank")
                    return 0 if r is None else r

                def above(x, y):
                    """Whether rank x is above rank y."""
                    try:
                        return x > y
                    except TypeError:
                        return False
                lead, wait = (b, a) if above(rank(b), rank(a)) else (a, b)
                if check:
                    by = "its rank" if above(rank(lead), rank(wait)) else "the page's order"
                    self.notes.append(
                        f"note: {f('map.yaml')}: on {show(pid)}, {wait} waits under {lead} at the opening view, "
                        f"about {px} pixels away. {lead} leads by {by}. See that the text links {wait}, or give it "
                        "the higher rank")

    def battles(self, f, items, ids, bl, name, battle_home):
        """Each battle in battles.yaml once, on its page, with its own file where it has phases."""
        problems = self.problems
        self.dated = {}  # the plan of each battle with phases, by its id, for the notes on its lead page
        for b in bl:
            bid = get(b, "id")
            if hashable(bid) in battle_home and self.old:
                problems.append(f"{f('battles.yaml')}: {show(bid)} is a battle of {battle_home[hashable(bid)]} too")
            battle_home[hashable(bid)] = name
            if hashable(get(b, "page")) not in ids:
                problems.append(f"{f('battles.yaml')}: {show(bid)} is on {show(get(b, 'page'))}, which is "
                                "no page of pages.yaml")
            own = f(os.path.join("battles", f"{show(bid)}.yaml"))
            phases = get(b, "phases")
            if phases is True:
                extra = [k for k in (b if isinstance(b, dict) else []) if k not in ("id", "page", "phases")]
                if extra:
                    problems.append(f"{f('battles.yaml')}: {show(bid)} has phases, so {', '.join(extra)} belong "
                                    f"in battles/{show(bid)}.yaml alone")
                doc = self.load(own, "battle")
                if isinstance(doc, dict) and isinstance(bid, str):
                    self.dated[bid] = doc
                if doc is MISSING:
                    problems.append(f"{own}: is missing, and {show(bid)} has phases")
                elif (isinstance(doc, (dict, list)) or doc) and not same(get(doc, "id", MISSING), bid):
                    problems.append(f"{own}: its id is {show(get(doc, 'id'))}")
                for ph in listed(get(doc, "phases")):
                    page = get(ph, "page")
                    if page and hashable(page) not in ids:
                        problems.append(f"{own}: the phase page {show(page)} is no page of pages.yaml")
            elif phases is False:
                for k in ("name", "date", "site", "sides", "outcome"):
                    if get(b, k, MISSING) is MISSING:
                        problems.append(f"{f('battles.yaml')}: {show(bid)} has a card alone and no {k}")
                if os.path.exists(own):
                    problems.append(f"{own}: stands, and battles.yaml gives {show(bid)} no phases")
        for p in items:
            pid = get(p, "id")
            for b in listed(get(p, "battles")):
                bid = get(b, "id")
                hit = next((x for x in bl if same(get(x, "id", MISSING), bid)), None)
                if hit is None:
                    problems.append(f"{f('pages.yaml')}: {show(pid)} names the battle {show(bid)}, which "
                                    "battles.yaml lacks")
                elif not same(get(hit, "page", MISSING), pid):
                    problems.append(f"{f('pages.yaml')}: {show(pid)} names the battle {show(bid)}, which "
                                    f"battles.yaml puts on {show(get(hit, 'page'))}")
                elif (get(b, "phases") is True and get(hit, "phases") is False and isinstance(bid, str)
                      and Rulings(Path(self.dir)).no_phases(bid)):
                    pass  # a ruling `no-phases` leaves the battle a card alone, and the page list stays as agreed
                elif not same(get(hit, "phases", MISSING), get(b, "phases", MISSING)):
                    problems.append(f"{f('pages.yaml')}: {show(pid)} gives {show(bid)} phases: "
                                    f"{show(get(b, 'phases'))}, and battles.yaml "
                                    f"{show(get(hit, 'phases'))}")
        for b in bl:
            bid = get(b, "id")
            if not any(same(get(x, "id", MISSING), bid) for p in items for x in listed(get(p, "battles"))):
                problems.append(f"{f('battles.yaml')}: no page of pages.yaml names the battle {show(bid)}")
        for p in items:
            of = get(p, "phase_of")
            if of and not any(same(get(b, "id", MISSING), of) and get(b, "phases") is True for b in bl):
                problems.append(f"{f('pages.yaml')}: {show(get(p, 'id'))} is a phase of {show(of)}, which "
                                "is no battle with phases of battles.yaml")


_named = {}


def named(place):
    """The regex that finds a place's name standing as a word of its own in an account."""
    if place not in _named:
        _named[place] = regex.compile(r"(?<![\p{L}-])" + escape(place) + r"(?![\p{L}])")
    return _named[place]


def check(story, only=()):
    """Checks a story's plans, or the sections numbered in only: (notes, problems). Raises Stop with the
    message where there is nothing to check."""
    folder = story_dir(story) if story else None
    if not folder:
        raise Stop(f"no story folder is named {story}")
    return Checker(str(folder), only).run()


def validated(folder):
    """True for a story the validations of story.rules judge: it has a brief, and is not of the old form."""
    return (folder / ".plan" / "brief.yaml").is_file() and not old_form(folder)


def standing(story, only=()):
    """What the validations of story.rules say for a story of the new form, or for the sections numbered in
    only: (lines to print, how many faults). Each validation with a fault has its name, its count and its lines;
    what it notes and fails nothing for follows as notes. None in place of the lines for a story they do not
    judge."""
    folder = story_dir(story) if story else None
    if not folder or not validated(folder):
        return None, 0
    out, count = [], 0
    for name, chosen in rules.VALIDATIONS.items():
        sections = only if "section" in chosen.per and only else [None]
        for found in (each for section in sections for each in rules.each(name, folder, section)):
            out += [f"note: {note}" for note in found.notes]
            if found.faults:
                held = f", {len(found.held)} of them waiting on an ask" if found.held else ""
                out.append(f"{name}: {len(found.faults)} fault{'s'[: len(found.faults) != 1]} of {found.says}{held}")
                out += [f"  {line}" for line in found.lines]
                count += len(found.faults)
    return out, count


def main(argv):
    """The command line: prints what the validations say, then the notes, then ok, or each problem with exit
    code 1."""
    if not argv or not argv[0]:
        say("err", USAGE)
        return 2
    said, faults = standing(argv[0], argv[1:])
    try:
        notes, problems = check(argv[0], argv[1:])
    except (Stop, OffMap, BrokenZones) as e:
        # a story of the new form with no section planned yet still has its brief and its sources to hold
        if said is None or not str(e).endswith("holds no section folder"):
            say("err", str(e))
            return 2
        notes, problems = [], []
    for n in [*(said or ()), *notes]:
        say("out", n)
    if problems:
        say("out", "\n".join(problems))
    if problems or faults:
        return 1
    say("out", "ok")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
