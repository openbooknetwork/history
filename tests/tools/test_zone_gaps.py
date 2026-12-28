"""Runs story/tools/zone_gaps.py, the port of scripts/zone-gaps.mjs, on made-up stories in a temporary folder and
on one real story, and asserts the same exit code, stdout and stderr as the script gave. What the script gave is
kept under expected/zone_gaps/, one JSON file a case, so that a normal run needs no node; with RECORD_NODE=1 the
script is run and the files are written again. The script writes no file, so only its output is compared. The
file a missing build would write is named as it is now, zones.topo.json. Its usage line names node and the port's
names Python; that line is the one difference allowed."""

import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import pytest

from story.savedzones import saved_zones

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "zone-gaps.mjs"
MODULE = "story.tools.zone_gaps"
EXPECTED = Path(__file__).resolve().parent / "expected" / "zone_gaps"
RECORD = os.environ.get("RECORD_NODE") == "1"
NODE_USAGE = b"usage: node scripts/zone-gaps.mjs"
PORT_USAGE = b"usage: python -m story.tools.zone_gaps"


def port(cwd, args):
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    r = subprocess.run([sys.executable, "-m", MODULE, *args], cwd=cwd, env=env, capture_output=True)
    return r.returncode, r.stdout, r.stderr


def node(case, cwd, args, fingerprint=None):
    """The script's (status, stdout, stderr) for a case: run and kept where RECORD_NODE=1, else read back. The
    temporary folder's path is kept as <root>. Where a fingerprint of the inputs is given and the inputs changed
    since the recording, the case is skipped."""
    file = EXPECTED / f"{case}.json"
    root = str(cwd)
    if RECORD:
        r = subprocess.run(["node", str(SCRIPT), *args], cwd=cwd, capture_output=True)
        out = {"status": r.returncode, "stdout": r.stdout.decode().replace(root, "<root>"),
               "stderr": r.stderr.decode().replace(root, "<root>"), "fingerprint": fingerprint}
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
    out = json.loads(file.read_text())
    if fingerprint is not None and out["fingerprint"] != fingerprint:
        pytest.skip(f"the inputs of {case} changed since it was recorded: record it again with RECORD_NODE=1")
    return (out["status"], out["stdout"].replace("<root>", root).encode(),
            out["stderr"].replace("<root>", root).encode().replace(NODE_USAGE, PORT_USAGE))


def assert_same(case, cwd, args, fingerprint=None):
    """The port answers as the script did; where node threw, the port's one line stands in its stack trace."""
    (pcode, pout, perr), (ncode, nout, nerr) = port(cwd, args), node(case, cwd, args, fingerprint)
    assert (pcode, pout) == (ncode, nout)
    if ncode == 1 and b"\n    at " in nerr:
        assert perr.strip() and perr.strip() in nerr.splitlines()
    else:
        assert perr == nerr


# --- a made-up story -------------------------------------------------------------------------------------------

def square(west, south, east, north):
    return {"type": "Polygon", "coordinates": [[[west, south], [east, south], [east, north], [west, north],
                                                [west, south]]]}


def wavy(west, south, east, north, step=0.001):
    """A square whose edges carry many points close together, which the simplification thins out."""
    ring = []
    k = int((east - west) / step)
    ring += [[west + i * step, south + (0.002 if i % 2 else 0)] for i in range(k)]
    ring += [[east, south + i * step] for i in range(int((north - south) / step))]
    ring += [[east - i * step, north] for i in range(k)]
    ring += [[west, north - i * step] for i in range(int((north - south) / step))]
    return {"type": "Polygon", "coordinates": [ring + [ring[0]]]}


SHAPES = {
    "rome": {"type": "Feature", "properties": {}, "geometry": square(10, 40, 14, 44)},
    "gaul": {"type": "Feature", "properties": {}, "geometry": wavy(11, 41, 13, 43)},
    "ring": {"type": "Feature", "properties": {}, "bbox": [9, 39, 15, 45], "geometry": {
        "type": "MultiPolygon", "coordinates": [
            [square(9, 39, 15, 45)["coordinates"][0], square(11, 41, 13, 43)["coordinates"][0]],
            square(20, 20, 21, 21)["coordinates"]]}},
    "empty": {"type": "Feature", "properties": {}, "geometry": None},
}

PAGES = [
    ("010-first/010-a", {"bbox": [10, 40, 14, 44], "zones": ["rome"]}),
    ("010-first/020-b", {"bbox": [10, 40, 14, 44], "zones": ["gaul", "empty"]}),
    ("010-first/030-battle", {"bbox": [10, 40, 14, 44], "emblem": {"kind": "battle-plan"}}),
    ("020-second/010-c", {"bbox": [10, 40, 14, 44], "zones": ["ring"]}),
    ("020-second/020-d", {"bbox": [11, 41, 13, 43]}),
    ("020-second/030-e", {"bbox": [10, 40, 14, 44], "zones": ["gaul", "rome"]}),
    ("020-second/040-f", {"bbox": [10, 40, 14, 44], "zones": ["rome"]}),
]


