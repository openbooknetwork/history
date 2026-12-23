"""plan_check prints what the validations of the early workflows say, for a story of the new form, and no longer
holds its own copy of the two rules that moved to them (F10). For a story of the old form it prints what it did."""

import json

import pytest

from story.validators import common, plan_check
from tests import early
from tests.early import root  # noqa: F401 - the fixture
from tests.new_form_story import BATTLE, card_alone
from tests.test_validation_workflows import late_until


@pytest.fixture
def told(root, monkeypatch, capfd):  # noqa: F811
    """Runs the command on the story under `root`, after a change: (exit code, the lines printed)."""
    monkeypatch.setattr(common.story_dir, "__defaults__", (root / "content",))

    def run(change=None, *sections, settle=True):
        story = early.build(root, change, settle=settle)
        early.point(root / "content")
        capfd.readouterr()
        code = plan_check.main([early.STORY, *sections])
        out, err = capfd.readouterr()
        assert not err, err
        return code, out.splitlines(), story

    return run


def test_a_story_that_stands_is_ok(told):
    code, lines, _ = told()
    assert (code, [line for line in lines if not line.startswith("note:")]) == (0, ["ok"])


def test_a_battle_ruled_no_phases_is_ok_as_a_card_alone(told):
    """The page list keeps `phases: true`, as agreed, and battles.yaml has the battle as a card alone."""
    code, lines, story = told(card_alone)
    assert (code, [line for line in lines if not line.startswith("note:")]) == (0, ["ok"])
    # without the ruling the two files disagree, as before
    rulings = story / ".plan" / "rulings.yaml"
    rulings.write_text(rulings.read_text().replace("ruling: no-phases", "ruling: keep-phases"))
    code = plan_check.main([early.STORY])
    assert (
        code == 1
        and plan_check.check(early.STORY)[1]
        and any(BATTLE in problem and "phases" in problem for problem in plan_check.check(early.STORY)[1])
    )


def test_a_fault_of_a_validation_is_printed_under_its_name(told):
    code, lines, _ = told(lambda files: files[".plan/brief.yaml"].update({"max_pages": 7}))
    assert code == 1 and "ok" not in lines
    at = lines.index("brief: 1 fault of the brief")
    assert lines[at + 1] == "  brief.yaml: 7 pages at most, its `max_pages`, and the sections have 8"


def test_a_section_named_gets_its_own_lines_alone(told):
    code, lines, _ = told(late_until, "020")
    assert code == 0 and not [line for line in lines if "the-road" in line]
    code, lines, _ = told(late_until, "010")
    assert code == 1 and "page-list: 1 fault of the page list of the section 010" in lines
    assert "  pages.yaml: an `until` that is not before its `when` for the page `the-road`" in lines


def test_a_line_that_waits_on_an_ask_is_printed_as_waiting(told):
    from tests.test_validation_workflows import ask, no_lakes

    _, _, story = told(no_lakes)
    ask(story, "page-list-020", "P3 lakes-1914", "overseer")
    early.point(story.parent)
    assert plan_check.standing(early.STORY)[0][0] == (
        "page-list: 1 fault of the page list of the section 020, 1 of them waiting on an ask"
    )


def test_a_battle_in_two_sections_is_said_once(told):
    def twice(files):
        files[".plan/010-the-march/battles.yaml"] = [
            *files[".plan/010-the-march/battles.yaml"],
            files[".plan/020-the-battle/battles.yaml"][-1],
        ]

    code, lines, _ = told(twice)
    assert code == 1 and "  battles.yaml: no battle `lakes-1914`, which is a battle of the section 010 too" in lines
    assert not [line for line in lines if line.endswith("is a battle of 010-the-march too")], lines


def test_rests_on_before_the_plan_is_said_once(told):
    def no_plan(files):
        for name in ("map", "text", "battles"):
            files[f".plan/020-the-battle/{name}.yaml"] = None

    code, lines, _ = told(no_plan)
    said = [line for line in lines if "rests_on" in line]
    assert code == 1 and said and all(line.startswith("  pages.yaml: no `rests_on` while") for line in said), lines


def test_a_story_with_a_brief_alone_is_judged(told):
    def brief_alone(files):
        for path in list(files):
            if path.startswith((".plan/0", ".plan/research", "shared/")):
                files[path] = None

    code, lines, _ = told(brief_alone, settle=False)
    assert code in (0, 1) and lines


def drawn_and_left_bare(files):
    """Germany is drawn over the frame of every page of 020, and the page `after` does not list it, between two
    pages that do."""
    ring = [[17.5, 51.5], [22.5, 51.5], [22.5, 56.0], [17.5, 56.0], [17.5, 51.5]]
    files["shared/zones/germany-1914.geojson"] = json.dumps(
        {"type": "Feature", "properties": {}, "geometry": {"type": "Polygon", "coordinates": [ring]}}
    )
    for page in ("the-lakes", "the-end"):
        files[".plan/020-the-battle/map.yaml"][page]["zones"] = ["germany-1914"]


def test_land_left_bare_is_said_once_by_the_rule_that_holds_the_story(told):
    """A story with a map design is held by M7 of the validation `plan`, and the older check, which holds a page
    against its neighbours, says nothing of it: one fault would else be two lines with two remedies. A story with
    no map design has no M7, so it keeps the older check, whatever its name."""
    code, lines, _ = told(drawn_and_left_bare, "020")
    assert code == 1 and not [line for line in lines if "leaves bare" in line], lines
    (said,) = [line for line in lines if "for the page `after`" in line]
    assert "`germany-1914` under `zones`, or under `bare` with the reason" in said

    def no_design(files):
        drawn_and_left_bare(files)
        files[".plan/map-design.yaml"] = None

    code, lines, _ = told(no_design, "020", settle=False)
    (said,) = [line for line in lines if "leaves bare" in line]
    assert code == 1 and "map.yaml: after leaves bare" in said and "land that germany-1914 colours on" in said


def test_a_story_of_the_old_form_gets_no_line_of_the_validations():
    assert plan_check.standing("expedition-of-the-thousand") == (None, 0)
    assert plan_check.standing("no-such-story") == (None, 0)
