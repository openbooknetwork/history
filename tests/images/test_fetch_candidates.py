"""Runs scripts/fetch-candidates.mjs and its port, story/images/fetch_candidates.py, side by side, each in a made-up
book of its own in a temporary folder: same stdout, stderr and status, the same files written. The sheets the
script draws with sharp through scripts/candidates-sheet.mjs are compared by tests/images/sheet_compare.py.

The runs without the network reach every branch that asks Commons nothing: pages done earlier, pages with nothing
to search, --pages, a story with no queries, the ways node throws, and the sheets. The parts the port carries over
from js-yaml and kitap are compared on their own: the dump of index.yaml on hard strings, and the image index and
its lookups on the book's content/. One test, marked network, fetches a page from Commons with both, with
--limit 1: a search, an imageinfo call and a download or two each. Where node throws, its stack trace is not
ported: the port prints the line of it that names the error."""

import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

import pytest
import yaml
from PIL import Image

from sheet_compare import compare
from story.images import fetch_candidates as port

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "fetch-candidates.mjs"


def write(path, text):
    """Writes a file, its folders first."""
    path.parent.mkdir(parents=True, exist_ok=True)
    if isinstance(text, bytes):
        path.write_bytes(text)
    else:
        path.write_text(text if isinstance(text, str) else yaml.safe_dump(text, sort_keys=False))


def copy(src, dst):
    """Copies a file, its folders first."""
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy(src, dst)


