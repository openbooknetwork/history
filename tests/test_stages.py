"""The stages of a story's zones are made by rule (story/stages.py): the rule alone on squares, the files a run
writes, the fingerprint of the map keeper's work without them, the maps' check, and the task in the build.

tests/stages_east.json holds, for ww1-east-1914-1916, each page's zones with every hand-made stage put back to the
zone it was a stage of, and the groups of pages the rule gives. They are the map keeper's groups but for one page."""

import json
import math
import shutil
import sys
from pathlib import Path
from types import SimpleNamespace

import pytest
from shapely.geometry import box
from winslow.exceptions import ConstraintRejection

from story import stages
from story.battles import BattlePages
from story.disk import CONTENT
from story.maps import SectionMaps
from story.stages import EARTH, END, START, Stages, flat, outside, stage_id, stages_of
from story.zones import Zones
from test_workflows import load

PRIORITY = {"patch": 0, "other-patch": 0, "state": 5, "neighbour": 4}
FAMILY = {"state": "state", "state-later": "state", "small": "patch", "large": "patch", "east": "other-patch",
          "next": "neighbour"}
# km: a state of 100 by 100, a small and a large patch inside it, a second patch, and a neighbour on its border
SHAPES = {"state": box(0, 0, 100, 100), "state-later": box(0, 0, 100, 100), "small": box(0, 0, 10, 10),
          "large": box(0, 0, 30, 30), "east": box(80, 0, 100, 20), "next": box(100, 0, 200, 100)}


def staged(pages, shapes=SHAPES, family=FAMILY, priority=PRIORITY):
    return stages_of(pages, shapes, priority, family)


def groups(found):
    return sorted((stage["zone"], tuple(stage["cutters"]), tuple(stage["pages"])) for stage in found.values())


def test_a_zone_under_one_patch_keeps_its_id_where_nothing_lies_over_it():
    found = staged({"before": ["state"], "after": ["state", "small"]})
    assert groups(found) == [("state", ("small",), ("after",))]
    assert list(found) == [stage_id("state", ["small"], set())]


def test_each_cut_is_a_stage_and_a_page_with_two_patches_has_its_own():
    found = staged({"a": ["state", "small"], "b": ["state", "east"], "c": ["state", "small", "east"], "d": ["state"]})
    assert groups(found) == [("state", ("east",), ("b",)), ("state", ("east", "small"), ("c",)),
                             ("state", ("small",), ("a",))]


def test_a_zone_cut_the_same_way_on_every_page_has_no_stage():
    assert staged({"a": ["state", "small"], "b": ["state", "small"]}) == {}


def test_a_zone_with_no_page_free_of_a_patch_is_on_no_page_by_its_own_id():
    found = staged({"a": ["state", "small"], "b": ["state", "large"]})
    assert groups(found) == [("state", ("large",), ("b",)), ("state", ("small",), ("a",))]


def test_two_sets_of_cutters_that_leave_the_same_land_are_one_stage():
    # the small patch lies inside the large one: with it or without it the same land is left
    found = staged({"a": ["state", "large"], "b": ["state", "large", "small"], "c": ["state"]})
    assert groups(found) == [("state", ("large",), ("a", "b"))]


def test_a_neighbour_that_shares_a_border_or_a_sliver_cuts_nothing():
    sliver = {**SHAPES, "next": box(99.995, 0, 200, 100)}  # half a km2 over the state
    assert staged({"a": ["state", "next"], "b": ["state"]}) == {}
    assert staged({"a": ["state", "next"], "b": ["state"]}, shapes=sliver) == {}
    over = {**SHAPES, "next": box(99, 0, 200, 100)}
    assert groups(staged({"a": ["state", "next"], "b": ["state"]}, shapes=over)) == [("state", ("next",), ("a",))]


def test_the_same_family_and_an_equal_priority_number_never_cut():
    assert staged({"a": ["state", "state-later"], "b": ["state"]}) == {}
    level = {**PRIORITY, "patch": 5}
    assert staged({"a": ["state", "small"], "b": ["state"]}, priority=level) == {}
    # nor does a family of a higher number: the state cuts it, and not the other way
    assert staged({"a": ["state", "small"], "b": ["state"]}, priority={**PRIORITY, "patch": 9}) == {}


