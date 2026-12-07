"""The port of scripts/save.mjs, story/tools/save.py, side by side with the script. Each case builds a made-up story in
a temporary git repository, runs the port in it and compares its exit code, its output and what it left in git with
what the script did on the same case. The script's answers are recorded once into tests/tools/expected/save/, with
RECORD_NODE=1, so a normal run needs no node: with RECORD_NODE=1 the script runs again, its answers are written, and
the port is compared with them at once."""

import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "scripts" / "save.mjs"
EXPECTED = ROOT / "tests" / "tools" / "expected" / "save"
RECORD = os.environ.get("RECORD_NODE") == "1"
A = "zz-story"
# git as the tests see it: no variable of a git that may be running these tests reaches the temporary repository
ENV = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}


def run(cwd, args, node):
    env = {**ENV, "PYTHONPATH": str(ROOT)}
    command = ["node", str(SCRIPT)] if node else [sys.executable, "-m", "story.tools.save"]
    return subprocess.run([*command, *args], cwd=cwd, env=env, capture_output=True, text=True, timeout=60)


def git(cwd, *args):
    r = subprocess.run(["git", *args], cwd=cwd, env=ENV, capture_output=True, text=True)
    assert r.returncode == 0, f"git {' '.join(args)}: {r.stderr}"
    return r.stdout.strip()


def put(cwd, file, text):
    (cwd / file).parent.mkdir(parents=True, exist_ok=True)
    (cwd / file).write_text(text)


def repo(base, branch="work"):
    """A repository with one story of one page and a file outside it, all in a first commit."""
    cwd = base / "repo"
    cwd.mkdir()
    git(cwd, "init", "-q", "-b", branch)
    git(cwd, "config", "user.name", "Save Test")
    git(cwd, "config", "user.email", "save-test@example.invalid")
    git(cwd, "config", "commit.gpgsign", "false")
    put(cwd, f"content/{A}/story.yaml", "title: Test\n")
    put(cwd, f"content/{A}/pages/010-one/010-first/text/en.md", "The text of first.\n")
    put(cwd, "other.txt", "outside the story\n")
    git(cwd, "add", "-A")
    git(cwd, "commit", "-q", "-m", "first")
    return cwd


def state(cwd):
    """What a save leaves behind in git, without the hashes and times that differ from one run to the next."""
    if not (cwd / ".git").exists():
        return None
    return {
        "commits": git(cwd, "rev-list", "--count", "HEAD"),
        "message": git(cwd, "log", "-1", "--format=%B"),
        "files": sorted(git(cwd, "show", "--name-only", "--format=", "HEAD").split("\n")),
        "status": git(cwd, "status", "--porcelain", "--untracked-files=all"),
        "lock": (cwd / ".git" / "save.lock").exists(),
    }


def changed(cwd):
    put(cwd, f"content/{A}/story.yaml", "title: Changed\n")


def staged_outside(cwd):
    put(cwd, f"content/{A}/pages/010-one/010-first/text/en.md", "The text of first, changed.\n")
    put(cwd, f"content/{A}/pages/010-one/020-second/text/en.md", "A new page.\n")
    put(cwd, "other.txt", "changed by somebody else\n")
    git(cwd, "add", "other.txt")


def also(cwd):
    changed(cwd)
    put(cwd, "other.txt", "changed\n")
    put(cwd, "third.txt", "not named\n")


def dead_lock(cwd):
    changed(cwd)
    (cwd / ".git" / "save.lock").mkdir()
    then = time.time() - 200
    os.utime(cwd / ".git" / "save.lock", (then, then))


def dry(cwd):
    changed(cwd)
    put(cwd, f"content/{A}/notes.md", "new\n")


def no_git(cwd):
    subprocess.run(["rm", "-rf", str(cwd / ".git")], check=True)
    changed(cwd)


def multiline(cwd):
    changed(cwd)


# name: (branch, what is done to the repository first, the arguments)
CASES = {
    "staged-outside": ("work", staged_outside, [A, "--message", "zz-story: the texts"]),
    "also-and-missing": ("work", also, [A, "--also", "other.txt", "no-such-file.txt"]),
    "nothing-to-save": ("work", lambda c: put(c, "other.txt", "changed, and no part of the story\n"), [A]),
    "dead-lock": ("work", dead_lock, [A]),
    "push-on-main": ("main", changed, [A, "--push"]),
    "push-fails": ("work", changed, [A, "--push"]),
    "dry-run": ("work", dry, [A, "--dry-run", "--message", "a try"]),
    "dry-run-push": ("work", dry, [A, "--dry-run", "--push"]),
    "dry-run-push-main-nothing": ("main", lambda c: None, [A, "--dry-run", "--push"]),
    "multiline-message": ("work", multiline, ["--message", "first line\nsecond line", A]),
    "missing-story": ("work", lambda c: None, ["no-such-story"]),
    "no-git": ("work", no_git, [A]),
    "no-arguments": ("work", lambda c: None, []),
    "two-stories": ("work", lambda c: None, [A, "other"]),
    "unknown-option": ("work", lambda c: None, [A, "--force"]),
    "message-without-value": ("work", lambda c: None, [A, "--message"]),
}


