"""The port of scripts/images-pack.mjs against what the script did, side by side.

Each case builds a small repo in tmp_path, runs the port there and compares its exit code, stdout, stderr and the
files it wrote with what node wrote, recorded in tests/tools/expected/images_pack/<case>.json. With RECORD_NODE=1
the script runs too, its result is written to that file, and the port is compared with it at once.

An archive's bytes carry a time, so an archive is compared by its members: their names and the sha256 of each.
"""

import hashlib
import json
import os
import pathlib
import shutil
import subprocess
import sys
import tarfile

import pytest

REPO = pathlib.Path(__file__).resolve().parents[2]
SCRIPT = REPO / 'scripts' / 'images-pack.mjs'
EXPECTED = REPO / 'tests' / 'tools' / 'expected' / 'images_pack'
RECORD = os.environ.get('RECORD_NODE') == '1'

SHA_A = hashlib.sha256(b'original a').hexdigest()
SHA_B = hashlib.sha256(b'original b').hexdigest()


def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data if isinstance(data, bytes) else data.encode())


def image(root, rel, original=None, meta=None):
    """An image folder: its image.yaml and, when given, its original."""
    folder = root / rel
    write(folder / 'image.yaml', meta if meta is not None else 'caption: x\nfile: image.jpg\nsha256: '
          + hashlib.sha256(original or b'').hexdigest() + '\n')
    if original is not None:
        write(folder / 'image.jpg', original)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def effects(root):
    """What a run left behind: each archive's members, and every file under content/ with its sha256."""
    out = {}
    pack = root / 'images-pack'
    if pack.is_dir():
        for p in sorted(pack.iterdir()):
            if not p.name.endswith('.tar.gz'):
                out[f'images-pack/{p.name}'] = digest(p)
                continue
            with tarfile.open(p) as t:
                out[f'images-pack/{p.name}'] = sorted(
                    [m.name, hashlib.sha256(t.extractfile(m).read()).hexdigest()] for m in t.getmembers() if m.isfile())
    content = root / 'content'
    if content.is_dir():
        for p in sorted(content.rglob('*')):
            if p.is_file():
                out[str(p.relative_to(root))] = digest(p)
    return out


def normal(stderr):
    """node's uncaught errors print a stack: keep only their Error lines, which the port prints too."""
    if '\n    at ' in stderr or stderr.startswith('Error: '):
        return '\n'.join(line for line in stderr.splitlines() if line.startswith('Error'))
    return stderr


def run(cmd, root):
    r = subprocess.run(cmd, cwd=root, capture_output=True, text=True, timeout=60,
                       env={**os.environ, 'PYTHONPATH': str(REPO)})
    return {'exit': r.returncode, 'stdout': r.stdout, 'stderr': normal(r.stderr), 'files': effects(root)}


def compare(name, build, args):
    """Builds the case twice, once for each side, so neither sees what the other wrote."""
    path = EXPECTED / f'{name}.json'
    if RECORD:
        root = build()
        expected = run(['node', str(SCRIPT), *args], root)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(expected, indent=1, sort_keys=True) + '\n')
    expected = json.loads(path.read_text())
    root = build()
    got = run([sys.executable, '-m', 'story.tools.images_pack', *args], root)
    assert got == expected


@pytest.fixture
def fresh(tmp_path):
    count = [0]

    def make(fill=None):
        count[0] += 1
        root = tmp_path / f'r{count[0]}'
        root.mkdir()
        if fill:
            fill(root)
        return root
    return make


def mixed(root):
    image(root, 'content/s/shared/images/b-two', b'original b')
    image(root, 'content/s/shared/images/a-one', b'original a')
    image(root, 'content/s/shared/images/Z-upper', b'upper case sorts first')
    image(root, 'content/s/shared/images/no-file', meta='caption: no file line\n')
    image(root, 'content/s/shared/images/gone', None)
    image(root, 'content/s/shared/images/up', meta='file: ../../stray.png\n')
    write(root / 'content/s/shared/stray.png', b'stray')
    image(root, 'content/s/shared/pictures/not-images', b'not in an images folder')
    image(root, 'content/t/pages/010/images/x', b'deep', meta='file:\n  image.jpg\n')
    write(root / 'content/t/pages/010/images/x/image.jpg', b'deep')