def test_an_id_holds_while_the_cut_holds_and_changes_with_a_cutter():
    one = staged({"before": ["state"], "after": ["state", "small"]})
    more = staged({"before": ["state"], "after": ["state", "small"], "later": ["state", "small"]})
    assert list(one) == list(more) and more[list(more)[0]]["pages"] == ["after", "later"]
    other = staged({"before": ["state"], "after": ["state", "large"]})
    assert list(one) != list(other)
    # six digits that meet an id that stands grow longer
    taken = {stage_id("state", ["small"], set())}
    assert len(stage_id("state", ["small"], taken)) == len(next(iter(taken))) + 1


def test_an_area_is_in_km2_wherever_the_outline_lies():
    for south in (0, 40, 60):
        globe = EARTH ** 2 * math.radians(1) * (math.sin(math.radians(south + 1)) - math.sin(math.radians(south)))
        assert flat(box(30, south, 31, south + 1)).area == pytest.approx(globe, rel=1e-9)
    assert flat(box(30, 0, 31, 1)).area == pytest.approx(12364, rel=1e-3)


def feature(family, west, south, east, north, **more):
    ring = [[west, south], [east, south], [east, north], [west, north], [west, south]]
    return json.dumps({"type": "Feature", "properties": {"family": family, "name": family, **more},
                       "geometry": {"type": "Polygon", "coordinates": [ring]}})


KEEPER = "# the keeper's own entries\nrealm-later: { zone: realm, name: \"Realm\" }\n"


def a_book_of_one_story(story, monkeypatch):
    """The story's own folder of stories is its book. The digest of share-zones lists every zone file of the book,
    and to list those of `content/` took a second each time, for files that no test of the stages changes."""
    monkeypatch.setattr("story.zones.CONTENT", story.parent)


@pytest.fixture
def story(tmp_path):
    """A story the rule holds for: a realm, two patches that lie over it on a page each, and a neighbour."""
    story = tmp_path / "content" / "a-new-story"
    (story / "shared" / "zones" / "front").mkdir(parents=True)
    (story / ".plan" / "010-first").mkdir(parents=True)
    (story / "shared" / "zones" / "realm.geojson").write_text(feature("realm", 30, 30, 40, 40, clip=["Turkey"]))
    # a zone file in a folder of shared/zones/ is read as the engine reads it
    (story / "shared" / "zones" / "front" / "patch-1914.geojson").write_text(feature("held", 30, 30, 31, 31))
    (story / "shared" / "zones" / "patch-1915.geojson").write_text(feature("held", 30, 30, 33, 33))
    (story / "shared" / "zones" / "next.geojson").write_text(feature("next", 40, 30, 50, 40))
    (story / "shared" / "zones.yaml").write_text(KEEPER)
    (story / "story.yaml").write_text(json.dumps({"families": {
        "held": {"priority": 0}, "next": {"priority": 3}, "realm": {"priority": 5, "aliases": ["the-realm"]}}}))
    (story / ".plan" / "010-first" / "map.yaml").write_text(json.dumps({
        "peace": {"zones": ["realm", "next"]}, "landing": {"zones": ["realm", "patch-1914"]},
        "advance": {"zones": ["realm-later", "patch-1915"]}, "front": {"zones": ["realm", "patch-1915"]}}))
    return story


def test_a_run_writes_the_record_and_the_block_and_a_second_run_changes_nothing(story):
    made = Stages(story)
    assert made.stale() and made.settle() == [] and not made.stale()
    record = made.recorded()
    assert sorted((s["zone"], s["cutters"], s["pages"], s.get("clip")) for s in record.values()) == [
        ("realm", ["patch-1914"], ["landing"], ["Turkey"]), ("realm", ["patch-1915"], ["front"], ["Turkey"])]
    text = (story / "shared" / "zones.yaml").read_text()
    assert text.startswith(KEEPER) and outside(text) == KEEPER
    # a stage takes its zone's outline and clip, and its name and family from the zone: no key of the catalogue
    assert [json.loads(line.split(": ", 1)[1]) for line in text.splitlines() if "-cut-" in line] == [
        {"zone": "realm", "clip": ["Turkey"]}] * 2
    before = {f: f.read_bytes() for f in (made.entries_file, made.record)}
    assert made.settle() == [] and {f: f.read_bytes() for f in before} == before
    assert made.of("landing") == {"realm": next(i for i, s in record.items() if s["pages"] == ["landing"])}
    assert made.of("peace") == {}


