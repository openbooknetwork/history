"""story/validators/passages.py, the port of the retired scripts/passages.mjs: on a made-up story its stdout,
stderr, exit status and the files it writes must be what the script gave, byte for byte, as kept under
expected/test_passages/ (see recorded.py). On a sample of the real stories it is only run, to see it end.

The port writes into a story's .plan folder, so it runs on a copy made in a temporary folder: story.yaml and .plan
copied, the sources linked. Before each case the copy gets back the passages files it was made with, so the
removal of an earlier run's files is compared too. Run from the root:

    UV_NO_SYNC=1 uv run --with pytest python -m pytest tests/validators/test_passages.py
"""

import os
import shutil
import subprocess
import sys
from pathlib import Path
from types import SimpleNamespace

import pytest

from story.markdown import research

from recorded import assert_smoke, recorded, small_sections

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "passages.mjs"
CONTENT = REPO / "content"
MODULE = "story.validators.passages"


def stories(content):
    """The story folders under a content/ folder, group folders included, as the scripts find them."""
    found = []
    for story_yaml in sorted(Path(content).rglob("story.yaml")):
        folder = story_yaml.parent
        if not any(part.startswith(".") for part in folder.relative_to(content).parts):
            found.append(folder)
    return found


REAL = stories(CONTENT)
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

