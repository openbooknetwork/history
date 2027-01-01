"""Carries files that git ignores from one machine to another, through a branch. Run from the repo root:

    uv run python -m story.tools.pack pack <kind> [--story <story>] [--prune] [--fresh]
    uv run python -m story.tools.pack unpack <kind> [--story <story>] [--to <folder>] [--force | --keep]
    uv run python -m story.tools.pack status <kind> [--story <story>]
    uv run python -m story.tools.pack drop [--force]
    uv run python -m story.tools.pack key

`all` in the place of a kind is every kind of a story, one after the other: `pack all --story <story>`. An
unpack of `all` checks every kind before it writes any.

A machine remembers the pack it made or unpacked last, in `.cache/`. In an unpack of that same pack, a file that
was changed here is this machine's own later work and no conflict: it is kept, as with `--keep`, and a file that
is missing is written. `--force` still takes the pack's files.

`pack` adds what is new or changed among a kind's files to `packs/<kind>/`, or `packs/<kind>/<story>/` for a kind
of one story, as zip archives that each stay under GitHub's 50 MB. Files that are not on this machine stay packed:
`--prune` takes them out. `--fresh` packs everything anew. Commit the folder with
`uv run python -m story.tools.save <story> --shared --also packs`.

`unpack` writes the files back where the kind keeps them, or under `--to`, and checks each by its sha256. A file
that this machine changed since it was packed stops it before anything is written: `--force` overwrites such
files, `--keep` leaves them. It never deletes a file.

`packs/` is for transport alone. It lives on a branch while work moves between machines, and never on `main`:
`pack` refuses there, and `scripts/no-packs.sh` fails a pull request, a build of `main` and a release while git
tracks a pack. What was pushed stays fetchable through its pull request, so a drop takes nothing back.

`drop` is the cleanup of a merge, and runs on `main` alone: after `git merge --squash <branch>` and before the
commit, so that `main` never holds what it clears. It deletes `packs/`, `transcripts-pack/` and `images-pack/`, and
in each story's `.plan/run/` the agents' records, `<agent>-<time>.json` and `costs.jsonl`, and it stages the
removal. It refuses where one of the files is on no branch: `--force` deletes it all the same.

A sealed kind is encrypted with a key that is on the machine and never in the repo: the kind `references`, whose
books and papers may not be published. The key is the text of the environment variable STORY_PACK_KEY, or of the
file ~/.config/story-pack/key, or of the file STORY_PACK_KEY_FILE names. `key` makes that file with a new key
where there is none, and says where it is: copy it to each machine that packs or unpacks, by a way that is not
this repo. Without a key, `pack all` and `unpack all` pass over a sealed kind and say so, and `status` and `drop`
work as ever. A key that is lost opens no pack again, and a key that gets out opens every pack that was pushed.

A kind is declared here and nowhere else: a folder and a regular expression. No option names a folder to pack,
and a manifest cannot say where to write. `story/pack.py` is the engine.
"""

import hashlib
import os
import re
import secrets
import shutil
import subprocess
import sys
import time
from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path

from story import pack as engine
from story.validators.common import CONTENT, story_dir

PACKS = "packs"
PACK_FOLDERS = (PACKS, "transcripts-pack", "images-pack")
# an agent's record of one run, <agent>-<time>.json, and the list of what the runs cost
RECORD_RE = re.compile(r"(-\d{8}T\d{6}Z\.json|^costs\.jsonl)$")
FRESH = 10.0
FINGERPRINT_RE = re.compile(r"(?<![0-9a-f])[0-9a-f]{64}(?![0-9a-f])")
USAGE = ("usage: uv run python -m story.tools.pack pack <kind> [--story <story>] [--prune] [--fresh] | "
         "unpack <kind> [--story <story>] [--to <folder>] [--force | --keep] | status <kind> [--story <story>] | "
         "drop [--force] | key, from the repo root")
KEY_ENV, KEY_FILE_ENV = "STORY_PACK_KEY", "STORY_PACK_KEY_FILE"
KEY_FILE = os.path.join("~", ".config", "story-pack", "key")
KEY_MIN = 32


