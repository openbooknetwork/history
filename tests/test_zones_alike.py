"""The task share-zones settles each zone that is like a zone of another story, with no agent."""

import json
import subprocess

from story import zones
from story.zones import Zones, pairs_of

TRIED = Zones.tried  # the real one, which a story of these tests replaces

def pair(a, b, overlap=1.0, km=0, drawing=False, rings=(1, 1)):
    return {"zones": [a, b], "families": ["f", "f"], "overlap": overlap, "same_land": overlap >= 0.98,
            "same_drawing": drawing, "rings": list(rings), "gap_km": km, "gap_at": None, "redrawn": False}


PAIRS = [pair("a-story/rome-238", "b-story/rome-240", km=1), pair("shared/venice-1503", "a-story/venice-1520", 0.98),
         pair("shared/spain-1504", "a-story/spain-1520", drawing=True),
         pair("b-story/spain-1504", "a-story/spain-1530", km=338), pair("b-story/x-1", "c-story/x-2")]
REPORT = json.dumps({"pairs": PAIRS, "kept": [], "stale": []})


def test_the_pairs_of_a_story_are_read_with_what_makes_them_one_outline():
    pairs = pairs_of("a-story", json.loads(REPORT))
    assert [p["zones"][0] for p in pairs] == ["a-story/rome-238", "shared/venice-1503", "shared/spain-1504", "b-story/spain-1504"]
    assert [p["same"] for p in pairs] == [True, False, True, False]
    assert pairs_of("d-story", json.loads(REPORT)) == []
    # the same land with another count of holes is not one outline: the gap is measured on the outer outlines
    holed = {"pairs": [pair("a-story/venice", "b-story/venice", rings=(2, 1))]}
    assert [p["same"] for p in pairs_of("a-story", holed)] == [False]


def story_at(tmp_path, monkeypatch, reports):
    story = tmp_path / "content" / "a-story"
    (story / ".plan").mkdir(parents=True)
    (story / "shared" / "zones").mkdir(parents=True)
    for ident in ("rome-238", "venice-1520", "spain-1520", "spain-1530"):
        (story / "shared" / "zones" / f"{ident}.geojson").write_text(
            json.dumps({"type": "Feature", "properties": {"family": "f", "name": ident}, "geometry": None}))
    monkeypatch.setattr(zones, "ROOT", tmp_path)
    monkeypatch.setattr(zones, "BOOK", tmp_path / "content" / "shared" / "zones")
    monkeypatch.setattr(zones, "CONTENT", tmp_path / "content")
    runs = []

    def run(command, **_):
        runs.append(command[2:])
        # the report is asked for the story's zones alone, which leaves the rest of the book unmeasured
        said = reports.pop(0) if command[2:] == ["--json", "--story", "a-story"] else ""
        return subprocess.CompletedProcess(command, 0, said, "")

    monkeypatch.setattr(zones.subprocess, "run", run)
    # the build that tries an outline is its own test: here every outline builds
    monkeypatch.setattr(Zones, "tried", lambda self, wanted: (wanted, {}, None))
    return story, runs


def test_a_pair_that_stands_is_lacking_and_the_report_runs_once_for_the_same_zones(tmp_path, monkeypatch):
    story, runs = story_at(tmp_path, monkeypatch, [REPORT])
    lacks = Zones(story).alike()
    assert len(lacks) == 4 and "a-story/rome-238 ~ b-story/rome-240" in lacks[0]
    assert Zones(story).alike() == lacks and len(runs) == 1


def test_one_outline_is_shared_and_the_rest_is_kept_apart(tmp_path, monkeypatch):
    after = json.dumps({"pairs": [PAIRS[1], PAIRS[3]], "kept": [], "stale": []})
    story, runs = story_at(tmp_path, monkeypatch, [REPORT, after])
    did, failed = Zones(story).settle()
    assert not failed
    assert ["--share", "b-story/rome-240", "--replace", "a-story/rome-238"] in runs
    # a zone of the book is taken by an entry, and the story's file goes
    entries = (story / "shared" / "zones.yaml").read_text()
    assert 'spain-1520: {"zone": "spain-1504"' in entries and not (story / "shared" / "zones" / "spain-1520.geojson").exists()
    apart = [r for r in runs if r[:1] == ["--apart"]]
    assert [r[1:3] for r in apart] == [["shared/venice-1503", "a-story/venice-1520"], ["b-story/spain-1504", "a-story/spain-1530"]]
    assert "338 km apart" in apart[1][4] and len(did) == 4


def test_a_zone_that_is_a_file_and_an_entry_is_named(tmp_path, monkeypatch):
    story, _ = story_at(tmp_path, monkeypatch, [])
    (story / "shared" / "zones.yaml").write_text('rome-238: {"zone": "rome-240"}\n')
    assert Zones(story).twice() == ["rome-238"]


