"""The port of `scripts/screenshot.mjs` against what the script did on the same cases.

Each case serves a small page in tmp_path that acts as a story: it defines PAGES, go(), B.languages, setLang(),
V.point() and a maplibregl stub, and prints console errors and an exception as a story's page can. node's run of
each case is recorded once into `expected/screenshot/<case>.json`, with its captures beside it, by running this file
with RECORD_NODE=1. A normal run needs no node: it runs the port and compares its exit code, stdout, stderr and the
names and sizes of the files it wrote with the record, and the captures pixel by pixel within a small tolerance,
since two runs of Chrome need not encode the same PNG bytes. The cases need Chrome, and are skipped without it.
"""

import functools
import http.server
import json
import os
import shutil
import subprocess
import sys
import threading
from pathlib import Path

import pytest
from PIL import Image, ImageChops

from story.tools import screenshot

ROOT = Path(__file__).resolve().parents[2]
EXPECTED = Path(__file__).parent / "expected" / "screenshot"
RECORD = os.environ.get("RECORD_NODE") == "1"

STORY = """<!DOCTYPE html>
<html><body style="margin:0">
<div id="map" style="position:absolute;left:30px;top:40px;width:200px;height:100px"></div>
<h1 id="t">none</h1>
<button id="b"></button>
<script>
window.maplibregl = { Map: class { getContainer() { return document.getElementById('map'); }
  project(ll) { return { x: ll[0], y: ll[1] }; } } };
new maplibregl.Map({});
var B = { languages: ['en', 'tr'] };
function setLang(l) { document.getElementById('t').dataset.lang = l; console.warn('lang', l); }
var V = { point: (id, on) => console.warn('point', id, on) };
document.addEventListener('mousemove', e => console.error('mouse', e.clientX, e.clientY));
setTimeout(() => {
  window.PAGES = [{ id: 'first' }, { id: 'second' }];
}, 300);
function go(i) {
  document.getElementById('t').textContent = PAGES[i].id;
  document.body.style.background = i ? '#c03030' : '#3030c0';
  console.error('went to', PAGES[i].id, 3, 1.5, true, null, '\\ud83d\\ude00'.repeat(200));
  if (i) setTimeout(() => { throw new Error('boom\\nsecond line'); }, 50);
  if (i) document.getElementById('b').textContent = 'Text';
}
</script></body></html>
"""

FAST = {"SHOT_W": "400", "SHOT_H": "300", "SHOT_WAIT": "400"}

CASES = {
    "usage": ([], {}),
    "no-browser": (["first"], {"CHROME_PATH": "/no/such/browser"}),
    "pages": (["first", "missing", "second"], {"SHOT_EVAL": "[window.__MAP ? 1 : 0, 0.25, 'x', {a: null}]"}),
    "options": (["first", "second"], {"SHOT_TEXT": "1", "SHOT_HOVER": "20,30", "SHOT_POINT": "rome",
                                      "SHOT_SCHEME": "light", "SHOT_LANG": "tr", "SHOT_EVAL": "undefined"}),
    "bad-lang": (["first"], {"SHOT_LANG": "fr"}),
}


def chrome():
    try:
        return screenshot.browser()
    except screenshot.Exit:
        return None


@pytest.fixture(scope="module")
def story(tmp_path_factory):
    folder = tmp_path_factory.mktemp("story")
    (folder / "index.html").write_text(STORY)
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    handler = functools.partial(Quiet, directory=str(folder))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_address[1]}/index.html"
    server.shutdown()


def files(folder):
    if not folder.is_dir():
        return None
    return {f.name: list(Image.open(f).size) for f in sorted(folder.iterdir())}


def run(command, args, env, out):
    full = {**os.environ, **FAST, **env}
    done = subprocess.run([*command, *args[:1], str(out), *args[1:]] if args else command, cwd=ROOT, env=full,
                          capture_output=True, text=True, timeout=300)
    return {"code": done.returncode, "stdout": done.stdout, "stderr": done.stderr, "files": files(out)}


def node_result(name, base, out):
    ids, env = CASES[name]
    result = run(["node", "scripts/screenshot.mjs"], [base, *ids] if ids else [], env, out)
    result["stderr"] = result["stderr"].replace("node scripts/screenshot.mjs", "uv run python -m story.tools.screenshot")
    return result


def port_result(name, base, out):
    ids, env = CASES[name]
    return run([sys.executable, "-m", "story.tools.screenshot"], [base, *ids] if ids else [], env, out)


@pytest.mark.parametrize("name", list(CASES))
def test_like_node(name, story, tmp_path):
    if name not in ("usage", "no-browser") and not chrome():
        pytest.skip("no Chrome")
    record = EXPECTED / f"{name}.json"
    captures = EXPECTED / name
    if RECORD:
        node_out = tmp_path / "node"
        expected = node_result(name, story, node_out)
        EXPECTED.mkdir(parents=True, exist_ok=True)
        record.write_text(json.dumps(expected, indent=2, ensure_ascii=False) + "\n")
        shutil.rmtree(captures, ignore_errors=True)
        if expected["files"]:
            shutil.copytree(node_out, captures)
    expected = json.loads(record.read_text())
    got = port_result(name, story, tmp_path / "port")
    assert got == expected
    for capture in expected["files"] or {}:
        a = Image.open(captures / capture).convert("RGB")
        b = Image.open(tmp_path / "port" / capture).convert("RGB")
        box = ImageChops.difference(a, b).getbbox()
        assert box is None, f"{capture} differs in {box}"
