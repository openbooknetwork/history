"""The port of scripts/placeholders.mjs, story/tools/placeholders.py, against what the script answered.

Each case builds a made-up repo root in tmp_path, with a story under content/ and a stand-in for
node_modules/.bin/harita that prints the lines of a check, and runs the port there. What the script answered in the
same case, its exit status, stdout and stderr, is kept in expected/placeholders/<case>.json, with the folder of the
case as <root>. With RECORD_NODE=1 the script is run instead, the file is written, and the port is compared with it
live. Neither writes a file. The real-story case runs the port alone, and against the script live where
RECORD_NODE=1."""

import json
import os
import subprocess
import sys
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "placeholders.mjs"
EXPECTED = Path(__file__).resolve().parent / "expected" / "placeholders"
RECORD = os.environ.get("RECORD_NODE") == "1"


def port(cwd, *args):
    """The port's (status, stdout, stderr) in a folder."""
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    run = subprocess.run([sys.executable, "-m", "story.tools.placeholders", *args], cwd=cwd, env=env,
                         capture_output=True, timeout=300)
    return run.returncode, run.stdout.decode(), run.stderr.decode()


def node(cwd, *args):
    """The script's (status, stdout, stderr) in a folder."""
    run = subprocess.run(["node", str(SCRIPT), *args], cwd=cwd, capture_output=True, timeout=300)
    return run.returncode, run.stdout.decode(), run.stderr.decode()


def expected(case, cwd, *args):
    """What the script answered in a case: run and written where RECORD_NODE=1, else read back."""
    file = EXPECTED / f"{case}.json"
    if RECORD:
        code, out, err = node(cwd, *args)
        file.parent.mkdir(parents=True, exist_ok=True)
        keep = {"code": code, "stdout": out.replace(str(cwd), "<root>"), "stderr": err.replace(str(cwd), "<root>")}
        file.write_text(json.dumps(keep, ensure_ascii=False, indent=1) + "\n")
        return code, out, err
    keep = json.loads(file.read_text())
    return keep["code"], keep["stdout"].replace("<root>", str(cwd)), keep["stderr"].replace("<root>", str(cwd))


def write(root, files):
    """Writes {relative path: text} under root."""
    for name, text in files.items():
        path = root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text)


def harita(root, said_out, said_err=""):
    """A stand-in for harita that prints these lines to stdout and stderr, whatever it is asked."""
    write(root, {"out.txt": said_out, "err.txt": said_err})
    tool = root / "node_modules" / ".bin" / "harita"
    write(root, {"node_modules/.bin/harita": f"#!/bin/sh\ncat '{root}/out.txt'\ncat '{root}/err.txt' >&2\n"})
    tool.chmod(0o755)


PLAN = {
    "content/demo/story.yaml": "title: Demo\n",
    "content/demo/.plan/010-start/text.yaml": """pages:
  first-page:
    images:
      - name: hydaspes-coin
        on: a marker
      - name: river-view
      - name: 12
        on: [a, b]
      - just-a-string
  second-page:
    images: not-a-list
  third-page:
    images:
      - name: card-image
        on: the card
""",
    "content/demo/.plan/images/010.yaml": """- placeholder: hydaspes-coin
  image: coin-of-porus-1a2b3c
- placeholder: river-view
- placeholder: nobody
  image: other
""",
    "content/demo/.plan/020-later/text.yaml": "pages: [{images: [{name: listed-page}]}]\n",
    "content/demo/.plan/images/020.yaml": "- placeholder: listed-page\n  image: null\n",
    "content/demo/.plan/030-broken/text.yaml": "pages: {a: [\n",
    "content/demo/.plan/notes.yaml": "x: 1\n",
    "content/demo/pages/010-start/first-page/markers.yaml": "m-coin:\n  image: hydaspes-coin\nm-other:\n  image: x\n",
    "content/demo/shared/markers.yaml": "m-river:\n  image: river-view\n",
    "content/demo/.hidden/markers.yaml": "m-hidden:\n  image: card-image\n",
}

LINES = """waiting: image "hydaspes-coin" in first-page, page 1
waiting: image "mistyped-id" in second-page, somewhere
waiting: image "lost-one"
first-page: unknown image "river-view"
first-page: unknown image "not-planned"
first-page: unknown marker "m-coin"
first-page: unknown marker "m-hidden"
waiting: text of third-page, not written
fourth-page: text/en.md is missing
   
first-page: a route crosses itself
3 problems
ok
"""

CASES = {
    "no-arguments": ({}, None, []),
    "no-story": ({"content/other/story.yaml": "title: x\n"}, "ok\n", ["missing"]),
    "mixed": (PLAN, (LINES, "first-page: a stderr line\n2 problems\n"), ["demo", "first-page"]),
    "clean": (PLAN, ("ok\n", ""), ["demo"]),
    "no-harita": (PLAN, None, ["demo"]),
    "one-of-each": (PLAN, ('waiting: image "12" in x, y\nwaiting: text of p, q\nonly fault\n', ""), ["demo"]),
    "group-folder": ({"content/group/inner/story.yaml": "title: x\n",
                      "content/group/inner/.plan/010-a/text.yaml": "pages:\n  p:\n    images:\n      - {name: a-b}\n"},
                     ('waiting: image "a-b" in p, x\nwaiting: image "zz"\n', ""), ["inner"]),
    "no-plan": ({"content/bare/story.yaml": "title: x\n"}, ('waiting: image "a"\n', ""), ["bare"]),
}


@pytest.mark.parametrize("case", sorted(CASES))
def test_case(case, tmp_path):
    """The port answers as the script did, in status, stdout and stderr."""
    files, said, args = CASES[case]
    write(tmp_path, files)
    (tmp_path / "content").mkdir(exist_ok=True)
    if said:
        harita(tmp_path, *said) if isinstance(said, tuple) else harita(tmp_path, said)
    before = sorted(p.relative_to(tmp_path) for p in tmp_path.rglob("*"))
    assert port(tmp_path, *args) == expected(case, tmp_path, *args)
    assert sorted(p.relative_to(tmp_path) for p in tmp_path.rglob("*")) == before


def test_real_story():
    """On a real story the port ends with 0 or 1 and no traceback, and where RECORD_NODE=1 answers as the script."""
    args = ("alexander-the-great", "league-renewed")
    if not (REPO / "content" / "alexander-the-great").is_dir():
        pytest.skip("the story is not here")
    got = port(REPO, *args)
    assert got[0] in (0, 1) and "Traceback" not in got[2], got[2]
    if RECORD:
        assert got == node(REPO, *args)
