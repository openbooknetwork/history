"""The shape of a story's names file, `.plan/names.yaml`, as story/names.py checks it: the `works` and the `checks`
story/validators/names_check.py reads, on a made-up file in a temporary folder."""

import pytest

from story.names import Names, commanders, people_of, unnamed_commanders

BASE = """people:
  - name: "Francis II"
    who: "king of the Two Sicilies"
    claim: "010.1"
places:
  - name: "Palermo"
    today: "Palermo, Italy"
    years: "whole story"
    claim: "010.1"
states: []
rules:
  - "Dates are in the Gregorian calendar."
read:
  "010": "abc"
"""

WHOLE = """works:
  - name: "The Tale of the Heike"
    claim: "010.1"
checks:
  - phrase: "the Heike"
    within: ["The Tale of the Heike"]
    say: "the Heike is the tale's title"
  - phrase: "the King"
    needs: ["Francis", "Victor Emmanuel"]
    say: "name the king"
"""

WORKS = "names.yaml: `works` as a list, each work with its `name` and its `claim`"
CHECKS = "names.yaml: `checks` as a list, each check with its `phrase`, `within` or `needs`, and `say`"
CLAIM = "a `claim` that is the id of a claim of the story for `Gukanshō` of `works`"
TELLER = "`within` or `needs`, and not both for `the King` of `checks`"

WRONG = [
    ("works: \"The Tale of the Heike\"\n", WORKS),
    ("works:\n  - \"The Tale of the Heike\"\n", "a mapping with its `name` for each entry of `works`"),
    ("works:\n  - name: \"Gukanshō\"\n", CLAIM),
    ("works:\n  - name: \"Gukanshō\"\n    claim: \"090.9\"\n", CLAIM),
    ("checks:\n  phrase: \"the King\"\n", CHECKS),
    ("checks:\n  - needs: [\"Francis\"]\n    say: \"name the king\"\n",
     "a mapping with its `phrase` for each entry of `checks`"),
    ("checks:\n  - phrase: \"the King\"\n    say: \"name the king\"\n", TELLER),
    ("checks:\n  - phrase: \"the King\"\n    needs: [\"Francis\"]\n    within: [\"the King of Naples\"]\n"
     "    say: \"name the king\"\n", TELLER),
    ("checks:\n  - phrase: \"the King\"\n    needs: \"Francis\"\n    say: \"name the king\"\n",
     "`needs` as a list of forms for `the King` of `checks`"),
    ("checks:\n  - phrase: \"the Heike\"\n    within: []\n    say: \"the tale's title\"\n",
     "`within` as a list of forms for `the Heike` of `checks`"),
    ("checks:\n  - phrase: \"the King\"\n    needs: [\"Francis\"]\n", "its `say` for `the King` of `checks`"),
]


def lacks(tmp_path, more):
    """What the names lack, for the made-up file with `more` after it."""
    story = tmp_path / "made-up"
    (story / ".plan").mkdir(parents=True, exist_ok=True)
    (story / ".plan" / "names.yaml").write_text(BASE + more)
    return Names(story).lacks({"010.1"}, {"010": "abc"})


def test_names_without_works_and_checks_are_whole(tmp_path):
    assert lacks(tmp_path, "") == []


def test_works_and_checks_of_the_right_shape_are_whole(tmp_path):
    assert lacks(tmp_path, WHOLE) == []


@pytest.mark.parametrize("more, line", WRONG)
def test_a_wrong_shape_is_refused_with_a_clear_line(tmp_path, more, line):
    assert lacks(tmp_path, more) == [line]


PLAN = """id: the-ford
sides:
  - name: Ottoman raiders
    units:
      - { id: a, commander: "Mehmed Bey, of the sipahis of the Porte" }
      - { id: b, commander: Hadım Yakub Pasha }
      - { id: c }
  - name: Croatia
    units:
      - { id: d, commander: "Bernardin Frankopan and Nikola Frankopan" }
      - { id: e, commander: unknown }
card:
  sides:
    - { name: Ottoman raiders, commanders: [Hadım Yakub Pasha] }
    - { name: Croatia, commanders: [Emerik Derenčin, Bernardin Frankopan] }
"""

PEOPLE = """people:
  - name: "Hadım Yakub Pasha"
    who: "sanjak bey of Bosnia"
    claim: "010.1"
  - name: "Mehmed Bey"
    who: "a commander"
    section: "010"
  - name: "Imre Derencsényi"
    who: "ban of Croatia"
    claim: "010.1"
    also: ["Emerik Derenčin"]
places: []
states: []
"""


class Lists:
    """A story's page lists, as far as `unnamed_commanders` reads them."""

    def __init__(self, folder, battles):
        self.lists = [type("Pages", (), {"folder": folder, "battles": battles})()]


def battle_story(tmp_path, people=PEOPLE, plan=PLAN):
    section = tmp_path / ".plan" / "010-start"
    (section / "battles").mkdir(parents=True)
    (tmp_path / ".plan" / "names.yaml").write_text(people)
    if plan is not None:
        (section / "battles" / "the-ford.yaml").write_text(plan)
    return section


