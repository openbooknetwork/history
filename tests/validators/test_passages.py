"""story/validators/passages.py beside scripts/passages.mjs: both run on the same inputs, and their stdout, stderr,
exit status and the files they write must be the same, byte for byte.

The scripts write into a story's .plan folder, so each runs on its own copy of the stories, made in a temporary
folder: story.yaml and .plan copied, the sources linked. Before each case both copies get back the passages files
the real stories hold, so the removal of an earlier run's files is compared too. The inputs are every section of
every story of content/ that has a plan, with page ids, windows and part files, the command line's error forms,
and a made-up story for the branches the real ones do not reach. Run from the root:

    uv run --no-project --python 3.12 --with pyyaml --with regex --with numpy --with pytest pytest tests/validators
"""

import os
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "passages.mjs"
CONTENT = REPO / "content"


def stories(content):
    """The story folders under a content/ folder, group folders included, as the scripts find them."""
    found = []
    for story_yaml in sorted(Path(content).rglob("story.yaml")):
        folder = story_yaml.parent
        if not any(part.startswith(".") for part in folder.relative_to(content).parts):
            found.append(folder)
    return found


REAL = stories(CONTENT)
PLANNED = [s for s in REAL if (s / ".plan").is_dir()]
UNPLANNED = [s for s in REAL if not (s / ".plan").is_dir()]

A_TEXT = ("x" + "\U0001d504" * 300 + " Joan  of\nArc rode to the  city of\r\nOrléans in spring, and then"
          + " more words follow here." * 3 + " \U0001f600" * 200 + "\n\n\n\n   tail   end  \n")
B_TEXT = "Nothing here. " * 50 + "THE ENGLISH, fled at once! from the field" + " and so on." * 100
LONG_TEXT = "".join(f"Line {i} of the long source, with words to read. " for i in range(4000))
RESEARCH = """# Research

## 010 sec

Coverage: some lines of the section.
Another line that is no claim.

- 010.1 Joan rides. "Joan of Arc rode to the city of Orléans in spring" (A.txt, p. 3) and "the English ‘fled’"\
 (  B.txt , p. 9).
- 010.2 Gaps. "missing words entirely here now" (A.txt) and "ab cd" (A.txt) and "anything at all here" (C.txt, ch. 2)\
 and "ellipsis cut … rest" (Long.txt) and "dots cut... rest" (Long.txt).
- 010.3 Unused here. "Line 7 of the long" (Long.txt).
- 010.5 Long. "Line 100 of the long source" (Long.txt) "Line 900 of the long source" (Long.txt)
- 010.6 Long. "Line 1900 of the long source" (Long.txt) "Line 2900 of the long source" (Long.txt)
- 010.7 Long. "Line 3100 of the long source" (Long.txt) "Line 3900 of the long source" (Long.txt)
- 010.8 Empty. "some words of it" (Empty.txt)
- 010.1 The same id again "Joan of Arc rode" (A.txt)

## 020 other

- 020.1 Other. "Joan of Arc rode to the city" (A.txt)
"""
PAGES = """- id: first
  title: First
  rests_on: ["010.1", "010.2", "010.9"]
- id: second
  rests_on: ["010.1", "010.5"]
- id: third
  title: Third
  all: true
- id: long
  title: Long
  rests_on: ["010.5", "010.6", "010.7", "010.8"]
- {title: no id}
- 7
- id: 12
  rests_on: "010.6"
"""
TEXT = """pages:
  second:
    disputes: [{claim: "010.3"}, {claim: 10.2}, null, {how: x}]
  first:
    disputes: []
"""
MADE = {
    ".plan/research.md": RESEARCH,
    ".plan/010-sec/pages.yaml": PAGES,
    ".plan/010-sec/text.yaml": TEXT,
    ".plan/part.md": "- 030.1 A part line \"Joan of Arc rode to\" (A.txt)\nnot a claim\n"
                     "- 030.2 \"nowhere at all\" (Z.txt)\n",
    ".plan/passages-010-first.md": "old",
    ".plan/passages-010-a-2.md": "old",
    ".plan/passages-010-first-w300.md": "old",
    ".plan/passages-010-first-w300-2.md": "old",
    ".plan/passages-010-x-w1x5.md": "old",
    ".plan/passages-010-part.md": "old",
    ".plan/passages-0100-a.md": "old",
    ".wikipedia/A.txt": A_TEXT,
    ".references/B.txt": B_TEXT,
    ".references/Long.txt": LONG_TEXT,
    ".references/Empty.txt": "",
}

