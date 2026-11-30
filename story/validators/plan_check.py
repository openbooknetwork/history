"""Checks the plans of a story against their schemas and against each other, ported from scripts/plan-check.mjs.
From the root of the repository:

    python -m story.validators.plan_check <story> [section number ...]

A section's plan is four files in content/<story>/.plan/<number>-<section id>/: pages.yaml, map.yaml, text.yaml
and battles.yaml, with battles/<battle id>.yaml beside them for a battle with phases. scripts/plan-schemas/ holds
a schema for each. A section with pages.yaml alone is a pre-plan, and its pages have no rests_on yet. Beyond the
schemas it checks that one fact stands in one file, that the pages run in time order, that no page leaves land bare
that its neighbours colour, and notes the places an account names and its map does not mark and the markers that
stand on each other at a page's opening view. Prints the notes, then ok or each problem."""

import os
import re
import sys
from pathlib import Path

import regex

from .common import story_dir
from .plan_js import (JS_NOT_S, UNDEF, CORE_LOADER, YamlError, basename, is_num, join, js_entries, js_gt, js_includes,
                      js_iter, js_json, js_keys, js_map, js_string, js_trim, js_values, key, load_yaml, nullish, opt,
                      prop, read_text, readdir, js_sort, say, strict_eq, truthy, u16len, u16slice)
from .plan_zones import bare_land, built_neighbour, parse_json, walk
from .view import crowded

SCHEMAS = Path(__file__).resolve().parents[2] / "scripts" / "plan-schemas"
USAGE = "usage: node scripts/plan-check.mjs <story> [section number ...], from the repo root"


class Stop(Exception):
    """A run that cannot check anything: the script's message, and exit code 2."""


def kind(v):
    """A value's JSON Schema type, where a number with no fraction is an integer, as in JavaScript."""
    if isinstance(v, list):
        return "array"
    if v is None:
        return "null"
    if is_num(v):
        return "integer" if v == v and abs(v) != float("inf") and float(v).is_integer() else "number"
    return {bool: "boolean", str: "string", dict: "object"}[type(v)]


def js_join(items, sep):
    """Array.prototype.join: null and undefined as nothing."""
    return sep.join("" if x is None or x is UNDEF else js_string(x) for x in items)


_patterns = {}


def pattern(source):
    """A schema's pattern as JavaScript's RegExp with no flags reads it: \\d is ASCII and $ ends the string."""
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


def order(when):
    """A when as a number that sorts: a year BC counts backwards and its months forwards. None for no date."""
    m = re.match(r"(-?)([0-9]{4})(?:-([0-9]{2}))?(?:-([0-9]{2}))?\Z", js_string(when))
    if not m:
        return None
    return (-1 if m[1] else 1) * int(m[2]) * 10000 + int(m[3] or 0) * 100 + int(m[4] or 0)


def js_in(k, o):
    """k in o, for a mapping or a list."""
    k = js_string(k)
    if isinstance(o, dict):
        return k in o
    return k == "length" or (k.isdigit() and k.isascii() and str(int(k)) == k and int(k) < len(o))


def escape(s):
    """A string as a literal of a JavaScript regex, escaped as the script escapes it."""
    return re.sub(r"[.*+?^${}()|[\]\\]", lambda m: "\\" + m[0], s)


