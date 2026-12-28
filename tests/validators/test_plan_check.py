"""story/validators/plan_check.py against what the retired scripts/plan-check.mjs answered: on the made-up stories
in a temporary content/ folder, for the branches the real stories do not reach, their stdout, stderr and exit status
must be what the script gave, byte for byte, kept under expected/test_plan_check/ (see recorded.py). One line is the port's own:
the note that a story has no build, added by hand to the answer on `places`. The port writes no file. On a sample of the real stories, and on a copy of joan-of-arc whose maps leave out zones, it is run alone
and must run to an end. Run from the root:

    UV_NO_SYNC=1 uv run --with pytest python -m pytest tests/validators/test_plan_check.py
"""

import os
import shutil
import subprocess
import sys
from pathlib import Path

import pytest
import yaml

from recorded import assert_smoke, recorded, small_sections

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "plan-check.mjs"


def port(args, cwd):
    """The port's (stdout, stderr, status)."""
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    p = subprocess.run([sys.executable, "-m", "story.validators.plan_check", *args], cwd=cwd, env=env,
                       capture_output=True, timeout=600)
    return p.stdout, p.stderr, p.returncode


def run(args, cwd):
    """The script's (stdout, stderr, status), as recorded, and the port's, on the same arguments."""
    def node():
        p = subprocess.run(["node", str(SCRIPT), *args], cwd=cwd, capture_output=True, timeout=600)
        return p.stdout, p.stderr, p.returncode
    return [recorded(node, roots=[cwd]), port(args, cwd)]


def snapshot(folder):
    """Every file under a folder with its size and time, to see that a run wrote nothing."""
    return {p: (p.stat().st_size, p.stat().st_mtime_ns) for p in Path(folder).rglob("*") if p.is_file()}


def stories(content):
    """The story folders under a content/ folder, group folders included, as the scripts find them."""
    found = []
    for story_yaml in sorted(Path(content).rglob("story.yaml")):
        folder = story_yaml.parent
        if not any(part.startswith(".") for part in folder.relative_to(content).parts):
            found.append(folder)
    return found


REAL_CASES = [[name, section] for name, section in small_sections(2, ".plan")]


@pytest.fixture(scope="module")
def real_content():
    """The sampled stories as they were before the runs, checked to be as they were after them. Only they are
    checked, as other stories may be in the making while the tests run."""
    folders = [s for s in stories(REPO / "content") if s.name in {c[0] for c in REAL_CASES}]
    before = [snapshot(f) for f in folders]
    yield REPO
    assert [snapshot(f) for f in folders] == before


@pytest.mark.parametrize("args", REAL_CASES, ids=lambda a: " ".join(a) or "<none>")
def test_real_stories(real_content, args):
    """A sample of the real sections: the port runs to an end."""
    _, err, code = port(args, real_content)
    assert_smoke(code, err)


@pytest.fixture(scope="module")
def thinned(tmp_path_factory):
    """A copy of joan-of-arc whose map.yaml lists one zone fewer on each page, beside the story's last build."""
    root = tmp_path_factory.mktemp("thinned")
    source, story = REPO / "content" / "joan-of-arc", root / "content" / "joan-of-arc"
    story.mkdir(parents=True)
    shutil.copy(source / "story.yaml", story)
    shutil.copytree(source / "pages", story / "pages")
    shutil.copytree(source / "shared" / "zones", story / "shared" / "zones")
    shutil.copy(source / "shared" / "zones.yaml", story / "shared")
    (story / ".plan").mkdir()
    shutil.copy(source / ".plan" / "names.md", story / ".plan")
    for section in sorted((source / ".plan").glob("[0-9][0-9][0-9]-*")):
        shutil.copytree(section, story / ".plan" / section.name)
        plan_map = yaml.safe_load((section / "map.yaml").read_text())
        for i, entry in enumerate(plan_map.values()):
            zones = entry.get("zones") or []
            if len(zones) > 1:
                del zones[1 + i % (len(zones) - 1)]
            if i % 3 == 0:
                entry.pop("bare", None)
        (story / ".plan" / section.name / "map.yaml").write_text(yaml.safe_dump(plan_map, allow_unicode=True))
    (root / ".cache" / "kitap" / "stories").mkdir(parents=True)
    os.symlink(REPO / ".cache" / "kitap" / "stories" / "joan-of-arc", root / ".cache" / "kitap" / "stories" /
               "joan-of-arc")
    return root


