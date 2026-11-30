"""Runs scripts/points.mjs and its port, story/validators/points.py, side by side and asserts the same stdout,
stderr and exit code: on every story of content/ with each of its sections, with the argument forms the script
takes, and on a made-up story in a temporary folder for the branches the real ones do not reach. The script writes
nothing, so content/ is read in place. Where node throws, its stack trace is not ported: the port prints the line
of it that names the error."""

import json
import os
import subprocess
import sys
from pathlib import Path

import pytest
import yaml

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "points.mjs"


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
    """Every story with each of its sections, then the options and wrong arguments on one section."""
    cases = [[], ["no-such-story", "010"], ["alexander-the-great"], ["alexander-the-great", "999"]]
    for story in stories():
        cases += [[story.name, s] for s in sections(story)]
    one = ["alexander-the-great", "030"]
    cases += [
        [*one, "--near", "5"], ["--near", "2.5", *one], [*one, "--near", "0"], [*one, "--near", ""],
        [*one, "--near", "abc"], [*one, "--near", "0x10"], [*one, "--near", "1e1"], [*one, "--near", "-1"],
        [*one, "--near", "Infinity"], [*one, "--near"], [*one, "--cache", "no-such-cache"],
        [*one, "--cache", "./.cache/kitap/"], [*one, "--bogus", "1"], [*one, "--toString", "1"], [*one, "extra"],
    ]
    return cases


def run(cwd, args):
    """The script's and the port's (status, stdout, stderr) for the same arguments, run from the same folder."""
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    node = subprocess.run(["node", str(SCRIPT), *args], cwd=cwd, capture_output=True)
    port = subprocess.run([sys.executable, "-m", "story.validators.points", *args], cwd=cwd, env=env,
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


def square(west, south, east, north, **properties):
    """A zone drawing: a square Feature."""
    ring = [[west, south], [east, south], [east, north], [west, north], [west, south]]
    return {"type": "Feature", "properties": properties, "geometry": {"type": "Polygon", "coordinates": [ring]}}


def write(path, text):
    """Writes a file, its folders first."""
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text if isinstance(text, str) else json.dumps(text))


def made_up_story(root):
    """A story in Greece whose sections reach each branch: a plan with and without map.yaml, built and uncut
    zones, families that outrank each other, an alias of a zone in zones.yaml and one that loops, a shared zone,
    a zone with no shape, a page with no zones, places outside the bbox or with no point, and built pages with a
    battle's phase page among them."""
    (root / "node_modules").symlink_to(REPO / "node_modules")
    story = root / "content" / "made-up"
    write(story / "story.yaml", yaml.safe_dump({"harita": {"families": {"greek": {"priority": 1},
                                                                         "persian": {"priority": 2}}}}))
    write(story / "shared" / "markers.yaml", yaml.safe_dump({
        "athens": {"lnglat": [23.72, 37.98]}, "thebes": {"lnglat": [23.32, 38.32]},
        "sparta": {"lnglat": [22.43, 37.07]}, "delphi": {"lnglat": [22.5, 38.48]},
        "sea": {"lnglat": [25.0, 36.0]}, "no-point": {"name": "nowhere"}}))
    write(story / "zones" / "attica.geojson", square(23.0, 37.5, 24.2, 38.4, family="greek"))
    write(story / "zones" / "persia.geojson", {"type": "FeatureCollection",
                                                 "features": [square(22.9, 37.0, 25.5, 39.0, family="persian")]})
    write(story / "zones" / "boeotia.geojson", square(23.0, 38.1, 23.6, 38.5))
    write(story / "zones.yaml", yaml.safe_dump({"attica-greater": {"zone": "attica", "family": "persian"},
                                                "loop-a": {"zone": "loop-b"}, "loop-b": {"zone": "loop-a"},
                                                "plain": {"name": "not an alias"}}))
    write(root / "content" / "shared" / "zones" / "peloponnese" / "zone.geojson",
          square(21.0, 36.3, 23.2, 38.2, family="greek"))
    plan = story / ".plan"
    write(plan / "010-first" / "pages.yaml", yaml.safe_dump([
        {"id": "north", "markers": ["athens", "thebes", "delphi", "no-point", "ghost"]},
        {"id": "south", "markers": ["sparta", "athens", "sea"]},
        {"id": "empty", "markers": ["athens"]},
        {"id": "phase", "phase_of": "north", "markers": ["athens"]},
        {"markers": ["athens"]},
    ]))
    write(plan / "010-first" / "map.yaml", yaml.safe_dump({
        "north": {"zones": ["attica", "persia", "boeotia", "attica-greater", "loop-a", "nothing"],
                  "bbox": [23.0, 37.5, 24.0, 38.4]},
        "south": {"zones": ["peloponnese", "attica", "persia"], "bbox": [21, 36, 23, 38]},
        "empty": {"zones": []},
    }))
    write(plan / "020-second" / "pages.yaml", yaml.safe_dump({"id": "alone", "markers": ["athens", "sparta"]}))
    built = {"shapes": {"attica": {**square(23.1, 37.6, 24.1, 38.3), "bbox": [23.1, 37.6, 24.1, 38.3]},
                        "persia": square(22.9, 37.0, 25.5, 39.0), "broken": {"type": "Feature", "geometry": None}}}
    write(root / "built" / "stories" / "made-up" / "zones.json", built)
    pages = story / "pages" / "030-third"
    write(pages / "010-map" / "page.yaml", yaml.safe_dump({"markers": ["athens", "thebes"],
                                                          "zones": ["attica", "broken"], "bbox": "not a list"}))
    write(pages / "020-group" / "030-inner" / "page.yaml", yaml.safe_dump({"markers": ["sparta"],
                                                                         "zones": ["peloponnese"]}))
    write(pages / "040-plan" / "page.yaml", yaml.safe_dump({"emblem": {"kind": "battle-plan"}, "markers": ["athens"]}))
    write(story / "pages" / "040-fourth" / "010-a" / "page.yaml", "")


@pytest.mark.parametrize("args", [
    ["made-up", "010"], ["made-up", "010", "--cache", "built"], ["made-up", "010", "--near", "20"],
    ["made-up", "020"], ["made-up", "020", "--cache", "built"], ["made-up", "030"],
    ["made-up", "030", "--cache", "built"], ["made-up", "040"], ["made-up", "050"],
])
def test_made_up(tmp_path, args):
    made_up_story(tmp_path)
    assert_same(tmp_path, args)