def test_a_zone_is_read_as_the_engine_finds_it(story):
    """Through an entry that names an entry, with the family an entry on the way gives, by a family's alias, from
    the book's folder, and from a file that names its own id."""
    (story / "shared" / "zones.yaml").write_text(
        KEEPER + "realm-last: { zone: realm-later }\nrebels: { zone: realm, family: held }\n")
    book = story.parent / "shared" / "zones" / "old-patch"
    book.mkdir(parents=True)
    (book / "zone.geojson").write_text(feature("held", 38, 38, 40, 40))
    (story / "shared" / "zones" / "030-anything.geojson").write_text(feature("the-realm", 30, 30, 40, 40, id="aka"))
    (story / ".plan" / "010-first" / "map.yaml").write_text(json.dumps({
        "one": {"zones": ["realm-last", "patch-1914"]}, "two": {"zones": ["realm-last", "old-patch"]},
        "three": {"zones": ["aka", "rebels"]}, "four": {"zones": ["aka"]}}))
    made = Stages(story)
    assert made.settle() == []
    assert sorted((s["zone"], s["cutters"], s["pages"]) for s in made.recorded().values()) == [
        ("aka", ["rebels"], ["three"]),  # the entry's own family cuts, though its outline is the realm's
        ("realm-last", ["old-patch"], ["two"]), ("realm-last", ["patch-1914"], ["one"])]
    # the stage of a zone that has no file takes that zone's outline through its entries, and no clip of another
    assert [line for line in made.entries_file.read_text().splitlines() if line.startswith("realm-last-cut")] == [
        f'{ident}: {{"zone": "realm-last"}}' for ident in sorted(i for i in made.recorded() if "last" in i)]


def test_the_block_is_found_by_its_lines_and_put_back_where_a_hand_changed_it(story):
    made = Stages(story)
    made.settle()
    text = made.entries_file.read_text()
    # share-zones and `harita zones --share` append at the end of the file, after the block
    made.entries_file.write_text(text + 'realm-1920: {"zone": "realm", "name": "Realm"}\n')
    # an entry no page lists moves no stage: the stages stand, the block is found where it is
    assert not made.stale() and made.settle() == [] and not made.stale()
    # a run writes the block at the end again, and the keeper's lines are as they were, in their order
    assert outside(made.entries_file.read_text()) == KEEPER + 'realm-1920: {"zone": "realm", "name": "Realm"}\n'
    assert made.entries_file.read_text().endswith(f"{END}\n")
    stage = next(iter(made.recorded()))
    made.entries_file.write_text(made.entries_file.read_text().replace(f"{stage}:", f"{stage}-mine:"))
    assert made.stale() and made.settle() == [] and not made.stale()
    assert "-mine" not in made.entries_file.read_text() and "realm-1920" in made.entries_file.read_text()
    # a block that lost its last line: its entries go by their ids, and the block is written anew, once
    made.entries_file.write_text(made.entries_file.read_text().replace(f"{END}\n", ""))
    assert made.stale() and made.settle() == [] and not made.stale()
    after = made.entries_file.read_text()
    assert after.count(START) == 1 and after.count(END) == 1 and after.count("-cut-") == 2 and "realm-1920" in after


def test_a_changed_plan_or_outline_makes_the_stages_stale_and_a_stage_that_ends_leaves_no_block(story):
    made = Stages(story)
    made.settle()
    (story / "shared" / "zones" / "patch-1915.geojson").write_text(feature("held", 30, 30, 34, 34))
    # a patch that grew moves no page to another stage: the stages stand, and no page generator is woken
    record = made.record.read_bytes()
    assert not made.stale() and made.settle() == [] and made.record.read_bytes() == record
    plan = story / ".plan" / "010-first" / "map.yaml"
    plan.write_text(json.dumps({"peace": {"zones": ["realm", "next"]}}))
    assert made.stale() and made.settle() == [] and made.recorded() == {}
    assert made.entries_file.read_text() == KEEPER