@pytest.mark.parametrize("args", [["joan-of-arc"], ["joan-of-arc", "040"]], ids=" ".join)
def test_thinned_maps(thinned, args):
    """Pages that leave land bare on the real shapes: the port finds them."""
    out, err, code = port(args, thinned)
    assert_smoke(code, err)
    assert b"leaves bare" in out


# made-up stories

PAGE = {"title": "T", "date": "D", "tells": "Something happens.", "markers": [], "battles": []}
SQUARE = '{"type":"Feature","properties":{"name":%s},"geometry":{"type":"Polygon","coordinates":[[[%s,%s],[%s,%s],' \
         '[%s,%s],[%s,%s],[%s,%s]]]}}'


def square(name, w, s, e, n):
    """A geojson drawing of a box."""
    return SQUARE % (name, w, s, e, s, e, n, w, n, w, s)


def page(ident, when, **more):
    """A page of pages.yaml with every field the schema requires."""
    return {"id": ident, "when": when, **PAGE, **more}


def dump(value):
    """YAML text of a value."""
    return yaml.safe_dump(value, allow_unicode=True, sort_keys=False)


NAMES = """# Names

## People

| Name | Form |
|------|------|
| Joan | Joan |

## Places

| Name | Form |
|------|------|
| Orléans | x |
| "Reims" | x |
| Paris | x |
| Burgundy | x |
| Saint-Denis | x |
| Macedonia | x |
| Loire | x |
"""

TEXT = {"section": {"years": "1429", "opens": "o", "hands_on": "h"}}

