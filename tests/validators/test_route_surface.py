"""Runs story/validators/route_surface.py, the port of the retired scripts/route-surface.mjs, on wrong arguments
and on made-up stories in a temporary folder for the branches the real stories do not reach, and asserts the
same stdout, stderr and exit code as the script gave, kept under expected/test_route_surface/ (see recorded.py). On a
sample of the real stories it asserts only that the port runs to an end. Where node threw, its stack trace is not
ported: the port prints the line of it that names the error."""

import json
import os
import subprocess
import sys
from pathlib import Path

import pytest
import yaml

from recorded import assert_smoke, recorded, small_sections

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "route-surface.mjs"
MODULE = "story.validators.route_surface"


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
    (ncode, nout, nerr), (pcode, pout, perr) = run(cwd, args)
    assert (pcode, pout) == (ncode, nout)
    if ncode == 1 and b"\n    at " in nerr:
        assert perr.strip() and perr.strip() in nerr.splitlines()
    else:
        assert perr == nerr


ARGUMENTS = [[], [""], ["no-such-story", "010"], ["land"], ["sea"], ["sea", "[[23.62,37.94],[23.45,37.75]]"],
             ["land", "[[-40,30],[-39.9,30.05]]"]]


@pytest.mark.parametrize("args", ARGUMENTS, ids=lambda a: " ".join(a) or "no arguments")
def test_arguments(tmp_path, args):
    (tmp_path / "node_modules").symlink_to(REPO / "node_modules")
    (tmp_path / "content").mkdir()
    assert_same(tmp_path, args)


@pytest.mark.parametrize("args", [list(c) for c in small_sections()], ids=" ".join)
def test_real_stories(args):
    code, _, err = port(REPO, args)
    assert_smoke(code, err)


def line(coords, **properties):
    """A route file: a LineString Feature."""
    return {"type": "Feature", "properties": properties, "geometry": {"type": "LineString", "coordinates": coords}}


def write(path, data):
    """Writes a file, its folders first."""
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(data if isinstance(data, str) else json.dumps(data))


def made_up_story(root):
    """A story around Athens whose sections reach each branch: a plan's routes read as sea by their id, their name
    or their stations, a route not drawn, one that is no LineString, one in a FeatureCollection, one with its own
    bbox, a route twice, and built pages whose routes nest."""
    (root / "node_modules").symlink_to(REPO / "node_modules")
    story = root / "content" / "made-up"
    write(story / "story.yaml", "title: Made up\n")
    routes = story / "routes"
    write(routes / "fleet-piraeus.geojson", line([[23.62, 37.94], [23.45, 37.75], [23.3, 37.6]]))
    write(routes / "athens-thebes.geojson", line([[23.72, 37.98], [23.5, 38.1], [23.32, 38.32]], name="the march"))
    write(routes / "named.geojson", line([[23.62, 37.94], [23.55, 37.85]], name="The Athenian Galleys"))
    write(routes / "stations.geojson", line([[23.62, 37.94], [23.55, 37.85]]))
    write(routes / "crossing.geojson", {"type": "FeatureCollection", "features": [
        line([[23.55, 37.93], [23.47, 37.95]])]})
    write(routes / "boxed.geojson", {**line([[23.0, 38.0], [23.1, 38.05]]), "bbox": [22.9, 37.9, 23.2, 38.1]})
    write(routes / "area.geojson", {"type": "Feature", "properties": {}, "geometry": {"type": "Polygon",
                                    "coordinates": [[[23, 38], [23.1, 38], [23.1, 38.1], [23, 38]]]}})
    write(story / "zones" / "sub" / "routes" / "deep.geojson", line([[23.72, 37.98], [23.62, 37.94]]))
    write(story / ".plan" / "010-first" / "map.yaml", yaml.safe_dump({
        "harbour": {"routes": [{"id": "fleet-piraeus"}, {"id": "named"},
                               {"id": "stations", "stations": ["Piraeus", "then by sea to Aegina"]},
                               {"id": "crossing", "stations": "ferried"}, {"name": "no id"}]},
        "inland": {"routes": [{"id": "athens-thebes", "stations": [None, 5, "Thebes"]}, {"id": "missing"},
                              {"id": "area"}, {"id": "athens-thebes"}, {"id": "boxed"}, {"id": "deep"}]},
        "empty": None,
    }))
    write(story / ".plan" / "020-second" / "pages.yaml", "- id: a\n")
    pages = story / "pages" / "020-second"
    write(pages / "010-a" / "page.yaml", yaml.safe_dump({"routes": [["athens-thebes", ["named"]], "missing"]}))
    write(pages / "020-group" / "030-b" / "page.yaml", yaml.safe_dump({"routes": "crossing"}))
    write(pages / "040-c" / "page.yaml", "title: no routes\n")


@pytest.mark.parametrize("args", [
    ["made-up", "010"], ["made-up", "010", "--sea", "athens-thebes", "--land", "fleet-piraeus,named"],
    ["made-up", "010", "--sea", "missing"], ["made-up", "010", "--land", "nope"], ["made-up", "020"],
    ["made-up", "020", "--sea", "named"], ["made-up", "030"],
    ["sea", "content/made-up/routes/fleet-piraeus.geojson", "content/made-up/routes/boxed.geojson"],
    ["land", "content/made-up/routes/athens-thebes.geojson", "[[23.6,37.9],[23.7,37.95],[23.8,37.9]]"],
])
def test_made_up(tmp_path, args):
    made_up_story(tmp_path)
    assert_same(tmp_path, args)
