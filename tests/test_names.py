"""The shape of a story's names file, `.plan/names.yaml`, as story/names.py checks it: the `works` and the `checks`
story/validators/names_check.py reads, on a made-up file in a temporary folder."""

import pytest

from story.names import Names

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