def make(root, pages=PAGES, shapes=SHAPES, story_yaml="harita:\n  extent: [5, 35, 19, 49]\n", group=None,
         cache=".cache/kitap", newer=False):
    """A story named rome under content/ (or a group folder of it), with its zones.json built after its pages,
    or before them where newer is true."""
    story = root / "content" / (f"{group}/rome" if group else "rome")
    (story / "pages").mkdir(parents=True)
    (story / "story.yaml").write_text(story_yaml)
    for rel, page in pages:
        (story / "pages" / rel).mkdir(parents=True)
        (story / "pages" / rel / "page.yaml").write_text(page if isinstance(page, str) else json.dumps(page) + "\n")
        os.utime(story / "pages" / rel / "page.yaml", (1_700_000_000, 1_700_000_000))
    zones = root / cache / "stories" / "rome" / "zones.json"
    zones.parent.mkdir(parents=True)
    zones.write_text(json.dumps({"shapes": shapes}))
    os.utime(zones, (1_600_000_000, 1_600_000_000) if newer else (1_800_000_000, 1_800_000_000))
    return story


@pytest.mark.parametrize("case,args", [
    ("no-args", []),
    ("two-names", ["rome", "gaul"]),
    ("bad-min", ["rome", "--min", "x"]),
    ("zero-reach", ["rome", "--reach", "0"]),
    ("unknown-option", ["rome", "--far", "3"]),
    ("option-without-value", ["rome", "--min"]),
    ("missing-story", ["carthage"]),
])
def test_bad_arguments(tmp_path, case, args):
    make(tmp_path)
    assert_same(case, tmp_path, args)


def test_no_build(tmp_path):
    make(tmp_path, cache="elsewhere")
    assert_same("no-build", tmp_path, ["rome"])


def test_unknown_zone(tmp_path):
    make(tmp_path, pages=PAGES + [("030-third/010-g", {"bbox": [1, 1, 2, 2], "zones": ["dacia", "rome", "parthia"]})])
    assert_same("unknown-zone", tmp_path, ["rome"])


@pytest.mark.parametrize("case,args,kw", [
    ("gaps", ["rome"], {}),
    ("gaps-newer-pages", ["rome"], {"newer": True}),
    ("gaps-min-0", ["rome", "--min", "0"], {}),
    ("gaps-min-high", ["rome", "--min", "40"], {}),
    ("gaps-reach-1", ["rome", "--reach", "1"], {}),
    ("gaps-reach-not-whole", ["rome", "--reach", "1.5", "--min", "0.1"], {}),
    ("gaps-cache", ["--cache", "build/kitap", "rome"], {"cache": "build/kitap"}),
    ("gaps-in-group", ["rome"], {"group": "empire"}),
    ("gaps-plain-extent", ["rome"], {"story_yaml": "extent: [10.5, 40.5, 13.5, 43.5]\n"}),
    ("gaps-no-extent", ["rome"], {"story_yaml": "title: Rome\n"}),
    ("empty-story-yaml", ["rome"], {"story_yaml": ""}),
    ("bad-page-yaml", ["rome"], {"pages": PAGES + [("030-third/010-g", "bbox: [1, 2, 3, 4]\nbbox: [1, 2, 3, 4]\n")]}),
])
def test_gaps(tmp_path, case, args, kw):
    make(tmp_path, **kw)
    assert_same(case, tmp_path, args)


def test_no_pages_folder(tmp_path):
    import shutil
    shutil.rmtree(make(tmp_path) / "pages")
    assert_same("no-pages-folder", tmp_path, ["rome"])


def test_ok(tmp_path):
    make(tmp_path, pages=[(rel, {**page, "zones": ["rome"]}) for rel, page in PAGES])
    assert_same("ok", tmp_path, ["rome"])


# --- a real story ----------------------------------------------------------------------------------------------

def fingerprint(story):
    """What the answer on a real story rests on: the zones the build drew, in whichever form they are saved, and each
    page.yaml. None for a story with no build. A file of zones the reader does not see, or cannot read, fails."""
    digest = hashlib.sha1()
    folder = REPO / ".cache" / "kitap" / "stories" / story.name
    _, saved = saved_zones(REPO / ".cache" / "kitap", story.name)
    if saved is None:
        assert not list(folder.glob("zones*")), f"{folder} holds zones that story/savedzones.py does not see"
        return None
    digest.update(json.dumps(saved["shapes"]).encode())
    for file in sorted(story.rglob("page.yaml")) + [story / "story.yaml"]:
        digest.update(str(file.relative_to(story)).encode() + file.read_bytes())
    return digest.hexdigest()


@pytest.mark.parametrize("name", ["ataturk-turkish-republic"])
def test_real_story(name):
    story = REPO / "content" / name
    stamp = fingerprint(story) if story.is_dir() else None
    if stamp is None:
        pytest.skip(f"{name} has no build to read")
    status, out, err = port(REPO, [name])
    # the note on a page changed after the build follows the files' times, which a checkout sets anew
    out = re.sub(rb"\Anote: [^\n]*\n\n", b"", out)
    assert (status, out, err) == node(f"real-{name}", REPO, [name], stamp)
