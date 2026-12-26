"""The names of a story, `.plan/names.yaml`: the one form of each person, place and state for any year of the
story. Coordinators, writers, the cartographer and the translators take a name from it.

    people:
      - name: "Joan of Arc"
        who: "the Maid, a peasant girl of Domrémy who led the Dauphin's army"
        claim: "020.1"                 # the claim where the name is first found
        also: ["Joan", "the Maid"]     # other forms a text may write
        other_forms: ["Jeanne d'Arc"]  # forms the sources write, which a text does not
      - name: "Charles VII"            # the form of most of the story
        who: "king of France from 1422, crowned at Reims in 1429"
        claim: "010.9"
        forms:                         # only where the form changes within the story
          - { name: "the Dauphin", years: "until his coronation, 17 July 1429" }
    places:
      - name: "Orléans"
        today: "Orléans, France"
        years: "whole story"
        claim: "020.4"
    states:
      - name: "the kingdom of France"
        adjective: "French"            # left out where the state has none
        years: "whole story"
        claim: "010.5"
    rules:
      - "Dates are in the Julian calendar, as the sources give them."
    works:                             # each is written in italics; left out where the story names none
      - name: "The Tale of the Heike"
        claim: "020.40"
    checks:                            # the rules of `rules` a script can check; left out where there is none
      - phrase: "the Heike"            # written only inside one of the longer forms of `within`
        within: ["The Tale of the Heike"]
        say: "the Heike is the tale's title; the clan is the Taira"
      - phrase: "the King"             # written only on a page that writes one of the words of `needs`
        needs: ["Francis", "Victor Emmanuel"]
        say: "name the king: two kings are in this story"
    no_names: ["Wikipedia", "Hence"]   # words a claim writes with a capital and no text writes; left out where none
    read:                              # for each section, what stands for what its claims said when read
      "010": 3f9a...

An entry that stands in no claim, such as the writer of a source, gives the `section` it belongs to in place of
`claim`. The file is read with every value as text. story/validators/names_check.py reads `works` and `checks`
and reports each breach in a text or a marker's note. `no_names` is read by the rule N9 of story/rules/plan.py
alone and is no part of names.md: a text that writes one of its words is still refused.
"""

import re

from story.cards import parties
from story.disk import read_json_yaml, read_text_yaml, tally, text

KINDS = {
    "people": ("name", "who"),
    "places": ("name", "today", "years"),
    "states": ("name", "years"),
}
LISTS = ("also", "other_forms")
TELLERS = ("within", "needs")


def texts(value):
    """True for a list that is not empty, each item a text."""
    return isinstance(value, list) and bool(value) and all(text(item) for item in value)


def work_lacks(works, ids):
    """What the list `works` lacks, a line each."""
    if not isinstance(works, list):
        return ["names.yaml: `works` as a list, each work with its `name` and its `claim`"]
    lacks = []
    for work in works:
        if not (isinstance(work, dict) and text(work.get("name"))):
            lacks.append("a mapping with its `name` for each entry of `works`")
        elif not (isinstance(work.get("claim"), str) and work["claim"] in ids):
            lacks.append(f"a `claim` that is the id of a claim of the story for `{work['name']}` of `works`")
    return lacks


def check_lacks(checks):
    """What the list `checks` lacks, a line each."""
    if not isinstance(checks, list):
        return ["names.yaml: `checks` as a list, each check with its `phrase`, `within` or `needs`, and `say`"]
    lacks = []
    for check in checks:
        if not (isinstance(check, dict) and text(check.get("phrase"))):
            lacks.append("a mapping with its `phrase` for each entry of `checks`")
            continue
        given = [part for part in TELLERS if part in check]
        if len(given) != 1:
            lacks.append(f"`within` or `needs`, and not both for `{check['phrase']}` of `checks`")
        elif not texts(check[given[0]]):
            lacks.append(f"`{given[0]}` as a list of forms for `{check['phrase']}` of `checks`")
        if not text(check.get("say")):
            lacks.append(f"its `say` for `{check['phrase']}` of `checks`")
    return lacks


