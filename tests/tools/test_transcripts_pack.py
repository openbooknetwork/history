"""Side by side tests of story/tools/transcripts_pack.py against scripts/transcripts-pack.mjs.

Each case runs a list of steps in a fresh folder, and compares each step's exit code, stdout and stderr, and the
files the steps leave, with what node gave. Node's results are recorded once into
tests/tools/expected/transcripts_pack/<case>.json with RECORD_NODE=1, so a normal run needs no node. The time a
pack is made, and the folder a case ran in, are masked, since they differ from one run to the next.
"""

import json
import os
import re
import subprocess
import sys
import tarfile
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / 'scripts' / 'transcripts-pack.mjs'
EXPECTED = Path(__file__).parent / 'expected' / 'transcripts_pack'
RECORD = os.environ.get('RECORD_NODE') == '1'
AT_RE = re.compile(r'"at": "\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z"')


def _write(cwd, rel, text):
    p = cwd / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text)


def _append(cwd, rel, text):
    with open(cwd / rel, 'a') as f:
        f.write(text)


def _rm(cwd, rel):
    (cwd / rel).unlink()


def _big(cwd, rel, size):
    p = cwd / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    with open(p, 'wb') as f:
        f.truncate(size)


def _munged(cwd):
    return re.sub(r'[^A-Za-z0-9]', '-', os.path.realpath(cwd))


# A step is ('run', args) or ('do', function, args...), the function given the case's folder first.
CASES = {
    'grow': [
        ('do', _write, 'src/sess-1.jsonl', '{"a":1}\n'),
        ('do', _write, 'src/sess-1/subagents/agent-x.jsonl', '{"b":1}\n'),
        ('do', _write, 'src/notes.txt', 'not a transcript\n'),
        ('run', ['pack', '--from', 'src']),
        ('run', ['pack', '--from', 'src']),
        ('do', _append, 'src/sess-1.jsonl', '{"a":2}\n'),
        ('do', _write, 'src/sess-1/subagents/agent-y.jsonl', '{"c":1}\n'),
        ('run', ['pack', '--from', './src']),
        ('run', ['unpack', '--to', 'back']),
        ('do', _rm, 'transcripts-pack/pack-002.tar.gz'),
        ('run', ['unpack', '--to', 'again']),
    ],
    'order': [
        *[('do', _write, f'src/{n}', '{}\n') for n in [
            'a-b.jsonl', 'a.jsonl', 'ab.jsonl', 'A.json', 'a_b.jsonl', 'a1.jsonl', 'B.json', 'agent-x.jsonl',
            'agent-X.jsonl', 'sess-1.jsonl', 'sess-10.jsonl', 'sess-2.jsonl', 'sess-1/z.jsonl', 'f.jsonl',
            'e.jsonl', 'é.jsonl', 'x.json.bak', 'Z~1.json']],
        ('run', ['pack', '--from', 'src']),
    ],
    'default-folder': [
        ('run', ['pack']),
        ('do', lambda cwd: _write(cwd, f'home/.claude/projects/{_munged(cwd)}/s.jsonl', '{"s":1}\n')),
        ('run', ['pack']),
        ('run', ['unpack']),
    ],
    'tampered': [
        ('do', _write, 'src/s.jsonl', '{"s":1}\n'),
        ('run', ['pack', '--from', 'src']),
        ('do', lambda cwd: _write(cwd, 'transcripts-pack/manifest.json', (cwd / 'transcripts-pack/manifest.json')
                                   .read_text().replace('"sha": "', '"sha": "0'))),
        ('run', ['unpack', '--to', 'out']),
    ],
    'split': [
        ('do', _big, 'src/a.jsonl', 41 * 1024 * 1024),
        ('do', _big, 'src/b.jsonl', 41 * 1024 * 1024),
        ('do', _write, 'src/c.jsonl', '{}\n'),
        ('run', ['pack', '--from', 'src']),
    ],
    'empty': [
        ('run', ['pack', '--from', 'none']),
        ('do', lambda cwd: (cwd / 'src').mkdir()),
        ('run', ['pack', '--from', 'src']),
    ],
    'no-manifest': [
        ('run', ['unpack']),
        ('do', _write, 'transcripts-pack/manifest.json', 'not json'),
        ('run', ['unpack', '--to', 'x']),
    ],
    'bad-arguments': [
        ('run', []),
        ('run', ['bogus']),
        ('run', ['pack', 'extra']),
        ('run', ['pack', '--from']),
        ('run', ['unpack', '--to', '']),
        ('run', ['--from', 'a', '--from', 'b', 'pack']),
        ('run', ['--to', 'out', 'pack', '--from', 'none']),
    ],
}


def _command(args, use_node):
    if use_node:
        return ['node', str(SCRIPT), *args]
    return [sys.executable, '-m', 'story.tools.transcripts_pack', *args]


def _files(cwd):
    """The files a case leaves, but its sources: text as it is, an archive as the names it holds."""
    found = {}
    for p in sorted(cwd.rglob('*')):
        rel = p.relative_to(cwd).as_posix()
        if not p.is_file() or rel.startswith(('src/', 'home/.claude/')):
            continue
        if rel.endswith('.tar.gz'):
            with tarfile.open(p) as t:
                found[rel] = sorted(t.getnames())
        elif p.stat().st_size > 1024 * 1024:
            found[rel] = f'{p.stat().st_size} bytes'
        else:
            found[rel] = AT_RE.sub('"at": "<time>"', p.read_text())
    return found


def _run_case(name, tmp_path, use_node):
    cwd = tmp_path / ('node' if use_node else 'python')
    cwd.mkdir()
    env = {**os.environ, 'HOME': str(cwd / 'home'), 'PYTHONPATH': str(ROOT)}
    real = os.path.realpath(cwd)
    mask = lambda s: s.replace(real, '<cwd>').replace(_munged(cwd), '<munged>')
    steps = []
    for step in CASES[name]:
        if step[0] == 'do':
            step[1](cwd, *step[2:])
            continue
        r = subprocess.run(_command(step[1], use_node), cwd=cwd, env=env, capture_output=True, text=True, timeout=60)
        steps.append({'args': step[1], 'code': r.returncode, 'stdout': mask(r.stdout), 'stderr': mask(r.stderr)})
    return {'steps': steps, 'files': {mask(k): v for k, v in _files(cwd).items()}}


@pytest.mark.parametrize('name', list(CASES))
def test_side_by_side(name, tmp_path):
    expected_file = EXPECTED / f'{name}.json'
    if RECORD:
        expected = _run_case(name, tmp_path, use_node=True)
        expected_file.parent.mkdir(parents=True, exist_ok=True)
        expected_file.write_text(json.dumps(expected, indent=1, ensure_ascii=False) + '\n')
    else:
        expected = json.loads(expected_file.read_text())
    assert _run_case(name, tmp_path, use_node=False) == expected
