"""A battle card that names an author of its plan, a figure of it without its `*`, or a page that shows the card
without the author in its notes. Ported from scripts/card-guard.mjs, now retired, and turned over by the rule that
names no one who reports a thing outside a page's notes (agents/text.md, Notes). Run from the repository root:

    python -m story.validators.card_guard <story> [section number ...]

A section's plan gives each battle's card sides, in .plan/<number>-<id>/battles.yaml or in card.sides of
battles/<battle id>.yaml beside it; the card is shared/battles/<battle id>/battle.yaml of the story, or the
battle's folder in content/shared/battles/. The plan keeps the author of each figure, as "Badsey: about 20,000" or
"about 20,000 (Badsey)". The card made from it drops the author and ends the figure with `*`, and the text of the page
that shows the card (`battle: <battle id>` in its page.yaml) names the author in its notes.

An author is each name of the words before a colon at the head of a sentence, each name in brackets where all the
brackets hold is names, and a name that "gives", "says" or "has" a figure. "British official history, in Wikipedia"
gives two: "British official history" and "Wikipedia". A name is the words as they stand, so "British" alone is
none, and a head that is one of the story's places ("Menin Road: 20,255") is none either. A note names an author by
its first word, and initials such as "AWM" only written out, "Australian War Memorial". One line for each fault:

    <battle.yaml>: <side>, <strength|casualties>, <author> (the card names the author)
    <battle.yaml>: <side>, <strength|casualties>, no * (its plan gives <authors>)
    <battle.yaml>: <side>, <strength|casualties>, no figure (its plan gives one, from <authors>)
    <text>: <battle id>, <author> (no note of the page names the author)

The forces of a side are compared in the same way, inside the matching side of the card, and their line names the side,
then the force. A battle no page shows yet, or whose page has no text yet, is a note and no fault.

`card_guard()` returns {notes, faults, ok}: the lines the script prints and the closing line where there is no fault;
it raises Unreadable where the script stops with status 2. The command ends with 1 where a card has a fault."""

import os
import sys

import regex

from ..cards import forces
from ..yamlread import YamlError, load, read as read_text
from .common import story_dir

USAGE = "usage: python -m story.validators.card_guard <story> [section number ...], from the repo root"
# words that open a name and make it no author
PLAIN = set((
    "a an the about around roughly some more most many much few fewer less over under not no none unknown uncertain "
    "at up nearly almost perhaps probably possibly between both each all only also and or but with without in on of "
    "by from for to its his her their this that these those it they he she one two three four five six seven eight "
    "nine ten heavy light total killed wounded captured dead lost losses foot horse infantry cavalry ships modern "
    "ancient later other another as if when while where though although against after before during including plus "
    "then there see fleet engaged disputed men army troops guns tanks divisions january february march april may "
    "june july august september october november december first second third fourth fifth sixth seventh eighth ninth "
    "tenth eleventh twelfth differ differs accounts sources prisoners missing casualties strength aircraft planes "
    "sailors soldiers").split(" "))
# the last words of a unit, which is no author: "the German Sixth Army: 20 divisions"
UNITS = set("army armies corps division divisions brigade brigades regiment regiments battalion battalions fleet "
            "fleets squadron squadrons column columns garrison garrisons".split(" "))
_WORD = r"\p{Lu}[\p{L}'’-]*"
JS_S = r"\s"
SPACES = regex.compile(rf"{JS_S}+")
BRACKETS = regex.compile(r"\(([^()]*)\)")
SENTENCES = regex.compile(rf"(?<=[.;]){JS_S}+|{JS_S}+[–—]{JS_S}+")
CLAUSES = regex.compile(rf"[,;]{JS_S}+")
# the parts of a list of authors: "Aristobulus, in Plutarch", "Kemp and Kilman, from the rosters"
PARTS = regex.compile(rf"{JS_S}*(?:[,;]|{JS_S}and{JS_S}){JS_S}*")
LEAD = regex.compile(rf"^(?:(?:in|after|from|by|citing|quoting|and|the|The){JS_S}+)+")
SAYS = regex.compile(rf"^({_WORD}(?:{JS_S}+{_WORD})*){JS_S}+(?:gives|says|has|puts|counts|reports|reckons|estimates"
                     r"|writes|records)\b")


