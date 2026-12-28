"""story/savedzones.py, the one reader of the zones a build saved, and the three tools that read through it.

tests/expected/savedzones/ holds one made-up story's zones twice: `zones.json`, each zone in full, as harita 0.20.3
wrote it, and `zones.topo.json`, the same zones as `encode` of harita's src/zonefile.mjs writes them: edges shared in
both directions, rings turned from their start, holes, a zone of many pieces, and two zones kept in full."""

import json
import os
import shutil
from pathlib import Path

import pytest

from story.savedzones import BrokenZones, saved_zones
from story.tools import zone_gaps
from story.validators import plan_check, points
from story.validators.plan_zones import bare_land

FORMS = Path(__file__).resolve().parent / "expected" / "savedzones"
OLD, NEW = "zones.json", "zones.topo.json"


def folder(cache, story="made-up"):
    """The folder of a story's saved zones, made."""
    made = cache / "stories" / story
    made.mkdir(parents=True, exist_ok=True)
    return made


def text(value):
    """A value as JSON text, which holds the order of its keys too."""
    return json.dumps(value)


@pytest.mark.parametrize("name", [OLD, NEW])
def test_both_forms_give_the_zones_in_full(tmp_path, name):
    shutil.copy(FORMS / name, folder(tmp_path))
    file, saved = saved_zones(tmp_path, "content/group/made-up")
    assert file == str(tmp_path / "stories" / "made-up" / name)
    assert text(saved) == text(json.loads((FORMS / OLD).read_text()))


def test_the_new_file_holds_arcs(tmp_path):
    """The pair above tests something: most zones stand as arcs, and some rings are turned."""
    zones = json.loads((FORMS / NEW).read_text())["objects"]["zones"]["geometries"]
    assert [z["id"] for z in zones if z["type"] is None] == ["open", "none"]
    assert any(i < 0 for z in zones if z["type"] == "Polygon" for line in z["arcs"] for i in line)
    assert any(s for z in zones if z["type"] == "Polygon" for s in z["starts"])


def test_no_build_is_none_and_names_the_file_a_build_writes(tmp_path):
    want = (str(tmp_path / "stories" / "made-up" / NEW), None)
    assert saved_zones(tmp_path, "made-up") == want
    folder(tmp_path)
    assert saved_zones(tmp_path, "made-up") == want


@pytest.mark.parametrize("old, new", [(200, 100), (100, 200), (100, 100)])
def test_the_old_form_is_read_where_both_stand(tmp_path, old, new):
    """An older harita that ran last leaves the new form behind with the shapes of an earlier state, whatever times a
    copy of the cache gives the two."""
    at = folder(tmp_path)
    for name, time in ((OLD, old), (NEW, new)):
        shutil.copy(FORMS / name, at)
        os.utime(at / name, (time, time))
    assert saved_zones(tmp_path, "made-up")[0] == str(at / OLD)


def test_a_file_a_build_takes_over_while_it_is_read(tmp_path, monkeypatch):
    at = folder(tmp_path)
    shutil.copy(FORMS / OLD, at)
    true_open = open

    def raced(file, *args, **kwargs):
        if str(file) == str(at / OLD):
            shutil.copy(FORMS / NEW, at)
            (at / OLD).unlink()
        return true_open(file, *args, **kwargs)

    monkeypatch.setattr("builtins.open", raced)
    file, saved = saved_zones(tmp_path, "made-up")
    assert file == str(at / NEW) and "west" in saved["shapes"]


GOOD = (FORMS / NEW).read_text()
BROKEN = {
    "cut short": (NEW, GOOD[:-40]),
    "empty": (NEW, ""),
    "another format": (NEW, GOOD.replace('"format":1', '"format":2')),
    "the old form under the new name": (NEW, (FORMS / OLD).read_text()),
    "an arc that is not there": (NEW, GOOD.replace('"arcs":[[0', '"arcs":[[999', 1)),
    "no object": (NEW, "[1, 2]"),
    "the new form under the old name": (OLD, GOOD),
    "an old file cut short": (OLD, (FORMS / OLD).read_text()[:-40]),
    "an old file with no shapes": (OLD, '{"key": "k", "shapes": null}'),
}


