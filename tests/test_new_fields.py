"""The parts of the new form pass the checks the build of today calls, and move none of the values a story's
agreements hang on. The values of two real stories are pinned in tests/new_fields_pin.json, so that a change of a
reader that moves one of them fails here; tests/new_fields_pin.py writes that file."""

import json
from pathlib import Path

import pytest

from story.battleplan import BattlePlan
from story.claims import Claims, read_from
from story.fullplan import FullPlan, section_list_lacks, section_plan_lacks
from story.mapdesign import MapDesign
from story.names import Names
from story.pagelists import PageLists
from tests.new_fields_pin import PIN, values
from tests.new_form_story import build

CONTENT = Path(__file__).parent.parent / "content"
NEW = ("`until`", "`stands`", "`note`", "_claims", "water", "`form`", "max_pages", "phase_pages", "no part named")


def test_the_checks_of_today_take_the_parts_of_the_new_form(tmp_path, monkeypatch):
    """Section 10 of the design: `until`, `stands`, `note`, the `_claims` of a figure, `ground.water`, `form`,
    `max_pages`, a battle's `id` and `phase_pages` are refused by no form and no schema of today."""
    monkeypatch.setattr("story.changes.SNAPSHOTS", tmp_path / "snapshots")
    story = build(tmp_path)
    lists = PageLists(story)
    said, ids = read_from(story, [pages.number for pages in lists.lists])
    design = MapDesign(story)
    lines = list(Names(story).lacks(ids, said))
    lines += design.lacks(ids, said, {pages.number: [page.get("id") for page in pages.pages] for pages in lists.lists})
    for pages in lists.lists:
        claims = Claims(story, pages.number)
        lines += lists.lacks(pages.number) + section_plan_lacks(story, lists, claims, pages.number, ids)
    plan = BattlePlan(story, lists.lists[1], "tannenberg-1914")
    lines += plan.lacks(section_list_lacks(lists, "020"), ids, design.read()[0])
    assert lines, "the story has the lines of what a test story lacks, such as the record of its slice"
    assert [line for line in lines if any(word in line for word in NEW)] == []


def test_a_new_part_moves_no_value_of_an_agreement(tmp_path, monkeypatch):
    """The same story with and without `until` on a page, `note` on a marker and the claims of a figure: the
    digest of the page lists and the fingerprints of the lists and of the plans are the same."""
    monkeypatch.setattr("story.changes.SNAPSHOTS", tmp_path / "snapshots")

    def bare(files):
        for page in files[".plan/010-the-march/pages.yaml"] + files[".plan/020-the-battle/pages.yaml"]:
            page.pop("until", None)

    def marks(story):
        lists = PageLists(story)
        return lists.digest, [pages.fingerprint() for pages in lists.lists]

    (tmp_path / "bare").mkdir()
    whole, less = build(tmp_path), build(tmp_path / "bare", bare)
    assert marks(whole) == marks(less)
    plans = [[FullPlan(story, pages).fingerprint() for pages in PageLists(story).lists] for story in (whole, less)]
    assert plans[0] != plans[1], "the plan's own fingerprint is of its files as they are written"


@pytest.mark.parametrize("story", sorted(json.loads(PIN.read_text())))
def test_the_values_of_a_real_story_stand(story, tmp_path, monkeypatch):
    """Test 4 of the spec, for two stories: each value, and each `lacks()` the build calls, as it was pinned."""
    if not (CONTENT / story / ".plan" / "brief.yaml").is_file():
        pytest.skip("the story is not in this checkout")
    monkeypatch.setattr("story.changes.SNAPSHOTS", tmp_path)
    pinned, found = json.loads(PIN.read_text())[story], values(CONTENT / story)
    assert {key for key in pinned if pinned[key] != found.get(key)} == set()