class Names:
    """The names of one story. It holds no state: every answer is read from the story's folder."""

    def __init__(self, story):
        self.file = story / ".plan" / "names.yaml"

    def read(self):
        """The file as it parses, with every value as text, and what stops it from parsing."""
        return read_text_yaml(self.file)

    def entry_lacks(self, kind, entry, ids, sections):
        """What one entry lacks, each as the part of a line that follows the entry's name."""
        lacks = [f"its `{part}`" for part in KINDS[kind][1:] if not text(entry.get(part))]
        claim, section = entry.get("claim"), entry.get("section")
        if "claim" in entry and "section" in entry:
            lacks.append("its `claim` or its `section`, and not both")
        elif "claim" in entry and not (isinstance(claim, str) and claim in ids):
            lacks.append("a `claim` that is the id of a claim of the story")
        elif "claim" not in entry and not (isinstance(section, str) and section in sections):
            lacks.append("the `claim` where it is first found, or its `section` where no claim names it")
        for part in LISTS:
            if part in entry and not (isinstance(entry[part], list) and all(text(form) for form in entry[part])):
                lacks.append(f"`{part}` as a list of forms")
        forms = entry.get("forms")
        whole = isinstance(forms, list) and all(
            isinstance(form, dict) and text(form.get("name")) and text(form.get("years")) for form in forms
        )
        if "forms" in entry and not whole:
            lacks.append("`forms` as a list, each with its `name` and its `years`")
        return lacks

    def lacks(self, ids, said):
        """What the names lack, a line each: nothing where they are whole. `ids` are the ids of every claim of
        the story, and `said` gives for each section what stands for what its claims say now."""
        if not self.file.is_file():
            return ["names.yaml is not written"]
        data, problem = self.read()
        if problem:
            return [f"names.yaml is no YAML, {problem}"]
        if not isinstance(data, dict):
            return ["names.yaml: `people`, `places`, `states`, `rules` and `read`"]
        read = data.get("read") if isinstance(data.get("read"), dict) else {}
        changed = ", ".join(section for section, value in said.items() if read.get(section) != value)
        stale = f"`read` for the sections {changed}: their claims are not the ones the names were read from"
        lacks = [stale] if changed else []
        for kind in KINDS:
            entries = data.get(kind)
            if not isinstance(entries, list) or (kind != "states" and not entries):
                lacks.append(f"names.yaml: the list `{kind}`")
                continue
            for entry in entries:
                if not (isinstance(entry, dict) and text(entry.get("name"))):
                    lacks.append(f"a mapping with its `name` for each entry of `{kind}`")
                    continue
                each = self.entry_lacks(kind, entry, ids, said)
                lacks += [f"{lack} for `{entry['name']}` of `{kind}`" for lack in each]
            names = [entry["name"].strip() for entry in entries if isinstance(entry, dict) and text(entry.get("name"))]
            twice = [name for name in dict.fromkeys(names) if names.count(name) > 1]
            lacks += [f"one entry only for `{name}` of `{kind}`" for name in twice]
        rules = data.get("rules")
        if not (isinstance(rules, list) and rules and all(text(rule) for rule in rules)):
            lacks.append("names.yaml: `rules`, a list of the rules for a date and a foreign name")
        lacks += work_lacks(data["works"], ids) if "works" in data else []
        lacks += check_lacks(data["checks"]) if "checks" in data else []
        return lacks


def commanders(plan):
    """Every commander text of a battle plan as it parses, in its order: of each unit of `sides`, then of each side
    of the `card` and its forces."""
    if not isinstance(plan, dict):
        return []
    sides = [side for side in plan.get("sides") or [] if isinstance(side, dict)]
    said = [unit.get("commander") for side in sides for unit in side.get("units") or [] if isinstance(unit, dict)]
    card = plan.get("card") if isinstance(plan.get("card"), dict) else {}
    for _, party in parties(card.get("sides")):
        named = party.get("commanders")
        said += named if isinstance(named, list) else [named]
    return list(dict.fromkeys(one.strip() for one in said if text(one)))


