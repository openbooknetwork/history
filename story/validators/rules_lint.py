"""Tests that a story's built pages follow the rules of agents/pages.md and agents/text.md, ported from
scripts/rules-lint.mjs, now retired, whose header in git history says in full what it reports and what it cannot
judge. Run from the repo root:

    python -m story.validators.rules_lint <story> [section number ...]

It prints each fault as an entry of the fault list of agents/report.md, with the id <list>-rules-lint-<n>, or ok
where there is none, and ends with status 1 where there are faults. `lint` gives the faults to a task.

It reads its YAML with story/yamlread.py and prints the fault list with PyYAML.
"""

import glob
import json
import math
import os
import re
import sys

import regex
import yaml

from ..cleantext import clean
from ..yamlread import YamlError, load as load_yaml, read
from ..cards import parties
from .card_guard import authors, places_of
from .common import number_text, story_dir
from .view import crowded, merc, scale, OffMap

NEAR, WORDS = 20, (150, 350)



def text_of(v):
    """A value read from YAML as a message writes it: null, true and false in lower case."""
    if v is None:
        return "null"
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (int, float)):
        return number_text(v)
    if isinstance(v, list):
        return ",".join("" if x is None else text_of(x) for x in v)
    return str(v)


def to_number(v):
    """A number from a value read from YAML: the number itself, a number written as text, else nan."""
    if isinstance(v, bool):
        return int(v)
    if isinstance(v, (int, float)):
        return v
    try:
        return float(v)
    except (TypeError, ValueError):
        return math.nan


def same(v):
    """What tells two ids apart in a set: the value of a string, number or boolean, the identity of the rest."""
    if isinstance(v, bool):
        return ("b", v)
    if isinstance(v, (int, float)):
        return ("n", "nan" if v != v else float(v))
    if isinstance(v, str):
        return ("s", v)
    return ("o", id(v))


def as_json(v):
    """A value as one line of JSON."""
    return json.dumps(v, ensure_ascii=False, separators=(",", ":"))


def read_text(file):
    """A text file, with the reason it cannot be read."""
    try:
        return read(file)
    except FileNotFoundError:
        raise OSError(f"no such file: {file}") from None
    except IsADirectoryError:
        raise OSError(f"a folder, not a file: {file}") from None


def dump(value):
    """The fault list as YAML, each line whole however long."""
    return yaml.safe_dump(value, allow_unicode=True, sort_keys=False, width=math.inf)


# the checks

