"""Saves a story's work: the only program of the pipeline that runs git add, commit and push. No agent ever does
(hooks/commit.mjs refuses it), so two agents never fight over git's index, and no commit takes along the files of
another. Run from the repo root:
  uv run python -m story.tools.save <story> [--message <text>] [--push] [--also <path> ...] [--dry-run]
Try: uv run python -m story.tools.save alexander-the-great --dry-run

Ported from scripts/save.mjs, with the same arguments, output and exit codes. `improvements-spec.md`, part 5, is
the design. It stages the story's folder and the `--also` paths and commits those paths alone, with the message
given or `<story>: saved`: what somebody else staged stays staged and is not committed. Where nothing of the paths
changed it prints `nothing to save`. `--dry-run` prints what it would stage and commit, and changes nothing.

One save runs at a time: the lock is the directory <git dir>/save.lock. A save waits up to 60 seconds for it, and
takes a lock older than 120 seconds as dead. Where git's own index.lock is held, it tries again, five times.
`--push` pushes the current branch to origin, with a limit of 60 seconds, and never main or master: that ends with
status 2, after the commit. A push that fails ends with status 0: the commit is safe, and the next save with
`--push` sends it. The lock and its timings are those of the script, so the script and the port can share a lock.
"""

import os
import re
import shutil
import signal
import subprocess
import sys
import time

from story.validators.common import story_dir

WAIT, DEAD, PUSH, TRIES = 60.0, 120.0, 60.0, 5
# the usage line names the script, as the script's does, so the two print the same bytes
USAGE = "usage: uv run python -m story.tools.save <story> [--message <text>] [--push] [--also <path> ...] [--dry-run]"


def out(line):
    print(line, flush=True)


def err(line):
    print(line, file=sys.stderr, flush=True)


def git(args, timeout=None):
    """A git command, with no prompt for a password: (ok, timed out, stdout, stderr), the two outputs trimmed."""
    env = {**os.environ, "GIT_TERMINAL_PROMPT": "0"}
    try:
        r = subprocess.run(["git", *args], capture_output=True, env=env, timeout=timeout)
    except subprocess.TimeoutExpired as e:
        text = lambda b: (b or b"").decode("utf-8", "replace").strip()
        return False, True, text(e.stdout), text(e.stderr)
    except OSError:
        return False, False, "", ""
    return (r.returncode == 0, False, r.stdout.decode("utf-8", "replace").strip(),
            r.stderr.decode("utf-8", "replace").strip())


def write(args):
    """A git command that writes the index: tried again where another git holds index.lock."""
    i = 1
    while True:
        r = git(args)
        if r[0] or i >= TRIES or "index.lock" not in r[3]:
            return r
        time.sleep(1)
        i += 1


def parse(argv):
    a = {"story": None, "message": None, "push": False, "dry": False, "also": []}
    i = 0
    while i < len(argv):
        w = argv[i]
        if w == "--push":
            a["push"] = True
        elif w == "--dry-run":
            a["dry"] = True
        elif w == "--message":
            if i + 1 >= len(argv):
                return None
            i += 1
            a["message"] = argv[i]
        elif w == "--also":
            while i + 1 < len(argv) and not argv[i + 1].startswith("--"):
                i += 1
                a["also"].append(argv[i])
        elif w.startswith("--") or a["story"]:
            return None
        else:
            a["story"] = w
        i += 1
    return a if a["story"] else None


def lock(folder):
    """The lock: a directory, because making one either works or fails, whoever else tries at the same moment."""
    until = time.time() + WAIT
    while True:
        try:
            os.mkdir(folder)
            return True
        except FileExistsError:
            pass
        try:
            age = time.time() - os.stat(folder).st_mtime
        except OSError:
            continue                                                            # it went away: try again
        if age > DEAD:
            # a dead lock is moved away under a name of our own first, so of two saves that find it only one takes it
            gone = f"{folder}.dead-{os.getpid()}"
            try:
                os.rename(folder, gone)
                shutil.rmtree(gone, ignore_errors=True)
            except OSError:
                pass                                                            # another took it
            continue
        if time.time() >= until:
            return False
        time.sleep(0.2)


def save(a, paths, message):
    ok, _, changed, why = git(["status", "--porcelain", "--untracked-files=all", "--", *paths])
    if not ok:
        err(f"save: git status failed: {why}")
        return 1
    if not changed:
        out("nothing to save")
        return 0
    if a["dry"]:
        out(f"would stage: {' '.join(paths)}")
        out(f'would commit, as "{message}":')
        out(changed)
        return 0
    add = write(["add", "--", *paths])
    if not add[0]:
        err(f"save: git add failed: {add[3]}")
        return 1
    commit = write(["commit", "-q", "-m", message, "--", *paths])
    if not commit[0]:
        if re.search(r"nothing (added )?to commit|no changes added", f"{commit[2]}\n{commit[3]}"):
            out("nothing to save")
            return 0
        err(f"save: git commit failed: {commit[3] or commit[2]}")
        return 1
    out(f"saved {git(['rev-parse', '--short', 'HEAD'])[2]}: {message.split(chr(10))[0]}")
    return 0


def push(dry):
    branch = git(["rev-parse", "--abbrev-ref", "HEAD"])[2]
    if branch in ("main", "master"):
        err(f"save: not pushed: this is {branch}, and a save never pushes {branch}. The commit is made.")
        return 2
    if not branch or branch == "HEAD":
        out("not pushed: no branch is checked out. The commit is safe.")
        return 0
    if dry:
        out(f"would push {branch} to origin")
        return 0
    ok, timed_out, _, why = git(["push", "-q", "origin", branch], timeout=PUSH)
    if ok:
        out(f"pushed {branch} to origin")
    else:
        reason = "the push ran out of time" if timed_out else \
            f"the push failed ({next((l for l in why.split(chr(10)) if l.strip()), 'no reason given').strip()})"
        out(f"not pushed: {reason}. The commit is safe, and the next save tries again.")
    return 0


def main(argv):
    a = parse(argv)
    if not a:
        err(USAGE)
        return 1
    folder = story_dir(a["story"])
    if not folder:
        err(f'save: no story "{a["story"]}" under content/')
        return 1
    ok, _, git_dir, _ = git(["rev-parse", "--git-dir"])
    if not ok:
        err("save: this is no git repository")
        return 1

    # a path that is not there and that git does not know is left out: git add would refuse them all for it
    def known(p):
        if p and os.path.exists(p) or git(["ls-files", "--", p])[2] != "":
            return True
        err(f"save: left out, no such path: {p}")
        return False

    paths = [str(folder), *[p for p in a["also"] if known(p)]]
    message = a["message"] if a["message"] is not None else f"{a['story']}: saved"
    if a["dry"]:
        return save(a, paths, message) or (push(True) if a["push"] else 0)
    held = os.path.join(os.path.abspath(git_dir), "save.lock")
    if not lock(held):
        err(f"save: another save holds {held} for more than {int(WAIT)} seconds. Nothing is saved.")
        return 1

    def free(*_):
        try:
            os.rmdir(held)
        except OSError:
            pass                                                                # gone already

    def stop(*_):
        free()
        sys.exit(1)

    for s in (signal.SIGINT, signal.SIGTERM, signal.SIGHUP):
        signal.signal(s, stop)
    try:
        status = save(a, paths, message)
    finally:
        free()
    # the push runs outside the lock: it does not touch the index, and a slow one must not hold up the next save
    return status or (push(False) if a["push"] else 0)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