CASES = [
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


def copy_story(story, root):
    """A copy of a real story under root: story.yaml and .plan copied, the sources linked."""
    copy = root / story.relative_to(REPO)
    copy.mkdir(parents=True)
    shutil.copy(story / "story.yaml", copy)
    if (story / ".plan").is_dir():
        shutil.copytree(story / ".plan", copy / ".plan", symlinks=True)
    for d in (".wikipedia", ".references"):
        if (story / d).exists():
            os.symlink(story / d, copy / d)


@pytest.fixture(scope="module")
def roots(tmp_path_factory):
    """Two folders holding the made-up story, one for the script and one for the port, and its passages files to
    restore."""
    made = []
    for side in ("node", "port"):
        root = tmp_path_factory.mktemp(side)
        story = root / "content" / "made"
        story.mkdir(parents=True)
        (story / "story.yaml").write_text("title: made\n")
        for rel, text in MADE.items():
            (story / rel).parent.mkdir(parents=True, exist_ok=True)
            (story / rel).write_bytes(text.encode("utf-8"))
        made.append(root)
    rel = Path("content/made")
    kept = {rel: {p.name: p.read_bytes() for p in (made[0] / rel / ".plan").glob("passages-*")}}
    return made, kept


def restore(root, kept):
    """A copy's passages files as they were made."""
    for rel, files in kept.items():
        for p in (root / rel / ".plan").glob("passages-*"):
            p.unlink()
        for name, data in files.items():
            (root / rel / ".plan" / name).write_bytes(data)


def run(args, roots):
    """The script's (stdout, stderr, status, files of each plan), as recorded, and the port's, on the same
    arguments, each on its own copy."""
    (node_root, port_root), kept = roots
    env = {**os.environ, "PYTHONPATH": str(REPO)}

    def one(command, root):
        """One side's run and the files it leaves."""
        restore(root, kept)
        p = subprocess.run(command, cwd=root, env=env, capture_output=True, timeout=600)
        return p.stdout, p.stderr, p.returncode, {str(rel): snapshot(root / rel) for rel in kept}

    node = recorded(lambda: one(["node", str(SCRIPT), *args], node_root), roots=[node_root])
    return node, one([sys.executable, "-m", MODULE, *args], port_root)


@pytest.fixture(scope="module")
def real_content():
    """content/ as it was before the runs, checked to be as it was after them."""
    def state():
        """The size and time of each passages file of the real stories."""
        return {p: (p.stat().st_size, p.stat().st_mtime_ns) for s in REAL for p in (s / ".plan").glob("passages-*")}
    before = state()
    yield
    assert state() == before


@pytest.mark.parametrize("args", CASES, ids=lambda a: " ".join(a) or "<none>")
def test_side_by_side(real_content, roots, args):
    """Each case gives the same output and leaves the same files."""
    node, port = run(args, roots)
    assert port[:3] == node[:3]
    assert port[3] == node[3]


@pytest.mark.parametrize("story,section", small_sections(folder=".plan"), ids=" ".join)
def test_real_stories(real_content, tmp_path, story, section):
    """The port runs to an end on a copy of a small real section."""
    copy_story(next(s for s in REAL if s.name == story), tmp_path)
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    p = subprocess.run([sys.executable, "-m", MODULE, story, section], cwd=tmp_path, env=env, capture_output=True)
    assert_smoke(p.returncode, p.stderr)


@pytest.mark.parametrize("story", [s.name for s in UNPLANNED[:1]])
def test_real_story_without_plan(tmp_path, story):
    """A story with no .plan folder stops the port with exit status 1, as it stopped the script."""
    copy_story(next(s for s in REAL if s.name == story), tmp_path)
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    p = subprocess.run([sys.executable, "-m", MODULE, story, "010"], cwd=tmp_path, env=env, capture_output=True)
    assert (p.stdout, p.returncode) == (b"", 1)
    assert b"FileNotFoundError" in p.stderr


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
    assert {str(rel): snapshot(port_root / rel) for rel in kept} == node[3]


def test_the_passages_come_from_the_claims_before_the_digest_stands(tmp_path):
    """The plan workflow has no research.md yet: the section's claims file gives the same passages."""
    story = tmp_path / "content" / "early"
    plan = story / ".plan"
    (plan / "010-sec").mkdir(parents=True)
    (plan / "research").mkdir()
    (story / ".references").mkdir()
    (story / "story.yaml").write_text("title: Early\n")
    (story / ".references" / "A.txt").write_text("Before it. Joan of Arc rode to the city of Orléans. After it.\n")
    (plan / "010-sec" / "pages.yaml").write_text('- id: first\n  title: First\n  rests_on: ["010.1"]\n')
    (plan / "research" / "010.yaml").write_text(
        'claims:\n  - { id: "010.1", type: Event, says: Joan rides, standing: sound,\n'
        '      quotes: [{ quote: "Joan of Arc rode to the city", file: A.txt, kind: scholarly }] }\n'
        "not_found:\n  - { page: first, says: the day she left }\n")
    made = plan / "passages-010-first.md"

    def run():
        done = subprocess.run([sys.executable, "-m", MODULE, "early", "010"], cwd=tmp_path, capture_output=True,
                              text=True, env={**os.environ, "PYTHONPATH": str(REPO)})
        assert done.returncode == 0, done.stderr
        return done.stdout, {f.name: f.read_text() for f in plan.glob("passages-*")}

    section = SimpleNamespace(number="010", name="sec")
    early = run()
    assert "After it." in made.read_text()
    (plan / "research.md").write_text(research(story, SimpleNamespace(lists=[section])))
    assert run() == early


def small_story(tmp_path, pages, battle=None):
    """A story of one section whose claim 010.1 quotes a file with brackets in its name: its plan folder."""
    story = tmp_path / "content" / "small"
    plan = story / ".plan"
    (plan / "010-sec").mkdir(parents=True)
    (plan / "research").mkdir()
    (story / ".wikipedia").mkdir()
    (story / "story.yaml").write_text("title: Small\n")
    (story / ".wikipedia" / "Siege_(1429).wiki").write_text("Before it. Joan of Arc rode to the city. After it.\n")
    (plan / "010-sec" / "pages.yaml").write_text(pages)
    (plan / "research" / "010.yaml").write_text(
        'claims:\n  - { id: "010.1", type: Event, says: Joan rides, standing: sound, pages: [first],\n'
        '      quotes: [{ quote: "Joan of Arc rode to the city", file: Siege_(1429).wiki, kind: wikipedia }] }\n')
    if battle:
        (plan / "010-sec" / "battles").mkdir()
        (plan / "010-sec" / "battles" / "siege-1429.yaml").write_text(battle)
    done = subprocess.run([sys.executable, "-m", MODULE, "small", "010"], cwd=tmp_path, capture_output=True,
                          text=True, env={**os.environ, "PYTHONPATH": str(REPO)})
    assert done.returncode == 0, done.stderr
    return plan


def test_a_file_name_with_brackets_is_found(tmp_path):
    """A quote of Siege_(1429).wiki is placed, not taken for a file that is not fetched."""
    plan = small_story(tmp_path, '- id: first\n  rests_on: ["010.1"]\n')
    assert "After it." in (plan / "passages-010-first.md").read_text()


def test_before_any_page_rests_on_a_claim_its_pages_say_it(tmp_path):
    """In the plan workflow no page has rests_on: the claim's own pages give its passage."""
    plan = small_story(tmp_path, "- id: first\n  title: First\n")
    assert "After it." in (plan / "passages-010-first.md").read_text()


def test_a_battle_gets_the_passages_of_its_claims(tmp_path):
    """A battle's plan names its claims: a file of its own gives their passages."""
    plan = small_story(tmp_path, '- id: first\n  rests_on: []\n- id: phase\n  phase_of: siege-1429\n',
                       "id: siege-1429\nname: Siege\nphases:\n  - moves: [{ unit: a, claim: \"010.1\" }]\n")
    assert "After it." in (plan / "passages-010-siege-1429.md").read_text()


def test_a_file_another_call_removed_first_stops_no_run(tmp_path, monkeypatch):
    """Two agents of one section run the script at the same moment, and both list the page files of an earlier run
    before either removes them: the second then met a file that was gone and raised FileNotFoundError."""
    from story.validators import passages

    plan = small_story(tmp_path, '- id: first\n  rests_on: ["010.1"]\n')
    listdir = os.listdir

    def listed_before_the_other_call_removed(folder):
        names = listdir(folder)
        return [*names, "passages-010-gone.md"] if Path(folder).name == ".plan" else names

    monkeypatch.chdir(tmp_path)
    monkeypatch.setattr(passages.os, "listdir", listed_before_the_other_call_removed)
    made = passages.passages("small", "010")["made"]
    assert [Path(f).name for f in made] == ["passages-010-first.md"]
    assert "After it." in (plan / "passages-010-first.md").read_text()


def test_a_reader_meets_a_whole_file_while_a_run_writes(tmp_path, monkeypatch):
    """An agent reads a page's file while another agent of the section runs the script again: the file was away
    from the moment the run removed it until it wrote it, and open and empty while it wrote."""
    from story.validators import passages

    plan = small_story(tmp_path, '- id: first\n  rests_on: ["010.1"]\n')
    stale = plan / "passages-010-gone.md"
    stale.write_text("old")
    before = {f.resolve(): f.read_text() for f in (plan / "passages-010-first.md", plan / "passages-010.md")}
    write_text, seen = passages.write_text, []

    def watched(path, text):
        assert Path(path).resolve() not in before, f"{path} is written in place"
        seen.append({f: f.read_text() for f in before})
        write_text(path, text)

    monkeypatch.chdir(tmp_path)
    monkeypatch.setattr(passages, "write_text", watched)
    passages.passages("small", "010")
    assert seen == [before, before]
    assert {f: f.read_text() for f in before} == before
    assert not stale.exists()
    assert [p.name for p in plan.iterdir() if p.name.startswith(".")] == []