STORIES = {
    # the schemas: each kind of fault, in pages.yaml, map.yaml, text.yaml and battles.yaml
    "schemas": {
        ".plan/010-one/pages.yaml": dump([
            {"id": "Bad_Id", "title": 5, "date": None, "when": "14xx", "tells": ["a"], "markers": "m",
             "battles": [{"id": "x", "phases": "yes"}], "colour": "red", "rests_on": ["10.1"]},
            {"id": "two", "when": 1429.5, "title": "t"},
            "a string", None, [1, 2],
        ]),
        ".plan/010-one/map.yaml": dump({
            "Bad_Id": {"bbox": [1, 2, "3"], "zones": ["Z"], "tally": True, "extra": 1,
                       "markers": {"m": {"name": "M", "basis": "guess", "rank": 1.5}},
                       "routes": [{"id": "r", "family": "f", "stations": ["a"], "passage": "p", "basis": "sourced"}]},
            "two": [1, 2],
            "three": {"bbox": [1, 2, 3, 4, 5]},
        }),
        ".plan/010-one/text.yaml": dump({"section": {"years": 1429}, "pages": {"Bad_Id": {"account": "a"}},
                                         "more": 1}),
        ".plan/010-one/battles.yaml": dump([{"id": "nope", "page": "Bad_Id", "phases": 1, "sides": [{}]}, 7]),
        ".plan/020-two/pages.yaml": dump({"not": "a list"}),
        ".plan/030-three/pages.yaml": dump([]),
        ".plan/040-four/pages.yaml": "7\n",
    },
    # YAML that js-yaml refuses
    "broken": {
        ".plan/010-dup/pages.yaml": "- id: a\n  id: b\n",
        ".plan/020-empty/pages.yaml": "",
        ".plan/030-comment/pages.yaml": "# nothing\n",
        ".plan/050-two/pages.yaml": "- a\n---\n- b\n",
        ".plan/060-complex/pages.yaml": "? [a]\n: 1\n",
        ".plan/080-ok/pages.yaml": dump([page("fine", 1429)]),
        ".plan/080-ok/map.yaml": "fine: {bbox: [1, 2, 3, 4]}\nfine: {bbox: [1, 2, 3, 4]}\n",
        ".plan/080-ok/text.yaml": "",
        ".plan/080-ok/battles.yaml": "[]\n",
        ".plan/090-scalars/pages.yaml": dump([page("s", "1429", title="yes", date="2024-01-01")])
        + "- {id: n, title: ~, date: 0x10, when: 1e3, tells: .5, markers: [], battles: [], rests_on: [010.1]}\n",
    },
    # time order, ids twice, a marker of two sections, a pre-plan's rests_on, a section with no pages.yaml
    "order": {
        ".plan/010-a/pages.yaml": dump([page("one", "1429-05", markers=["m1", "m2"]), page("two", "1429-04"),
                                        page("two", -330, markers=["m1"]), page("three", "-0331-02-03")]),
        ".plan/020-b/pages.yaml": dump([page("four", 1428, markers=["m2"], rests_on=["020.1"]), page("five", "x")]),
        ".plan/030-c/text.yaml": dump(TEXT),
        ".plan/040-d/pages.yaml": dump([page("six", "1427-01-01")]),
        ".plan/notes.md": "a file\n",
    },
    # the references between the four files, and every fault of battles
    "battles": {
        ".plan/010-a/pages.yaml": dump([
            page("p1", 1429, rests_on=["010.1"], battles=[{"id": "card-1429", "phases": False},
                                                         {"id": "big-1429", "phases": True},
                                                         {"id": "lost-1429", "phases": False},
                                                         {"id": "moved-1429", "phases": False},
                                                         {"id": "flip-1429", "phases": True}]),
            page("p2", 1429, rests_on=[]),
            page("p3", 1429, phase_of="big-1429"),
            page("p4", 1429, phase_of="card-1429", rests_on=["010.2"]),
            page("p5", 1429, rests_on=["010.3"], battles=[{"id": "twin-1429", "phases": False}]),
        ]),
        ".plan/010-a/map.yaml": dump({"p1": {"bbox": [0, 40, 10, 50]}, "p2": {"bbox": [0, 40, 10, 50]},
                                      "zz": {"bbox": [0, 40, 10, 50]}}),
        ".plan/010-a/text.yaml": dump({**TEXT, "pages": {"p1": {"account": "a", "files": [{"file": "f"}]},
                                                         "qq": {"account": "a", "files": [{"file": "f"}]}}}),
        ".plan/010-a/battles.yaml": dump([
            {"id": "card-1429", "page": "p1", "phases": False, "name": "Card"},
            {"id": "big-1429", "page": "p1", "phases": True, "name": "Big", "outcome": "won"},
            {"id": "moved-1429", "page": "p2", "phases": False, "name": "n", "date": "d", "site": "s",
             "sides": [{"name": "a", "family": "f", "commanders": []}, {"name": "b", "family": "f", "commanders": []}],
             "outcome": "o"},
            {"id": "flip-1429", "page": "p1", "phases": False},
            {"id": "orphan-1429", "page": "nowhere", "phases": True},
            {"id": "twin-1429", "page": "p5", "phases": True},
            {"id": "twin-1429", "page": "p5", "phases": True},
        ]),
        ".plan/010-a/battles/card-1429.yaml": "id: card-1429\n",
        ".plan/010-a/battles/big-1429.yaml": dump({"id": "other-1429", "name": "n", "date": "d",
                                                   "sources": [{"file": "f", "gives": "g"}],
                                                   "ground": {"field": "f", "front": "f"},
                                                   "sides": [{"name": "a", "family": "f",
                                                              "units": [{"id": "u", "type": "t", "strength": "s"}]}],
                                                   "phases": [{"page": "p3", "title": "t", "opens": "o", "moves": [],
                                                               "decides": "d"},
                                                              {"page": "gone", "title": "t", "opens": "o", "moves": [],
                                                               "decides": "d"}, None],
                                                   "card": {"sides": [], "outcome": "o"}}),
        ".plan/010-a/battles/twin-1429.yaml": "- not a battle\n",
        ".plan/020-b/pages.yaml": dump([page("p6", 1430, rests_on=["020.1"])]),
        ".plan/020-b/map.yaml": dump({"p6": {"bbox": [0, 40, 10, 50]}}),
        ".plan/020-b/battles.yaml": dump([{"id": "card-1429", "page": "p6", "phases": False}]),
        ".plan/030-c/pages.yaml": dump([page("p7", 1431, rests_on=["030.1"])]),
        ".plan/030-c/map.yaml": "",
        ".plan/030-c/text.yaml": dump({"section": TEXT["section"], "pages": ["p7"]}),
        ".plan/030-c/battles.yaml": dump({"not": "a list"}),
        ".plan/040-d/pages.yaml": dump([page("p8", 1432, rests_on=["040.1"])]),
        ".plan/040-d/map.yaml": dump(["p8"]),
        ".plan/040-d/text.yaml": dump({**TEXT, "pages": "none"}),
        ".plan/040-d/battles.yaml": "[]\n",
    },
    # the places an account names and its map does not mark, and the markers that stand on each other
    "places": {
        ".plan/names.md": NAMES,
        "shared/zones/burgundy-1429.geojson": square('"Burgundian lands"', 2, 46, 6, 48),
        "shared/zones/macedon-1429.geojson": square('{"fr": "Macedonia and Thrace"}', 20, 40, 24, 42),
        "shared/zones/loire-1429.geojson": square('{"en": "The Loire valley", "fr": "x"}', 0, 46, 2, 48),
        "shared/zones/odd.geojson": "{not json",
        "shared/zones/numbered.geojson": square("5", 0, 0, 1, 1),
        "shared/zones/listed.geojson": square('["first", "second"]', 0, 0, 1, 1),
        "shared/zones.yaml": "paris-1429: {zone: burgundy-1429, name: Paris region}\nempty: {zone: x}\n",
        "zones.yaml": "- not a mapping\n",
        ".plan/010-a/pages.yaml": dump([
            page("p1", 1429, rests_on=["010.1"], tells="Joan rides from Orléans to Reims, past Paris and Saint-Denis.",
                 markers=["orleans", "reims", "paris", "far"]),
            page("p2", 1429, rests_on=["010.2"], tells="Burgundy and Macedonia and the Loire.",
                 markers=["a", "b", "c"]),
            page("p3", 1429, rests_on=["010.3"], tells="Nothing at all.", markers=["x", "y"]),
            page("p4", 1429, rests_on=["010.4"], tells="  ", markers=[]),
            page("p5", 1429, rests_on=["010.5"], tells="Paris and Reims-ward and Pre-Paris.", markers=[]),
        ]),
        ".plan/010-a/map.yaml": dump({
            "p1": {"bbox": [0, 46, 4, 50], "markers": {
                "orleans": {"name": "Orléans", "basis": "sourced", "what": "the city, about 47.90 N 1.90 E",
                            "rank": 2},
                "reims": {"name": "Reims", "basis": "sourced", "what": "about 47.91 N, 1.91 E", "rank": 2},
                "paris": {"name": "x", "basis": "sourced", "what": "about 47.92 N 1.92 E"},
                "far": {"name": "y", "basis": "sourced", "what": "about 49 N 3 W"},
                "unlisted": {"name": "z", "basis": "sourced", "what": "about 47.90 N 1.90 E"}},
                "unmarked": {"Saint-Denis": "under Paris"}},
            "p2": {"bbox": [0, 40, 30, 50], "zones": ["burgundy-1429", "macedon-1429", "loire-1429", "odd"],
                   "markers": {"a": {"name": "A", "basis": "sourced", "what": "about 45 N 10 E", "rank": 1},
                               "b": {"name": "B", "basis": "sourced", "what": "about 45.01 S 10.01 E", "rank": 3},
                               "c": {"name": "C", "basis": "sourced", "what": "about 45.02 N 10.02 E"}}},
            "p3": {"bbox": [0, 40, 1, 41], "markers": {"x": {"name": "X", "basis": "sourced", "what": "40.5 N 0.5 E"},
                                                       "y": {"name": "Y", "basis": "sourced", "what": "40.5 N 0.5 E"}}},
            "p4": {"bbox": [0, 40, 1, 41]},
            "p5": {"bbox": [0, 40, 1, 41], "zones": ["paris-1429", "numbered", "listed", "empty"]},
        }),
        ".plan/010-a/text.yaml": dump({**TEXT, "pages": {
            "p1": {"account": "Burgundy is near.", "files": [{"file": "f"}],
                   "images": [{"name": "i", "shows": "s", "on": "marker orleans"}, {"name": "j", "shows": "s"}]},
            "p2": {"account": "", "files": [{"file": "f"}]},
            "p3": {"account": "a", "files": [{"file": "f"}], "images": "none"},
            "p4": {"account": "", "files": [{"file": "f"}]},
            "p5": {"account": "", "files": [{"file": "f"}]}}}),
        ".plan/010-a/battles.yaml": dump([{"id": "fight-1429", "page": "p3", "phases": False}]),
        ".plan/020-b/pages.yaml": dump([page("p6", 1430, rests_on=["020.1"], tells="Paris again.",
                                             markers=["q1", "q2"])]),
        ".plan/020-b/map.yaml": dump({"p6": {"bbox": [0, 46, 4, 50], "markers": {
            "q1": {"name": "Q", "basis": "sourced", "what": "about 47.9 N 1.9 E"},
            "q2": {"name": "R", "basis": "sourced", "what": "about 47.9 N 1.9 E"}}}}),
        ".plan/020-b/text.yaml": dump({**TEXT, "pages": {"p6": {"account": "", "files": [{"file": "f"}]}}}),
        ".plan/020-b/battles.yaml": "[]\n",
    },
    # land a page leaves bare that its neighbours colour, from drawings, a zones.yaml outline and a build's shapes
    "bare": {
        "shared/zones/a-1400.geojson": square('"A"', 0, 40, 10, 50),
        "shared/zones/b-1400.geojson": square('"B"', 0, 40, 5, 50),
        "shared/zones/c.geojson": '{"type":"FeatureCollection","features":[' + square('"C"', 5, 40, 10, 45) + ","
        + '{"type":"Feature","geometry":null}]}',
        "shared/zones/hole.geojson": '{"type":"Feature","geometry":{"type":"GeometryCollection","geometries":[{"type":'
        '"MultiPolygon","coordinates":[[[[0,40],[10,40],[10,50],[0,50],[0,40]],[[2,42],[8,42],[8,48],[2,48],[2,42]]]]}'
        ',{"type":"Point","coordinates":[1,1]}]}}',
        "shared/zones/bad.geojson": "[1, 2",
        "shared/zones.yaml": "d-1400: {zone: a-1400}\ne-1400: {zone: e-1400}\nf-1400: {zone: built-1400}\n",
        ".cache/kitap/stories/bare/zones.json": '{"shapes": {"built-1400": {"geometry": {"type": "Polygon", '
        '"coordinates": [[[0, 40], [3, 40], [3, 43], [0, 43], [0, 40]]]}}, "empty-1400": {"geometry": '
        '{"type": "Polygon", "coordinates": []}}}}',
        "pages/005-before/010-x/page.yaml": "zones: [a-1400, c]\n",
        "pages/005-before/020-y/page.yaml": "zones: [b-1400, hole, d-1400]\n",
        "pages/010-sec/010-z/page.yaml": "zones: []\n",
        "pages/020-after/010-w/page.yaml": "zones: notalist\n",
        "pages/030-later/010-v/page.yaml": "- not a page\n",
        ".plan/010-sec/pages.yaml": dump([page("q1", 1400, rests_on=["010.1"]), page("q2", 1400, rests_on=["010.2"]),
                                          page("q3", 1400, rests_on=["010.3"]), page("q4", 1400, phase_of="x-1400"),
                                          page("q5", 1400, rests_on=["010.4"]), page("q6", 1400, rests_on=["010.5"])]),
        ".plan/010-sec/map.yaml": dump({
            "q1": {"bbox": [0, 40, 10, 50], "zones": ["c"]},
            "q2": {"bbox": [0, 40, 10, 50], "zones": ["a-1450", "f-1400", "empty-1400", "e-1400", "bad"]},
            "q3": {"bbox": [0, 40, 10, 50], "zones": ["hole"], "bare": {"f-1400": "on purpose"}},
            "q4": {"bbox": [0, 40, 10, 50]},
            "q5": {"bbox": [1, 2, 3]},
            "q6": {"bbox": [0, 40, 10, 50], "zones": ["b-1400", "f-1400", "c"]},
        }),
        ".plan/010-sec/text.yaml": dump({**TEXT, "pages": {}}),
        ".plan/010-sec/battles.yaml": "[]\n",
        ".plan/020-after/pages.yaml": dump([page("r1", 1401, rests_on=["020.1"]),
                                            page("r2", 1401, rests_on=["020.2"])]),
        ".plan/020-after/map.yaml": dump({"r1": {"bbox": [-10, 30, 20, 60], "zones": ["b-1400"]},
                                          "r2": {"bbox": [0, 40, 10, 50], "zones": []}}),
        ".plan/020-after/text.yaml": dump({**TEXT, "pages": {}}),
        ".plan/020-after/battles.yaml": "[]\n",
    },
    "empty-plan": {".plan/notes.md": "no sections\n"},
    "no-plan": {},
}