@dataclass(frozen=True)
class Kind:
    """A folder of the repo that git ignores, and the files of it that travel. `match` is searched in each file's
    path from the root, and may hold {story} where `story` is true. A root of "{folder}" is the story's own
    folder under content/."""
    root: str
    match: str
    story: bool = False
    # for a kind whose files are picked by what other files name: the paths to pack, of a story
    only: Callable[[str], set] | None = None
    # the kind's archives are encrypted with the machine's key: what it carries may not be published
    sealed: bool = False


SESSION = r"^(outline|pre[-_]plan|plan|build)-{story}-[0-9a-f]{8}/"
REVIEWS = ".winslow/local/reviews"
AGENTS = ".winslow/local/agents"


def named_snapshots(story):
    """The snapshots that the story's review rounds name: a round names the fingerprint of the work it judged, and
    the one after its reviewer's own change. `story.changes` reads the two snapshots to say what a change was, and
    refuses a change whose snapshot is missing, which asks every reviewer again."""
    rounds, _skipped = engine.discover(REVIEWS, SESSION.replace("{story}", re.escape(story)))
    names = set()
    for path in rounds:
        with open(os.path.join(REVIEWS, path), encoding="utf-8", errors="replace") as f:
            names.update(f"{fingerprint}.json" for fingerprint in FINGERPRINT_RE.findall(f.read()))
    return names


def stories(folder=CONTENT):
    """The folder name of every story under content/, in group folders too, as `story_dir` finds them."""
    names = []
    for entry in sorted(folder.iterdir(), key=lambda p: p.name) if folder.is_dir() else []:
        if not entry.is_dir() or entry.name.startswith(".") or (folder == CONTENT and entry.name == "shared"):
            continue
        names += [entry.name] if (entry / "story.yaml").exists() else stories(entry)
    return names


def own_records(story):
    """The agents' records of the story. A record's name begins with its story's name, so does the name of a story
    that begins with this one's: `punic-wars-2-editor-...` is no record of `punic-wars`. Only the stories of
    this checkout are known: a record of such a story that is on another branch alone is taken for this one's."""
    longer = tuple(f"{name}-" for name in stories() if name != story and name.startswith(f"{story}-"))
    names = os.listdir(AGENTS) if os.path.isdir(AGENTS) else []
    return {name for name in names if name.startswith(f"{story}-") and not name.startswith(longer)}


# an original of the story's own images or of content/shared/images/, and never an image.yaml, which git holds
ORIGINAL = r"^((.+/)?{story}/)?shared/images/[^/]+/image\.(?!(?i:yaml)$)[A-Za-z0-9]+$"
READ = (".yaml", ".md", ".mjs")


def story_images(story):
    """The image originals of the story, as paths from content/: every original in the story's own
    `shared/images/`, and each of `content/shared/images/` whose folder name stands in a file of the story: an
    image list, a text, a marker, a card. Git holds each folder's image.yaml and leaves the original out."""
    folder = story_dir(story)
    named = "".join(path.read_text(encoding="utf-8", errors="replace") for path in sorted(folder.rglob("*"))
                    if path.suffix in READ and path.is_file()
                    and not {".wikipedia", ".references"} & set(path.relative_to(folder).parts))
    shared = CONTENT / "shared/images"
    ids = [entry for entry in sorted(shared.iterdir()) if entry.is_dir() and entry.name in named] \
        if shared.is_dir() else []
    own = [entry for entry in sorted((folder / "shared/images").iterdir()) if entry.is_dir()] \
        if (folder / "shared/images").is_dir() else []
    return {str(file.relative_to(CONTENT)).replace(os.sep, "/") for entry in [*own, *ids]
            for file in entry.iterdir() if file.name.startswith("image.") and file.name.lower() != "image.yaml"}