def answer(r, cwd):
    stdout = re.sub(r"^saved [0-9a-f]+:", "saved HASH:", r.stdout, flags=re.M)
    return {"status": r.returncode, "stdout": stdout, "stderr": r.stderr, "state": state(cwd)}


def expected(name, make):
    file = EXPECTED / f"{name}.json"
    if RECORD:
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(json.dumps(make(), indent=2, ensure_ascii=False) + "\n")
    return json.loads(file.read_text())


@pytest.mark.parametrize("name", CASES)
def test_case(tmp_path, name):
    branch, setup, args = CASES[name]

    def side(which, node):
        (tmp_path / which).mkdir()
        cwd = repo(tmp_path / which, branch)
        setup(cwd)
        return answer(run(cwd, args, node), cwd)

    want = expected(name, lambda: side("node", True))
    assert side("python", False) == want


def test_real_repo_missing_story():
    """In the repository itself, read only: a story that is not there."""
    want = expected("real-missing-story", lambda: answer(run(ROOT, ["no-such-story-zz"], True), Path("/nonexistent")))
    assert answer(run(ROOT, ["no-such-story-zz"], False), Path("/nonexistent")) == want


def test_two_saves_at_once(tmp_path):
    """Two saves started at the same moment both end well, and leave no lock. The order is not fixed, so this case
    is checked for its outcome, not against a recording."""
    (tmp_path / "r").mkdir()
    cwd = repo(tmp_path / "r")
    dry(cwd)
    env = {**ENV, "PYTHONPATH": str(ROOT)}
    procs = [subprocess.Popen([sys.executable, "-m", "story.tools.save", A, "--message", m], cwd=cwd, env=env,
                              stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True) for m in ("one", "two")]
    for p in procs:
        p.wait(timeout=60)
        assert p.returncode == 0, p.stderr
    assert git(cwd, "rev-list", "--count", "HEAD") in ("2", "3")
    assert git(cwd, "status", "--porcelain") == ""
    assert not (cwd / ".git" / "save.lock").exists()


def test_shared_takes_what_a_story_changes_outside_its_folder(tmp_path):
    """`--shared` is not in the script, so no recorded answer: the list of the main page, content/shared/, and of a
    story that a zone or an image was moved out of, the files such a move changes. Other work is left."""
    cwd = repo(tmp_path)
    put(cwd, "site.yaml", "stories: []\n")
    tracked = {"content/b-story/story.yaml": "title: B\n",
               "content/b-story/shared/zones/front/moved.geojson": "{}\n",
               "content/b-story/shared/zones/gone.geojson": "{}\n",
               "content/b-story/shared/zones.yaml": "moved: {}\n",
               "content/b-story/i18n/tr.yaml": "zones.moved: Yer\n",
               "content/b-story/shared/images/pic-1a2b3c/image.yaml": "file: image.jpg\n",
               "content/b-story/shared/images/pic-1a2b3c/i18n/tr.yaml": "caption: Resim\n",
               "content/group/c-story/story.yaml": "title: C\n",
               "content/group/c-story/shared/zones.yaml": "own: {}\n"}
    for file, text in tracked.items():
        put(cwd, file, text)
    git(cwd, "add", "-A")
    git(cwd, "commit", "-q", "-m", "second")
    changed(cwd)
    put(cwd, "site.yaml", f"stories: [{A}]\n")
    for gone in ("zones/front/moved.geojson", "zones/gone.geojson", "images/pic-1a2b3c/image.yaml",
                 "images/pic-1a2b3c/i18n/tr.yaml"):
        (cwd / "content/b-story/shared" / gone).unlink()
    put(cwd, "content/shared/zones/moved/zone.geojson", "{}\n")
    put(cwd, "content/shared/images/pic-1a2b3c/image.yaml", "file: image.jpg\n")
    put(cwd, "content/shared/images/pic-1a2b3c/i18n/tr.yaml", "caption: Resim\n")
    put(cwd, "content/b-story/shared/zones.yaml", "moved: { zone: moved }\n")
    put(cwd, "content/b-story/i18n/tr.yaml", "\n")
    put(cwd, "content/b-story/story.yaml", "title: B, changed by its own run\n")
    put(cwd, "content/group/c-story/shared/zones.yaml", "own: { changed: by its own run }\n")
    r = run(cwd, [A, "--shared"], False)
    assert r.returncode == 0, r.stderr
    after = state(cwd)
    # of b-story everything a move changes went into the commit, its gone zone too. Its own work and c-story's,
    # which nothing was moved out of, stay
    assert after["status"] == "M content/b-story/story.yaml\n M content/group/c-story/shared/zones.yaml"
    assert "site.yaml" in after["files"] and "content/b-story/shared/zones.yaml" in after["files"]
    # without the option, a save takes the story's folder alone, as before
    put(cwd, "site.yaml", "stories: []\n")
    (cwd / f"content/{A}/story.yaml").write_text("title: Changed again\n")
    assert run(cwd, [A], False).returncode == 0
    assert state(cwd)["files"] == [f"content/{A}/story.yaml"]