CASES = [[s.name, d.name[:3]] for s in PLANNED for d in sorted((s / ".plan").glob("[0-9][0-9][0-9]-*")) if d.is_dir()]
CASES += [
    ["joan-of-arc", "010", "domremy", "two-kings"], ["joan-of-arc", "050", "--around", "300"],
    ["joan-of-arc", "020", "--around", "250", "the-voices"],
    ["joan-of-arc", "030", "--part", "content/joan-of-arc/.plan/research/030.md"],
    ["joan-of-arc", "040", "--around", "400", "--part", "content/joan-of-arc/.plan/research/040.md"],
    ["made", "010"], ["made", "010", "first", "long"], ["made", "010", "--around", "300"],
    ["made", "010", "--around", "1.5"], ["made", "010", "--around", "-50"], ["made", "010", "--around", "Infinity"],
    ["made", "010", "--around", "0x20"], ["made", "010", "--around", "abc"], ["made", "010", "--around", ""],
    ["made", "010", "--around", "20000"], ["made", "010", "--around", "1e3"], ["made", "010", "--around"],
    ["made", "010", "--part", "content/made/.plan/part.md"], ["made", "999", "--part", "content/made/.plan/part.md"],
    ["made", "010", "--part"], ["made", "020"], ["made", "999"], ["no-such-story", "010"], ["made", "10"],
    ["made"], [], [""],
]


def snapshot(story):
    """The files of a story's .plan folder: the bytes of each passages file, and the path of every other."""
    plan = story / ".plan"
    return {str(p.relative_to(plan)): p.read_bytes() if p.name.startswith("passages-") else None
            for p in sorted(plan.rglob("*")) if p.is_file()}


@pytest.fixture(scope="module")
def roots(tmp_path_factory):
    """Two copies of the stories, one for the script and one for the port, and the passages files to restore."""
    made = []
    for side in ("node", "port"):
        root = tmp_path_factory.mktemp(side)
        for story in PLANNED + UNPLANNED:
            copy = root / story.relative_to(REPO)
            copy.mkdir(parents=True)
            shutil.copy(story / "story.yaml", copy)
            if story in PLANNED:
                shutil.copytree(story / ".plan", copy / ".plan", symlinks=True)
                for d in (".wikipedia", ".references"):
                    if (story / d).exists():
                        os.symlink(story / d, copy / d)
        story = root / "content" / "made"
        story.mkdir(parents=True)
        (story / "story.yaml").write_text("title: made\n")
        for rel, text in MADE.items():
            (story / rel).parent.mkdir(parents=True, exist_ok=True)
            (story / rel).write_bytes(text.encode("utf-8"))
        made.append(root)
    plans = [p.relative_to(made[0]) for p in stories(made[0] / "content") if (p / ".plan").is_dir()]
    kept = {rel: {p.name: p.read_bytes() for p in (made[0] / rel / ".plan").glob("passages-*")} for rel in plans}
    return made, kept


def restore(root, kept):
    """A copy's passages files as they were made."""
    for rel, files in kept.items():
        for p in (root / rel / ".plan").glob("passages-*"):
            p.unlink()
        for name, data in files.items():
            (root / rel / ".plan" / name).write_bytes(data)


def run(args, roots):
    """The script's and the port's (stdout, stderr, status, files of each plan) on the same arguments, each on its
    own copy, run at the same time."""
    (node_root, port_root), kept = roots
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    for root in (node_root, port_root):
        restore(root, kept)

    def one(command, root):
        """One side's run and the files it leaves."""
        p = subprocess.run(command, cwd=root, env=env, capture_output=True, timeout=600)
        return p.stdout, p.stderr, p.returncode, {rel: snapshot(root / rel) for rel in kept}

    with ThreadPoolExecutor(2) as pool:
        node = pool.submit(one, ["node", str(SCRIPT), *args], node_root)
        port = pool.submit(one, [sys.executable, "-m", "story.validators.passages", *args], port_root)
        return node.result(), port.result()


@pytest.fixture(scope="module")
def real_content():
    """content/ as it was before the runs, checked to be as it was after them."""
    def state():
        """The size and time of each passages file of the real stories."""
        return {p: (p.stat().st_size, p.stat().st_mtime_ns) for s in PLANNED for p in (s / ".plan").glob("passages-*")}
    before = state()
    yield
    assert state() == before


@pytest.mark.parametrize("args", CASES, ids=lambda a: " ".join(a) or "<none>")
def test_side_by_side(real_content, roots, args):
    """Each case gives the same output and leaves the same files."""
    node, port = run(args, roots)
    assert port[:3] == node[:3]
    assert port[3] == node[3]


@pytest.mark.parametrize("story", [s.name for s in UNPLANNED[:1]])
def test_story_without_plan(roots, story):
    """A story with no .plan folder stops both with exit status 1; Node prints its own trace of the error."""
    node, port = run([story, "010"], roots)
    assert (node[0], node[2]) == (port[0], port[2]) == (b"", 1)
    assert b"ENOENT" in node[1] and b"FileNotFoundError" in port[1]


def test_passages_returns_what_it_prints(roots, monkeypatch):
    """A task calls passages() and gets the counts and paths the command line prints, and the same files."""
    sys.path.insert(0, str(REPO))
    from story.validators.passages import passages
    node, _ = run(["made", "010"], roots)
    (_, port_root), kept = roots
    restore(port_root, kept)
    monkeypatch.chdir(port_root)
    r = passages("made", "010")
    printed = (f"{r['file']}: {r['lines']} lines, {r['pages']} pages, {r['claims']} claims, {r['placed']} of "
               f"{r['quotes']} quotes placed.\nA file a page, each one Read: {' '.join(r['made'])}\n")
    assert printed.encode() == node[0]
    assert {rel: snapshot(port_root / rel) for rel in kept} == node[3]
