"""story.tools.events_index on the small collection of tests/a_collection.py, and the needs of the maps in a brief."""

import pytest

from story import collection
from story.tools import events_index
from tests import a_collection as made


@pytest.fixture
def plans(tmp_path, monkeypatch):
    monkeypatch.setattr(collection, "PLANS", tmp_path)
    return tmp_path


def test_each_event_has_a_line_with_its_days_and_its_owner(plans, capsys):
    def leave_out(files):
        east = files["stories.yaml"]["stories"][1]
        east["owns"] = [one for one in east["owns"] if one["event"] not in ("truce-1915", "lakes-1914")]
        files["stories.yaml"]["left_out"] = [{"event": "truce-1915", "reason": "Too small."}]
    made.build(plans, leave_out, made=False)
    assert events_index.main([made.NAME]) == 0
    said = capsys.readouterr().out.splitlines()
    assert "river-1914 | River | Place of river-1914 | 1914-08-05 to 1914-08-12 | battle | the-west" in said
    assert "town-1914 | Town | Place of town-1914 | 1914-09-01 | battle | the-west" in said
    assert next(line for line in said if line.startswith("truce-1915")).endswith("| politics | left out")
    assert next(line for line in said if line.startswith("lakes-1914")).endswith("| no owner")
    assert len(said) == 8  # six events under two parts


def test_one_part_alone_and_before_the_stories_are_written(plans, capsys):
    folder = made.build(plans, made=False)
    (folder / "stories.yaml").unlink()
    assert events_index.main([made.NAME, "east"]) == 0
    said = capsys.readouterr().out.splitlines()
    assert said[0] == "# east" and len(said) == 4 and all(line.endswith("| no owner") for line in said[1:])


def test_a_list_that_is_not_whole_is_named(plans, capsys):
    made.build(plans, lambda files: files["events/west.yaml"]["events"][0].pop("place"), made=False)
    assert events_index.main([made.NAME]) == 0
    said = capsys.readouterr().out
    assert "border-1914" not in said and "town-1914" in said
    assert "events/west.yaml is not written, or not whole" in said and "events/east.yaml is" not in said


def test_a_collection_or_a_part_that_is_not_there(plans, capsys):
    made.build(plans, made=False)
    assert events_index.main(["no-such"]) == events_index.main([made.NAME, "north"]) == 2
    assert "west, east" in capsys.readouterr().err


def test_a_brief_says_what_its_maps_need_drawn(plans):
    need = "Ski troops, for the battle of the lakes."

    def draws(files):
        files["stories/the-west/draft.yaml"]["drawing"] = [need]
    plan = collection.Collection(made.build(plans, draws))
    assert not plan.draft("the-west").faults
    assert f"## What the maps need drawn\n\n- {need}" in plan.brief("the-west")[0]
    assert "maps need" not in plan.brief("the-east")[0]
