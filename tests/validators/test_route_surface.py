"""Runs scripts/route-surface.mjs and its port, story/validators/route_surface.py, side by side and asserts the same
stdout, stderr and exit code: on every story of content/ with each of its sections, on route files and inline lines
of the first form, and on a made-up story in a temporary folder for the branches the real ones do not reach. The
script writes nothing, so content/ is read in place. Where node throws, its stack trace is not ported: the port
prints the line of it that names the error.

The script samples each route every 200 m, and a long voyage it reads as a march measures every sample against
every coast near it: node takes many minutes on such a section, and the test as long."""

import json
import os
import subprocess
import sys
from pathlib import Path

import pytest
import yaml

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "route-surface.mjs"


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


def real_cases():
    """Every story with each of its sections, the options on one, route files of the first form, wrong arguments."""
    cases = [[], [""], ["alexander-the-great"], ["no-such-story", "010"], ["alexander-the-great", "999"],
             ["land"], ["sea"]]
    for story in stories():
        cases += [[story.name, s] for s in sections(story)]
    one = ["alexander-the-great", "030"]
    routes = REPO / "content" / "alexander-the-great" / "routes"
    files = sorted(str(p.relative_to(REPO)) for p in routes.rglob("*-334.geojson"))[:4]
    cases += [
        [*one, "--sea", "crossing-alexander-334"], [*one, "--land", "crossing-parmenion-334"],
        [*one, "--sea", "crossing-alexander-334,troy-arisbe-334", "--land", ","], [*one, "--sea", "no-such-route"],
        [*one, "--sea"], [*one, "--bogus", "x"], [*one, "extra"], ["sea", *files], ["land", *files],
        ["sea", "[[23.62,37.94],[23.45,37.75]]"], ["land", "[[-40,30],[-39.9,30.05]]"],
    ]
    return cases


def run(cwd, args):
    """The script's and the port's (status, stdout, stderr) for the same arguments, run from the same folder."""
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    node = subprocess.run(["node", str(SCRIPT), *args], cwd=cwd, capture_output=True)
    port = subprocess.run([sys.executable, "-m", "story.validators.route_surface", *args], cwd=cwd, env=env,
                          capture_output=True)
    return (node.returncode, node.stdout, node.stderr), (port.returncode, port.stdout, port.stderr)


def assert_same(cwd, args):
    """The port answers as the script does; where node threw, the port's one line stands in its error."""
    (ncode, nout, nerr), (pcode, pout, perr) = run(cwd, args)
    assert (pcode, pout) == (ncode, nout)
    if ncode == 1 and b"\n    at " in nerr:
        assert perr.strip() and perr.strip() in nerr.splitlines()
    else:
        assert perr == nerr


@pytest.mark.parametrize("args", real_cases(), ids=lambda a: " ".join(a) or "no arguments")
def test_real_stories(args):
    assert_same(REPO, args)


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