class Unreadable(Exception):
    """The story or its plan cannot be read: the script prints the message to stderr and ends with status 2."""


def figure_text(figure):
    """A figure as text: '' for none, true or false for a boolean, a list's items joined by commas."""
    if figure is None:
        return ""
    if isinstance(figure, bool):
        return "true" if figure else "false"
    if isinstance(figure, list):
        return ",".join(figure_text(f) for f in figure)
    return str(figure)


def get(value, key):
    """The field of a mapping, None for a missing one or a value that is no mapping."""
    return value.get(key) if isinstance(value, dict) else None


def same(a, b):
    """Equal values, a boolean never equal to a number."""
    return a == b and isinstance(a, bool) == isinstance(b, bool)


def name_of(part):
    """The author a part of a list names, or None: the words as they stand, an opening "in" or "the" taken off. A
    name opens with a capital, its first word is no common word, its last no unit's, and it holds no digit and five
    words at most."""
    part = LEAD.sub("", part.strip(" .:)(")).strip()
    words = SPACES.split(part)
    if not part or ":" in part or not regex.match(r"\p{Lu}", part) or regex.search(r"\d", part) or len(words) > 5:
        return None
    if regex.sub(r"[’']s$", "", words[0]).lower() in PLAIN or (len(words) > 1 and words[-1].lower() in UNITS):
        return None
    return part


def places_of(story):
    """The names of the places and states of a story, in lower case and without "the": of .plan/names.yaml and the
    labels of shared/markers.yaml. A head such as "Saint-Loup: 114 killed" names a place, and no author."""
    found = set()

    def add(name):
        if isinstance(name, str) and name.strip():
            found.add(regex.sub(r"^the\s+", "", name.strip().lower()))
    try:
        listed = read(os.path.join(story, ".plan", "names.yaml"))
    except (YamlError, OSError):
        listed = None
    for key in ("places", "states"):
        for entry in get(listed, key) or []:
            add(get(entry, "name"))
            for more in (get(entry, "also") or []) + (get(entry, "other_forms") or []):
                add(more)
    try:
        markers = read(os.path.join(story, "shared", "markers.yaml"))
    except (YamlError, OSError):
        markers = None
    for marker in markers.values() if isinstance(markers, dict) else []:
        label = get(marker, "label")
        for one in label.values() if isinstance(label, dict) else [label]:
            add(one)
    return found


def authors(figure, places=frozenset()):
    """The authors a figure names: before a colon at the head of a sentence, in brackets, and as the one who gives
    it. A head that is one of the story's places, or opens with one ("Menin Road"), is none."""
    text = figure_text(figure)
    found = {}
    def place(name):
        name = name.lower()
        return name in places or any(name.startswith(p + " ") for p in places)

    for inside in BRACKETS.findall(text):
        if ":" in inside:   # "(AWM: twenty)"
            found.update((n, True) for n in map(name_of, PARTS.split(inside[:inside.find(":")])) if n and not place(n))
            continue
        parts = [p for p in PARTS.split(inside) if p.strip()]
        named = [name_of(p) for p in parts]
        if parts and all(named):
            found.update((n, True) for n in named)
    for sentence in SENTENCES.split(BRACKETS.sub(" ", text)):
        colon = sentence.find(":")
        if colon > 0:
            heads = [name_of(p) for p in PARTS.split(sentence[:colon])]
            found.update((n, True) for n in heads if n and not place(n))
        for clause in CLAUSES.split(sentence[colon + 1:] if colon > 0 else sentence):
            m = SAYS.match(clause.strip())
            if m and name_of(m.group(1)):
                found[name_of(m.group(1))] = True
    return list(found)


def key_word(author):
    """The word of an author a note must have: its first, without "'s"."""
    return regex.sub(r"[’']s$", "", SPACES.split(author)[0])


def noted(notes, author):
    """True where notes name an author: its first word, or for initials such as "AWM" the words written out,
    "Australian War Memorial", as the notes have to write them. The initials alone are no name."""
    if not regex.fullmatch(r"\p{Lu}{2,6}", author):
        return names(notes, key_word(author))
    small = r"(?:(?:of|the|for|de|du|des|der|für|and|und)\s+)?"
    spelled = (r"\s+" + small).join(rf"{letter}[\p{{L}}'’-]*" for letter in author)
    return bool(regex.search(rf"(?<!\p{{L}}){spelled}(?!\p{{L}})", notes))