KINDS = {
    # the rounds of every review of one story's sessions: a session's folder is <workflow>-<story>-<8 hex>
    "reviews": Kind(root=REVIEWS, story=True, match=SESSION),
    # the work as it stood at each fingerprint those rounds name: one flat folder for all stories, a file a
    # fingerprint
    "snapshots": Kind(root=".winslow/local/snapshots", story=True, match=r"^[0-9a-f]{64}\.json$",
                      only=named_snapshots),
    # the Wikipedia articles the story's agents read and quote
    "wikipedia": Kind(root="{folder}", story=True, match=r"^\.wikipedia/"),
    # the books, papers and pages the story's agents read and quote. They may not be published, and a pack on a
    # pushed branch is published, so this kind is sealed: its archives are encrypted with the machine's key
    "references": Kind(root="{folder}", story=True, match=r"^\.references/", sealed=True),
    # the originals of the story's images, which the fingerprint of a section's images reads: without them a
    # passed review of images opens again. They are files of Wikimedia Commons, published with the book
    "images": Kind(root=str(CONTENT), story=True, match=ORIGINAL, only=story_images),
    # the launcher's record of each agent it ran for the story: <story>-<agent>-<time>.json. costs.jsonl beside
    # them is one file of every story of the machine, and stays, and so do the records of the launcher before
    # 1.26, which end in a number and no time
    "agents": Kind(root=AGENTS, story=True, match=r"^{story}-[^/]+-[0-9]{8}T[0-9]{6}Z[a-z]*\.json$",
                   only=own_records),
}


def out(line):
    print(line, flush=True)


def err(line):
    sys.stdout.flush()
    print(line, file=sys.stderr, flush=True)


def key_file():
    return os.path.abspath(os.path.expanduser(os.environ.get(KEY_FILE_ENV) or KEY_FILE))


def in_repo(path):
    """Whether a path is inside this checkout, where a key could be committed."""
    root = os.path.realpath(".")
    return os.path.commonpath([root, os.path.realpath(path)]) == root


def key_text():
    """The machine's key as it was given, or None where there is none."""
    text = os.environ.get(KEY_ENV, "").strip()
    if text:
        return text
    path = key_file()
    if in_repo(path):
        raise engine.PackError(f"the key file {path} is inside the repo, where it could be committed: keep it "
                               f"elsewhere")
    try:
        with open(path, encoding="utf-8") as f:
            return f.read().strip() or None
    except FileNotFoundError:
        return None
    except (OSError, UnicodeDecodeError) as e:
        raise engine.PackError(f"the key file {path} cannot be read: {e}") from None


def read_key():
    """The 32 bytes that seal and open a sealed kind, made from the machine's key, or None where it has none."""
    text = key_text()
    if text is None:
        return None
    if len(text) < KEY_MIN:
        raise engine.PackError(f"the key is {len(text)} characters, and a key has {KEY_MIN} or more: "
                               f"`uv run python -m story.tools.pack key` makes one")
    return hashlib.scrypt(text.encode("utf-8"), salt=b"story-pack-key-1", n=2 ** 15, r=8, p=1, maxmem=2 ** 26,
                          dklen=32)


NO_KEY = (f"this machine has no key: set {KEY_ENV}, or copy the key file of the machine that packed to "
          f"{KEY_FILE}, or make a new key with `uv run python -m story.tools.pack key`")