@pytest.mark.parametrize('args', [[], ['foo'], ['PACK']], ids=['none', 'foo', 'upper'])
def test_bad_arguments(fresh, args):
    compare(f'bad-args-{"-".join(args) or "none"}', lambda: fresh(mixed), args)


@pytest.mark.parametrize('mode', ['pack', 'unpack'])
def test_missing_content(fresh, mode):
    compare(f'missing-content-{mode}', fresh, [mode])


def test_pack_nothing_on_disk(fresh):
    compare('pack-nothing', lambda: fresh(lambda r: image(r, 'content/s/shared/images/a', None)), ['pack'])


def test_pack_mixed(fresh):
    def build():
        root = fresh(mixed)
        write(root / 'images-pack/old.tar.gz', b'an old pack, removed by pack')
        return root
    compare('pack-mixed', build, ['pack'])


def test_pack_splits_at_the_limit(fresh):
    def fill(root):
        for name in ('a', 'b', 'c'):
            image(root, f'content/s/shared/images/{name}', None, meta='file: image.bin\n')
            with open(root / f'content/s/shared/images/{name}/image.bin', 'wb') as f:
                f.truncate(41 * 1024 * 1024)
    compare('pack-split', lambda: fresh(fill), ['pack'])


def test_unpack_missing_pack(fresh):
    compare('unpack-no-pack', lambda: fresh(mixed), ['unpack'])


def packed(root, files, contents):
    """Writes images-pack/ with one archive of the given files, then removes or changes the originals."""
    (root / 'images-pack').mkdir()
    subprocess.run(['tar', '-czf', 'images-pack/pack-1.tar.gz', *files], cwd=root, check=True)
    write(root / 'images-pack/notes.txt', b'not an archive')
    for f in files:
        (root / f).unlink()
    for f, data in contents.items():
        write(root / f, data)


def test_unpack_with_faults(fresh):
    def fill(root):
        image(root, 'content/s/shared/images/a', b'original a')
        image(root, 'content/s/shared/images/b', b'original b', meta=f'file: image.jpg\nsha256: {SHA_A}\n')
        image(root, 'content/s/shared/images/c', b'no sha', meta='file: image.jpg\n')
        image(root, 'content/s/shared/images/d', b'stays')
        packed(root, ['content/s/shared/images/a/image.jpg', 'content/s/shared/images/b/image.jpg',
                      'content/s/shared/images/c/image.jpg'], {'content/s/shared/images/a/image.jpg': b'overwritten'})
    compare('unpack-faults', lambda: fresh(fill), ['unpack'])


def test_unpack_clean(fresh):
    def fill(root):
        image(root, 'content/s/shared/images/a', b'original a')
        image(root, 'content/s/shared/images/b', b'original b', meta=f'file: image.jpg\nsha256: {SHA_B}\n')
        packed(root, ['content/s/shared/images/a/image.jpg', 'content/s/shared/images/b/image.jpg'], {})
    compare('unpack-clean', lambda: fresh(fill), ['unpack'])


def story_copy(story):
    """A copy of one real story's image folders, their image.yaml and their originals, and a fingerprint of it."""
    def build_in(root):
        src = REPO / 'content' / story
        for yaml_path in sorted(src.rglob('image.yaml')):
            if yaml_path.parent.parent.name != 'images':
                continue
            dest = root / 'content' / story / yaml_path.parent.relative_to(src)
            dest.mkdir(parents=True, exist_ok=True)
            for p in yaml_path.parent.iterdir():
                if p.is_file():
                    shutil.copyfile(p, dest / p.name)
    return build_in


@pytest.mark.parametrize('story', ['genpei-war'])
def test_real_story_pack(fresh, story):
    if not (REPO / 'content' / story).is_dir():
        pytest.skip(f'no story {story}')
    name = f'real-{story}-pack'
    path = EXPECTED / f'{name}.json'
    if not RECORD and path.exists():
        # The story is live: when its images changed since the recording, the recording says nothing of the port.
        files = {k: v for k, v in effects(fresh(story_copy(story))).items() if k.startswith('content/')}
        if files != {k: v for k, v in json.loads(path.read_text())['files'].items() if k.startswith('content/')}:
            pytest.skip(f'the images of {story} changed since the recording: rerun with RECORD_NODE=1')
    compare(name, lambda: fresh(story_copy(story)), ['pack'])
