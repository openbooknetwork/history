"""A battle card whose strength or casualties no longer names an author its plan names. Ported from
scripts/card-guard.mjs, whose header says it all; run from the repository root:

    python -m story.validators.card_guard <story> [section number ...]

A section's plan gives each battle's card sides, in .plan/<number>-<id>/battles.yaml or in card.sides of
battles/<battle id>.yaml beside it; the card is shared/battles/<battle id>/battle.yaml of the story, or the
battle's folder in content/shared/battles/. An author is the words before a colon in a figure, each name there, or
a capitalised name a sentence or a clause of the plan's figure opens with; the card keeps it where its figure has
the name anywhere, in any case. One line for each author a card lost:

    <battle.yaml>: <side>, <strength|casualties>, <author>

`card_guard()` returns {notes, lost, ok}: the lines the script prints and the closing line where nothing is lost;
it raises Unreadable where the script stops with status 2. The command ends with 1 where a card lost an author."""

import os
import posixpath
import sys

import regex

from .common import story_dir
from .js_like import (JS_S, UNDEFINED, YamlError, js_get, js_join, js_strict_equal, js_string, js_trim, js_truthy,
                      load_yaml, nullish, read_text)

USAGE = "usage: node scripts/card-guard.mjs <story> [section number ...], from the repo root"
# words that open a figure and are no author
PLAIN = set((
    "a an the about around roughly some more most many much few fewer less over under not no none unknown uncertain "
    "at up nearly almost perhaps probably possibly between both each all only also and or but with without in on of "
    "by from for to its his her their this that these those it they he she one two three four five six seven eight "
    "nine ten heavy light total killed wounded captured dead lost losses foot horse infantry cavalry ships modern "
    "ancient later other another as if when while where though although against after before during including plus "
    "then there see").split(" "))
_WORD = r"\p{Lu}[\p{L}'’-]*"
NAME = regex.compile(rf"{_WORD}(?:{JS_S}+{_WORD})*")
HEAD = regex.compile(rf"^{_WORD}(?:{JS_S}+{_WORD})*")
SENTENCES = regex.compile(rf"(?<=[.;!?]){JS_S}+|{JS_S}+[(–—]{JS_S}*|\(")
CLAUSES = regex.compile(rf",{JS_S}+")
SPACES = regex.compile(rf"{JS_S}+")


class Unreadable(Exception):
    """The story or its plan cannot be read: the script prints the message to stderr and ends with status 2."""


def figure_text(figure):
    """String(figure ?? '')."""
    return "" if nullish(figure) else js_string(figure)


def authors(figure):
    """The authors a figure names: before a colon, and at the head of a sentence or a clause."""
    found = {}
    for sentence in SENTENCES.split(figure_text(figure)):
        colon = sentence.find(":")
        if colon > 0:
            head = js_trim(sentence[:colon])
            names = [n for n in NAME.findall(head) if n.lower() not in PLAIN]
            # "Modern estimates:" has one capital, the sentence's own: the words as they stand are the author
            if len(names) == 1 and head.startswith(names[0]) and " " in head and "," not in head and names[0] != head:
                found[head] = True
            else:
                for n in names:
                    found[n] = True
        for clause in CLAUSES.split(sentence[colon + 1:] if colon > 0 else sentence):
            m = HEAD.match(js_trim(clause))
            if m and SPACES.split(m.group(0))[0].lower() not in PLAIN:
                found[m.group(0)] = True
    return list(found)


def names(figure, author):
    """True where a figure has the author's name, in any case, as a word of its own."""
    escaped = regex.sub(r"[.*+?^${}()|[\]\\]", lambda m: "\\" + m.group(0), author)
    pattern = SPACES.sub(lambda m: JS_S + "+", escaped)
    return bool(regex.search(rf"(?<![\p{{L}}]){pattern}(?![\p{{L}}])", figure_text(figure), regex.IGNORECASE))


def read(file):
    """yaml.load of a file, which may raise YamlError."""
    return load_yaml(read_text(file))


def card_file(story, ident):
    """The card of a battle: the story's own, else the one any story can include, or None."""
    own = js_join(story, "shared", "battles", ident, "battle.yaml")
    if posixpath.exists(own):
        return own

    def find(folder):
        if not posixpath.exists(folder):
            return None
        with os.scandir(folder) as it:
            folders = sorted((e.name for e in it if e.is_dir(follow_symlinks=False)), key=str.encode)
        for name in folders:
            full = js_join(folder, name)
            file = js_join(full, "battle.yaml")
            if posixpath.exists(file):
                if name == ident:
                    return file
                continue
            hit = find(full)
            if hit:
                return hit
        return None

    return find(js_join("content", "shared", "battles"))