MAP_WORDS = [re.compile(p, re.I) for p in (
    r"\b(?:the|this|these|that|those|our|its|every|each|all|both|next|earlier|later|chapter[’']s) maps?\b",
    r"\bon (?:a|the|this|these) maps?\b", r"\bmap[’']s\b",
    r"\bmaps? (?:now |here |also |only |still )?(?:shows?|draws?|follows?|marks?|takes?|leaves?|changes?|places?"
    r"|gives?|counts?|names?|has|have|is|are)\b",
    r"\b(?:is|are|stays?) (?:not |here )?(?:drawn|marked|shown|plotted) (?:at|as|along|on|here|only|approximately"
    r"|where)\b", r"\b(?:is|are) not (?:drawn|marked|shown)\b",
    r"\bthe drawing\b", r"\b(?:box|figure|count|counter|legend|key) at the (?:top|bottom|side)\b",
    r"\b(?:lines?|routes?|roads?|borders?|arrows?|marches|courses?|paths?) (?:drawn|shown|marked)\b",
    r"\b(?:lines?|zones?|edges?) (?:\w+ ){0,4}(?:is|are) (?:approximate|a reconstruction)\b",
    r"\bapproximate (?:lines?|zones?|edges?|routes?)\b",
    r"\b(?:this|these|next|earlier|later|previous|following|battle) pages?\b", r"\bpages (?:that follow|tell|give)\b",
    r"\bthe page [“\"]", r"\b(?:a|the) (?:first|last|later|next) page of\b",
    r"\bpage[’']s (?:date|months?|years?)\b",
    r"\b(?:this|next|later|earlier|previous|following) chapters?\b", r"\b(?:a|the) (?:later|next|earlier) chapter\b",
    r"\b(?:in|of|through) this story\b", r"\bthis story (?:calls?|tells?|follows?|takes?)\b",
    r"\bthis book(?:[’']s)? (?:own|counts?|follows?|draws?|covers?|calls?|tells?|takes?)\b",
    r"\bsources? (?:of )?this book\b",
    r"\b(?:account|told|counted|reconstructed) here\b",
)]
WHO_WORDS = [
    regex.compile(r"\bby (?:the )?[A-Z][\p{L}'’ -]{1,40}?[’']s? (?:own )?(?:count|account|reckoning|dating"
                  r"|telling|estimate)\b"),
    re.compile(r"\bby (?:her|his|their) own (?:count|account|telling)\b"),
    # "by the account of Burhaneddin's own court" tells what kind of witness speaks, and names no writer
    regex.compile(r"\bby the (?:count|account|reckoning|telling) of [A-Z][\p{L}-]+(?![\p{L}'’-])"),
    regex.compile(r"\b(?:she|he|they|[A-Z][\p{L}'’-]+) (?:later |afterwards )?(?:said|recalled|remembered"
                  r"|testified|deposed)\b"),
    re.compile(r"\btold (?:her|his|the|their) (?:judges|court)\b"),
    re.compile(r"\b(?:according to|historians|modern (?:writers?|authors?))\b", re.I),
    re.compile(r"\bputs (?:it|them|this|the [a-z]+(?: [a-z]+)?) (?:at|in|on|to|as|about|before|after)\b"),
    re.compile(r"\bdates (?:it|this|them|the [a-z]+) to\b"),
    re.compile(r"\breckons\b"),
]
SENTENCE = regex.compile(rf"(?<=[.!?](?:\\\*)*)\s+(?=[A-Z\\\[“\"])")
WORD = regex.compile(r"[\p{L}\p{N}]")
HEADING_OR_IMAGE = re.compile(r"\s*(?:@image\b|#)")
NOTES = re.compile(r"###\s+Notes\s*\Z")
FOOTNOTE = re.compile(r"\[\^[^\]]+\]:")
CARD_NOTE = re.compile(r"\s*(?:\\\*)+\s*Figures\b")
IN_ORDER = re.compile(r"\bin (?:that |this )?order\b", re.I)
SOURCES = re.compile(r"\s*(?:#+\s+)?Sources:?\s*\Z", re.I)
LINK = re.compile(r"\]\([^)]*\)")


def says_who(s):
    """A sentence that tells who says a thing, its link targets and quoted words left out."""
    t = re.sub(r"[“\"][^”\"]*[”\"]", "“”", LINK.sub("]", s))
    return any(r.search(t) for r in WHO_WORDS)


def names_map(s):
    """A sentence that names the book's map, page, chapter or the book, a map of the time taken out."""
    t = re.sub(r"\bmaps? (?:of|by) (?=[A-Z])", "atlas of ", LINK.sub("]", s))
    return any(r.search(t) for r in MAP_WORDS)


def bare(name):
    """A folder's name without its number."""
    return re.sub(r"^\d+-", "", name)


def number(name):
    """A folder's number, or its whole name where it has none."""
    m = re.match(r"\d+", name)
    return m.group(0) if m else name


def years(text):
    """The years a text names, BC as negative numbers: "Winter 327-326 BC" gives [-327, -326]. A number counts as
    a year where BC follows it or its range, or where it has three digits or more, and a text that says BC and
    never AD is BC throughout."""
    s = "" if text is None else text_of(text)
    all_bc = bool(re.search(r"\bBCE?\b", s)) and not re.search(r"\b(AD|CE)\b", s)
    out = []
    for m in re.finditer(rf"(\d{{1,4}})(\s*BCE?\b)?(?=(\s*(?:[–—-]|to)\s*\d{{1,4}}\s*BCE?\b)?)", s):
        bc = m[2] or m[3] or (all_bc and len(m[1]) >= 3)
        if bc or len(m[1]) >= 3:
            out.append(-int(m[1]) if bc else int(m[1]))
    return out


def when_year(v):
    """The year a `when` value starts with."""
    m = re.match(r"(-?)(\d{1,4})", "" if v is None else text_of(v))
    return int(m[1] + m[2]) if m else None