def names(figure, author):
    """True where a figure has the author's name, in any case, as a word of its own."""
    escaped = regex.sub(r"[.*+?^${}()|[\]\\]", lambda m: "\\" + m.group(0), author)
    pattern = SPACES.sub(lambda m: JS_S + "+", escaped)
    return bool(regex.search(rf"(?<![\p{{L}}]){pattern}(?![\p{{L}}])", figure_text(figure), regex.IGNORECASE))


def read(file):
    """The data of a YAML file, which may raise YamlError."""
    return load(read_text(file))


def card_file(story, ident):
    """The card of a battle: the story's own, else the one any story can include, or None."""
    own = os.path.join(story, "shared", "battles", ident, "battle.yaml")
    if os.path.exists(own):
        return own

    def find(folder):
        if not os.path.exists(folder):
            return None
        with os.scandir(folder) as it:
            folders = sorted(e.name for e in it if e.is_dir(follow_symlinks=False))
        for name in folders:
            full = os.path.join(folder, name)
            file = os.path.join(full, "battle.yaml")
            if os.path.exists(file):
                if name == ident:
                    return file
                continue
            hit = find(full)
            if hit:
                return hit
        return None

    return find(os.path.join("content", "shared", "battles"))


def _side_match(card_sides, side, i):
    """The card's side for a side of the plan: of the same family, else of the same name, else in the same place."""
    family = get(side, "family")
    of_family = [s for s in card_sides if same(get(s, "color"), family)]
    if len(of_family) == 1:
        return of_family[0]
    named = next((s for s in card_sides if same(get(s, "name"), get(side, "name"))), None)
    if named is None:
        return card_sides[i] if i < len(card_sides) else None
    return named


def _compared(card_sides, sides, within=""):
    """(what it is, name, side of the plan, its side of the card or None) for each side of the plan, its forces after
    it."""
    for i, side in enumerate(sides):
        match = _side_match(card_sides, side, i)
        name = f"{within}{get(side, 'name')}"
        yield "force" if within else "side", name, side, match
        yield from _compared([f for _, f in forces(match)], [f for _, f in forces(side)], f"{name}, ")


def against_plan(card_sides, sides, places=frozenset()):
    """The faults of a card's figures against the sides of its plan, each "<side>, <strength|casualties>, <what is
    wrong>", and every author the plan gives, in order, for the notes of the page that shows the card."""
    faults, wanted = [], []
    for what, label, side, match in _compared(card_sides, sides):
        for field in ("strength", "casualties"):
            given = authors(get(side, field), places)
            wanted += [a for a in given if a not in wanted]
            if not given:
                continue
            if match is None:
                faults += [f"{label}, {field}, {a} (the card has no such {what})" for a in given]
                continue
            figure = figure_text(get(match, field))
            if not figure.strip():
                faults.append(f"{label}, {field}, no figure (its plan gives one, from {', '.join(given)})")
                continue
            faults += [f"{label}, {field}, {a} (the card names the author)" for a in given if names(figure, a)]
            if "*" not in figure:
                faults.append(f"{label}, {field}, no * (its plan gives {', '.join(given)})")
    return faults, wanted


def shown_by(story):
    """{battle id: [page folder]} of the pages of a story that show a card, in group folders too."""
    shown = {}
    for folder, _, files in sorted(os.walk(os.path.join(story, "pages"))):
        if "page.yaml" in files:
            try:
                battle = get(read(os.path.join(folder, "page.yaml")), "battle")
            except YamlError:
                continue    # the check of the pages reports it
            if isinstance(battle, str):
                shown.setdefault(battle, []).append(folder)
    return shown


def notes_of(text):
    """The notes of a page's text: what follows its heading "### Notes"."""
    m = regex.search(r"^###\s+Notes\s*$", text, regex.MULTILINE)
    return text[m.end():] if m else ""


def _plural(count, one, many=None):
    return f"{count} {one if count == 1 else (many or one + 's')}"