def _side_match(card_sides, side, i):
    """The card's side for a side of the plan: of the same family, else of the same name, else in the same place."""
    family = js_get(side, "family")
    same = [s for s in card_sides if js_strict_equal(js_get(s, "color"), family)]
    if len(same) == 1:
        return same[0]
    named = next((s for s in card_sides if js_strict_equal(js_get(s, "name"), js_get(side, "name"))), UNDEFINED)
    if nullish(named):
        return card_sides[i] if i < len(card_sides) else UNDEFINED
    return named


def card_guard(story_name, only=()):
    """What card-guard.mjs finds for a story: {notes, lost, ok}. notes are the battles the plan gives no card sides,
    lost the authors cards lost, and ok the closing line, None where a card lost one. A story with no YAML plan has
    neither notes nor losses, and ok says so."""
    story = story_dir(story_name)
    if not story:
        raise Unreadable(f"no story folder is named {story_name}")
    story = str(story)
    plan = js_join(story, ".plan")
    sections = sorted(n for n in os.listdir(plan) if regex.match(r"^[0-9]{3}-", n)
                      and posixpath.exists(js_join(plan, n, "battles.yaml"))) if posixpath.exists(plan) else []
    if not sections:
        return {"notes": [], "lost": [], "ok": f"{story} has no YAML plan: no section folder of {plan} holds a "
                                              "battles.yaml. Nothing to check."}
    checked = [n for n in sections if not only or n[:3] in only]
    if not checked:
        raise Unreadable(f"{plan} holds no section folder with a battles.yaml numbered {', '.join(only)}")
    lost, notes, cards, unbuilt = [], [], 0, 0
    for name in checked:
        folder = js_join(plan, name)
        listed = js_join(folder, "battles.yaml")
        try:
            battles = read(listed)
        except YamlError as e:
            raise Unreadable(f"{listed}: is not valid YAML, {e.reason}") from e
        for b in [b for b in battles if js_truthy(js_get(b, "id"))] if isinstance(battles, list) else []:
            ident = js_string(b["id"])
            own = js_join(folder, "battles", f"{ident}.yaml")
            sides = js_get(b, "sides")
            if js_get(b, "phases") is True or not js_truthy(sides):
                if posixpath.exists(own):
                    try:
                        sides = js_get(js_get(read(own), "card"), "sides")
                    except YamlError as e:
                        raise Unreadable(f"{own}: is not valid YAML, {e.reason}") from e
            if not isinstance(sides, list):
                where = f"in battles/{ident}.yaml" if js_get(b, "phases") is True else "in battles.yaml"
                notes.append(f"{listed}: the plan gives {ident} no card sides, {where}")
                continue
            file = card_file(story, b["id"])
            if not file:
                unbuilt += 1
                continue
            cards += 1
            card = read(file)
            card = {} if nullish(card) else card
            card_sides = js_get(card, "sides")
            card_sides = card_sides if isinstance(card_sides, list) else []
            for i, side in enumerate(sides):
                match = _side_match(card_sides, side, i)
                for field in ("strength", "casualties"):
                    for author in authors(js_get(side, field)):
                        if nullish(match):
                            lost.append(f"{file}: {js_string(js_get(side, 'name'))}, {field}, {author} "
                                        "(the card has no such side)")
                        elif not names(js_get(match, field), author):
                            lost.append(f"{file}: {js_string(js_get(side, 'name'))}, {field}, {author}")
    ok = None if lost else (
        f"ok: {cards} card{'' if cards == 1 else 's'} of {len(checked)} section{'' if len(checked) == 1 else 's'} "
        f"name every author of their plan"
        + (f", {unbuilt} battle{' has' if unbuilt == 1 else 's have'} no card yet" if unbuilt else ""))
    return {"notes": notes, "lost": lost, "ok": ok}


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
    except YamlError as e:      # a card that is no YAML: node throws, and the line naming the error stands for it
        print(e.line, file=sys.stderr)
        return 1
    if result["notes"]:
        print("\n".join(result["notes"]))
    if result["lost"]:
        print("\n".join(result["lost"]))
        return 1
    print(result["ok"])
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
