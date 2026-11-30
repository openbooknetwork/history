"""Runs scripts/card-guard.mjs and its port, story/validators/card_guard.py, side by side and asserts the same
stdout, stderr and exit code: on every story of content/, alone and with each section its plan has, and on a
made-up story in a temporary folder for the branches the real ones do not reach. The script writes nothing, so
content/ is read in place. Where node throws, its stack trace is not ported: the port prints the line of it that
names the error."""

import os
import subprocess
import sys
from pathlib import Path

import pytest
import yaml

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "card-guard.mjs"


def stories(folder=REPO / "content", top=True):
    """The story folders of content/, found as scripts/story-dir.mjs finds them, group folders included."""
    found = []
    for entry in sorted(folder.iterdir()):
        if not entry.is_dir() or entry.name.startswith(".") or (top and entry.name == "shared"):
            continue
        found += [entry] if (entry / "story.yaml").exists() else stories(entry, False)
    return found


def planned(story):
    """The section numbers of a story's plan folders that hold a battles.yaml."""
    plan = story / ".plan"
    return sorted(d.name[:3] for d in plan.iterdir() if (d / "battles.yaml").exists()) if plan.is_dir() else []


def real_cases():
    """Every story alone and with each planned section, two sections together, and wrong arguments."""
    cases = [[], [""], ["no-such-story"]]
    for story in stories():
        numbers = planned(story)
        cases += [[story.name]] + [[story.name, n] for n in numbers]
        if numbers:
            cases += [[story.name, *numbers[:2]], [story.name, "999"], [story.name, numbers[0], "999"]]
    return cases


def run(cwd, args):
    """The script's and the port's (status, stdout, stderr) for the same arguments, run from the same folder."""
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    node = subprocess.run(["node", str(SCRIPT), *args], cwd=cwd, capture_output=True)
    port = subprocess.run([sys.executable, "-m", "story.validators.card_guard", *args], cwd=cwd, env=env,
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
]


def made_up_story(root):
    """A story with a plan of battles that reaches each branch of the script, and its cards."""
    story = root / "content" / "made-up"
    plan = story / ".plan"
    (story).mkdir(parents=True)
    (story / "story.yaml").write_text("title: Made up\n")
    (root / "content" / "shared").mkdir()
    figures = [{"name": f"side-{i}", "family": f"f{i}", "strength": f, "casualties": f} for i, f in enumerate(FIGURES)]
    battles = [
        {"id": "figures", "sides": figures},
        # the card keeps Diodorus in another case and Arrian across a line break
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
        {"id": "", "sides": []},
        "a line that is no battle",
    ]
    (plan / "010-first").mkdir(parents=True)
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
    }.items():
        (cards / ident).mkdir(parents=True)
        (cards / ident / "battle.yaml").write_text(yaml.safe_dump({"sides": sides}, allow_unicode=True))
    shared = root / "content" / "shared" / "battles" / "group" / "in-shared"
    shared.mkdir(parents=True)
    (shared / "battle.yaml").write_text("sides:\n  - name: A\n    color: a\n    strength: 'Arrian: 1'\n")
    (root / "content" / "shared" / "battles" / "group" / "kept" / "battle.yaml").parent.mkdir(parents=True)
    (root / "content" / "shared" / "battles" / "group" / "kept" / "battle.yaml").write_text("sides: []\n")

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