class Checker:
    """One run over a story's plans: the problems and notes it finds."""

    def __init__(self, folder, only):
        """A checker of the story in folder, for the sections numbered in only, or all."""
        self.dir, self.only = folder, list(only)
        self.problems, self.notes = [], []
        self.zone_names = {}
        self.schemas = {}

    def schema(self, name):
        """A plan schema of scripts/plan-schemas/."""
        if name not in self.schemas:
            self.schemas[name] = parse_json(read_text(SCHEMAS / f"{name}.schema.json"))
        return self.schemas[name]

    def validate(self, v, s, at, file):
        """The part of JSON Schema the plan schemas use."""
        def say_(text):
            """Notes a problem of the value at `at`."""
            self.problems.append(f"{file}: {at or 'the file'} {text}")
        enum = opt(s, "enum")
        if truthy(enum) and not js_includes(enum, v):
            return say_(f"is {js_json(v)}, not one of {js_join(enum, ', ')}")
        if truthy(opt(s, "type")):
            t = opt(s, "type")
            types, k = (t if isinstance(t, list) else [t]), kind(v)
            if not js_includes(types, k) and not (k == "integer" and js_includes(types, "number")):
                shown = ("a list" if k == "array" else "a mapping") if k in ("object", "array") else js_json(v)
                return say_(f"is {shown}, not {js_join(types, ' or ')}")
        if isinstance(v, str) and truthy(opt(s, "pattern")) and not pattern(opt(s, "pattern")).search(v):
            say_(f'is "{v}", which is not of the form {js_string(opt(s, "pattern"))}')
        if isinstance(v, list):
            low, high = opt(s, "minItems"), opt(s, "maxItems")
            if truthy(low) and len(v) < low:
                say_(f"has {len(v)} entries, fewer than {js_string(low)}")
            if truthy(high) and len(v) > high:
                say_(f"has {len(v)} entries, more than {js_string(high)}")
            if truthy(opt(s, "items")):
                for i, x in enumerate(v):
                    self.validate(x, opt(s, "items"), f"{at}[{js_string(nullish(opt(x, 'id'), i))}]", file)
        elif isinstance(v, dict):
            for k in js_iter(nullish(opt(s, "required"), [])):
                if opt(v, k) is UNDEF:
                    say_(f"has no {js_string(k)}")
            more = opt(s, "additionalProperties")
            for k, x in v.items():
                sub = nullish(opt(opt(s, "properties"), k), more if isinstance(more, dict) or more is None else None)
                if truthy(sub):
                    self.validate(x, sub, f"{at}.{k}" if at else k, file)
                elif more is False:
                    say_(f"has an unknown field {k}")

    def load(self, file, name):
        """A plan file, checked against its schema: UNDEF where it is missing, None where it is no YAML."""
        if not os.path.exists(file):
            return UNDEF
        try:
            doc = load_yaml(read_text(file))
        except YamlError as e:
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
                    doc = parse_json(read_text(f))
                    n = opt(prop(nullish(opt(prop(doc, "features"), 0), doc), "properties"), "name")
                    if truthy(n):
                        values = js_values(n) if isinstance(n, (dict, list)) else []
                        name = nullish(opt(n, "en"), values[0] if values else UNDEF) \
                            if isinstance(n, (dict, list)) else n
                        self.zone_names[basename(f, ".geojson")] = js_string(name)
                except Exception:
                    pass  # no drawing
            for f in files:
                if basename(f) != "zones.yaml":
                    continue
                try:
                    for k, v in js_entries(nullish(load_yaml(read_text(f), CORE_LOADER), {})):
                        if truthy(opt(v, "name")):
                            self.zone_names[k] = js_string(opt(v, "name"))
                except Exception:
                    pass  # not a list of zones
            self.zone_names[""] = ""
        return self.zone_names.get(ident, "") if isinstance(ident, str) else ""

    def run(self):
        """Checks the story's sections, and returns (notes, problems), each once, in the order found."""
        plan = join(self.dir, ".plan")
        sections = js_sort([n for n in readdir(plan) if re.match(r"[0-9]{3}-", n) and os.path.isdir(join(plan, n))]) \
            if os.path.exists(plan) else []
        checked = [n for n in sections if not self.only or n[:3] in self.only]
        if not checked:
            raise Stop(f"{plan} holds no section folder{f' numbered {", ".join(self.only)}' if self.only else ''}")
        places = self.places(join(plan, "names.md"))
        last = None  # the page ahead, across sections
        marked, battle_home = {}, {}
        for name in sections:
            folder, check, before = join(plan, name), name in checked, len(self.problems)
            pages = self.load(join(folder, "pages.yaml"), "pages")
            if pages is UNDEF:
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
        for line in read_text(file).split("\n") if os.path.exists(file) else []:
            if line.startswith("## "):
                in_places = re.match(r"## Places\b", line, re.ASCII) is not None
                continue
            m = re.match(r"\| *([^|]+?) *\|", line) if in_places else None
            cell = m[1] if m else None
            if cell and cell != "Name" and not re.fullmatch(r"-+", cell):
                found[re.sub(r'^"|"\Z', "", cell)] = True
        return list(found)

    def section(self, folder, name, check, pages, places, last, marked, battle_home):
        """Checks one section's plan, and returns the last dated page, which the next section's must follow."""
        problems = self.problems

        def f(n):
            """A file of the section's folder."""
            return join(folder, n)

        items = [p for p in pages if truthy(p) and isinstance(p, (dict, list))] if isinstance(pages, list) else []
        ids = {key(prop(p, "id")) for p in items}
        for p in items:
            pid, when = prop(p, "id"), prop(p, "when")
            o = order(when)
            if o is not None and last and o < last["o"]:
                problems.append(f"{f('pages.yaml')}: {js_string(pid)} starts at {js_string(when)}, before "
                                f"{js_string(last['id'])} ahead of it at {js_string(last['when'])}")
            if o is not None:
                last = {"o": o, "id": pid, "when": when}
            if sum(1 for q in items if strict_eq(prop(q, "id"), pid)) > 1:
                problems.append(f"{f('pages.yaml')}: the id {js_string(pid)} stands twice")
            for m in js_iter(nullish(prop(p, "markers"), [])):
                if key(m) in marked and marked[key(m)] != name:
                    problems.append(f"{f('pages.yaml')}: {js_string(pid)} marks {js_string(m)}, which "
                                    f"{marked[key(m)]} marks too")
                else:
                    marked[key(m)] = name
        plan_map, text, battles = self.load(f("map.yaml"), "map"), self.load(f("text.yaml"), "text"), \
            self.load(f("battles.yaml"), "battles")
        if plan_map is UNDEF and text is UNDEF and battles is UNDEF:
            for p in items:
                if truthy(prop(p, "rests_on")):
                    problems.append(f"{f('pages.yaml')}: {js_string(prop(p, 'id'))} has rests_on, and the section "
                                    "has no map.yaml, text.yaml and battles.yaml yet")
            return last
        for n, doc in (("map.yaml", plan_map), ("text.yaml", text), ("battles.yaml", battles)):
            if doc is UNDEF:
                problems.append(f"{folder}: has no {n}")
        for p in items:
            if not truthy(opt(prop(p, "rests_on"), "length")) and not truthy(prop(p, "phase_of")):
                problems.append(f"{f('pages.yaml')}: {js_string(prop(p, 'id'))} has no rests_on")
        is_map = truthy(plan_map) and isinstance(plan_map, (dict, list))
        text_pages = opt(text, "pages")
        refs = [("map.yaml", plan_map if is_map else {}),
                ("text.yaml", text_pages if truthy(text_pages) and isinstance(text_pages, (dict, list)) else {})]
        for n, doc in refs:
            for ident in js_keys(doc):
                if key(ident) not in ids:
                    problems.append(f"{f(n)}: {ident} is no page of pages.yaml")
            for p in items:
                if not js_in(prop(p, "id"), doc) and not truthy(prop(p, "phase_of")) \
                        and truthy(plan_map if n == "map.yaml" else text):
                    problems.append(f"{f(n)}: has no entry for the page {js_string(prop(p, 'id'))}")
        bl = [b for b in battles if truthy(b) and isinstance(b, (dict, list))] if isinstance(battles, list) else []
        if check and is_map:
            self.bare(f, name, items, plan_map)
        if check and places:
            self.unmarked(f, items, plan_map, text, places)
        self.stacked(f, check, items, plan_map, text, bl)
        self.battles(f, items, ids, bl, name, battle_home)
        return last

    def bare(self, f, name, items, plan_map):
        """Land a page would leave bare that the page before or after it colours."""
        planned = []
        for p in items:
            entry = opt(plan_map, prop(p, "id"))
            if not truthy(prop(p, "phase_of")) and truthy(entry):
                planned.append({"id": prop(p, "id"), "bbox": prop(entry, "bbox"),
                                "zones": nullish(prop(entry, "zones"), []), "bare": prop(entry, "bare")})
        for b in bare_land(self.dir, planned, built_neighbour(self.dir, name, -1), built_neighbour(self.dir, name, 1)):
            zone = b["zone"]
            self.problems.append(
                f"{f('map.yaml')}: {js_string(b['page'])} leaves bare {js_string(b['share'])}% of what a "
                f"{b['screen']} shows of it, land that {zone} colours on {js_string(b['neighbour'])}. List {zone} in "
                f"its zones, or another stage of that state, or say why under bare: {{ {zone}: <why> }}")

    def unmarked(self, f, items, plan_map, text, places):
        """A place a page's account names and its map does not mark. A text checker that finds one after the maps
        have passed their audit costs a round of drawing and a recheck, so the plan says it here."""
        for p in items:
            pid = prop(p, "id")
            account = opt(opt(opt(text, "pages"), pid), "account")
            told = f"{js_string(nullish(prop(p, 'tells'), ''))} {js_string(nullish(account, ''))}"
            m = opt(plan_map, pid)
            if not js_trim(told) or not truthy(m):
                continue
            markers = js_values(nullish(prop(m, "markers"), {}))
            names = " | ".join(js_string(nullish(opt(x, "name"), "")) for x in markers)
            left = nullish(prop(m, "unmarked"), {})
            # a region a zone of the page shows by name needs no marker: Macedon under "Macedon and Thrace"
            shown = " | ".join(self.zone_name(z) for z in js_map(nullish(prop(m, "zones"), []))).lower()
            missing = [place for place in places
                       if u16slice(place.lower(), 0, max(5, u16len(place) - 2)) not in shown
                       and named(place).search(told) and place not in names and opt(left, place) is UNDEF]
            if missing:
                self.notes.append(
                    f"note: {f('map.yaml')}: the account of {js_string(pid)} names {', '.join(missing)}, and the page "
                    f"{'does not mark it' if len(missing) == 1 else 'marks none of them'}. Mark what a reader has to "
                    "find on the map, and name the rest under unmarked: { <place>: <why> }")

    def stacked(self, f, check, items, plan_map, text, bl):
        """Two markers of a page that would stand on each other at its opening view: a note, since the viewer
        shows one at a time and the plan says which leads, by a rank. A marker's point is the "about 43.70 N
        24.48 E" of its `what`."""
        imaged = set()
        for e in js_values(nullish(opt(text, "pages"), {})):
            images = opt(e, "images")
            for i in images if isinstance(images, list) else []:
                m = re.match(f"marker ({JS_NOT_S}+)\\Z", js_string(nullish(opt(i, "on"), "")))
                if m:
                    imaged.add(m[1])
        for p in items:
            pid = prop(p, "id")
            m = opt(plan_map, pid)
            bbox, markers = opt(m, "bbox"), opt(m, "markers")
            if not isinstance(bbox, list) or len(bbox) != 4 or not truthy(markers) \
                    or not isinstance(markers, (dict, list)):
                continue
            spots = []
            for ident, x in js_entries(markers):
                if not js_includes(nullish(prop(p, "markers"), []), ident):
                    continue
                at = re.search(r"([0-9]+(?:\.[0-9]+)?) ([NS]),? ([0-9]+(?:\.[0-9]+)?) ([EW])",
                               js_string(nullish(opt(x, "what"), "")))
                if at:
                    spots.append([ident, [(-1 if at[4] == "W" else 1) * float(at[3]),
                                          (-1 if at[2] == "S" else 1) * float(at[1])], ident in imaged])
            card = any(strict_eq(prop(x, "page"), pid) for x in bl)
            for a, b, px, _ in crowded(bbox, spots, card):
                def rank(ident):
                    """A marker's rank, 0 where it has none."""
                    return nullish(opt(opt(markers, ident), "rank"), 0)
                lead, wait = (b, a) if js_gt(rank(b), rank(a)) else (a, b)
                if check:
                    by = "its rank" if js_gt(rank(lead), rank(wait)) else "the page's order"
                    self.notes.append(
                        f"note: {f('map.yaml')}: on {js_string(pid)}, {wait} waits under {lead} at the opening view, "
                        f"about {px} pixels away. {lead} leads by {by}. See that the text links {wait}, or give it "
                        "the higher rank")

    def battles(self, f, items, ids, bl, name, battle_home):
        """Each battle in battles.yaml once, on its page, with its own file where it has phases."""
        problems = self.problems
        for b in bl:
            bid = prop(b, "id")
            if key(bid) in battle_home:
                problems.append(f"{f('battles.yaml')}: {js_string(bid)} is a battle of {battle_home[key(bid)]} too")
            battle_home[key(bid)] = name
            if key(prop(b, "page")) not in ids:
                problems.append(f"{f('battles.yaml')}: {js_string(bid)} is on {js_string(prop(b, 'page'))}, which is "
                                "no page of pages.yaml")
            own = f(join("battles", f"{js_string(bid)}.yaml"))
            phases = prop(b, "phases")
            if phases is True:
                extra = [k for k in js_keys(b) if k not in ("id", "page", "phases")]
                if extra:
                    problems.append(f"{f('battles.yaml')}: {js_string(bid)} has phases, so {', '.join(extra)} belong "
                                    f"in battles/{js_string(bid)}.yaml alone")
                doc = self.load(own, "battle")
                if doc is UNDEF:
                    problems.append(f"{own}: is missing, and {js_string(bid)} has phases")
                elif truthy(doc) and not strict_eq(prop(doc, "id"), bid):
                    problems.append(f"{own}: its id is {js_string(prop(doc, 'id'))}")
                for ph in js_iter(nullish(opt(doc, "phases"), [])):
                    page = opt(ph, "page")
                    if truthy(page) and key(page) not in ids:
                        problems.append(f"{own}: the phase page {js_string(page)} is no page of pages.yaml")
            elif phases is False:
                for k in ("name", "date", "site", "sides", "outcome"):
                    if prop(b, k) is UNDEF:
                        problems.append(f"{f('battles.yaml')}: {js_string(bid)} has a card alone and no {k}")
                if os.path.exists(own):
                    problems.append(f"{own}: stands, and battles.yaml gives {js_string(bid)} no phases")
        for p in items:
            pid = prop(p, "id")
            for b in js_iter(nullish(prop(p, "battles"), [])):
                bid = prop(b, "id")
                hit = next((x for x in bl if strict_eq(prop(x, "id"), bid)), None)
                if hit is None:
                    problems.append(f"{f('pages.yaml')}: {js_string(pid)} names the battle {js_string(bid)}, which "
                                    "battles.yaml lacks")
                elif not strict_eq(prop(hit, "page"), pid):
                    problems.append(f"{f('pages.yaml')}: {js_string(pid)} names the battle {js_string(bid)}, which "
                                    f"battles.yaml puts on {js_string(prop(hit, 'page'))}")
                elif not strict_eq(prop(hit, "phases"), prop(b, "phases")):
                    problems.append(f"{f('pages.yaml')}: {js_string(pid)} gives {js_string(bid)} phases: "
                                    f"{js_string(prop(b, 'phases'))}, and battles.yaml "
                                    f"{js_string(prop(hit, 'phases'))}")
        for b in bl:
            bid = prop(b, "id")
            if not any(strict_eq(prop(x, "id"), bid) for p in items for x in js_map(nullish(prop(p, "battles"), []))):
                problems.append(f"{f('battles.yaml')}: no page of pages.yaml names the battle {js_string(bid)}")
        for p in items:
            of = prop(p, "phase_of")
            if truthy(of) and not any(strict_eq(prop(b, "id"), of) and prop(b, "phases") is True for b in bl):
                problems.append(f"{f('pages.yaml')}: {js_string(prop(p, 'id'))} is a phase of {js_string(of)}, which "
                                "is no battle with phases of battles.yaml")


_named = {}


def named(place):
    """The regex that finds a place's name standing as a word of its own in an account."""
    if place not in _named:
        _named[place] = regex.compile(r"(?<![\p{L}-])" + escape(place) + r"(?![\p{L}])")
    return _named[place]


def check(story, only=()):
    """Checks a story's plans, or the sections numbered in only: (notes, problems). Raises Stop with the script's
    message where there is nothing to check."""
    folder = story_dir(story) if story else None
    if not folder:
        raise Stop(f"no story folder is named {story}")
    return Checker(str(folder), only).run()


def main(argv):
    """The command line: prints the notes, then ok, or each problem with exit code 1."""
    if not argv or not argv[0]:
        say("err", USAGE)
        return 2
    try:
        notes, problems = check(argv[0], argv[1:])
    except Stop as e:
        say("err", str(e))
        return 2
    for n in notes:
        say("out", n)
    if problems:
        say("out", "\n".join(problems))
        return 1
    say("out", "ok")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