def make_key():
    """Writes a new key to the key file, where the machine has none. Never prints a key."""
    try:
        if os.environ.get(KEY_ENV, "").strip():
            out(f"this machine has a key, in {KEY_ENV}: none was made")
            return 0
        path = key_file()
        if key_text() is not None:
            out(f"this machine has a key, in {path}: none was made")
            return 0
        os.makedirs(os.path.dirname(path), mode=0o700, exist_ok=True)
        with open(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w", encoding="utf-8") as f:
            f.write(secrets.token_urlsafe(32) + "\n")
    except engine.PackError as e:
        err(str(e))
        return 1
    except OSError as e:
        err(f"the key file could not be written: {e}")
        return 1
    out(f"a new key is in {path}. Copy that file, or its text as {KEY_ENV}, to each machine that packs or "
        f"unpacks a sealed kind, and never into this repo. Keep a copy: a lost key opens no pack again.")
    return 0


def branch():
    """The branch that is checked out, or None where git cannot say."""
    try:
        r = subprocess.run(["git", "symbolic-ref", "--short", "-q", "HEAD"], capture_output=True, timeout=30)
    except (OSError, subprocess.TimeoutExpired):
        return None
    return r.stdout.decode("utf-8", "replace").strip() or None


def uncommitted(*folders):
    """The files of the folders that are on disk and that git has not committed as they are, or None where git
    cannot say. A file that was deleted is none of them: its last content is in a commit."""
    try:
        r = subprocess.run(["git", "--no-optional-locks", "status", "--porcelain", "-z", "--untracked-files=all",
                            "--", *folders], capture_output=True, timeout=30)
    except (OSError, subprocess.TimeoutExpired):
        return None
    if r.returncode != 0:
        return None
    # -z: one entry to a NUL, each name as it is. A rename's old name follows as an entry of its own, and is
    # not on disk, so the test below drops it with the deleted files.
    paths = [e[3:] if len(e) > 3 and e[2:3] == " " else e for e in os.fsdecode(r.stdout).split("\0") if e]
    return [p for p in paths if os.path.lexists(p)]


class Lock:
    """One pack or unpack of a pack at a time: the lock is a folder of .cache/ that holds the process's id. A lock
    whose process is gone is taken over."""

    def __init__(self, name):
        self.path = os.path.join(".cache", f"pack-{name}.lock")
        self.pid = os.path.join(self.path, "pid")

    def holder(self):
        """The id of the process that holds the lock, where it still runs."""
        try:
            with open(self.pid, encoding="utf-8") as f:
                pid = int(f.read().strip())
            os.kill(pid, 0)
        except (OSError, ValueError):
            return None
        return pid

    def __enter__(self):
        os.makedirs(".cache", exist_ok=True)
        try:
            os.mkdir(self.path)
        except FileExistsError:
            # a lock without an id is one that is being taken right now, or one whose process died at once
            fresh = time.time() - os.stat(self.path).st_mtime < FRESH
            if self.holder() is not None or (fresh and not os.path.exists(self.pid)):
                raise engine.PackError(f"another pack of this kind runs, by {self.path}: try again when it ends. "
                                       f"Where none runs, remove that folder.") from None
            shutil.rmtree(self.path, ignore_errors=True)
            try:
                os.mkdir(self.path)
            except FileExistsError:
                raise engine.PackError(f"another pack of this kind runs, by {self.path}") from None
        with open(self.pid, "w", encoding="utf-8") as f:
            f.write(str(os.getpid()))
        return self

    def __exit__(self, *exc):
        if self.holder() == os.getpid():
            shutil.rmtree(self.path, ignore_errors=True)


def parse(argv):
    """(mode, kind or None, options), or None for wrong arguments."""
    flags = {"--prune": "prune", "--fresh": "fresh", "--force": "force", "--keep": "keep"}
    allowed = {"pack": {"story", "prune", "fresh"}, "unpack": {"story", "to", "force", "keep"},
               "status": {"story"}, "drop": {"force"}, "key": set()}
    a, words, i = {}, [], 0
    while i < len(argv):
        w = argv[i]
        if w in ("--story", "--to"):
            i += 1
            if i >= len(argv) or not argv[i] or argv[i].startswith("--"):
                return None
            a[w[2:]] = argv[i]
        elif w in flags:
            a[flags[w]] = True
        elif w.startswith("--"):
            return None
        else:
            words.append(w)
        i += 1
    mode = words[0] if words else None
    if mode not in allowed or set(a) - allowed[mode] or len(words) > 2 or ("force" in a and "keep" in a):
        return None
    if mode in ("key", "drop"):
        return (mode, None, a) if len(words) == 1 else None
    if len(words) < 2:
        return None
    return mode, (words[1] if len(words) == 2 else None), a


def main(argv=None):
    parsed = parse(sys.argv[1:] if argv is None else argv)
    if parsed is None:
        err(USAGE)
        return 2
    mode, name, a = parsed
    story = a.get("story")
    if mode == "key":
        return make_key()
    if mode == "drop":
        return drop(a)
    if name == "all":
        if not story or "to" in a:
            err("all is every kind of a story: it takes a --story, and no --to")
            return 2
        # in the order of KINDS: the rounds before the snapshots they name
        kinds = [k for k, kind in KINDS.items() if kind.story]
        if story_dir(story) is None:
            err(f"no story {story} under content/")
            return 2
        if mode == "unpack":
            # a kind that had no file of the story when it was packed has no folder, and neither has a kind that
            # the tool did not know then. A folder with no manifest stays a fault: the engine refuses it
            packed = [k for k in kinds if os.path.isdir(os.path.join(PACKS, k, story))]
            if not packed:
                err(f"{PACKS}/ holds no pack of {story}: pull the branch that carries it")
                return 1
            for each in kinds:
                if each not in packed:
                    out(f"{each}: no pack of it here")
            kinds = packed
        if mode in ("pack", "unpack") and any(KINDS[k].sealed for k in kinds):
            # a machine without the key carries the rest: the sealed kinds are fetched again, or stay packed
            try:
                keyed = read_key() is not None
            except engine.PackError as e:
                err(str(e))
                return 1
            for each in [] if keyed else [k for k in kinds if KINDS[k].sealed]:
                out(f"{each}: passed over, {'not packed' if mode == 'pack' else 'not unpacked'}: {NO_KEY}")
            kinds = [k for k in kinds if keyed or not KINDS[k].sealed]
        for dry in ([True, False] if mode == "unpack" else [False]):
            for each in kinds:
                if not dry:
                    out(f"{each}:")
                code = one(mode, each, a, dry=dry)
                if code:
                    return code
        return 0
    return one(mode, name, a)


def seen_file(name, story):
    return os.path.join(".cache", f"pack-{name}-{story}.seen" if story else f"pack-{name}.seen")


def manifest_sha(folder):
    path = os.path.join(folder, engine.MANIFEST)
    return engine.sha_of(path) if os.path.isfile(path) else None


def remember(name, story, folder):
    """Notes the pack this machine made or unpacked last, by the sha256 of its manifest."""
    sha = manifest_sha(folder)
    if sha:
        os.makedirs(".cache", exist_ok=True)
        with open(seen_file(name, story), "w", encoding="utf-8") as f:
            f.write(sha + "\n")


def seen(name, story, folder):
    """Whether the pack of the folder is the one this machine made or unpacked last."""
    try:
        with open(seen_file(name, story), encoding="utf-8") as f:
            return f.read().strip() == manifest_sha(folder)
    except OSError:
        return False


def one(mode, name, a, dry=False):
    story = a.get("story")
    kind = KINDS.get(name)
    if kind is None:
        err(f"no kind {name}: the kinds are {', '.join(sorted(KINDS))}, and all")
        return 2
    if kind.story != bool(story):
        err(f"the kind {name} takes {'a' if kind.story else 'no'} --story")
        return 2
    if story and story_dir(story) is None:
        err(f"no story {story} under content/")
        return 2
    pattern = kind.match.replace("{story}", re.escape(story)) if story else kind.match
    folder = os.path.join(PACKS, name, story) if story else os.path.join(PACKS, name)
    root = str(story_dir(story)) if kind.root == "{folder}" else kind.root
    try:
        if mode == "status":
            return engine.status(root, pattern, folder, name, story, say=out,
                                 only=kind.only(story) if kind.only else None, sealed=kind.sealed)
        key = read_key() if kind.sealed else None
        if kind.sealed and key is None:
            err(f"the kind {name} is sealed, and {NO_KEY}")
            return 1
        with Lock(f"{name}-{story}" if story else name):
            if mode == "pack":
                if branch() in ("main", "master"):
                    err(f"this is the branch {branch()}: a pack is made on a branch that carries work, never here")
                    return 1
                code = engine.pack(root, pattern, folder, name, story, prune=a.get("prune", False),
                                   fresh=a.get("fresh", False), say=out,
                                   only=kind.only(story) if kind.only else None, key=key)
                if code == 0:
                    remember(name, story, folder)
                return code
            conflicts = "force" if a.get("force") else "keep" if a.get("keep") else None
            if "to" not in a and conflicts is None and seen(name, story, folder):
                # no new pack came: what differs on disk is this machine's own later work
                conflicts = "keep"
            code = engine.unpack(folder, a.get("to", root), pattern, name, story, conflicts=conflicts,
                                 say=(lambda line: None) if dry and conflicts is not None else out, dry=dry,
                                 key=key)
            if code == 0 and not dry and "to" not in a:
                remember(name, story, folder)
            return code
    except engine.PackError as e:
        err(str(e))
        return 1


def transport():
    """What `drop` clears: each pack folder that is there, and each record of an agent's run in a story's
    `.plan/run/`. A story's own notes there stay."""
    records = []
    for run in Path(CONTENT).glob("**/.plan/run"):
        records += [p.as_posix() for p in run.rglob("*") if p.is_file() and RECORD_RE.search(p.name)]
    return [f for f in PACK_FOLDERS if os.path.isdir(f) and not os.path.islink(f)], sorted(records)


def loose(paths):
    """The files of the paths that no commit holds as they are on disk, or None where git cannot say. After a
    `git merge --squash` they are staged and not committed, and the merged branch holds them: those are not loose."""
    left = uncommitted(*paths)
    if not left:
        return left
    changed = git_lines("diff", "--name-only", "-z", "--", *paths)
    staged = git_lines("ls-files", "-s", "-z", "--", *paths)
    refs = git_lines("for-each-ref", "--format=%(refname)%00", "refs/heads", "refs/remotes")
    if changed is None or staged is None or refs is None:
        return None
    blobs = {line.split("\t", 1)[1]: line.split()[1] for line in staged}
    held = set()
    for ref in refs:
        for line in git_lines("ls-tree", "-r", "-z", ref.strip(), "--", *paths) or []:
            held.add((line.split("\t", 1)[1], line.split()[2]))
    return [p for p in left if p in changed or (p, blobs.get(p)) not in held]


def git_lines(*args):
    """What a git command that only reads prints, cut at each NUL, or None where it fails."""
    try:
        r = subprocess.run(["git", "--no-optional-locks", *args], capture_output=True, timeout=60)
    except (OSError, subprocess.TimeoutExpired):
        return None
    return [e for e in os.fsdecode(r.stdout).split("\0") if e.strip()] if r.returncode == 0 else None


def drop(a):
    if branch() != "main":
        err(f"this is the branch {branch() or '(none)'}: drop runs on main alone, after git merge --squash <branch>")
        return 1
    folders, records = transport()
    if not folders and not records:
        out("no pack and no record of a run: nothing to drop")
        return 0
    # one path for each run folder: a story has hundreds of records
    paths = folders + sorted({p[:p.index("/.plan/run/")] + "/.plan/run" for p in records})
    only = set(records)
    left = loose(paths)
    if left is not None:
        left = [p for p in left if p in only or p.split("/")[0] in folders]
    if not a.get("force") and (left is None or left):
        why = "git cannot say what is committed" if left is None else (
            f"{len(left)} files are on no branch and exist nowhere else: {', '.join(left[:5])}")
        err(f"nothing is dropped: {why}. --force drops them all the same.")
        return 1
    count = sum(len(files) for folder in folders for _dir, _dirs, files in os.walk(folder))
    for folder in folders:
        shutil.rmtree(folder)
    for record in records:
        os.remove(record)
    gone = "\0".join(folders + records)
    subprocess.run(["git", "rm", "-r", "-q", "--cached", "--ignore-unmatch", "--pathspec-from-file=-",
                    "--pathspec-file-nul"], input=os.fsencode(gone), capture_output=True, timeout=60)
    out(f"dropped: {count} files of {', '.join(folders) or 'no pack'}, and {len(records)} records of agents' runs. "
        "The removal is staged: commit it with git commit")
    return 0


if __name__ == "__main__":
    sys.exit(main())
