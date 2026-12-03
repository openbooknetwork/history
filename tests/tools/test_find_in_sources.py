"""Runs story/tools/find_in_sources.py, the port of scripts/find-in-sources.mjs, on wrong arguments, on made-up
stories in a temporary folder and on two searches of real stories, and asserts the same exit code, stdout, stderr
and result file as the script gave. What the script answered is kept under expected/find_in_sources/, one JSON
file a case, so that a normal run needs no node; where the environment sets RECORD_NODE=1, the script is run again
and its answer written over the file. The usage line names the port's own command, and is compared with that
changed; the name of the default result file holds the process number, and is compared with it masked."""

import json
import os
import re
import subprocess
import sys
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "find-in-sources.mjs"
MODULE = "story.tools.find_in_sources"
EXPECTED = Path(__file__).resolve().parent / "expected" / "find_in_sources"
RECORD = os.environ.get("RECORD_NODE") == "1"
NODE_USAGE = ("usage: node scripts/find-in-sources.mjs <story> [--in <part of a file name>,...] [--around <lines>] "
              "[--hits <n>] [--out <file>] <term or name:first-last> ..., from the repo root")
PORT_USAGE = ("usage: uv run python -m story.tools.find_in_sources <story> [--in <part of a file name>,...] "
              "[--around <lines>] [--hits <n>] [--out <file>] <term or name:first-last> ..., from the repo root")


def normal(text, cwd, out=None):
    """A run's text with its folder kept as <root> and the folder of --out's file as <out>, the process number of a default result file as <pid>, and the
    usage line as the port's."""
    text = text.replace(str(Path(out).parent), "<out>") if out else text
    text = text.replace(str(cwd), "<root>").replace(NODE_USAGE, PORT_USAGE)
    return re.sub(r"(\.cache/find/[^/\s]+)-\d+\.txt", r"\1-<pid>.txt", text)


def answer(command, cwd, args, out=None):
    """(exit code, stdout, stderr, result file) of one run. The result file is the one --out names, or else the
    only one under .cache/find/, which is emptied first."""
    cache = Path(cwd) / ".cache" / "find"
    for f in cache.glob("*") if cache.is_dir() else []:
        f.unlink()
    if out and Path(out).exists():
        Path(out).unlink()
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    r = subprocess.run([*command, *args], cwd=cwd, env=env, capture_output=True)
    written = [Path(out)] if out and Path(out).exists() else sorted(cache.glob("*")) if cache.is_dir() else []
    file = written[0].read_bytes().decode("utf-8") if written else None
    return {"code": r.returncode, "stdout": normal(r.stdout.decode("utf-8"), cwd, out),
            "stderr": normal(r.stderr.decode("utf-8"), cwd, out),
            "file": None if file is None else normal(file, cwd, out)}


def assert_same(name, cwd, args, out=None):
    """The port answers as the script did, as recorded under expected/ or, with RECORD_NODE=1, as it does now."""
    expected = EXPECTED / f"{name}.json"
    if RECORD:
        node = answer(["node", str(SCRIPT)], cwd, args, out)
        expected.parent.mkdir(parents=True, exist_ok=True)
        expected.write_text(json.dumps(node, ensure_ascii=False, indent=1) + "\n")
    node = json.loads(expected.read_text())
    port = answer([sys.executable, "-m", MODULE], cwd, args, out)
    if node["code"] == 1 and "\n    at " in node["stderr"]:
        assert port["code"] == 1 and port["stdout"] == node["stdout"]
    else:
        assert port == node


LONG = "x" * 398 + "\U0001F600" + "tail " * 20


def story(tmp_path):
    """A made-up story with two folders of sources, files of several kinds and one of no kind, a line broken in a
    phrase, a hyphen, Windows line ends, a long line with a character outside the Basic Multilingual Plane at the
    cut, and a file of many hits."""
    root = tmp_path / "content" / "group" / "made-up"
    (tmp_path / "content" / "shared").mkdir(parents=True)
    refs, wiki = root / ".references", root / ".wikipedia"
    refs.mkdir(parents=True)
    wiki.mkdir()
    (root / "story.yaml").write_text("title: made up\n")
    (refs / "arrian-anabasis.txt").write_text(
        "Book one\n\nAfter this the king made a night\ncrossing of the river.\nThe NIGHT-crossing was "
        "bold.\nPelium fell.\n" + LONG + "\nend\n")
    (refs / "bosworth.md").write_text("Night crossing, said Bosworth.\r\nPelium again.\r\n")
    (refs / "notes.pdf").write_text("night crossing in a pdf\n")
    (refs / "many.html").write_text("".join(f"line {i} the river\n" for i in range(700)))
    (wiki / "Alexander.wiki").write_text("Alexander crossed by night. A crossing.\nPelium\n")
    (wiki / "arrian-notes.txt").write_text("Arrian's own notes\n")
    return tmp_path


@pytest.mark.parametrize("args", [[], [""], ["made-up"], ["no-such-story", "x"], ["--in", "x", "made-up"]],
                         ids=lambda a: "_".join(a) or "no-arguments")
def test_arguments(tmp_path, args):
    assert_same("arguments-" + ("_".join(args) or "none"), story(tmp_path), args)


CASES = {
    "terms": ["made-up", "night crossing", "Pelium", "nothing-here", "  river  "],
    "in": ["made-up", "--in", "Arrian, BOSWORTH", "night crossing", "Pelium"],
    "around-hits": ["made-up", "--around", "0", "--hits", "2", "river", "Pelium"],
    "around-not-a-number": ["made-up", "--around", "abc", "--hits", "-1", "river", "Pelium"],
    "flag-at-the-end": ["made-up", "Pelium", "--hits"],
    "ranges": ["made-up", "anabasis:2-5", "bosworth:0-99", "arrian:1-2", "nowhere:1-3", "notes.pdf:1-1",
               "anabasis:7-7", "anabasis:9-4"],
    "long-line": ["made-up", "tail", "xxxx"],
    "more-than-400-lines": ["made-up", "--around", "1", "--hits", "200", "the river"],
}


@pytest.mark.parametrize("name", CASES)
def test_cases(tmp_path, name):
    assert_same(name, story(tmp_path), CASES[name])


def test_out(tmp_path):
    cwd = story(tmp_path)
    assert_same("out", cwd, ["made-up", "--out", str(cwd / "scratch" / "deep" / "found.txt"), "--hits", "300",
                             "river"], out=cwd / "scratch" / "deep" / "found.txt")


REAL = {
    "alexander": ["alexander-the-great", "--in", "anabasis", "Pelium", "night crossing", "anabasis:100-110"],
    "joan": ["joan-of-arc", "Orleans", "Charles VII", "Pucelle"],
}


@pytest.mark.parametrize("name", REAL)
def test_real_stories(tmp_path, name):
    out = tmp_path / "found.txt"
    assert_same("real-" + name, REPO, [*REAL[name][:1], "--out", str(out), *REAL[name][1:]], out=out)