@pytest.mark.parametrize("end", ["\n\n\n", "", "\n"])
def test_a_run_leaves_nothing_stale_however_the_keepers_file_ends(story, end, monkeypatch, tmp_path):
    monkeypatch.setattr("story.changes.SNAPSHOTS", tmp_path / "snapshots")
    a_book_of_one_story(story, monkeypatch)
    (story / "shared" / "zones.yaml").write_text(KEEPER.rstrip("\n") + end)
    made, zones = Stages(story), Zones(story)
    alike, fingerprint = zones.alike_inputs(), zones.fingerprint()
    assert made.settle() == [] and not made.stale() and START in made.entries_file.read_text()
    # nor is the report of share-zones thrown away, or the audit of the zones opened
    assert zones.alike_inputs() == alike and zones.fingerprint() == fingerprint


def test_only_what_the_rule_reads_makes_the_stages_stale(story):
    made = Stages(story)
    made.settle()
    marks = made.checked.read_text()
    data = json.loads((story / "story.yaml").read_text())
    (story / "story.yaml").write_text(json.dumps({**data, "cover": "an-image", "draft": True}))
    book = story.parent / "shared" / "zones" / "another-story-s"
    book.mkdir(parents=True)
    (book / "zone.geojson").write_text(feature("held", 0, 0, 1, 1))
    (story / "shared" / "zones" / "unlisted.geojson").write_text(feature("held", 30, 30, 39, 39))
    assert not made.stale() and made.checked.read_text() == marks
    data["families"]["held"]["priority"] = 9
    (story / "story.yaml").write_text(json.dumps(data))
    assert made.stale() and made.settle() == [] and made.recorded() == {}


def test_a_new_checkout_has_no_digest_and_stages_that_stand_get_theirs(story):
    made = Stages(story)
    made.settle()
    made.checked.unlink()
    assert made.stale() == [] and made.checked.is_file()


def test_a_record_a_hand_changed_is_stale_and_a_run_puts_it_back(story):
    made = Stages(story)
    made.settle()
    right = made.record.read_text()
    made.record.write_text(right.replace('"landing"', '"peace"'))
    assert made.stale() and made.settle() == [] and made.record.read_text() == right and not made.stale()


def test_a_block_that_stands_twice_is_one_block_after_a_run(story):
    made = Stages(story)
    made.settle()
    _, inside = stages.split(made.entries_file.read_text())
    made.entries_file.write_text(made.entries_file.read_text() + "".join(f"{line}\n" for line in inside))
    assert made.stale() and made.settle() == [] and not made.stale()
    assert made.entries_file.read_text().count("-cut-") == 2 and outside(made.entries_file.read_text()) == KEEPER


def test_a_border_two_zones_share_is_no_overlap_though_their_points_differ(tmp_path):
    """One slanted line of a degree, drawn with a middle point by one zone and without it by the other: the same
    line in degrees, as the engine reads it, and 9 km2 apart on the projection."""
    story = tmp_path / "content" / "a-new-story"
    (story / "shared" / "zones").mkdir(parents=True)
    (story / ".plan" / "010-first").mkdir(parents=True)
    def zone(family, ring):
        return json.dumps({"type": "Feature", "properties": {"family": family},
                           "geometry": {"type": "Polygon", "coordinates": [ring]}})
    (story / "shared" / "zones" / "west.geojson").write_text(
        zone("realm", [[30, 40], [31, 41], [30, 41], [30, 40]]))
    (story / "shared" / "zones" / "east.geojson").write_text(
        zone("held", [[30, 40], [31, 40], [31, 41], [30.5, 40.5], [30, 40]]))
    (story / "story.yaml").write_text(json.dumps({"families": {"held": {"priority": 0}, "realm": {"priority": 5}}}))
    (story / ".plan" / "010-first" / "map.yaml").write_text(json.dumps({
        "both": {"zones": ["west", "east"]}, "alone": {"zones": ["west"]}}))
    assert Stages(story).compute() == {}


def test_a_story_with_no_stage_gets_no_block_and_its_file_is_not_written(story):
    (story / ".plan" / "010-first" / "map.yaml").write_text(json.dumps({"peace": {"zones": ["realm", "next"]}}))
    odd = "realm-later: { zone: realm }\n\n\n"  # as a hand left it: not one byte of it changes
    (story / "shared" / "zones.yaml").write_text(odd)
    assert Stages(story).settle() == [] and (story / "shared" / "zones.yaml").read_text() == odd
    assert not Stages(story).stale()