def test_a_report_that_does_not_read_is_no_report_of_no_pairs(tmp_path, monkeypatch):
    story, _ = story_at(tmp_path, monkeypatch, ["1 pair, see x\n"])
    assert "does not read" in Zones(story).alike()[0]


def test_a_failure_holds_only_while_the_zones_stand_as_the_run_left_them(tmp_path, monkeypatch):
    story, runs = story_at(tmp_path, monkeypatch, [REPORT])
    real = zones.subprocess.run

    def run(command, **kw):
        done = real(command, **kw)
        return subprocess.CompletedProcess(command, 1, "", "a shared zone is named rome-240 already") if "--share" in command else done

    monkeypatch.setattr(zones.subprocess, "run", run)
    did, failed = Zones(story).settle()
    assert failed and "rome-240 already" in failed[0] and not any("--apart" in r for r in runs)
    assert Zones(story).failed() == failed
    (story / "shared" / "zones" / "rome-238.geojson").write_text("{}")
    assert Zones(story).failed() == []


def test_a_share_the_engine_refuses_is_tried_the_other_way(tmp_path, monkeypatch):
    left = json.dumps({"pairs": [], "kept": [], "stale": []})
    story, runs = story_at(tmp_path, monkeypatch, [json.dumps({"pairs": [PAIRS[0]], "kept": [], "stale": []}), left])
    real = zones.subprocess.run

    def run(command, **kw):
        done = real(command, **kw)
        refused = command[2:4] == ["--share", "b-story/rome-240"]
        return subprocess.CompletedProcess(command, 1, "", "a shared zone is named rome-240 already") if refused else done

    monkeypatch.setattr(zones.subprocess, "run", run)
    did, failed = Zones(story).settle()
    assert not failed and ["--share", "a-story/rome-238", "--replace", "b-story/rome-240"] in runs


def test_the_entry_a_taken_zone_gets_reads_back_and_its_file_goes_with_a_second_copy(tmp_path, monkeypatch):
    import yaml
    story, _ = story_at(tmp_path, monkeypatch, [])
    (story / "shared" / "zones.yaml").write_text("old: { zone: older }")
    assert Zones(story).take("spain-1520", "spain-1504") is None
    read = yaml.safe_load((story / "shared" / "zones.yaml").read_text())
    assert read["old"] == {"zone": "older"} and read["spain-1520"] == {"zone": "spain-1504", "name": "spain-1520", "family": "f"}
    # a file left beside an entry is removed by the run, which the constraint NoZoneTwice would refuse
    (story / "shared" / "zones" / "spain-1520.geojson").write_text("{}")
    monkeypatch.setattr(Zones, "settled", lambda self: ([], []))
    Zones(story).settle()
    assert Zones(story).twice() == []


def with_other_story(tmp_path, story):
    other = tmp_path / "content" / "b-story" / "shared" / "zones"
    other.mkdir(parents=True)
    (other / "rome-240.geojson").write_text(json.dumps({"type": "Feature", "properties": {}, "geometry": {"type": "Point"}}))
    return [p for p in pairs_of("a-story", json.loads(REPORT)) if p["zones"] == ["a-story/rome-238", "b-story/rome-240"]]


def test_an_outline_is_tried_in_a_build_with_the_other_drawing_and_every_file_is_put_back(tmp_path, monkeypatch):
    story, _ = story_at(tmp_path, monkeypatch, [])
    wanted, file = with_other_story(tmp_path, story), story / "shared" / "zones" / "rome-238.geojson"
    before, seen = file.read_text(), []
    monkeypatch.setattr(Zones, "builds", lambda self: seen.append(json.loads(file.read_text())["geometry"]))
    kept, refused, problem = TRIED(Zones(story), wanted)
    assert kept == wanted and not refused and not problem
    assert seen == [{"type": "Point"}] and file.read_text() == before


def test_an_outline_the_build_refuses_goes_back_and_the_pair_is_kept_apart(tmp_path, monkeypatch):
    left = json.dumps({"pairs": [PAIRS[0]], "kept": [], "stale": []})
    story, runs = story_at(tmp_path, monkeypatch, [left, left])
    with_other_story(tmp_path, story)
    monkeypatch.setattr(Zones, "tried", TRIED)
    answers = [("moldavia-1520", "rome-238"), None]
    monkeypatch.setattr(Zones, "builds", lambda self: answers.pop(0) if answers else None)
    did, failed = Zones(story).settle()
    assert not failed and not any(r[:1] == ["--share"] for r in runs)
    apart = [r for r in runs if r[:1] == ["--apart"]]
    assert len(apart) == 1 and "moldavia-1520 and rome-238 overlapping" in apart[0][4]
    assert (story / "shared" / "zones" / "rome-238.geojson").is_file()