def originals(n):
    """Originals of the book's images on this machine, JPEGs."""
    found = sorted(REPO.glob("content/*/shared/images/*/image.jpg"))
    if len(found) < n:
        pytest.skip("no originals of images on this machine")
    return [found[i * len(found) // n] for i in range(n)]


def made_up(root):
    """A book with a story, fetchy, in a group folder; image folders that hold a source and bytes; a fetch done
    earlier, under .candidates/x/, with pages of candidates for the sheets; and the queries files of the cases."""
    pics = originals(4)
    content = root / "content"
    write(content / "shared" / "images" / "held-src" / "image.yaml",
          {"source": "https://commons.wikimedia.org/wiki/File%3AHeld%20one.jpg", "file": "image.jpg"})
    write(content / "shared" / "images" / "nosha" / "image.yaml", {"file": "image.jpg"})
    copy(pics[0], content / "shared" / "images" / "nosha" / "image.jpg")
    story = content / "group" / "fetchy"
    write(story / "story.yaml", {"title": "fetchy"})
    done = story / ".candidates" / "x"
    entries = []
    for i in range(30):
        name = f"{i + 1:02d}-cand_{i}.jpg"
        if i % 7 == 3:
            write(done / "second" / name, b"no picture")
        else:
            copy(pics[i % 4], done / "second" / name)
        entries.append({"file": name, "title": f"Cand {i}.jpg", "page": f"https://commons.wikimedia.org/wiki/{i}",
                        "license": ["CC BY-SA 4.0", "Public domain & <free> of all rights whatsoever", 7, None][i % 4],
                        "width": 640, "height": 480})
    entries.append({"file": None, "held": "nosha", "title": "Held.jpg"})
    write(done / "second" / "readme.txt", "not a candidate")
    (done / "second" / "31-folder").mkdir()
    copy(pics[1], done / "done-page" / "01-a.jpg")
    write(done / "index.yaml", {"done-page": [{"file": "01-a.jpg", "title": "A b.jpg", "license": "CC0"}],
                                "second": entries, "200": [], "10": [{"title": "numbered"}]})
    write(done / "stray.png", b"a file beside the pages")
    write(root / "q.yaml", {"fetchy": {"done-page": {"queries": ["x"]}, "empty-page": {}, "list-page": [],
                                       "second": {"queries": ["y"]}, "10": {}, "nofields": "text"}})
    write(root / "q-empty.yaml", {"fetchy": {"a": {}, "b": [], "c": {"queries": [], "files": [], "articles": []}},
                                  "ghost": {"a": {}}, "ataturk-turkish-republic": {"z": {}}})
    write(root / "q-redo.yaml", {"fetchy": {"done-page": {}, "second": {}}})
    write(root / "q-null.yaml", {"fetchy": {"p": None}})
    write(root / "q-files.yaml", {"fetchy": {"p": {"files": "not a list"}}})
    write(root / "q-dup.yaml", "fetchy: {}\nfetchy: {}\n")
    write(root / "q-blank.yaml", "\n")
    write(story / ".candidates" / "blank" / "index.yaml", "")


CASES = [
    ["fetchy", "--queries", "q.yaml", "--out", "x"],
    ["fetchy", "--queries", "q-empty.yaml"],
    ["fetchy", "--queries", "q-empty.yaml", "--out", "y", "--limit", "2"],
    ["fetchy", "--queries", "q-redo.yaml", "--out", "x", "--pages", "done-page,second"],
    ["fetchy", "--queries", "q-redo.yaml", "--out", "x", "--pages", "nothing"],
    ["fetchy", "--queries", "q-empty.yaml", "--out"],
    ["ghost", "--queries", "q-empty.yaml", "--out", "g"],
    ["--queries", "q-empty.yaml"],
    ["--queries", "q.yaml"],
    ["nostory", "--queries", "q.yaml"],
    ["fetchy"],
    [],
    ["fetchy", "--queries", "q-null.yaml"],
    ["fetchy", "--queries", "q-files.yaml"],
    ["fetchy", "--queries", "q-dup.yaml"],
    ["fetchy", "--queries", "q-blank.yaml"],
    ["fetchy", "--queries", "q-empty.yaml", "--out", "blank"],
]


def tree(root):
    """Every file below a folder by its path, with its bytes; the sheets apart, by name alone."""
    files, sheets = {}, []
    for path in sorted(root.rglob("*")):
        rel = str(path.relative_to(root))
        if path.is_file():
            if rel.endswith("-sheet-1.png") or rel.endswith("-sheet-2.png"):
                sheets.append(rel)
            else:
                files[rel] = path.read_bytes()
        elif path.is_dir() and not any(path.iterdir()):
            files[rel + "/"] = b""
    return files, sheets


def run(cwd, args):
    """The script's and the port's (status, stdout, stderr), each in its own book below cwd."""
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    node = subprocess.run(["node", str(SCRIPT), *args], cwd=cwd / "node", capture_output=True)
    mine = subprocess.run([sys.executable, "-m", "story.images.fetch_candidates", *args], cwd=cwd / "port",
                          env=env, capture_output=True)
    return (node.returncode, node.stdout, node.stderr), (mine.returncode, mine.stdout, mine.stderr)


def sheet_svg(text):
    """The label SVG of scripts/candidates-sheet.mjs for a text."""
    text = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    return (f'<svg width="{port.SW}" height="{port.SLABEL}"><rect width="{port.SW}" height="{port.SLABEL}" '
            f'fill="#fff"/><text x="4" y="15" font-family="sans-serif" font-size="12" fill="#111">{text}</text></svg>')


def assert_same(cwd, args, monkeypatch):
    """Same output, status and files; the sheets the same by sheet_compare. Returns the sheets compared."""
    (ncode, nout, nerr), (pcode, pout, perr) = run(cwd, args)
    assert (pcode, pout) == (ncode, nout)
    if ncode == 1 and b"\n    at " in nerr:
        assert perr.strip() and perr.strip() in nerr.splitlines()
    else:
        assert perr == nerr
    (nfiles, nsheets), (pfiles, psheets) = tree(cwd / "node"), tree(cwd / "port")
    assert pfiles.keys() == nfiles.keys()
    for rel, data in nfiles.items():
        assert pfiles[rel] == data, rel
    assert psheets == nsheets
    if not nsheets:
        return 0
    monkeypatch.chdir(cwd / "port")
    story = args[0]
    name = os.path.basename(os.path.dirname(port.join(str(port.story_dir(story)), ".candidates",
                                                       port._arg(args, "--out") or "", "index.yaml")))
    _, out, _, layouts = port.candidates_sheet(story, name)
    assert {s["file"] for s in layouts} == {s.split("/", 1)[1] if s.startswith("./") else s for s in nsheets}
    for sheet in layouts:
        compare(cwd / "node" / sheet["file"], cwd / "port" / sheet["file"], sheet["tiles"],
                (port.SW, port.SH, port.SLABEL, port.SCOLS), sheet_svg, cwd / "strips" / sheet["file"])
    return len(layouts)


@pytest.mark.parametrize("args", CASES, ids=lambda a: " ".join(a) or "no arguments")
def test_offline(args, tmp_path, monkeypatch):
    for side in ("node", "port"):
        made_up(tmp_path / side)
    compared = assert_same(tmp_path, args, monkeypatch)
    if args == CASES[0]:
        assert compared == 3


DUMP = """
import fs from 'fs';
import * as yaml from 'js-yaml';
process.stdout.write(yaml.dump(JSON.parse(fs.readFileSync(process.argv[1], 'utf8')), { lineWidth: 120 }));
"""

HARD = ["", " ", "plain", "yes", "No", "on", "null", "~", "123", "0x1F", "1e3", "1.5", ".inf", "2020-01-01",
        "2001-12-14t21:59:43.10-05:00", "<<", "=", "-", "- a", "? x", ": y", "a: b", "a #b", "#c", "'quoted'",
        '"double"', "back\\slash", "tab\there", "line\nbreak", "two\n\nbreaks", "trailing\n", "trailing\n\n",
        " lead", "trail ", "---", "--- x", "...", "@at", "`tick", "%pc", "!bang", "&amp", "*star", "|pipe", ">gt",
        "{a}", "[b]", "a, b", "ü and é", "emoji 😀 end", " sep", "nbsp\xa0here", "\x7f", "bell\x07",
        "x" * 130, " ".join(["word"] * 40), " ".join(["wört"] * 40), ("long " * 30) + "\n" + ("more " * 30),
        "😀 " * 70, ("a" * 50 + " ") * 4, "  indented " * 20, "short\n" + "y " * 80,
        "Painting by an unknown artist: " + "detail, " * 40]


def test_dump(tmp_path):
    data = {"page": [{"file": None, "held": "id", "title": s, "width": 640, "height": 0.5} for s in HARD],
            "keys": {s: i for i, s in enumerate(HARD) if s and "\n" not in s}, "empty": [], "none": {},
            "200": [1], "10": [True, False, -3, 1.25, 1e21]}
    (tmp_path / "data.json").write_text(json.dumps(data))
    node = subprocess.run(["node", "--input-type=module", "-e", DUMP, str(tmp_path / "data.json")], cwd=REPO,
                          capture_output=True, check=True)
    assert port.dump(port.js_object(data.items())) == node.stdout.decode()


INDEX = """
import fs from 'fs';
import { imageIndex, findImage } from '@openbooknetwork/harita';
const index = imageIndex({ root: '.' });
const asks = JSON.parse(fs.readFileSync(process.argv[1], 'utf8'));
const found = asks.map(a => findImage(index, a)?.id ?? null);
process.stdout.write(JSON.stringify({ index: index.map(i => [i.id, i.story, i.dir, i.file, i.source, i.sha256]),
  found }));
"""


def test_image_index(tmp_path, monkeypatch):
    monkeypatch.chdir(REPO)
    index = port.image_index(".")
    sources = [i["source"] for i in index if isinstance(i["source"], str)]
    asks = [{"source": s} for s in sources[::7]]
    asks += [{"source": s.replace("https://", "http://").replace("File:", "File%3A").replace("_", "%20")}
             for s in sources[::11]]
    asks += [{"source": s} for s in ["not a url", "https://commons.wikimedia.org/wiki/File:Nothing_here.jpg",
                                     "HTTPS://Commons.Wikimedia.org:443/wiki/./x/../File:%E2%82%AC.jpg?a=b c",
                                     "https://commons.wikimedia.org/wiki/File:%E0%A4%A.jpg", "mailto:a@b"]]
    asks += [{"file": str(p.relative_to(REPO))} for p in originals(3)]
    asks += [{"file": "story/images/__init__.py"}]
    (tmp_path / "asks.json").write_text(json.dumps(asks))
    node = json.loads(subprocess.run(["node", "--input-type=module", "-e", INDEX, str(tmp_path / "asks.json")],
                                     cwd=REPO, capture_output=True, check=True).stdout)
    assert [[i["id"], i["story"], i["dir"], i["file"], i["source"], i["sha256"]] for i in index] == node["index"]
    mine = [(lambda hit: hit["id"] if hit else None)(port.find_image(index, **a)) for a in asks]
    assert mine == node["found"]


@pytest.mark.network
def test_network(tmp_path, monkeypatch):
    """One page from Commons with both, gently: a search, an imageinfo call and a download or two each. A file the
    book holds by its Commons page comes back as held; the search's hit is downloaded, and its sheet drawn."""
    held = REPO / "content" / "maya-civilization" / "shared" / "images"
    for side in ("node", "port"):
        root = tmp_path / side
        for meta in held.glob("*/image.yaml"):
            write(root / "content" / "shared" / "images" / meta.parent.name / "image.yaml", meta.read_text())
        write(root / "content" / "net-story" / "story.yaml", {"title": "net"})
        write(root / "q.yaml", {"net-story": {"lion": {"queries": ["Lion of Amphipolis"],
                                                       "files": ["Laguna_de_Bacalar.JPG"]}}})
    args = ["net-story", "--queries", "q.yaml", "--limit", "1", "--out", "net"]
    compared = assert_same(tmp_path, args, monkeypatch)
    index = yaml.safe_load((tmp_path / "port" / "content" / "net-story" / ".candidates" / "net" / "index.yaml")
                           .read_text())
    assert [c.get("held") for c in index["lion"]].count(None) == 1 and compared == 1
    assert Image.open(next((tmp_path / "port" / "content" / "net-story" / ".candidates" / "net" / "lion")
                           .glob("01-*"))).size[0] > 0