def test_a_zone_of_a_plan_with_no_outline_stops_the_rule_by_its_name(story):
    (story / ".plan" / "010-first" / "map.yaml").write_text(json.dumps({"peace": {"zones": ["realm", "nowhere"]}}))
    (story / "shared" / "zones" / "next.geojson").write_text("{}")
    lacks = Stages(story).settle()
    assert len(lacks) == 1 and "`nowhere`" in lacks[0] and Stages(story).stale()
    assert not (story / ".plan" / "stages.yaml").exists()


def test_a_story_built_before_the_rule_gets_nothing(story, monkeypatch):
    monkeypatch.setattr(stages, "BEFORE_STAGES", ("a-new-story",))
    made = Stages(story)
    assert not made.ruled and made.stale() == [] and made.settle() == [] and made.of("landing") == {}
    assert (story / "shared" / "zones.yaml").read_text() == KEEPER and not made.record.exists()


def test_every_story_with_a_plan_today_is_before_the_rule_or_staged_by_it():
    """A story the rule staged has its record, and is never listed as one built before the rule."""
    planned = {folder.name for folder in CONTENT.iterdir() if (folder / ".plan").is_dir()}
    staged = {name for name in planned if (CONTENT / name / ".plan" / "stages.yaml").is_file()}
    assert planned - staged <= set(stages.BEFORE_STAGES) and not staged & set(stages.BEFORE_STAGES)


def test_the_stages_are_no_part_of_the_map_keepers_fingerprint(story, monkeypatch, tmp_path):
    monkeypatch.setattr("story.changes.SNAPSHOTS", tmp_path / "snapshots")
    a_book_of_one_story(story, monkeypatch)
    zones = Zones(story)
    before, alike = zones.fingerprint(), zones.alike_inputs()
    Stages(story).settle()
    assert START in zones.entries_file.read_text()
    assert zones.fingerprint() == before and zones.alike_inputs() == alike
    # the keeper's own entry is its work still
    zones.entries_file.write_text(zones.entries_file.read_text().replace('name: "Realm"', 'name: "The Realm"'))
    assert zones.fingerprint() != before and zones.alike_inputs() != alike


def test_a_story_before_the_rule_keeps_the_fingerprint_of_its_file_whole(story, monkeypatch, tmp_path):
    monkeypatch.setattr("story.changes.SNAPSHOTS", tmp_path / "snapshots")
    ruled = Zones(story).fingerprint()
    monkeypatch.setattr(stages, "BEFORE_STAGES", ("a-new-story",))
    whole = Zones(story).fingerprint()
    (story / "shared" / "zones.yaml").write_text(KEEPER + "# a comment\n")
    assert whole != ruled and Zones(story).fingerprint() != whole


def section(story):
    """The section of the story's four pages, each with a folder and the zones of its plan."""
    pages = [{"id": page} for page in ("peace", "landing", "advance", "front")]
    plan = json.loads((story / ".plan" / "010-first" / "map.yaml").read_text())
    for n, page in enumerate(pages):
        folder = story / "pages" / "010-first" / f"{n:03}-{page['id']}"
        (folder / "routes").mkdir(parents=True)
        (folder / "page.yaml").write_text(json.dumps({
            "title": "t", "date": "d", "when": "1914", "bbox": [30, 30, 40, 40], "sources": ["s"],
            "zones": plan[page["id"]]["zones"]}))
    return SectionMaps(story, SimpleNamespace(number="010", name="first", pages=pages,
                                              folder=story / ".plan" / "010-first"))


def test_the_maps_check_holds_a_page_to_its_stage_letter_for_letter(story):
    maps = section(story)
    plan = json.loads((story / ".plan" / "010-first" / "map.yaml").read_text())
    lacks = lambda page: maps.page_lacks({"id": page}, plan[page], {})
    assert all(lacks(page) == [] for page in plan)  # no record yet: the plan's ids
    Stages(story).settle()
    stage = Stages(story).of("landing")["realm"]
    assert lacks("landing") == [f"the `zones` of map.yaml, with `{stage}` for `realm`, as .plan/stages.yaml gives"]
    assert lacks("peace") == [] and lacks("advance") == []
    page = next((story / "pages" / "010-first").glob("*-landing")) / "page.yaml"
    page.write_text(page.read_text().replace('"realm"', f'"{stage}"'))
    assert lacks("landing") == []
    # a stage on a page the record does not give it is refused as any wrong zone is
    page = next((story / "pages" / "010-first").glob("*-peace")) / "page.yaml"
    page.write_text(page.read_text().replace('"realm"', f'"{stage}"'))
    assert lacks("peace") == ["the `zones` of map.yaml"]


