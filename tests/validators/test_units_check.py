"""Runs scripts/units-check.mjs and its port, story/validators/units_check.py, side by side and asserts the same
stdout, stderr and exit code: on every story of content/ with each of its sections, and on a made-up story in a
temporary folder for the branches the real ones do not reach. The script writes nothing, so content/ is read in
place."""

import os
import subprocess
import sys
from pathlib import Path

import pytest
import yaml

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "units-check.mjs"


def stories(folder=REPO / "content", top=True):
    """The story folders of content/, found as scripts/story-dir.mjs finds them, group folders included."""
    found = []
    for entry in sorted(folder.iterdir()):
        if not entry.is_dir() or entry.name.startswith(".") or (top and entry.name == "shared"):
            continue
        found += [entry] if (entry / "story.yaml").exists() else stories(entry, False)
    return found


def sections(story):
    """The section numbers of a story, from its pages and its plan."""
    numbers = set()
    for folder in (story / "pages", story / ".plan"):
        if folder.is_dir():
            numbers |= {d.name[:3] for d in folder.iterdir() if d.is_dir() and d.name[:3].isdigit()
                        and d.name[3:4] == "-"}
    return sorted(numbers)


def battle_pages(story, section):
    """The ids of a section's pages that have units."""
    found = []
    for page in sorted((story / "pages").glob(f"{section}-*/**/page.yaml")):
        data = yaml.safe_load(page.read_text()) or {}
        if isinstance(data, dict) and (data.get("emblem") or {}).get("units"):
            found.append(page.parent.name.split("-", 1)[-1])
    return found


def real_cases():
    """Every story with each of its sections; page ids on the first sections with battle pages; wrong arguments."""
    cases = [[], ["alexander-the-great"], ["alexander-the-great", "30"], ["alexander-the-great", "0300"],
             ["no-such-story", "010"], ["alexander-the-great", "999"]]
    with_ids = 0
    for story in stories():
        for section in sections(story):
            cases.append([story.name, section])
            ids = battle_pages(story, section) if (story / "pages").is_dir() else []
            if ids and with_ids < 3:
                with_ids += 1
                cases += [[story.name, section, ids[0]], [story.name, section, *ids[:3], "no-such-page"],
                          [story.name, section, "no-such-page", "nor-this"]]
    return cases


def run(cwd, args):
    """The script's and the port's (status, stdout, stderr) for the same arguments, run from the same folder."""
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    node = subprocess.run(["node", str(SCRIPT), *args], cwd=cwd, capture_output=True)
    port = subprocess.run([sys.executable, "-m", "story.validators.units_check", *args], cwd=cwd, env=env,
                          capture_output=True)
    return (node.returncode, node.stdout, node.stderr), (port.returncode, port.stdout, port.stderr)


def assert_same(cwd, args):
    """The port answers as the script does: the same status, stdout and stderr."""
    node, port = run(cwd, args)
    assert port == node


@pytest.mark.parametrize("args", real_cases(), ids=lambda a: " ".join(a) or "no arguments")
def test_real_stories(args):
    assert_same(REPO, args)


def unit(ident, at, width, **more):
    """A unit of a battle plan."""
    return {"id": ident, "at": at, "width": width, **more}


def made_up_story(root):
    """A story whose battle pages reach each branch of the script: overlaps of one side and of two, a marker on a
    block from the page's markers and from the story's shared ones, small blocks, blocks outside the bbox, units
    with no id, name, side, depth or facing, and units the script leaves out."""
    (root / "package.json").symlink_to(REPO / "package.json")
    (root / "node_modules").symlink_to(REPO / "node_modules")
    story = root / "content" / "made-up"
    (story / "shared").mkdir(parents=True)
    (story / "story.yaml").write_text("title: Made up\n")
    (story / "shared" / "markers.yaml").write_text("camp:\n  lnglat: [26.3005, 40.0]\nfar:\n  lnglat: [0, 0]\n")
    pages = story / "pages" / "010-the-battle"
    plan = [
        unit("left", [26.3, 40.0], 800, side="macedon", facing=90),
        unit("left-reserve", [26.3002, 40.0], 800, side="macedon", facing=90, depth=200),
        unit("right", [26.3001, 40.0005], 600, side="persia", facing=270.5, depth=150),
        {"name": "the guard", "at": [26.31, 40.01], "width": 40, "side": "persia"},
        {"at": [26.5, 40.3], "width": 300, "depth": 0, "facing": "east"},
        unit("wide", [26.29, 39.99], 5000, side="macedon", facing=45, depth=50.5),
        unit("offset", [26.3, 40.0027], 800, side="persia", facing=90),
        unit("turned", [26.3008, 40.0], 300, side="macedon", facing=30, depth=100),
        unit("no-width", [26.3, 40.0], 0),
        unit("no-place", "26.3, 40.0", 100),
    ]
    first = pages / "010-clash"
    first.mkdir(parents=True)
    (first / "page.yaml").write_text(yaml.safe_dump({"bbox": [26.2, 39.9, 26.4, 40.1], "markers": ["ford", "camp",
                                     "far", "nowhere"], "emblem": {"kind": "battle-plan", "units": plan}}))
    (first / "markers.yaml").write_text("ford:\n  lnglat: [26.3, 40.0]\n")
    second = pages / "020-no-bbox"
    second.mkdir()
    (second / "page.yaml").write_text(yaml.safe_dump({"bbox": "wide", "emblem": {"units": [
        unit("alone", [26.3, 40.0], 100, side="a"), unit("twin", [26.3, 40.0], 100, side="a")]}}))
    group = pages / "030-a-group" / "040-nested"
    group.mkdir(parents=True)
    (group / "page.yaml").write_text(yaml.safe_dump({"bbox": [26.299, 39.999, 26.301, 40.001], "emblem": {"units": [
        unit("tight", [26.3, 40.0], 120, side="a", depth=100)]}}))
    (pages / "050-empty").mkdir()
    (pages / "050-empty" / "page.yaml").write_text("")
    (pages / "060-broken").mkdir()
    (pages / "060-broken" / "page.yaml").write_text("emblem: [unclosed\n")
    (pages / "070-plain").mkdir()
    (pages / "070-plain" / "page.yaml").write_text("title: no battle here\n")
    quiet = story / "pages" / "020-quiet" / "010-calm"
    quiet.mkdir(parents=True)
    (quiet / "page.yaml").write_text("bbox: [0, 0, 1, 1]\n")


@pytest.mark.parametrize("args", [
    ["made-up", "010"], ["made-up", "010", "clash"], ["made-up", "010", "nested", "no-bbox"], ["made-up", "020"],
    ["made-up", "020", "calm", "other"], ["made-up", "030"],
])
def test_made_up(tmp_path, args):
    made_up_story(tmp_path)
    assert_same(tmp_path, args)
