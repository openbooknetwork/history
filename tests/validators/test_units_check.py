"""Runs story/validators/units_check.py, the port of the retired scripts/units-check.mjs, on wrong arguments and on
made-up stories in a temporary folder for the branches the real stories do not reach, and asserts the same stdout,
stderr and exit code as the script gave, kept under expected/test_units_check/ (see recorded.py). On a sample of the
real stories it asserts only that the port runs to an end. Where node threw, its stack trace is not ported: the port
prints the line of it that names the error."""

import os
import subprocess
import sys
from pathlib import Path

import pytest
import yaml

from recorded import assert_smoke, recorded, small_sections

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "units-check.mjs"
MODULE = "story.validators.units_check"


def port(cwd, args):
    """The port's (status, stdout, stderr)."""
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    r = subprocess.run([sys.executable, "-m", MODULE, *args], cwd=cwd, env=env, capture_output=True)
    return r.returncode, r.stdout, r.stderr


def run(cwd, args):
    """The script's (status, stdout, stderr), as recorded, and the port's, for the same arguments and folder."""
    def node():
        r = subprocess.run(["node", str(SCRIPT), *args], cwd=cwd, capture_output=True)
        return r.returncode, r.stdout, r.stderr
    return recorded(node, roots=[cwd]), port(cwd, args)


def assert_same(cwd, args):
    """The port answers as the script did."""
    node, port = run(cwd, args)
    assert port == node


@pytest.mark.parametrize("args", [[], ["no-such-story", "010"], ["x", "30"]],
                         ids=lambda a: " ".join(a) or "no arguments")
def test_arguments(tmp_path, args):
    (tmp_path / "node_modules").symlink_to(REPO / "node_modules")
    (tmp_path / "content").mkdir()
    assert_same(tmp_path, args)


@pytest.mark.parametrize("args", [list(c) for c in small_sections()], ids=" ".join)
def test_real_stories(args):
    code, _, err = port(REPO, args)
    assert_smoke(code, err)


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