def battle(story, zones):
    """The phase page of a battle whose own page is `landing`, with these zones."""
    maps = section(story)
    (story / ".plan" / "010-first" / "battles.yaml").write_text(json.dumps([{"id": "the-battle", "page": "landing"}]))
    folder = story / "pages" / "010-first" / "011-landing-the-assault"
    (folder / "text").mkdir(parents=True)
    (folder / "page.yaml").write_text(json.dumps({"zones": zones, "emblem": {"kind": "battle-plan", "units": [{}]}}))
    (folder / "text" / "en.md").write_text("The assault.")
    (story / ".plans").mkdir()
    (story / ".plans" / "the-battle.mjs").write_text("")
    maps.list.pages.append({"id": "landing-the-assault", "phase_of": "the-battle"})
    return BattlePages(story, maps.list, "the-battle")


def test_a_phase_page_lists_no_zone_that_its_battles_page_does_not(story, monkeypatch):
    """The engine pairs the zones of every page, and the rule reads the pages of map.yaml alone."""
    assert battle(story, []).lacks() == [] and battle_again(story, ["realm", "patch-1914"]).lacks() == []
    assert battle_again(story, ["realm", "patch-1915"]).lacks() == [
        "the phase page `landing-the-assault`: no zone but those of the battle's page `landing`, not `patch-1915`"]
    monkeypatch.setattr(stages, "BEFORE_STAGES", ("a-new-story",))
    assert battle_again(story, ["realm", "patch-1915"]).lacks() == []  # a story before the rule is held to nothing new


def test_a_phase_page_is_built_on_its_day_of_the_plan(story):
    pages = battle(story, [])
    pages.list.pages[-1]["when"] = "1915-04-25"
    file = story / "pages" / "010-first" / "011-landing-the-assault" / "page.yaml"
    built = json.loads(file.read_text())
    for when, lacks in (("1915-04-25", []), ("1915-04-26", [
            "the phase page `landing-the-assault`: the `when` of pages.yaml, 1915-04-25"])):
        file.write_text(json.dumps({**built, "when": when}))
        assert pages.lacks() == lacks


def battle_again(story, zones):
    shutil.rmtree(story / "pages")
    shutil.rmtree(story / ".plans")
    return battle(story, zones)


def test_the_gate_of_the_stages_blocks_while_they_are_stale_and_never_a_story_before_the_rule(story, monkeypatch):
    from workflows.build.constraints import StagedByRule, ZonesStaged
    task = SimpleNamespace(story=story)
    with pytest.raises(ConstraintRejection, match="the stages wait for stage-zones"):
        ZonesStaged(None).apply(task)
    Stages(story).settle()
    assert ZonesStaged(None).apply(task) is True and StagedByRule(None).apply(task) is True
    (story / ".plan" / "010-first" / "map.yaml").write_text(json.dumps({"peace": {"zones": ["realm", "patch-1915"]},
                                                                        "front": {"zones": ["realm"]}}))
    with pytest.raises(ConstraintRejection):
        ZonesStaged(None).apply(task)
    monkeypatch.setattr(stages, "BEFORE_STAGES", ("a-new-story",))
    assert ZonesStaged(None).apply(task) is True
    with pytest.raises(ConstraintRejection, match="before the rule"):
        StagedByRule(None).apply(task)