NOBODY = ("unknown", "unnamed", "none")


def people_of(commander):
    """The people a commander text names. What follows its first comma or bracket says who they are or what they
    lead, and is left out: "Franjo Berislavić, with the horse of the Zrinskis and the Blagajs" names Franjo
    Berislavić. What is left is cut at " and " and at ";", and each piece loses the words in lower case that open
    it: "the ban Emerik Derenčin" names Emerik Derenčin, and "al-Ghawri" stays whole. "unknown" names nobody."""
    head = re.split(r"[,(]", commander)[0]
    people = []
    for piece in re.split(r";|\s+and\s+", head):
        words = piece.split()
        while words and not any(letter.isupper() for letter in words[0]):
            words.pop(0)
        name = " ".join(words)
        if name and name.lower() not in NOBODY:
            people.append(name)
    return people


def forms_of(entry):
    """The forms a text may write for an entry of names.yaml: its `name`, each `also` and each name of `forms`. A
    `name` that tells two people apart by words in brackets, "Ali Pasha (Konya)", is its form without them, and
    a form that opens with "the" is also its form without it."""
    also = entry.get("also") if isinstance(entry.get("also"), list) else []
    timed = [form.get("name") for form in entry.get("forms") or [] if isinstance(form, dict)] \
        if isinstance(entry.get("forms"), list) else []
    forms = [re.sub(r"\s*\([^)]*\)\s*$", "", form).strip() for form in [entry.get("name"), *also, *timed]
             if text(form)]
    # "the Matsuura" also names the "Matsuura band"
    return forms + [form[4:] for form in forms if form.startswith("the ")]


def named(person, finders):
    """True where every word of a commander's piece that holds a capital letter stands inside a form of the names
    file. `finders` are the forms as patterns of whole words, the longest first, so "Bıyıklı Mehmed Pasha of
    Diyarbekir" is named by a man's entry and a place's, and "Mehmed Pasha of Rum" is not named by the "Mehmed" of
    another man, as its "Pasha" stands in no form."""
    rest = person
    for finder in finders:
        rest = finder.sub(" ", rest)
    return not any(letter.isupper() for letter in rest)


def unnamed_commanders(story, page_lists):
    """The commanders of the story's battle plans that the names file does not name, by battle, and every
    commander text of those battles, for the role to read against the entries. A commander is named where the
    forms of the file's entries, of `people`, `places` and `states`, hold every word of his piece that has a
    capital letter. A battle whose commanders are all named is left out. So is one whose plan is not written or
    does not parse, which is its coordinator's to put right, and so is every battle while the names are not
    written, which is the task `decide-names`. Battles with phases alone have a plan."""
    names = Names(story)
    data, problem = names.read() if names.file.is_file() else (None, "not written")
    if problem or not isinstance(data, dict) or not isinstance(data.get("people"), list):
        return {}, {}
    entries = [entry for kind in KINDS for entry in data.get(kind) or [] if isinstance(entry, dict)] \
        if all(isinstance(data.get(kind) or [], list) for kind in KINDS) else []
    forms = sorted({form for entry in entries for form in forms_of(entry)}, key=len, reverse=True)
    finders = [re.compile(rf"(?<![\w-]){re.escape(form)}(?!\w|-\w)") for form in forms]
    unnamed, said = {}, {}
    for pages in page_lists.lists:
        for battle in pages.battles:
            if battle.get("phases") not in (True, "true"):
                continue
            file = pages.folder / "battles" / f"{battle.get('id')}.yaml"
            plan, problem = read_json_yaml(file) if file.is_file() else (None, "not written")
            if problem:
                continue
            every = commanders(plan)
            lacking = [person for one in every for person in people_of(one) if not named(person, finders)]
            if lacking:
                unnamed[battle["id"]] = list(dict.fromkeys(lacking))
                said[battle["id"]] = every
    return unnamed, said


def in_short(lacks):
    """What is lacking in a line: each kind of gap once, with how many entries have it."""
    return tally(lacks, (r" for `[^`]*` of `(\w+)`", r" in `\1`"))
