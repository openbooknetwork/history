"""Runs story/validators/card_guard.py, the port of the retired scripts/card-guard.mjs, on wrong arguments and on
made-up stories in a temporary folder for the branches the real stories do not reach, and asserts the stdout, stderr
and exit code kept under expected/test_card_guard/ (see recorded.py). The script gave them, until the rule of
17 December 2026 turned the guard over: since then a card names no author of its plan, marks the figure with `*`, and
the page that shows it names the author in its notes. The made-up cases were recorded again from the port then, each
line read by hand. On a sample of the real stories it asserts only that the port runs to an end. Where node threw,
its stack trace is not ported: the port prints the line of it that names the error."""

import os
import subprocess
import sys
from pathlib import Path

import pytest
import yaml

from recorded import assert_smoke, recorded, small_sections

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "card-guard.mjs"
MODULE = "story.validators.card_guard"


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


@pytest.mark.parametrize("args", [[], [""], ["no-such-story"]], ids=lambda a: " ".join(a) or "no arguments")
def test_arguments(tmp_path, args):
    (tmp_path / "node_modules").symlink_to(REPO / "node_modules")
    (tmp_path / "content").mkdir()
    assert_same(tmp_path, args)


@pytest.mark.parametrize("args", [list(c) for c in small_sections()], ids=" ".join)
def test_real_stories(args):
    code, _, err = port(REPO, args)
    assert_smoke(code, err)


# figures whose authors the script finds in its several ways, each against a card that names none of them
FIGURES = [
    "Diodorus: more than 30,000 foot",
    "Aristobulus, in Plutarch: 34 killed",
    "Modern estimates: 40,000",
    "Arrian gives 30,000 foot, Diodorus 32,000",
    "About 5,000. Curtius Rufus: 6,000; Justin gives 7,000 (Orosius 8,000) — Polybius 9,000",
    "the Persians lost many, Greeks fewer, Heavy losses",
    "Ancient Writers: unknown",
    "Ctesias and Dinon: 400,000",
    "Unknown: Plutarch's Life says 20,000",
    "O’Brien-Smith gives 3,000; d'Este 4,000",
    "Ἀρριανός: 1,000",
    "ÉTIENNE Dupont, 12 000",
    12000,
    True,
    None,
    ["Livy: 5,000", "Polybius 6,000"],
    "Strabo:",
    ":Pliny 2,000",
    # authors of the new rule's plans, and what is none
    "British official history, in Wikipedia: about 20,000",
    "about 20,000 (Badsey)",
    "About 239,000 (21 March to 4 April)",
    "the Sixth and Fourth Armies: eight divisions",
    "Saint-Loup: 114 killed",
]


