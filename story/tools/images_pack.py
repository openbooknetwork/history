"""Moves image originals through a pull request, so nobody downloads them again from Wikimedia Commons.

    uv run python -m story.tools.images_pack pack      collect every original on disk into images-pack/pack-N.tar.gz
    uv run python -m story.tools.images_pack unpack    extract the archives and check each original against the
                                                       sha256 of its image.yaml

It carries every original of the book at once. For the images of one story in work, use the kind `images` of
`story/tools/pack.py`: no note sends a cloud run here any more. Whoever unpacks removes images-pack/ before the
merge: git rm -r images-pack. Until then scripts/no-packs.sh fails the pull request's check.

It runs from the repo root and reads content/ there. It reads the file and sha256 lines of each image.yaml with
two regular expressions, not as YAML. Ported from scripts/images-pack.mjs.
"""

import hashlib
import os
import re
import shutil
import subprocess
import sys

# Each archive stays under 80 MB: GitHub refuses any file over 100 MB.
LIMIT = 80 * 1024 * 1024
PACK_DIR = 'images-pack'

FILE_RE = re.compile(r'^file:\s*(\S+)', re.M)
SHA_RE = re.compile(r'^sha256:\s*([0-9a-f]{64})', re.M)


def _entries(directory):
    """The entries of a directory, sorted by name. A missing directory stops the run."""
    try:
        entries = list(os.scandir(directory))
    except FileNotFoundError:
        sys.stderr.write(f"no directory {directory}\n")
        sys.exit(1)
    return sorted(entries, key=lambda e: e.name)


def image_yamls(directory):
    """Every image.yaml under the directory whose folder sits in a folder named images."""
    for entry in _entries(directory):
        p = os.path.join(directory, entry.name)
        if entry.is_dir(follow_symlinks=False):
            yield from image_yamls(p)
        elif entry.name == 'image.yaml' and os.path.basename(os.path.dirname(os.path.dirname(p))) == 'images':
            yield p


def read_meta(yaml_path):
    with open(yaml_path, encoding='utf-8', errors='replace') as f:
        text = f.read()
    file = FILE_RE.search(text)
    sha = SHA_RE.search(text)
    return (file.group(1) if file else None), (sha.group(1) if sha else None)


def sha256_of(file_path):
    with open(file_path, 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()


def _tar(args):
    """Runs tar: its output is dropped, its errors go to stderr, a failure stops the run."""
    sys.stdout.flush()
    result = subprocess.run(['tar', *args], stdout=subprocess.DEVNULL)
    if result.returncode != 0:
        sys.stderr.write(f"tar {' '.join(args)} failed with status {result.returncode}\n")
        sys.exit(1)


def pack(originals):
    present = [o for o in originals if os.path.exists(o['path'])]
    if not present:
        print('No originals on disk, nothing to pack.')
        return 0
    if os.path.isdir(PACK_DIR) and not os.path.islink(PACK_DIR):
        shutil.rmtree(PACK_DIR)
    elif os.path.lexists(PACK_DIR):
        os.remove(PACK_DIR)
    os.mkdir(PACK_DIR)
    groups = [[]]
    size = 0
    for o in present:
        s = os.stat(o['path']).st_size
        if size + s > LIMIT and groups[-1]:
            groups.append([])
            size = 0
        groups[-1].append(o['path'])
        size += s
    for i, files in enumerate(groups):
        archive = os.path.join(PACK_DIR, f'pack-{i + 1}.tar.gz')
        _tar(['-czf', archive, *files])
        mb = os.stat(archive).st_size / 1024 / 1024
        print(f'{archive}: {len(files)} originals, {mb:.1f} MB')
    print(f'Packed {len(present)} originals. Commit {PACK_DIR}/ on the branch.')
    return 0


def unpack(originals):
    if not os.path.exists(PACK_DIR):
        sys.stderr.write(f'No {PACK_DIR}/ directory here. Pull the branch that carries it, and run from the repo root.\n')
        return 1
    archives = [e.name for e in _entries(PACK_DIR) if e.name.endswith('.tar.gz')]
    for f in archives:
        _tar(['-xzf', os.path.join(PACK_DIR, f)])
        print(f'extracted {f}')
    checked = 0
    bad = 0
    for o in originals:
        if not os.path.exists(o['path']):
            continue
        checked += 1
        if not o['sha256']:
            sys.stdout.flush()
            sys.stderr.write(f"no sha256 in {o['yaml_path']}, cannot verify {o['path']}\n")
        elif sha256_of(o['path']) != o['sha256']:
            sys.stdout.flush()
            sys.stderr.write(f"MISMATCH: {o['path']} does not match the sha256 in {o['yaml_path']}\n")
            bad += 1
    print(f"Verified {checked} originals, {bad} mismatch{'' if bad == 1 else 'es'}.")
    print(f'Before the merge: git rm -r {PACK_DIR}')
    return 1 if bad else 0


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    mode = argv[0] if argv else None
    if mode not in ('pack', 'unpack'):
        sys.stderr.write('usage: uv run python -m story.tools.images_pack pack|unpack\n')
        return 2
    # The originals are listed before anything is extracted.
    originals = []
    for yaml_path in image_yamls('content'):
        file, sha = read_meta(yaml_path)
        if not file:
            continue
        path = os.path.normpath(os.path.join(os.path.dirname(yaml_path), file))
        originals.append({'path': path, 'sha256': sha, 'yaml_path': yaml_path})
    return pack(originals) if mode == 'pack' else unpack(originals)


if __name__ == '__main__':
    sys.exit(main())
