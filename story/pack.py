"""The engine of story/tools/pack.py: it carries files that git ignores through a branch, as zip archives that
each stay under GitHub's 50 MB. It knows nothing of stories, Winslow or git, and uses no program but Python.

    discover(root, pattern)                the files of a folder that a regular expression finds
    pack(root, pattern, folder, ...)       add what is new or changed to the archives of a pack folder
    unpack(folder, target, pattern, ...)   write the packed files out again, each checked by its sha256
    status(root, pattern, folder, ...)     what a pack would add, and what the pack folder holds

A pack folder holds archives named by their content, pack-<16 hex>.zip, and one manifest.json, which says for each
file its sha256, its size and the members of the archives it is made of. The same files give the same archives.
A file larger than a chunk is cut into pieces, each a member of its own, and joined again on unpack. Nothing a
manifest says is trusted: `unpack` checks its whole shape, takes the folder to write into from its caller, and
reads no more of a member than the manifest's size for it.

A pack made with a `key` is sealed: each archive is encrypted whole with AES-256-GCM and named pack-<16 hex>.sealed,
and the manifest says `"sealed": true`. The manifest stays readable: it names the files, their sizes and their
sha256, and nothing of what they hold. Without the key a sealed pack can be checked and listed, and not unpacked.
Sealing alone needs the package `cryptography`.
"""

import hashlib
import io
import json
import os
import re
import stat
import zipfile

CHUNK = 45 * 1024 * 1024
HARD = 50 * 1024 * 1024
VERSION = 1
MANIFEST = "manifest.json"
PIECES = "__pieces__"
BLOCK = 1024 * 1024
ARCHIVE_RE = re.compile(r"pack-[0-9a-f]{16}\.(zip|sealed)")
# what a sealed archive begins with, and what its encryption binds it to: then 12 bytes of nonce, then the zip
# archive as AES-256-GCM made it, with its tag
SEAL = b"story-pack-sealed-1\n"
NONCE = 12
SHA_RE = re.compile(r"[0-9a-f]{64}")
# zip keeps no date before 1980: every member carries this one, so the same files give the same bytes
DATE = (1980, 1, 1, 0, 0, 0)


class PackError(Exception):
    """A check that failed: the command prints it and ends with status 1."""


def seal(data, key):
    """The bytes of an archive, encrypted with a key of 32 bytes. Each call takes a new nonce."""
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    nonce = os.urandom(NONCE)
    return SEAL + nonce + AESGCM(key).encrypt(nonce, data, SEAL)


def unseal(path, key):
    """The zip archive a sealed archive holds. Stops where the key is another one, or the bytes were changed."""
    from cryptography.exceptions import InvalidTag
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    with open(path, "rb") as f:
        data = f.read()
    head = len(SEAL) + NONCE
    if not data.startswith(SEAL) or len(data) < head + 16:
        raise PackError(f"{path} is no sealed archive of this tool")
    try:
        return AESGCM(key).decrypt(data[len(SEAL):head], data[head:], SEAL)
    except InvalidTag:
        raise PackError(f"{path} does not open with this machine's key: the pack was sealed with another "
                        f"key") from None


def sha_of(path):
    digest = hashlib.sha256()
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(BLOCK), b""):
            digest.update(block)
    return digest.hexdigest()


def safe(path):
    """Whether a path of a manifest may be written under a target folder: relative, with no part that leaves it."""
    if not isinstance(path, str) or not path or "\\" in path or "\0" in path or path.startswith("/"):
        return False
    try:
        path.encode("utf-8")
    except UnicodeEncodeError:
        return False
    parts = path.split("/")
    return all(p not in ("", ".", "..") for p in parts) and parts[0] != PIECES


def piece_names(path, count):
    """The members of a file cut into `count` pieces. A file in one piece is a member under its own path."""
    if count == 1:
        return [path]
    key = hashlib.sha256(path.encode("utf-8")).hexdigest()
    return [f"{PIECES}/{key}/{n:04d}" for n in range(1, count + 1)]