def span(page):
    """The first and last year of a page, from its `when` or else from its date line."""
    w = page.get("when")
    start = w.get("from") if isinstance(w, dict) else None if isinstance(w, list) else w
    if start is not None:
        to = w.get("to") if isinstance(w, dict) else None
        ys = [y for y in (when_year(start), when_year(start if to is None else to)) if y is not None]
    else:
        ys = years(page.get("date"))
    return [min(ys), max(ys)] if ys else None


def year_text(y):
    """A year as text, BC for a negative one."""
    return f"{-y} BC" if y < 0 else str(y)


def is_point(v):
    """[lng, lat] of two finite numbers."""
    return isinstance(v, list) and len(v) == 2 and all(
        isinstance(x, (int, float)) and not isinstance(x, bool) and math.isfinite(x) for x in v)


def walk(folder, out=None):
    """Every file under a folder, each folder's entries by name, case aside; hidden folders and node_modules left
    out."""
    out = [] if out is None else out
    if not os.path.exists(folder):
        return out
    with os.scandir(folder) as it:
        entries = sorted(it, key=lambda d: (d.name.casefold(), d.name))
    for d in entries:
        if d.name.startswith(".") or d.name == "node_modules":
            continue
        full = os.path.join(folder, d.name)
        if d.is_dir(follow_symlinks=False):
            walk(full, out)
        else:
            out.append(full)
    return out


