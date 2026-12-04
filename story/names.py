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
    read:                              # for each section, what stands for what its claims said when read
      "010": 3f9a...

An entry that stands in no claim, such as the writer of a source, gives the `section` it belongs to in place of
`claim`. The file is read with every value as text. story/validators/names_check.py reads `works` and `checks`
and reports each breach in a text or a marker's note.
"""

from story.disk import read_text_yaml, tally, text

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


def in_short(lacks):
    """What is lacking in a line: each kind of gap once, with how many entries have it."""
    return tally(lacks, (r" for `[^`]*` of `(\w+)`", r" in `\1`"))