def made_up_story(root):
    """A story with a plan of battles that reaches each branch of the script, and its cards."""
    story = root / "content" / "made-up"
    plan = story / ".plan"
    (story).mkdir(parents=True)
    (story / "story.yaml").write_text("title: Made up\n")
    (plan).mkdir()
    (plan / "names.yaml").write_text("places:\n  - name: Saint-Loup\n")
    (root / "content" / "shared").mkdir()
    figures = [{"name": f"side-{i}", "family": f"f{i}", "strength": f, "casualties": f} for i, f in enumerate(FIGURES)]
    battles = [
        {"id": "figures", "sides": figures},
        # the card still names Diodorus, in another case, and Arrian: a page shows it and has no text yet
        {"id": "kept", "sides": [{"name": "A", "family": "a", "strength": "Diodorus: 30,000; Arrian gives 40,000"}]},
        # matched by name, then by place, then not at all
        {"id": "by-name", "sides": [{"name": "Macedon", "family": "x", "strength": "Arrian: 1"},
                                    {"name": "Persia", "family": "y", "strength": "Curtius: 2"},
                                    {"name": "Third", "family": "z", "strength": "Justin: 3"}]},
        {"id": "phased", "phases": True},
        {"id": "phased-without-file", "phases": True},
        {"id": "no-sides"},
        {"id": "unbuilt", "sides": [{"name": "A", "strength": "Arrian: 1"}]},
        {"id": "in-shared", "sides": [{"name": "A", "family": "a", "strength": "Arrian: 1"}]},
        # in the new form, shown by a page in a group folder whose notes name one author of three
        {"id": "starred", "sides": [{"name": "A", "family": "a", "strength": "Badsey: about 20,000; Wikipedia: 25,000",
                                     "casualties": "about 5,000 (Laffin)"}]},
        {"id": "", "sides": []},
        "a line that is no battle",
    ]
    (plan / "010-first").mkdir()
    (plan / "010-first" / "battles.yaml").write_text(yaml.safe_dump(battles, allow_unicode=True, sort_keys=False))
    (plan / "010-first" / "battles").mkdir()
    (plan / "010-first" / "battles" / "phased.yaml").write_text(yaml.safe_dump(
        {"card": {"sides": [{"name": "A", "family": "a", "strength": "Plutarch: 10", "casualties": "Arrian: 2"}]}}))
    (plan / "020-second").mkdir()
    (plan / "020-second" / "battles.yaml").write_text("- id: kept\n  sides:\n    - name: A\n      family: a\n"
                                                      "      strength: 'Diodorus: 30,000'\n")
    (plan / "030-dupes").mkdir()
    (plan / "030-dupes" / "battles.yaml").write_text("- id: x\n  id: y\n")
    (plan / "040-empty").mkdir()
    (plan / "040-empty" / "battles.yaml").write_text("# nothing yet\n")
    (plan / "notes").mkdir()

    cards = story / "shared" / "battles"
    for ident, sides in {
        "figures": [{"name": f"side-{i}", "color": f"f{i}", "strength": "", "casualties": "none"}
                    for i in range(len(FIGURES))],
        "kept": [{"name": "A", "color": "a", "strength": "diodorus gives 30,000, ARRIAN 40,000"}],
        "by-name": [{"name": "Persia", "color": "q", "strength": "Curtius: 2"},
                    {"name": "Macedon", "color": "q", "strength": "nobody"}],
        "phased": [{"name": "A", "color": "a", "strength": "Plutarch says 10"}, "a side that is a string"],
        "starred": [{"name": "A", "color": "a", "strength": "About 20,000, or 25,000*", "casualties": "About 5,000*"}],
    }.items():
        (cards / ident).mkdir(parents=True)
        (cards / ident / "battle.yaml").write_text(yaml.safe_dump({"sides": sides}, allow_unicode=True))
    shared = root / "content" / "shared" / "battles" / "group" / "in-shared"
    shared.mkdir(parents=True)
    (shared / "battle.yaml").write_text("sides:\n  - name: A\n    color: a\n    strength: 'Arrian: 1'\n")
    (root / "content" / "shared" / "battles" / "group" / "kept" / "battle.yaml").parent.mkdir(parents=True)
    (root / "content" / "shared" / "battles" / "group" / "kept" / "battle.yaml").write_text("sides: []\n")

    pages = story / "pages" / "010-first"
    (pages / "020-group" / "010-starred" / "text").mkdir(parents=True)
    (pages / "020-group" / "010-starred" / "page.yaml").write_text("battle: starred\n")
    (pages / "020-group" / "010-starred" / "text" / "en.md").write_text(
        "Body.\\*\n\n### Notes\n\n\\* Figures: Badsey.\n")
    (pages / "030-kept").mkdir(parents=True)
    (pages / "030-kept" / "page.yaml").write_text("battle: kept\n")

    bare = root / "content" / "no-plan"
    bare.mkdir()
    (bare / "story.yaml").write_text("title: No plan\n")
    broken = root / "content" / "broken-card"
    (broken / ".plan" / "010-a").mkdir(parents=True)
    (broken / "story.yaml").write_text("title: Broken\n")
    (broken / ".plan" / "010-a" / "battles.yaml").write_text("- id: b\n  sides:\n    - name: A\n")
    (broken / "shared" / "battles" / "b").mkdir(parents=True)
    (broken / "shared" / "battles" / "b" / "battle.yaml").write_text("sides: 1\nsides: 2\n")


@pytest.mark.parametrize("args", [
    ["made-up", "010"], ["made-up", "020"], ["made-up", "030"], ["made-up", "040"], ["made-up", "010", "020"],
    ["made-up", "050"], ["made-up"], ["no-plan"], ["broken-card"],
])
def test_made_up(tmp_path, args):
    made_up_story(tmp_path)
    assert_same(tmp_path, args)