def test_the_task_fails_its_check_until_its_run_and_asks_the_keeper_for_a_zone_it_cannot_read(story, monkeypatch):
    """The check and the run as Winslow calls them: False sends Winslow to the run, and the check after it passes."""
    from workflows.build.tasks.map_keeper.tasks import StageZones

    unread, blocked = [], []
    monkeypatch.setattr(Zones, "loads", lambda self: list(unread))  # the engine's check of the zones, tested apart

    def task():
        asked = []
        one = SimpleNamespace(story=story, block_if=lambda lines, message: lines and blocked.append(message),
                              require_action=lambda message, context=None: asked.append((message, context)))
        one.problems = StageZones.problems.fget(one)  # what Winslow reads once for a pass
        return one, asked

    one, asked = task()
    assert StageZones.check(one) is False and not asked
    StageZones.run(one)
    one, asked = task()
    assert StageZones.check(one) is True and not asked and not blocked
    # stages that stand on zones the build would not read: a block and no ask, since draw-zones asks its agent
    unread.append("zones that load as the build reads them, not shared/zones.yaml: clip country \"Persia\"")
    assert StageZones.check(one) is True and not asked
    assert blocked == [f"the zones do not load as the build reads them: {unread[0]}"]
    unread.clear()
    (story / ".plan" / "010-first" / "map.yaml").write_text(json.dumps({"peace": {"zones": ["realm", "nowhere"]}}))
    one, asked = task()
    assert StageZones.check(one) is True and len(asked) == 1
    assert "1 zones the rule cannot read" in asked[0][0] and "`nowhere`" in asked[0][1]["lacks"][0]


EAST = CONTENT / "ww1-east-1914-1916"


@pytest.mark.skipif(not EAST.is_dir(), reason="ww1-east-1914-1916 is not in content/")
def test_the_rule_gives_the_stages_a_map_keeper_made_by_hand(tmp_path):
    """The outlines of ww1-east-1914-1916 with each page's zones as its plan listed them before any stage, and the
    groups its map keeper made by hand. One page differs from the keeper's: `bug-and-narew` stood on a stage whose
    cut no zone of the page makes, outside its frame, and the rule leaves it on the zone itself."""
    data = json.loads((Path(__file__).parent / "stages_east.json").read_text())
    story = tmp_path / "content" / "east"
    (story / "shared").mkdir(parents=True)
    (story / ".plan" / "010-all").mkdir(parents=True)
    shutil.copytree(EAST / "shared" / "zones", story / "shared" / "zones")
    shutil.copy(EAST / "story.yaml", story)
    plan = {page: {"zones": zones} for page, zones in data["pages"].items()}
    (story / ".plan" / "010-all" / "map.yaml").write_text(json.dumps(plan))
    found, shown = Stages(story).compute(), {}
    for page, zones in data["pages"].items():
        for zone in zones:
            stage = next((i for i, s in found.items() if s["zone"] == zone and page in s["pages"]), zone)
            shown.setdefault(zone, {}).setdefault(stage, []).append(page)
    assert {z: sorted(sorted(g) for g in of.values()) for z, of in shown.items() if len(of) > 1} == data["groups"]
    assert len(found) == 18


OLD = "expedition-of-the-thousand"


@pytest.mark.skipif(not (CONTENT / OLD).is_dir(), reason=f"{OLD} is not in content/")
def test_the_task_comes_after_share_zones_and_the_maps_wait_for_it(monkeypatch):
    monkeypatch.setattr(stages, "BEFORE_STAGES", ())
    tasks = load("build", OLD, monkeypatch).tasks
    task = next(t for t in tasks if t.get_name() == "stage-zones")
    assert task._check_eligibility() and {d.get_name() for d in task.dependent_tasks} == {"share-zones"}
    maps = [t for t in tasks if t.get_name() == "draw-maps"]
    assert maps and all("stage-zones" in {d.get_name() for d in t.dependent_tasks} for t in maps)
    module = sys.modules[type(maps[0]).__module__]
    assert module.ZonesStaged in type(maps[0]).checkability_constraints
    # the audits of the zones read the keeper's work, which the stages are no part of
    for name in ("audit-zones", "audit-story"):
        audit = next(t for t in tasks if t.get_name() == name)
        assert "stage-zones" not in {d.get_name() for d in audit.dependent_tasks}


@pytest.mark.skipif(not (CONTENT / OLD).is_dir(), reason=f"{OLD} is not in content/")
def test_a_story_built_before_the_rule_skips_the_task_and_its_maps_do_not_wait(monkeypatch):
    tasks = load("build", OLD, monkeypatch).tasks
    task = next(t for t in tasks if t.get_name() == "stage-zones")
    assert not task._check_eligibility()
    maps = next(t for t in tasks if t.get_name() == "draw-maps")
    assert "stage-zones" not in {d.get_name() for d in maps.dependent_tasks if d._check_eligibility()}
    assert Stages(CONTENT / OLD).stale() == []
