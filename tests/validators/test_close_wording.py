"""Runs scripts/close-wording.mjs and its port, story/validators/close_wording.py, side by side and asserts the same
stdout, stderr, exit code and written files: on every story of content/ with each section it plans, and on
made-up stories in a temporary folder for the branches the real ones do not reach.

Both run scripts/passages.mjs, which writes passages-<section>*.md into a story's .plan/, so the stories are
copied into a temporary folder first and content/ is never written: the copy leaves out the fetched sources and
the images, and links .wikipedia/ and .references/, which passages.mjs only reads. Where node throws, its stack
trace is not ported: the port prints the line of it that names the error."""

import os
import shutil
import subprocess
import sys
from pathlib import Path

import pytest
import yaml

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "close-wording.mjs"
SOURCES = (".wikipedia", ".references")


def stories(folder=REPO / "content", top=True):
    """The story folders of content/, found as scripts/story-dir.mjs finds them, group folders included."""
    found = []
    for entry in sorted(folder.iterdir()):
        if not entry.is_dir() or entry.name.startswith(".") or (top and entry.name == "shared"):
            continue
        found += [entry] if (entry / "story.yaml").exists() else stories(entry, False)
    return found


def planned(story):
    """The section numbers of a story's plan folders."""
    plan = story / ".plan"
    return sorted(d.name[:3] for d in plan.iterdir() if d.is_dir() and d.name[:3].isdigit()) if plan.is_dir() else []


def page_ids(story, section):
    """The page ids of a section's plan."""
    folder = next((story / ".plan").glob(f"{section}-*/pages.yaml"))
    return [p["id"] for p in yaml.safe_load(folder.read_text()) or [] if isinstance(p, dict) and "id" in p]


def real_cases():
    """Every story with each section it plans, or with 010; page ids, --min forms and wrong arguments on the
    first story that has a plan."""
    cases = [[], ["no-such-story", "010"]]
    first = None
    for story in stories():
        cases += [[story.name, s] for s in planned(story) or ["010"]]
        if planned(story) and (story / "pages").is_dir() and not first:
            first = story
    name, section = first.name, planned(first)[0]
    ids = page_ids(first, section)
    cases += [
        [name, section, ids[0]], [name, section, *ids[1:3]], [name, section, "no-such-page"],
        [name, section, "--min", "0.3"], [name, section, "--min", "0"], [name, section, "--min", "abc"],
        [name, section, "--min"], ["--min", "0.45", name, section], [name, section, "--min", "1e-1"],
        [name, str(int(section))], [name], [name, "999"],
    ]
    return cases


def snapshot(root):
    """Every file under a folder's content/ with its bytes, outside the linked sources."""
    files = {}
    for folder, dirs, names in os.walk(root / "content"):
        dirs[:] = [d for d in dirs if d not in SOURCES]
        for n in names:
            files[os.path.relpath(os.path.join(folder, n), root)] = Path(folder, n).read_bytes()
    return files


def run(cwd, args):
    """The script's and the port's (status, stdout, stderr, files written) for the same arguments, each run from
    the same folder as it stood before."""
    before, out = snapshot(cwd), []
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    for command in (["node", str(SCRIPT)], [sys.executable, "-m", "story.validators.close_wording"]):
        done = subprocess.run([*command, *args], cwd=cwd, env=env, capture_output=True)
        after = snapshot(cwd)
        out.append((done.returncode, done.stdout, done.stderr, {k: v for k, v in after.items() if before.get(k) != v}))
        # put the folder back as it was, so the second runs where the first did
        for k in after.keys() - before.keys():
            os.remove(cwd / k)
        for k, v in before.items():
            if after.get(k) != v:
                (cwd / k).write_bytes(v)
    return out


def assert_same(cwd, args):
    """The port answers and writes as the script does; where node threw, the port's one line stands in its error."""
    (ncode, nout, nerr, nfiles), (pcode, pout, perr, pfiles) = run(cwd, args)
    assert (pcode, pout) == (ncode, nout)
    assert pfiles == nfiles
    if ncode == 1 and b"\n    at " in nerr:
        assert perr.strip() and perr.strip() in nerr.splitlines()
    else:
        assert perr == nerr