class Lint:
    """One run of the script over a story: what it read, the messages of what it could not, and the faults."""

    def __init__(self, folder, only):
        self.dir, self.only = folder, list(only)
        self.messages, self.faults, self.counts = [], [], {}

    def read(self, file):
        """A YAML file's value, or {} with a message where it does not load."""
        try:
            value = load_yaml(read_text(file))
        except YamlError as e:
            self.messages.append(f"{file}: {e.reason}" + (f" ({e.mark[0]}:{e.mark[1]})" if e.mark else ""))
            return {}
        except OSError as e:
            self.messages.append(f"{file}: {e}")
            return {}
        return {} if value is None else value

    def card_owner(self, battle):
        """Who writes a battle's card and mends it: the battle coordinator for a battle with its own plan, with
        phases, and the section coordinator for a card alone (agents/overseer.md, the plan's files)."""
        planned = glob.glob(os.path.join(glob.escape(str(self.dir)), ".plan", "*", "battles", f"{battle}.yaml"))
        return "battle-coordinator" if planned else "section-coordinator"

    def fault(self, page, file=None, field=None, old=None, has_old=False, **f):
        """An entry of the fault list, numbered within its section's list."""
        key = text_of(page["list"])
        self.counts[key] = self.counts.get(key, 0) + 1
        entry = {"id": f"{key}-rules-lint-{self.counts[key]}", "severity": "wrong",
                 "file": page.get("file") if file is None else file, "field": field}
        if has_old:
            entry["old"] = old
        entry.update(new=f["new"], source=f["source"], kind=f["kind"], introduced=f["introduced"], owner=f["owner"],
                     state="open")
        self.faults.append(entry)

    def run(self):
        """The script's work, in its order."""
        folder = str(self.dir)
        files = walk(folder)
        above = []
        up = os.path.dirname(folder)
        while True:
            above += walk(os.path.join(up, "shared"))
            if up in ("content", ".") or up == os.path.dirname(up):
                break
            up = os.path.dirname(up)
        every = above + files

        self.markers = {}
        for f in every:
            if os.path.basename(f) == "markers.yaml":
                self.markers.update(entries_of(self.read(f)))

        self.outlines, self.entries, self.outline_name = {}, {}, {}
        for f in every:
            if f.endswith(".geojson") and re.search(r"(^|/)zones/", f):
                base = os.path.basename(f)
                self.outlines[os.path.basename(os.path.dirname(f)) if base == "zone.geojson" else base[:-8]] = f
            if os.path.basename(f) == "zones.yaml":
                for ident, e in entries_of(self.read(f)):
                    if isinstance(e, (dict, list)):
                        self.entries[ident] = e

        self.cards, self.card_files = {}, {}
        for f in every:
            if os.path.basename(f) == "battle.yaml":
                self.cards[os.path.basename(os.path.dirname(f))] = self.read(f)
                self.card_files[os.path.basename(os.path.dirname(f))] = f
        self.places = places_of(folder)

        story = self.read(os.path.join(folder, "story.yaml"))
        lang = story.get("default_language") if isinstance(story, dict) else None
        lang = "en" if lang is None else lang
        self.root = root = os.path.join(folder, "pages")
        pages = []
        for file in files:
            if os.path.basename(file) != "page.yaml" or not file.startswith(root + os.sep):
                continue
            page_folder = os.path.dirname(file)
            section = os.path.relpath(page_folder, root).split(os.sep)[0].lstrip(".")
            page = {"file": file, "folder": page_folder, "section": section, "list": number(section),
                    "id": bare(os.path.basename(page_folder)),
                    "text": os.path.join(page_folder, "text", f"{text_of(lang)}.md")}
            page.update(entries_of(self.read(file)))
            pages.append(page)

        # the plans' rests_on and the digest's disputed claims are read by the script and used nowhere: only the
        # messages of a plan that does not load are left of them
        plan_dir = os.path.join(folder, ".plan")
        if os.path.exists(plan_dir):
            for d in os.scandir(plan_dir):
                file = os.path.join(plan_dir, d.name, "pages.yaml")
                if d.is_dir(follow_symlinks=False) and os.path.exists(file):
                    self.read(file)

        first_use, too_long = {}, set()
        for page in pages:
            try:
                self.page(page, first_use, too_long)
            except OffMap as e:
                self.fault(page, field="lnglat", new=f"a point on Earth, written [lng, lat]. {e}",
                           source="a point is written [lng, lat], a latitude between -90 and 90", kind="map",
                           introduced="maps", owner="cartographer")
        return self.faults

    def zone_name(self, ident, seen=None):
        """A zone's legend name: its zones.yaml entry's, or else its outline's."""
        seen = set() if seen is None else seen
        if same(ident) in seen:
            return None
        seen.add(same(ident))
        key = text_of(ident)
        e = self.entries.get(key)
        e = e if isinstance(e, dict) else {}
        if truthy(e.get("name")):
            name = e["name"]
            if isinstance(name, str):
                return name
            values = [v for _, v in entries_of(name)]
            return values[0] if values else None
        if truthy(e.get("zone")):
            return self.zone_name(e["zone"], seen)
        if key not in self.outlines:
            return None
        if key not in self.outline_name:
            name = None
            try:
                g = json.loads(read_text(self.outlines[key]))
                name = field(field(g, "properties"), "name")
                if name is None:
                    features = field(g, "features")
                    first = features[0] if isinstance(features, list) and features else None
                    name = field(field(first, "properties"), "name")
            except (OSError, ValueError):
                pass   # harita check reports a file that does not parse
            self.outline_name[key] = name
        return self.outline_name[key]

    def picked(self, page):
        """A page of the sections asked for, or of every section where none was."""
        return not self.only or page.get("list") in self.only

    def page(self, page, first_use, too_long):
        """The faults of one page."""
        markers, root = self.markers, self.root
        shown = page.get("markers") if isinstance(page.get("markers"), list) else []
        mine = self.picked(page)

        for ident in shown:
            key = text_of(ident)
            first = first_use.setdefault(key, page)
            mk = markers.get(key)
            if mine and truthy(field(mk, "note")) and event_of(first) != event_of(page):
                self.fault(page, field="markers", old=ident, has_old=True,
                           new=f"a marker id of this page's own, with a note that tells this page's event. {key} is "
                               f"first shown on {os.path.relpath(first['folder'], root)} "
                               f"({_or(first.get('date'), 'no date')}), and its note reads \"{text_of(mk['note'])}\"",
                           source="agents/pages.md, Zones and markers from page to page: a marker's note tells the "
                                  "event of its own page", kind="map", introduced="plan", owner="cartographer")
            if mine and truthy(mk) and same(ident) not in too_long:
                for part, limit in (("label", 30), ("note", 60)):
                    text = field(mk, part)
                    text = text if isinstance(text, str) else ""
                    if len(text) <= limit:
                        continue
                    too_long.add(same(ident))
                    tell = ("The label is the name alone" if part == "label" else
                            "The note tells one event in a few words, with its date, and the text tells the rest")
                    self.fault(page, field="markers", old=f"{key}: {text}", has_old=True,
                               new=f"a {part} of {limit} characters or fewer for {key}, where this one has "
                                   f"{len(text)}. {tell}",
                               source="agents/pages.md, Zones and markers from page to page: a marker's label has 30 "
                                      "characters at most and its note 60", kind="map", introduced="maps",
                               owner="cartographer")
        if not mine:
            return

        battle = page.get("battle")
        icons = len({same(i) for i in shown}) + (1 if isinstance(battle, str) else 0)
        if icons > 7:
            self.fault(page, field="markers", old=f"{icons} icons", has_old=True,
                       new=f"seven icons at most on the page, its battle card counted as one, where it shows {icons}. "
                           "Keep the places the event turns on, and leave the others as names in the text without a "
                           "link",
                       source="agents/pages.md, Zones and markers from page to page: a page shows seven icons at most",
                       kind="map", introduced="plan", owner="section-coordinator")

        date = page.get("date")
        if page.get("when") is None:
            ys = years(date)
            such = f", such as {'-' if ys[0] < 0 else ''}{str(abs(ys[0])).zfill(4)}" if ys else ""
            during = f" ({text_of(date)})" if truthy(date) else ""
            self.fault(page, field="when", new=f"a `when` for the page's date{during}{such}",
                       source="spec.md 3.1: every page has a `when`; node_modules/@openbooknetwork/harita/README.md, "
                              "page.yaml, gives its form", kind="order", introduced="maps", owner="cartographer")

        at = span(page)
        zones = page.get("zones")
        for ident in zones if isinstance(zones, list) else []:
            name = self.zone_name(ident)
            ys = years(name)
            if not at or not ys:
                continue
            start, end = min(ys), max(ys)
            if end >= at[0] and start <= at[1]:
                continue
            self.fault(page, field="zones", old=ident, has_old=True,
                       new="a zones.yaml entry on the same outline whose name carries no date, or the page's. The name "
                           f"\"{text_of(name)}\" {'ends before' if end < at[0] else 'starts after'} the page's date, "
                           f"{_or(date, year_text(at[0]))}",
                       source="agents/pages.md, Zones and markers from page to page: a zone's legend name carries no "
                              "date", kind="map", introduced="maps", owner="cartographer")

        # A marker that waits under another icon at the opening view and that the text does not link. A page with
        # no text yet is not judged.
        text_file = page.get("text")
        has_text = isinstance(text_file, str) and os.path.exists(text_file)
        written = clean(read_text(text_file)) if has_text else None

        def linked(ident):
            return written is None or f"(@{text_of(ident)})" in written

        def waits(ident, under, px):
            self.fault(page, field="markers", old=ident, has_old=True,
                       new=f"a link to {text_of(ident)} in the page's text, a higher rank for it in markers.yaml, or "
                           f"the list without it. At the opening view it waits under {text_of(under)}, about "
                           f"{number_text(px)} pixels away, and the text does not link it",
                       source="agents/pages.md, Zones and markers from page to page: a marker that waits under "
                              "another is linked in the text", kind="map", introduced="plan", owner="cartographer")

        bbox = page.get("bbox")
        framed = isinstance(bbox, list) and len(bbox) == 4
        box = [to_number(x) for x in bbox] if framed else None

        def marker(i):
            return markers.get(text_of(i))

        if framed:
            places = [[i, field(marker(i), "lnglat"), truthy(field(marker(i), "image"))]
                      for i in shown if is_point(field(marker(i), "lnglat"))]

            def rank(i):
                r = field(marker(i), "rank")
                return 0 if r is None else to_number(r)

            said = set()
            for a, b, px, _ in crowded(box, places, isinstance(battle, str)):
                lead, wait = (b, a) if rank(b) > rank(a) else (a, b)
                if not linked(wait) and same(wait) not in said:
                    said.add(same(wait))
                    waits(wait, lead, px)

        if isinstance(battle, str):
            card = self.cards.get(battle)
            if not re.search(r"-\d+\Z", battle):
                ys = years(field(card, "date"))
                y = ys[0] if ys else at[0] if at else None
                self.fault(page, field="battle", old=battle, has_old=True,
                           new=f"{battle}-{'<year>' if y is None else abs(y)}, with the battle's folder renamed to it",
                           source="agents/pages.md, Battle cards, and spec.md 2.3: a battle id has the form "
                                  "<name>-<year>", kind="battle", introduced="plan", owner="section-coordinator")
            for key, party in parties(field(card, "sides")):
                for part in ("strength", "casualties"):
                    named = authors(party.get(part), self.places)
                    if named:
                        self.fault(page, file=self.card_files.get(battle), field=f"{key}.{part}",
                                   old=text_of(party.get(part)), has_old=True,
                                   new=f"the figure without {', '.join(named)}, a * at its end, and the author in a "
                                       "note of this page's text that opens with \"Figures:\"",
                                   source="agents/text.md, Notes: nobody who reports a thing is named outside a "
                                          "page's notes, a battle card too", kind="attribution", introduced="plan",
                                   owner=self.card_owner(battle))
            site_at = field(card, "lnglat")
            if is_point(site_at) and framed:
                k, site = scale(box), merc(site_at)
                for ident in shown:
                    lnglat = field(marker(ident), "lnglat")
                    if not is_point(lnglat):
                        continue
                    x, y = merc(lnglat)
                    px = math.hypot(x - site[0], y - site[1]) * k
                    if px <= NEAR and not linked(ident):
                        waits(ident, f"the card of {battle}", round(px))
                w, s, e, n = box
                lng, lat = site_at
                if lng < w or lng > e or lat < s or lat > n:
                    self.fault(page, field="bbox", old=as_json(bbox), has_old=True,
                               new=f"a bbox that holds the site of {battle}, [{number_text(lng)}, {number_text(lat)}], "
                                   "so that the battle shows beside the docked card",
                               source="spec.md 3.1: a card page's opening frame shows the battle beside the docked "
                                      "card; agents/pages.md, Battle cards: the card never moves for layout",
                               kind="map", introduced="maps", owner="cartographer")

        if not has_text:
            return
        self.text(page, clean(read_text(text_file)))

    def text(self, page, text):
        """The faults of a page's text: its length, its sentences and its notes."""
        file = page.get("text")
        lines = text.split("\n")
        end = next((i for i, line in enumerate(lines) if NOTES.match(line) or FOOTNOTE.match(line)), len(lines))
        body = []
        for line in lines[:end]:
            if SOURCES.match(line):
                break   # a sources list ends the body
            if not HEADING_OR_IMAGE.match(line):
                body.append(line)
        joined = LINK.sub(" ", re.sub(r"\[\^[^\]]+\]", " ", " ".join(body)))
        words = sum(1 for w in re.split(r"\s+", joined) if WORD.search(w))
        if words < WORDS[0] or words > WORDS[1]:
            off = (f"{WORDS[0] - words} under the hard lower limit" if words < WORDS[0] else
                   f"{words - WORDS[1]} over the hard upper limit")
            self.fault(page, file=file, field="body",
                       new=f"a body of at least 150 words and at most 350, with 300 the limit to aim under. It runs "
                           f"{words} words, {off}",
                       source="agents/text.md, What matters, in order, 7: a body is never under 150 words and never "
                              "over 350", kind="wording", introduced="texts", owner="section-reviewer")

        for line in lines:
            if HEADING_OR_IMAGE.match(line):
                continue
            for sentence in SENTENCE.split(line):
                if names_map(sentence):
                    self.fault(page, file=file, field="body", old=sentence.strip(), has_old=True,
                               new="the sentence as story alone, without the map, a page, a chapter or the book: the "
                                   "event in the story's own terms (\"Normandy is now English\"), or nothing where it "
                                   "only describes the picture or points at another page",
                               source="agents/text.md, Only the story: a text never names the map, a page, a chapter "
                                      "or the book", kind="wording", introduced="texts", owner="section-reviewer")

        for line in body:
            for sentence in SENTENCE.split(line):
                if says_who(sentence):
                    self.fault(page, file=file, field="body", old=sentence.strip(), has_old=True,
                               new="the sentence as the event alone, in the present tense, without the witness or the "
                                   "author: the account the text follows, or a wording true for every account",
                               source="agents/text.md, Who says it: the body tells what happens and names no one who "
                                      "reports it", kind="attribution", introduced="texts", owner="section-reviewer")

        # the line that ends the body is left out of the notes, a first footnote with it
        notes = [line for line in lines[end + 1:] if line.strip() and not SOURCES.match(line)] \
            if end < len(lines) else []

        def note_words(line):
            stripped = LINK.sub(" ", re.sub(rf"^(?:\\\*)+\s*", "", line))
            return sum(1 for w in re.split(r"\s+", stripped) if WORD.search(w))

        # a note that opens with "Figures" is the note of the page's battle card: one comes on top of the two
        card = isinstance(page.get("battle"), str)
        figures = [line for line in notes if card and CARD_NOTE.match(line)]
        count = len(notes) - min(1, len(figures))
        if count > 2 or len(figures) > 1:
            self.fault(page, file=file, field="notes", old=f"{len(notes)} notes", has_old=True,
                       new="two notes at most, and on a page with a battle card one more, and only one, that "
                           "opens with \"Figures:\". Each note only where the text would confuse a reader without "
                           "it, or to name who gives a sentence marked with *",
                       source="agents/text.md, Notes: a page has two notes at most, and one more for its battle "
                              "card", kind="wording", introduced="texts", owner="section-reviewer")
        for line in notes:
            most = 60 if line in figures[:1] else 25
            if note_words(line) > most:
                self.fault(page, file=file, field="notes", old=line.strip(), has_old=True,
                           new=f"a note of {most} words at most, where this one has {note_words(line)}, or no note "
                               "where the text is clear without it",
                           source="agents/text.md, Notes: " + ("a card's note has 60 words at most" if most == 60
                                                                else "a note has 25 words at most"), kind="wording",
                           introduced="texts", owner="section-reviewer")
        for line in figures[:1]:
            if IN_ORDER.search(line):
                self.fault(page, file=file, field="notes", old=line.strip(), has_old=True,
                           new="each giver tied to its figure, \"Bean for the 130,000\", and no list \"in order\" "
                               "that a reader cannot match to the card",
                           source="agents/text.md, Notes: each giver of a card's note is tied to a figure",
                           kind="attribution", introduced="texts", owner="section-writer")


