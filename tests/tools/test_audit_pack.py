"""Runs story/tools/audit_pack.py, the port of scripts/audit-pack.mjs, side by side with the script, on made-up
stories in a temporary folder and on two quick cases of a real story, and asserts the same exit code, stdout, stderr
and files written.

What node answered is kept under expected/audit_pack/<case>.json, so that a normal run needs no node. With
RECORD_NODE=1 the script is run again, its answer is written there and the port is compared with it at once. The
file a build writes its zones to is named there as it is now, zones.topo.json.

A made-up story has no node_modules beside it, so its build cannot start and fails at once, as each check that
reads the build does: the pack runs every check of its kind in a second or two. The time each check took, the
temporary folder's path and the command the usage line names are made alike before the two are compared."""

import json
import os
import re
import subprocess
import sys
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "audit-pack.mjs"
EXPECTED = Path(__file__).resolve().parent / "expected" / "audit_pack"
RECORD = os.environ.get("RECORD_NODE") == "1"


def outcome(cmd, cwd, out):
    """The (status, stdout, stderr, files) of a command run in cwd: files are those under out, by their path."""
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, env={**os.environ, "PYTHONPATH": str(REPO)}, timeout=120)
    files = {}
    base = Path(cwd) / out if out else None
    if base and base.is_dir():
        for f in sorted(base.rglob("*")):
            if f.is_file():
                files[str(f.relative_to(cwd))] = f.read_bytes().decode("utf-8", "replace")
    return [r.returncode, r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace"), files]


def alike(value, cwd):
    """A run's answer with what differs from run to run made the same."""
    if isinstance(value, dict):
        return {alike(k, cwd): alike(v, cwd) for k, v in value.items()}
    if isinstance(value, list):
        return [alike(v, cwd) for v in value]
    if isinstance(value, str):
        value = value.replace(os.path.realpath(cwd), "<tmp>").replace(str(cwd), "<tmp>")
        value = re.sub(r"\(\d+s\)", "(Ns)", value)
        return value.replace("node scripts/audit-pack.mjs", "python -m story.tools.audit_pack")
    return value


def compare(case, cwd, args, out=None):
    """Runs the port, and the script too where RECORD_NODE=1, and asserts the two answered alike."""
    file = EXPECTED / f"{case}.json"
    if RECORD:
        node = alike(outcome(["node", str(SCRIPT), *args], cwd, out), cwd)
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(json.dumps(node, indent=1, ensure_ascii=False) + "\n")
        if out:
            subprocess.run(["rm", "-rf", str(Path(cwd) / out)], check=True)
    expected = json.loads(file.read_text())
    got = alike(outcome([sys.executable, "-m", "story.tools.audit_pack", *args], cwd, out), cwd)
    assert got == expected


def write(root, files):
    """Writes each file of a mapping of paths to texts under root."""
    for name, text in files.items():
        f = Path(root) / name
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(text)


def square(w, s, e, n):
    """A GeoJSON feature of a box."""
    ring = [[w, s], [e, s], [e, n], [w, n], [w, s]]
    return json.dumps({"type": "Feature", "geometry": {"type": "Polygon", "coordinates": [ring]}})


@pytest.fixture
def story(tmp_path):
    """A made-up story, s, with a section 010 of three pages, its plan, its zones and a battle's generator."""
    write(tmp_path, {
        "content/s/story.yaml": "title: S\n",
        "content/s/pages/010-first/010-alpha/page.yaml": "zones: [big, small-1700]\nbbox: [0, 0, 10, 10]\n",
        "content/s/pages/010-first/020-beta/page.yaml": "zones: [big]\nbbox: [0, 0, 20, 20]\n",
        "content/s/pages/010-first/030-gamma/page.yaml":
            "zones: [tiny]\nbbox: [0, 0, 100, 100]\nunits:\n  - {side: red, at: [1.5, 2], width: 3}\n"
            "  - {side: blue, at: [4, 5], width: 3}\n  - {side: red, at: [9, 9], width: 3}\n",
        "content/s/pages/010-first/020-beta/out.txt": "same",
        "content/s/pages/020-second/010-delta/page.yaml": "zones: [other]\n",
        "content/s/.plan/010-first/pages.yaml":
            "pages:\n  - {id: alpha}\n  - {id: beta, phase_of: hill-1700}\n  - {id: gamma, phase_of: hill-1700}\n"
            "  - {id: unbuilt, phase_of: ford-1701}\n",
        "content/s/shared/zones.yaml": "small-1700:\n  zone: small\n",
        "content/s/shared/zones/big.geojson": square(0, 0, 10, 10),
        "content/s/shared/zones/small.geojson": square(1, 1, 2, 2),
        "content/s/shared/zones/tiny.geojson": square(1, 1, 2, 2),
        "content/s/shared/zones/other.geojson": square(50, 50, 51, 51),
        "content/s/.plans/hill.mjs": "// hill-1700\nimport fs from 'fs';\n"
            "fs.writeFileSync('content/s/pages/010-first/020-beta/out.txt', 'same');\n",
    })
    return tmp_path


@pytest.mark.parametrize("case, args", [
    ("no-arguments", []),
    ("battle-without-value", ["s", "010", "--battle"]),
    ("out-takes-flag", ["s", "010", "--out", "--phone"]),
    ("pages-empty", ["s", "all", "--pages", ","]),
    ("zones-with-section", ["s", "010", "--zones", "big"]),
    ("zones-with-pages", ["s", "all", "--zones", "big", "--pages", "alpha"]),
    ("pages-with-section", ["s", "010", "--pages", "alpha"]),
    ("stray", ["s", "010", "extra", "--loud"]),
    ("bad-section", ["s", "01"]),
    ("all-alone", ["s", "all"]),
    ("all-with-battle", ["s", "all", "--pages", "alpha", "--battle", "x"]),
    ("no-story", ["nope", "010"]),
    ("page-missing", ["s", "all", "--pages", "alpha,omega", "--out", "pack"]),
    ("zones-shown-nowhere", ["s", "all", "--zones", "nowhere", "--out", "pack"]),
    ("battle-unplanned", ["s", "010", "--battle", "nothing", "--out", "pack"]),
    ("battle-unbuilt", ["s", "010", "--battle", "ford-1701", "--out", "pack"]),
])
def test_stops(story, case, args):
    compare(case, story, args, "pack" if "--out" in args else None)


def test_section(story):
    compare("section", story, ["s", "010", "--out", "pack"], "pack")


def test_section_default_out(story):
    compare("section-default-out", story, ["s", "020", "--no-shots"], ".cache")


def test_zones(story):
    compare("zones", story, ["s", "all", "--zones", "big,small-1700,tiny,nowhere", "--out", "pack"], "pack")


def test_pages(story):
    compare("pages", story, ["s", "all", "--pages", "delta,alpha", "--out", "pack"], "pack")


def test_battle_steady(story):
    compare("battle-steady", story, ["s", "010", "--battle", "hill-1700", "--out", "pack"], "pack")


def test_battle_changing(story):
    write(story, {"content/s/.plans/hill.mjs": "// hill-1700\nimport fs from 'fs';\n"
                  "fs.writeFileSync('content/s/pages/010-first/020-beta/out.txt', String(Math.random()));\n"})
    compare("battle-changing", story, ["s", "010", "--battle", "hill-1700", "--out", "pack"], "pack")


def test_battle_two_generators(story):
    write(story, {"content/s/.plans/hill-too.cjs": "// hill-1700\n", "content/s/.plans/zones.mjs": "// hill-1700\n"})
    compare("battle-two-generators", story, ["s", "010", "--battle", "hill-1700", "--out", "pack"], "pack")


# two real cases that stop before any check runs, so they take no build
@pytest.mark.parametrize("case, args", [
    ("real-battle-unplanned", ["alexander-the-great", "020", "--battle", "no-such-battle", "--out", "PACK"]),
    ("real-zones-nowhere", ["alexander-the-great", "all", "--zones", "no-such-zone", "--out", "PACK"]),
])
def test_real(tmp_path, case, args):
    out = str(tmp_path / "pack")
    args = [out if a == "PACK" else a for a in args]
    compare(case, REPO, args)


def test_built(story):
    # a stand-in for harita whose build ends well and says two lines, which a build's verdict does not count
    write(story, {"node_modules/.bin/harita": "#!/bin/sh\nmkdir -p \"$5\"\necho built\necho 3 pages\n"})
    (story / "node_modules/.bin/harita").chmod(0o755)
    compare("built", story, ["s", "all", "--pages", "alpha", "--no-shots", "--out", "pack"], "pack")