def made_up_story(root):
    """A story whose one section has a plan of two pages, a zone's drawing, and the pages built."""
    story = root / "content" / "made-up"
    square = {"type": "Polygon", "coordinates": [[[10, 40], [14, 40], [14, 44], [10, 44], [10, 40]]]}
    files = {
        "story.yaml": "title: Made up\n",
        "shared/zones/west.geojson": json.dumps({"type": "Feature", "properties": {}, "geometry": square}),
        "shared/markers.yaml": "rome: {lnglat: [12, 42]}\n",
        "pages/010-a/010-p/page.yaml": "zones: [west]\nbbox: [10, 40, 14, 44]\nmarkers: [rome]\n",
        "pages/010-a/020-q/page.yaml": "zones: []\nbbox: [10, 40, 14, 44]\nmarkers: [rome]\n",
    }
    for name, content in files.items():
        (story / name).parent.mkdir(parents=True, exist_ok=True)
        (story / name).write_text(content)
    return story


PLAN = [{"id": "p", "bbox": [10, 40, 14, 44], "zones": ["west"], "bare": None},
        {"id": "q", "bbox": [10, 40, 14, 44], "zones": [], "bare": None}]


@pytest.mark.parametrize("name, content", [*BROKEN.values(), (NEW, None), (OLD, None)],
                         ids=[*BROKEN, "no right to read it", "an old file with no right to read it"])
def test_a_broken_file_is_told_by_the_reader_and_by_each_tool(tmp_path, monkeypatch, capfd, name, content):
    """It is never taken for a story with no build, whose zones are their drawings."""
    story = made_up_story(tmp_path)
    monkeypatch.chdir(tmp_path)
    file = folder(tmp_path / ".cache" / "kitap") / name
    file.write_text(GOOD if content is None else content)
    if content is None:
        file.chmod(0)
        if os.access(file, os.R_OK):
            pytest.skip("this user reads every file")
    told = f".cache/kitap/stories/made-up/{name} cannot be read as the zones of a build"
    with pytest.raises(BrokenZones, match=told):
        saved_zones(".cache/kitap", "made-up")
    with pytest.raises(BrokenZones, match=told):
        bare_land(str(story), PLAN, None, None, [])
    monkeypatch.setattr("story.validators.points.story_dir", lambda _: story.relative_to(tmp_path))
    monkeypatch.setattr("story.tools.zone_gaps.story_dir", lambda _: story.relative_to(tmp_path))
    assert (points.main(["made-up", "010"]), zone_gaps.main(["made-up"])) == (2, 2)
    assert capfd.readouterr().err.count(told) == 2


def test_the_plan_check_tells_a_broken_file(monkeypatch, capsys):
    def broken(story, only):
        raise BrokenZones("zones.topo.json cannot be read")
    monkeypatch.setattr(plan_check, "check", broken)
    monkeypatch.setattr(plan_check, "standing", lambda story, only: (None, 0))
    assert plan_check.main(["made-up"]) == 2
    assert "zones.topo.json cannot be read" in capsys.readouterr().err


def test_a_plan_with_no_build_is_tested_on_the_drawings_and_says_so(tmp_path, monkeypatch):
    story = made_up_story(tmp_path)
    monkeypatch.chdir(tmp_path)
    notes = []
    found = bare_land(str(story), PLAN, None, None, notes)
    assert [(b["page"], b["zone"]) for b in found] == [("q", "west")]
    assert len(notes) == 1 and notes[0].startswith("note: .cache/kitap/stories/made-up/zones.topo.json is missing")
    # with a build there is nothing to say, in either form, and the shape is the build's
    answers = []
    for name in (OLD, NEW):
        shutil.copy(FORMS / name, folder(tmp_path / ".cache" / "kitap") / name)
        answers.append(bare_land(str(story), PLAN, None, None, notes))
        (folder(tmp_path / ".cache" / "kitap") / name).unlink()
    assert len(notes) == 1 and answers[0] == answers[1] and answers[0] != found