@pytest.fixture(scope="module")
def copy(tmp_path_factory):
    """content/ copied without its fetched sources, images and passages files, with the sources linked."""
    root = tmp_path_factory.mktemp("close-wording")
    shutil.copytree(REPO / "content", root / "content", symlinks=True,
                    ignore=shutil.ignore_patterns(*SOURCES, "images", "passages-*"))
    for story in stories():
        for name in SOURCES:
            if (story / name).is_dir():
                (root / story.relative_to(REPO) / name).symlink_to(story / name)
    return root


@pytest.mark.parametrize("args", real_cases(), ids=lambda a: " ".join(a) or "no arguments")
def test_real_stories(copy, args):
    assert_same(copy, args)


QUOTE_1 = "The old king rode north with his whole army across the wide river at dawn"
QUOTE_2 = "the armies met beside the ford and fought until the light failed over the hills"
RESEARCH = f"""# Research

## 010 First

Coverage: made up.

- 010.1 Person: the king rode north. "{QUOTE_1}" (src.md)
- 010.2 Event: the battle. "{QUOTE_2}" (other.md, p. 3)

## 020 Second

- 020.1 Place: the ford. "{QUOTE_2}" (other.md)
"""
ALPHA = f"""# Alpha heading

{QUOTE_1}, and the people watched him go. The armies met beside the ford and fought until the light failed
over the hills behind them. A short one. "{QUOTE_1}" said nobody here today at all, for sure, in [a link](x.md).

> {QUOTE_1}.

@image {QUOTE_1}

**{QUOTE_2}** of *course*, with 4 \\* 5 `odd` marks.

## Sources

{QUOTE_1}.
"""


def write(root, files):
    """Writes files under a folder, by path to text."""
    for path, body in files.items():
        f = root / path
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(body, encoding="utf-8", newline="")


@pytest.fixture(scope="module")
def made_up(tmp_path_factory):
    """A content/ folder of made-up stories: one with texts that follow their passages, a stale passages file
    with no plan folder, a plan folder with no pages.yaml, and a story with no plan."""
    root = tmp_path_factory.mktemp("close-wording-made-up")
    s = "content/cw-made/"
    filler = "Words before the quote in the source file. " * 5
    write(root, {
        s + "story.yaml": "title: x\n",
        s + ".plan/research.md": RESEARCH,
        s + ".plan/010-first/pages.yaml": ("- id: alpha\n  title: Alpha\n  rests_on: ['010.1', '010.2']\n"
                                           "- id: beta\n  rests_on: ['010.1']\n- id: nopage\n  rests_on: ['010.2']\n"
                                           "- just text\n- {title: no id}\n- id: 7\n- id: ''\n"),
        s + ".plan/020-second/pages.yaml": "- id: first\n  rests_on: ['020.1']\n",
        s + ".wikipedia/src.md": f"{filler}\n{QUOTE_1}, said the chronicle.\nThe end.\n",
        s + ".wikipedia/other.md": f"{filler}\n{QUOTE_2.capitalize()}.\nMore after it.\n",
        s + "pages/010-first/010-alpha/page.yaml": "{}\n",
        s + "pages/010-first/010-alpha/text/en.md": ALPHA,
        s + "pages/010-first/020-beta/page.yaml": "{}\n",
        s + "pages/010-first/020-beta/text/en.md": f"Then {QUOTE_1.lower()} once more today.\r\n",
        s + "pages/010-first/text/en.md": f"{QUOTE_2.capitalize()} near the old ford.\n",
        "content/cw-stale/story.yaml": "title: x\n",
        "content/cw-stale/.plan/passages-020.md": "## a: A\n\n### 020.1\n",
        "content/cw-noyaml/story.yaml": "title: x\n",
        "content/cw-noyaml/.plan/research.md": RESEARCH,
        "content/cw-noyaml/.plan/010-first/text.yaml": "pages: {}\n",
        "content/cw-noplan/story.yaml": "title: x\n",
    })
    return root


MADE_UP_CASES = [
    ["cw-made", "010"], ["cw-made", "010", "beta"], ["cw-made", "010", "alpha", "--min", "0.9"],
    ["cw-made", "010", "--min", "2"], ["cw-made", "020"], ["cw-stale", "020"], ["cw-noyaml", "010"],
    ["cw-noplan", "010"],
]


@pytest.mark.parametrize("args", MADE_UP_CASES, ids=" ".join)
def test_made_up_stories(made_up, args):
    assert_same(made_up, args)