def discover(root, pattern):
    """(the paths under root that the pattern finds, sorted and with / between their parts; how many links and
    other things that are no file were skipped). No link is followed. Stops on a name it cannot carry."""
    regex = re.compile(pattern)
    found, skipped = [], 0

    def walk(folder, rel):
        nonlocal skipped
        try:
            entries = sorted(os.scandir(folder), key=lambda e: e.name)
        except FileNotFoundError:
            return
        for entry in entries:
            sub = f"{rel}/{entry.name}" if rel else entry.name
            if entry.is_dir(follow_symlinks=False):
                walk(entry.path, sub)
            elif entry.name == ".DS_Store":
                continue
            elif not entry.is_file(follow_symlinks=False):
                skipped += 1
            elif regex.search(sub):
                found.append(sub)

    walk(root, "")
    seen = {}
    for path in found:
        if not safe(path):
            raise PackError(f"this path cannot be packed, by its name: {path!r}")
        other = seen.setdefault(path.casefold(), path)
        if other != path:
            raise PackError(f"two paths differ in case alone, and one machine would keep one of them: "
                            f"{other} and {path}")
    return found, skipped


def empty(kind, story):
    return {"version": VERSION, "kind": kind, "story": story, "archives": {}, "files": {}}


def check_manifest(m, kind, story, pattern, sealed=False):
    """Stops on a manifest that is not what `pack` writes for this kind and story, sealed or not as the caller
    says: a kind that is sealed never takes a plain pack, and a plain kind never a sealed one."""
    def bad(why):
        return PackError(f"the manifest is not one this tool wrote: {why}")

    if not isinstance(m, dict):
        raise bad("it is no object")
    if m.get("version") != VERSION or isinstance(m.get("version"), bool):
        raise bad(f"its version is {m.get('version')!r}, and this tool reads version {VERSION}")
    if m.get("kind") != kind or m.get("story") != story:
        raise bad(f"it is of {m.get('kind')!r} and story {m.get('story')!r}, not of {kind!r} and {story!r}")
    archives, files = m.get("archives"), m.get("files")
    if not isinstance(archives, dict) or not isinstance(files, dict):
        raise bad("it has no archives or no files")
    if m.get("sealed", False) is not sealed:
        raise bad("it is of a sealed pack, and this kind is not sealed" if m.get("sealed", False) else
                  "it is of a plain pack, and this kind is sealed")
    size_ok = lambda v: isinstance(v, int) and not isinstance(v, bool) and v >= 0
    sha_ok = lambda v: isinstance(v, str) and SHA_RE.fullmatch(v)
    for name, a in archives.items():
        if not ARCHIVE_RE.fullmatch(name) or name.endswith(".sealed") is not sealed:
            raise bad(f"an archive is named {name!r}")
        if not isinstance(a, dict) or not sha_ok(a.get("sha256")) or not size_ok(a.get("size")):
            raise bad(f"the archive {name} has no sha256 or no size")
    regex = re.compile(pattern)
    seen = set()
    for path, f in files.items():
        if not safe(path) or not regex.search(path):
            raise bad(f"the path {path!r} is not one of this kind")
        if path.casefold() in seen:
            raise bad(f"the path {path!r} is there twice, in two cases")
        seen.add(path.casefold())
        if not isinstance(f, dict) or not sha_ok(f.get("sha256")) or not size_ok(f.get("size")):
            raise bad(f"{path} has no sha256 or no size")
        if not isinstance(f.get("exec"), bool):
            raise bad(f"{path} does not say whether it is a program")
        was = f.get("was")
        if not isinstance(was, list) or not all(sha_ok(w) for w in was):
            raise bad(f"{path} has no list of its earlier contents")
        parts = f.get("parts")
        if not isinstance(parts, list) or not parts:
            raise bad(f"{path} has no parts")
        if not all(isinstance(p, list) and len(p) == 2 and isinstance(p[0], str) and isinstance(p[1], str)
                   and p[0] in archives for p in parts):
            raise bad(f"a part of {path} names no archive of the manifest")
        if [p[1] for p in parts] != piece_names(path, len(parts)):
            raise bad(f"the parts of {path} have other names than its pieces take")


def read_manifest(folder, kind, story, pattern, sealed=False):
    """The manifest of a pack folder, checked. None where the folder has none. One that cannot be read stops the
    run: it never counts as empty, since a pack would then delete every archive."""
    path = os.path.join(folder, MANIFEST)
    if not os.path.exists(path):
        return None
    try:
        with open(path, encoding="utf-8") as f:
            m = json.load(f)
    except (OSError, ValueError, RecursionError) as e:
        raise PackError(f"{path} cannot be read as JSON ({e}): repair it, or remove the pack folder") from None
    check_manifest(m, kind, story, pattern, sealed)
    return m