def truthy(v):
    """A value that is there: an empty list or mapping counts, an empty text, 0, nan and None do not."""
    if isinstance(v, (list, dict)):
        return True
    if isinstance(v, float) and v != v:
        return False
    return bool(v)


def field(v, key):
    """A mapping's value for key, None for a missing key or anything that is no mapping."""
    return v.get(key) if isinstance(v, dict) else None


def entries_of(v):
    """The pairs of a mapping, or a list's items by their index as text."""
    if isinstance(v, dict):
        return list(v.items())
    if isinstance(v, list):
        return [(str(i), x) for i, x in enumerate(v)]
    return []


def _or(v, fallback):
    """v as text, or fallback where it is None."""
    return text_of(fallback if v is None else v)


def event_of(page):
    """The event a page tells, as the script tells events apart: by section and by date."""
    when = page.get("when")
    return f"{text_of(page.get('section'))}|{as_json(when) if when is not None else _or(page.get('date'), '')}"


def lint(story, sections=()):
    """The faults of a story's pages, of the sections given or of all, as entries of the fault list, and the
    messages of the YAML files that did not load. Raises LookupError for a story no folder has."""
    folder = story_dir(story)
    if not folder:
        raise LookupError(f"no story folder is named {story}")
    run = Lint(folder, sections)
    return run.run(), run.messages


def main(argv):
    """The command line, as scripts/rules-lint.mjs had it: prints the faults or ok, and gives the exit status."""
    if not argv or not argv[0]:
        print("usage: python -m story.validators.rules_lint <story> [section number ...], from the repo root",
              file=sys.stderr)
        return 2
    try:
        faults, messages = lint(argv[0], argv[1:])
    except LookupError as e:
        print(e, file=sys.stderr)
        return 2
    # the script writes UTF-8 whatever the locale says
    sys.stderr.buffer.write("".join(f"{m}\n" for m in messages).encode())
    sys.stderr.flush()
    sys.stdout.buffer.write((dump(faults) if faults else "ok\n").encode())
    return 1 if faults else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