MADE_CASES = [[name] for name in STORIES]
MADE_CASES += [["schemas", "020"], ["schemas", "010", "040"], ["broken", "080"], ["order", "020"], ["order", "030"],
               ["battles", "020"], ["places", "020"], ["bare", "010"], ["bare", "020"], ["empty-plan", "010"],
               ["order", "999", "998"]]


@pytest.fixture(scope="module")
def made(tmp_path_factory):
    """A root with a content/ folder of the made-up stories, each with a story.yaml, and a build's cache."""
    root = tmp_path_factory.mktemp("made")
    for name, files in STORIES.items():
        story = root / "content" / name
        story.mkdir(parents=True)
        (story / "story.yaml").write_text(f"title: {name}\n")
        for rel, text in files.items():
            path = root / rel if rel.startswith(".cache") else story / rel
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text)
    return root


@pytest.mark.parametrize("args", MADE_CASES, ids=" ".join)
def test_made_stories(made, args):
    """Each made-up story, whole and by section, gives the same answer."""
    node, port = run(args, made)
    assert port == node


@pytest.mark.parametrize("text", ["- id: a\n\ttitle: b\n", "- [a\n"], ids=["tab", "flow"])
def test_other_yaml_faults(tmp_path, text):
    """YAML that js-yaml refuses for a reason other than those load_yaml words as js-yaml does: the port refuses it
    too, on the same line, in PyYAML's words."""
    folder = tmp_path / "content" / "odd" / ".plan" / "010-a"
    folder.mkdir(parents=True)
    (tmp_path / "content" / "odd" / "story.yaml").write_text("title: odd\n")
    (folder / "pages.yaml").write_text(text)
    node, port = run(["odd"], tmp_path)
    head = b"content/odd/.plan/010-a/pages.yaml: is not valid YAML, "
    assert node[0].startswith(head) and port[0].startswith(head)
    assert (node[0].count(b"\n"), node[1:]) == (port[0].count(b"\n"), port[1:])