def test_commanders_reads_the_units_then_the_card_each_once():
    import yaml
    assert commanders(yaml.safe_load(PLAN)) == [
        "Mehmed Bey, of the sipahis of the Porte", "Hadım Yakub Pasha", "Bernardin Frankopan and Nikola Frankopan",
        "unknown", "Emerik Derenčin", "Bernardin Frankopan"]
    assert commanders(None) == [] and commanders({"sides": "x", "card": []}) == []


def test_people_of_leaves_out_what_follows_a_comma_and_the_words_in_lower_case_that_open_a_name():
    assert people_of("Bernardin Frankopan and Nikola Frankopan") == ["Bernardin Frankopan", "Nikola Frankopan"]
    assert people_of("Franjo Berislavić, with the horse of the Zrinskis and the Blagajs") == ["Franjo Berislavić"]
    assert people_of("Sibay, Governor of Damascus") == ["Sibay"]
    assert people_of("Mosto (Garibaldi's Autobiography)") == ["Mosto"]
    assert people_of("the ban Emerik Derenčin") == ["Emerik Derenčin"]
    assert people_of("Charles; Louis") == ["Charles", "Louis"]
    assert people_of("al-Ghawri") == ["al-Ghawri"]
    assert people_of("unknown") == [] and people_of("Unknown") == [] and people_of("the reserve") == []


def test_unnamed_commanders_gives_those_the_names_do_not_name(tmp_path):
    section = battle_story(tmp_path)
    lists = Lists(section, [{"id": "the-ford", "phases": True}, {"id": "a-card", "phases": False}])
    unnamed, said = unnamed_commanders(tmp_path, lists)
    # Mehmed Bey and Yakub Pasha have rows, Derenčin stands by an `also`, "unknown" names nobody
    assert unnamed == {"the-ford": ["Bernardin Frankopan", "Nikola Frankopan"]}
    assert said["the-ford"][0] == "Mehmed Bey, of the sipahis of the Porte" and len(said["the-ford"]) == 6


def test_unnamed_commanders_asks_nothing_where_all_are_named_or_nothing_can_be_read(tmp_path):
    more = PEOPLE.replace("places: []", '  - name: "Bernardin Frankopan"\n    who: "count"\n    section: "010"\n'
                          '  - name: "Nikola Frankopan"\n    who: "count"\n    section: "010"\nplaces: []')
    section = battle_story(tmp_path, people=more)
    phased = [{"id": "the-ford", "phases": True}]
    assert unnamed_commanders(tmp_path, Lists(section, phased)) == ({}, {})
    assert unnamed_commanders(tmp_path, Lists(section, [{"id": "not-written", "phases": True}])) == ({}, {})
    assert unnamed_commanders(tmp_path, Lists(section, [])) == ({}, {})
    # before the names are decided the task has nothing to hold a plan against, and raises no error
    (tmp_path / ".plan" / "names.yaml").unlink()
    assert unnamed_commanders(tmp_path, Lists(section, phased)) == ({}, {})
    (tmp_path / ".plan" / "names.yaml").write_text("people: no list\n")
    assert unnamed_commanders(tmp_path, Lists(section, phased)) == ({}, {})


def one_commander(tmp_path, commander, people=PEOPLE):
    plan = f"sides:\n  - units:\n      - {{ id: a, commander: \"{commander}\" }}\ncard: {{}}\n"
    section = battle_story(tmp_path, people=people, plan=plan)
    return unnamed_commanders(tmp_path, Lists(section, [{"id": "the-ford", "phases": True}]))[0]


@pytest.mark.parametrize("commander, unnamed", [
    ("Mehmed Beyoğlu", ["Mehmed Beyoğlu"]),                         # a form inside a longer word
    ("Mehmed Bey Pasha of Rum", ["Mehmed Bey Pasha of Rum"]),       # the form of another man names a part alone
    ("Captain Mehmed Bey", ["Captain Mehmed Bey"]),                 # a title no form holds
    ("Mehmed Bey of Bosnia", []),                                   # a man's form and a place's
    ("Kara Yakub", []),                                             # a name of `forms`
    ("Yakub of the Tatars", ["Yakub of the Tatars"]),
    ("the Bosnian horse", []),                                      # an `also` of a place
    ("Selim (Konya)", []),                                          # a name told apart by a bracket
], ids=lambda value: value if isinstance(value, str) else "")
def test_a_commander_is_named_where_forms_hold_every_capitalised_word(tmp_path, commander, unnamed):
    people = PEOPLE.replace('    who: "sanjak bey of Bosnia"', '    who: "sanjak bey of Bosnia"\n    forms:\n'
                            '      - { name: "Kara Yakub", years: "until 1490" }')
    people = people.replace("places: []", '  - name: "Selim (Konya)"\n    who: "a prince"\n    section: "010"\n'
                            'places:\n  - name: "Bosnia"\n    today: "Bosnia"\n    years: "whole story"\n'
                            '    section: "010"\n    also: ["Bosnian"]')
    assert one_commander(tmp_path, commander, people) == ({"the-ford": unnamed} if unnamed else {})


def test_commanders_reads_a_card_side_that_gives_one_commander_as_a_text():
    plan = {"sides": [], "card": {"sides": [{"commanders": "Emerik Derenčin"}, {"commanders": ["A", "B"]}, "x"]}}
    assert commanders(plan) == ["Emerik Derenčin", "A", "B"]