def compare(root, pattern, m, only=None):
    """(sha256 of each file on disk, the new paths, the changed, the same, the gone, links skipped), against a
    manifest. A file that vanishes while it is hashed counts as not there. `only` narrows what is taken to the
    paths it holds: a kind whose files are picked by what other files name."""
    found, skipped = discover(root, pattern)
    if only is not None:
        found = [path for path in found if path in only]
    shas = {}
    for path in found:
        try:
            shas[path] = sha_of(os.path.join(root, path))
        except FileNotFoundError:
            pass
    files = m["files"]
    new = [p for p in shas if p not in files]
    changed = [p for p in shas if p in files and files[p]["sha256"] != shas[p]]
    same = [p for p in shas if p in files and files[p]["sha256"] == shas[p]]
    gone = sorted(p for p in files if p not in shas)
    return shas, new, changed, same, gone, skipped


def absent(only):
    """What a packed file is that a pack does not find: for a kind that picks its files, it may be on disk still."""
    return "not on this machine" if only is None else "not on this machine or not named any more"


def members(root, paths, chunk):
    """Each path as its members: (path, member name, offset, length), a file over the chunk in pieces."""
    out = []
    for path in paths:
        size = os.stat(os.path.join(root, path)).st_size
        count = max(1, -(-size // chunk))
        for n, name in enumerate(piece_names(path, count)):
            out.append((path, name, n * chunk, min(chunk, size - n * chunk) if size else 0))
    return out


def groups(parts, chunk):
    """The members in archives, in their order: a member goes into the open archive where it fits, or where the
    archive is empty. A member's cost is above what zip adds for it."""
    out, cost = [[]], 0
    for part in parts:
        c = part[3] + 256 + 2 * len(part[1].encode("utf-8"))
        if out[-1] and cost + c > chunk:
            out.append([])
            cost = 0
        out[-1].append(part)
        cost += c
    return [g for g in out if g]


def write_archive(root, tmp, group, digests):
    """Writes one archive. `digests` takes each file's bytes as they are read, a file's pieces in their order."""
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as z:
        for path, name, offset, length in group:
            info = zipfile.ZipInfo(name, date_time=DATE)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.create_system = 3
            info.external_attr = 0o644 << 16
            digest = digests.setdefault(path, hashlib.sha256())
            with open(os.path.join(root, path), "rb") as src, z.open(info, "w") as dst:
                src.seek(offset)
                left = length
                while left:
                    block = src.read(min(BLOCK, left))
                    if not block:
                        raise PackError(f"{path} changed while it was packed: run the pack again")
                    digest.update(block)
                    dst.write(block)
                    left -= len(block)


def sweep(folder, archives):
    """Deletes what a pack folder holds beyond its manifest's archives: an archive nothing needs any more, and
    what a pack that was stopped halfway left. The lock of the command keeps two packs out of one folder."""
    if not os.path.isdir(folder):
        return
    for name in sorted(os.listdir(folder)):
        dead = ARCHIVE_RE.fullmatch(name) and name not in archives
        if dead or re.fullmatch(r"\.(pack|manifest)-\d+(-\d+)?\.tmp", name):
            os.remove(os.path.join(folder, name))


def pack(root, pattern, folder, kind, story=None, prune=False, fresh=False, chunk=CHUNK, hard=HARD, say=print,
         only=None, key=None):
    """Adds what is new or changed under root to the pack folder. Files that are gone from root stay packed,
    unless `prune`. `fresh` packs everything anew. Returns the status code. The order of its steps leaves a pack
    that still unpacks where it is stopped halfway: archives first, the manifest in one step, deletions last.
    With a `key` of 32 bytes the pack is sealed: every archive is encrypted with it."""
    sealed = key is not None
    old = read_manifest(folder, kind, story, pattern, sealed) or empty(kind, story)
    shas, new, changed, same, gone, skipped = compare(root, pattern, old, only)
    if skipped:
        say(f"{skipped} links or other things that are no file were skipped")
    if fresh and gone and not prune:
        raise PackError(f"{len(gone)} packed files are {absent(only)}, and --fresh would lose them: "
                        f"unpack first, or add --prune")
    todo = sorted(shas) if fresh else sorted(new + changed)
    drop = gone if prune else []
    if not todo and not drop:
        kept = f", {len(gone)} packed files are {absent(only)} and stay packed" if gone else ""
        check_archives(folder, old["archives"])
        sweep(folder, old["archives"])
        say(f"nothing new among {len(shas)} files since the last pack{kept}")
        return 0
    stay = {p: f for p, f in old["files"].items() if p not in drop and p not in todo}
    used = {part[0] for f in stay.values() for part in f["parts"]}
    # an archive that stays must be whole, or the pack would report a pack that cannot be unpacked
    check_archives(folder, {name: a for name, a in old["archives"].items() if name in used})
    os.makedirs(folder, exist_ok=True)
    temps, written, digests = [], {}, {}
    try:
        for n, group in enumerate(groups(members(root, todo, chunk), chunk)):
            tmp = os.path.join(folder, f".pack-{os.getpid()}-{n}.tmp")
            temps.append(tmp)
            write_archive(root, tmp, group, digests)
            if sealed:
                with open(tmp, "rb") as f:
                    data = seal(f.read(), key)
                with open(tmp, "wb") as f:
                    f.write(data)
            size = os.stat(tmp).st_size
            if size > hard:
                raise PackError(f"an archive came to {size} bytes, over the limit of {hard}: nothing was changed")
            name = f"pack-{sha_of(tmp)[:16]}.{'sealed' if sealed else 'zip'}"
            written[name] = (tmp, sha_of(tmp), size, group)
        modes = {}
        for path in todo:
            if digests[path].hexdigest() != shas[path]:
                raise PackError(f"{path} changed while it was packed: run the pack again")
            modes[path] = bool(os.stat(os.path.join(root, path)).st_mode & stat.S_IXUSR)
    except (PackError, OSError) as e:
        for tmp in temps:
            if os.path.exists(tmp):
                os.remove(tmp)
        if isinstance(e, PackError):
            raise
        raise PackError(f"a file could not be read while it was packed ({e}): nothing was changed, run the pack "
                        f"again") from None

    files = dict(stay)
    parts, sizes = {}, {}
    for name, (_tmp, _sha, _size, group) in written.items():
        for path, member, _offset, length in group:
            parts.setdefault(path, []).append([name, member])
            sizes[path] = sizes.get(path, 0) + length
    for path in todo:
        before = old["files"].get(path)
        was = [] if before is None else [*before["was"], before["sha256"]]
        files[path] = {"sha256": shas[path], "size": sizes[path], "exec": modes[path], "parts": parts[path],
                       "was": sorted(set(w for w in was if w != shas[path]))}
    used = {p[0] for f in files.values() for p in f["parts"]}
    archives = {name: a for name, a in old["archives"].items() if name in used}
    for name, (tmp, sha, size, group) in written.items():
        os.replace(tmp, os.path.join(folder, name))
        archives[name] = {"sha256": sha, "size": size}
        say(f"{os.path.join(folder, name)}: {len({g[0] for g in group})} files, {size / 1024 / 1024:.1f} MB")
    m = {"version": VERSION, "kind": kind, "story": story, "archives": archives, "files": files}
    if sealed:
        m["sealed"] = True
    tmp = os.path.join(folder, f".manifest-{os.getpid()}.tmp")
    with open(tmp, "w", encoding="utf-8") as f:
        f.write(json.dumps(m, indent=1, ensure_ascii=False, sort_keys=True) + "\n")
    os.replace(tmp, os.path.join(folder, MANIFEST))
    sweep(folder, archives)
    total = sum(a["size"] for a in archives.values()) / 1024 / 1024
    kept = f", {len(gone)} that are {absent(only)} stay packed" if gone and not prune else ""
    took = f", {len(drop)} taken out" if drop else ""
    say(f"{len(todo)} files packed{took}{kept}: {len(files)} files in {len(archives)} archives, {total:.1f} MB. "
        f"Commit {folder}/.")
    return 0


def check_archives(folder, archives):
    """Stops where an archive is not there, or is not the bytes the manifest names."""
    for name, a in archives.items():
        path = os.path.join(folder, name)
        if not os.path.isfile(path) or os.path.islink(path):
            raise PackError(f"{path} is missing")
        if os.stat(path).st_size != a["size"] or sha_of(path) != a["sha256"]:
            raise PackError(f"{path} is not the archive the manifest names: it is broken or half fetched")


def unpack(folder, target, pattern, kind, story=None, conflicts=None, say=print, dry=False, key=None):
    """Writes the packed files under target. A file that this machine changed is a conflict: with `conflicts` None
    nothing is written, "force" overwrites it and "keep" leaves it. Never deletes. Returns the status code. `dry`
    makes every check and writes nothing: the command asks it of each kind before it writes any. A sealed pack
    takes the `key` it was sealed with, and `dry` checks that the key opens it."""
    sealed = key is not None
    m = read_manifest(folder, kind, story, pattern, sealed)
    if m is None:
        raise PackError(f"{folder} holds no pack: pull the branch that carries it")
    check_archives(folder, m["archives"])
    base = os.path.realpath(target)
    plan = {"write": [], "same": [], "old": [], "conflict": []}
    for path, f in sorted(m["files"].items()):
        dest = os.path.join(base, *path.split("/"))
        if os.path.islink(dest) or os.path.realpath(dest) != dest:
            raise PackError(f"{path} would be written through a link under {target}")
        if not os.path.lexists(dest):
            plan["write"].append(path)
        elif not os.path.isfile(dest):
            raise PackError(f"{os.path.join(target, path)} is there and is no file")
        else:
            sha = sha_of(dest)
            plan["same" if sha == f["sha256"] else "old" if sha in f["was"] else "conflict"].append(path)
    if plan["conflict"] and conflicts is None:
        for path in plan["conflict"]:
            say(f"changed on this machine: {os.path.join(target, path)}")
        say(f"{len(plan['conflict'])} files were changed on this machine since they were packed, so nothing was "
            f"written. --force overwrites them, --keep leaves them.")
        return 1
    if dry:
        if sealed and m["archives"]:
            unseal(os.path.join(folder, sorted(m["archives"])[0]), key)
        return 0
    todo = sorted(plan["write"] + plan["old"] + (plan["conflict"] if conflicts == "force" else []))
    opened = {}
    for name in sorted({part[0] for path in todo for part in m["files"][path]["parts"]}):
        say(f"{os.path.join(folder, name)}: read")
    try:
        for path in todo:
            f = m["files"][path]
            dest = os.path.join(base, *path.split("/"))
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            tmp = f"{dest}.{os.getpid()}.tmp"
            digest, left = hashlib.sha256(), f["size"]
            try:
                with open(tmp, "wb") as out:
                    for name, member in f["parts"]:
                        z = opened.get(name)
                        if z is None:
                            archive = os.path.join(folder, name)
                            z = opened[name] = zipfile.ZipFile(io.BytesIO(unseal(archive, key)) if sealed
                                                               else archive)
                        with z.open(member) as src:
                            # one byte more than is left: a member that holds more than its size is caught, not
                            # written
                            while True:
                                block = src.read(min(BLOCK, left + 1))
                                if not block:
                                    break
                                if len(block) > left:
                                    raise PackError(f"{path} is larger in {name} than the manifest says")
                                digest.update(block)
                                out.write(block)
                                left -= len(block)
                if left or digest.hexdigest() != f["sha256"]:
                    raise PackError(f"{path} does not come out of the archives as it was packed")
                os.chmod(tmp, 0o755 if f["exec"] else 0o644)
                os.replace(tmp, dest)
            finally:
                if os.path.exists(tmp):
                    os.remove(tmp)
    except (KeyError, zipfile.BadZipFile, zipfile.LargeZipFile, EOFError) as e:
        raise PackError(f"an archive of {folder} does not hold what the manifest names: {e}") from None
    except OSError as e:
        raise PackError(f"a file could not be written under {target}: {e}") from None
    finally:
        for z in opened.values():
            z.close()
    kept = f", {len(plan['conflict'])} changed here and kept" if conflicts == "keep" and plan["conflict"] else ""
    say(f"{len(todo)} files written to {target}, each checked by its sha256, {len(plan['same'])} were there "
        f"already{kept}.")
    return 0


def status(root, pattern, folder, kind, story=None, say=print, only=None, sealed=False):
    """Prints what a pack would add and what the pack folder holds. Changes nothing, and needs no key."""
    m = read_manifest(folder, kind, story, pattern, sealed)
    shas, new, changed, same, gone, skipped = compare(root, pattern, m or empty(kind, story), only)
    for label, paths in (("new", new), ("changed", changed), (absent(only), gone)):
        for path in sorted(paths):
            say(f"{label}: {path}")
    say(f"{len(new)} new, {len(changed)} changed, {len(same)} the same, {len(gone)} packed and {absent(only)}, "
        f"{skipped} skipped")
    if m is None:
        say(f"{folder} holds no pack")
        return 0
    for name, a in sorted(m["archives"].items()):
        there = "" if os.path.isfile(os.path.join(folder, name)) else ", missing"
        say(f"{name}: {a['size'] / 1024 / 1024:.1f} MB{there}")
    total = sum(a["size"] for a in m["archives"].values()) / 1024 / 1024
    say(f"{len(m['files'])} files in {len(m['archives'])} archives, {total:.1f} MB")
    return 0