def test_check_returns_what_it_prints(made, monkeypatch):
    """A task calls check() and gets the notes and the problems the command line prints."""
    sys.path.insert(0, str(REPO))
    from story.validators.plan_check import check
    monkeypatch.chdir(made)
    notes, problems = check("order")
    node, _ = run(["order"], made)
    assert (notes + problems) == node[0].decode().splitlines()


@pytest.mark.parametrize("args", [[], [""]], ids=["none", "empty"])
def test_usage(tmp_path, args):
    """Without a story the port prints its usage and ends with status 2."""
    out, err, code = port(args, tmp_path)
    assert (out, code) == (b"", 2) and err.startswith(b"usage: python -m story.validators.plan_check ")


def test_places_come_from_names_yaml_before_names_md_stands(made, tmp_path):
    """The plan workflow has names.yaml and no names.md yet: its places give the same notes."""
    shutil.copytree(made / "content" / "places", tmp_path / "content" / "places")
    (tmp_path / "content" / "places" / ".plan" / "names.md").unlink()
    places = ["Orléans", "Reims", "Paris", "Burgundy", "Saint-Denis", "Macedonia", "Loire"]
    (tmp_path / "content" / "places" / ".plan" / "names.yaml").write_text(
        dump({"people": [{"name": "Joan"}], "places": [{"name": n, "years": "1429"} for n in places]}))
    before = port(["places"], made)
    assert b"Paris" in before[0]
    assert port(["places"], tmp_path) == before