def card_guard(story_name, only=()):
    """What the guard finds for a story: {notes, faults, ok}. notes are the battles the plan gives no card sides and
    the cards no written page shows yet, faults the lines of each fault, and ok the closing line, None where there is
    a fault. A story with no YAML plan has neither, and ok says so."""
    story = story_dir(story_name)
    if not story:
        raise Unreadable(f"no story folder is named {story_name}")
    story = str(story)
    plan = os.path.join(story, ".plan")
    sections = sorted(n for n in os.listdir(plan) if regex.match(r"^[0-9]{3}-", n)
                      and os.path.exists(os.path.join(plan, n, "battles.yaml"))) if os.path.exists(plan) else []
    if not sections:
        return {"notes": [], "faults": [], "ok": f"{story} has no YAML plan: no section folder of {plan} holds a "
                                                "battles.yaml. Nothing to check."}
    checked = [n for n in sections if not only or n[:3] in only]
    if not checked:
        raise Unreadable(f"{plan} holds no section folder with a battles.yaml numbered {', '.join(only)}")
    try:
        language = get(read(os.path.join(story, "story.yaml")), "default_language") or "en"
    except (YamlError, OSError):
        language = "en"
    shown = shown_by(story)
    places = places_of(story)
    faults, notes, cards, unbuilt = [], [], 0, 0
    for name in checked:
        folder = os.path.join(plan, name)
        listed = os.path.join(folder, "battles.yaml")
        try:
            battles = read(listed)
        except YamlError as e:
            raise Unreadable(f"{listed}: is not valid YAML, {e.reason}") from e
        for b in [b for b in battles if get(b, "id")] if isinstance(battles, list) else []:
            ident = str(b["id"])
            own = os.path.join(folder, "battles", f"{ident}.yaml")
            sides = b.get("sides")
            if b.get("phases") is True or not sides:
                if os.path.exists(own):
                    try:
                        sides = get(get(read(own), "card"), "sides")
                    except YamlError as e:
                        raise Unreadable(f"{own}: is not valid YAML, {e.reason}") from e
            if not isinstance(sides, list):
                where = f"in battles/{ident}.yaml" if b.get("phases") is True else "in battles.yaml"
                notes.append(f"{listed}: the plan gives {ident} no card sides, {where}")
                continue
            file = card_file(story, ident)
            if not file:
                unbuilt += 1
                continue
            cards += 1
            card_sides = get(read(file), "sides")
            card_sides = card_sides if isinstance(card_sides, list) else []
            found, wanted = against_plan(card_sides, sides, places)
            faults += [f"{file}: {line}" for line in found]
            if not wanted:
                continue
            if ident not in shown:
                notes.append(f"{file}: no page shows {ident} yet, so no note is checked for its authors")
                continue
            for page in shown[ident]:
                text_file = os.path.join(page, "text", f"{language}.md")
                if not os.path.exists(text_file):
                    notes.append(f"{os.path.join(page, 'page.yaml')}: shows {ident} and has no text yet, so no note "
                                 "is checked for its authors")
                    continue
                told = notes_of(read_text(text_file))
                faults += [f"{text_file}: {ident}, {a} (no note of the page names the author)"
                           for a in wanted if not noted(told, a)]
    ok = None if faults else (
        f"ok: {_plural(cards, 'card')} of {_plural(len(checked), 'section')} leave the authors of their plan to the "
        "notes of their page" + (f", {_plural(unbuilt, 'battle has', 'battles have')} no card yet" if unbuilt else ""))
    return {"notes": notes, "faults": faults, "ok": ok}


def main(argv):
    """The command line: the script's arguments, its output, its status."""
    if not argv or not argv[0]:
        print(USAGE, file=sys.stderr)
        return 2
    try:
        result = card_guard(argv[0], argv[1:])
    except Unreadable as e:
        print(e, file=sys.stderr)
        return 2
    except YamlError as e:      # a card that is no YAML
        print(e.line, file=sys.stderr)
        return 1
    if result["notes"]:
        print("\n".join(result["notes"]))
    if result["faults"]:
        print("\n".join(result["faults"]))
        return 1
    print(result["ok"])
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
