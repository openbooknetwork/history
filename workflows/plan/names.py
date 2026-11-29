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
    read:                              # for each section, what stands for what its claims said when read
      "010": 3f9a...

An entry that stands in no claim, such as the writer of a source, gives the `section` it belongs to in place of
`claim`. The file is read with every value as text.
"""

from story.disk import read_text_yaml, tally, text

KINDS = {
    "people": ("name", "who"),
    "places": ("name", "today", "years"),
    "states": ("name", "years"),
}
LISTS = ("also", "other_forms")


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
        return lacks


def in_short(lacks):
    """What is lacking in a line: each kind of gap once, with how many entries have it."""
    return tally(lacks, (r" for `[^`]*` of `(\w+)`", r" in `\1`"))
