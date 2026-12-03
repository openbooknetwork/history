"""Carries a run's transcripts through a pull request, so a run in a cloud session can be read afterwards: its
container, and the transcripts in it, are gone when the session ends. Run from the repo root:

    uv run python -m story.tools.transcripts_pack pack [--from <folder>]    add what is new or changed to
                                                                            transcripts-pack/
    uv run python -m story.tools.transcripts_pack unpack [--to <folder>]    write every packed transcript out again

`pack` reads this project's transcripts, ~/.claude/projects/<this folder's path, each sign a dash>/ unless --from,
the session files and each session's subagents. It adds one archive, transcripts-pack/pack-<n>.tar.gz, with the
files that are new or have changed since the last pack, and more than one where they pass 80 MB: GitHub refuses a
file over 100 MB. transcripts-pack/manifest.json says what each file's content was when it was packed.

`unpack` writes them out in the order they were packed, the newest copy of a file last, into .cache/transcripts
unless --to, and checks each against the manifest. Remove transcripts-pack/ before the merge,
`git rm -r transcripts-pack`, and merge by squash, which keeps the archives out of the history of main.

Ported from scripts/transcripts-pack.mjs.
"""

import datetime
import hashlib
import json
import os
import posixpath
import re
import subprocess
import sys

# Each archive stays under 80 MB, by the files' sizes before they are compressed, which is the careful side.
LIMIT = 80 * 1024 * 1024
DIR = 'transcripts-pack'
MANIFEST = posixpath.join(DIR, 'manifest.json')
USAGE = 'usage: uv run python -m story.tools.transcripts_pack pack [--from <folder>] | unpack [--to <folder>], from the repo root'
TRANSCRIPT_RE = re.compile(r'\.(jsonl|json)\Z')

def _sha(file_path):
    with open(file_path, 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()


def _manifest():
    try:
        with open(MANIFEST, encoding='utf-8') as f:
            return json.load(f)
    except (OSError, ValueError):
        return {'packs': [], 'files': {}}


def _now():
    """The time in UTC to the millisecond, as ISO 8601 with Z for UTC."""
    return datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='milliseconds').replace('+00:00', 'Z')


def _tar(args):
    """Runs tar: its output is dropped, its errors go to stderr, a failure stops the run."""
    sys.stdout.flush()
    result = subprocess.run(['tar', *args], stdout=subprocess.DEVNULL)
    if result.returncode != 0:
        sys.stderr.write(f"tar {' '.join(args)} failed with status {result.returncode}\n")
        sys.exit(1)


def _say(text):
    sys.stdout.write(text + '\n')


def _fail(text, code):
    sys.stdout.flush()
    sys.stderr.write(text + '\n')
    sys.exit(code)


def _transcripts(base):
    """The path of every .json and .jsonl file under base, relative to it, folders walked in sorted order."""
    found = []

    def walk(directory, rel):
        for entry in sorted(os.scandir(directory), key=lambda e: e.name):
            sub = posixpath.join(rel, entry.name) if rel else entry.name
            if entry.is_dir(follow_symlinks=False):
                walk(os.path.join(directory, entry.name), sub)
            elif TRANSCRIPT_RE.search(entry.name):
                found.append(sub)

    walk(base, '')
    return found


def pack(source):
    base = source if source is not None else posixpath.normpath(posixpath.join(
        os.path.expanduser('~'), '.claude', 'projects', re.sub(r'[^A-Za-z0-9]', '-', os.getcwd())))
    if not os.path.exists(base):
        _say(f'{base} holds no transcripts: nothing to pack')
        return 0
    every = _transcripts(base)
    m = _manifest()
    fresh = []
    for f in every:
        digest = _sha(os.path.join(base, f))
        if (m['files'].get(f) or {}).get('sha') != digest:
            fresh.append((f, digest))
    if not fresh:
        _say(f'nothing new among {len(every)} transcripts since the last pack')
        return 0
    os.makedirs(DIR, exist_ok=True)
    groups, size = [[]], 0
    for f, _ in fresh:
        s = os.stat(os.path.join(base, f)).st_size
        if size + s > LIMIT and groups[-1]:
            groups.append([])
            size = 0
        groups[-1].append(f)
        size += s
    digests = dict(fresh)
    for files in groups:
        name = f"pack-{len(m['packs']) + 1:03d}.tar.gz"
        archive = posixpath.join(DIR, name)
        _tar(['-czf', archive, '-C', base, *files])
        m['packs'].append({'archive': name, 'files': len(files), 'at': _now()})
        for f in files:
            m['files'][f] = {'sha': digests[f], 'pack': name}
        _say(f'{archive}: {len(files)} transcripts, {os.stat(archive).st_size / 1024 / 1024:.1f} MB')
    with open(MANIFEST, 'w', encoding='utf-8') as f:
        f.write(json.dumps(m, indent=1, ensure_ascii=False) + '\n')
    _say(f"{len(m['files'])} transcripts are packed in {len(m['packs'])} archives. Commit {DIR}/.")
    return 0


def unpack(target):
    m = _manifest()
    out = target if target is not None else posixpath.join('.cache', 'transcripts')
    if not m['packs']:
        _fail(f'{MANIFEST} names no archive', 1)
    os.makedirs(out, exist_ok=True)
    for p in m['packs']:
        archive = posixpath.join(DIR, p['archive'])
        if not os.path.exists(archive):
            _fail(f'{archive} is missing', 1)
        _tar(['-xzf', archive, '-C', out])
    bad = [f for f, v in m['files'].items()
           if not os.path.exists(os.path.join(out, f)) or _sha(os.path.join(out, f)) != v['sha']]
    if bad:
        _fail(f"{len(bad)} transcripts do not match the manifest: {', '.join(bad[:5])}", 1)
    _say(f"{len(m['files'])} transcripts written to {out}, each as it was packed.")
    return 0


def main(argv):
    args = list(argv)

    def value(name):
        """Takes --name and the folder after it out of the arguments."""
        flag = f'--{name}'
        if flag not in args:
            return None
        i = args.index(flag)
        taken = args[i:i + 2]
        del args[i:i + 2]
        if len(taken) < 2 or not taken[1]:
            _fail(f'--{name} takes a folder', 2)
        return taken[1]

    source = value('from')
    target = value('to')
    mode = args[0] if args else None
    if mode not in ('pack', 'unpack') or len(args) != 1:
        _fail(USAGE, 2)
    return pack(source) if mode == 'pack' else unpack(target)


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
