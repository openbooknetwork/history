"""Compares story/images/fetch_candidates.py, the port of scripts/fetch-candidates.mjs, with what the script answered
on the same made-up books, kept under expected/fetch_candidates/ so that the test needs neither node nor the network.

Each case builds a book in a temporary folder: a story, fetchy, in a group folder, image folders that hold a source
or bytes, a fetch done earlier with pages of candidates, and queries files. The pictures are the four small JPEGs of
expected/fetch_candidates/pictures/, so the book is the same on every machine. A case is the port's status, stdout,
stderr and every file it writes, against the script's.

Commons is faked for both. The script runs with a preload that puts a stub in place of fetch and makes its waits
instant; the port runs in this process with a stub in place of requests' get. Both stubs answer from the same routes,
built below: searches, article images, imageinfo with tags in its metadata, a 429 and a 503 to wait on, a download
that fails, one that drops seven times, and downloads whose bytes or Commons page the book holds already. The URLs
each side asks for, with their User-Agent, are compared too.

The sheets cannot match byte for byte, since the script draws them with sharp and the port with Pillow. Where
RECORD_NODE=1 they are compared by tests/images/sheet_compare.py, which renders the label strips with sharp; the
port's labels are then kept with the case. A normal run compares each sheet's size and thumbnails with the script's
sheet, as sheet_compare does, and its labels with the kept ones.

RECORD_NODE=1 runs the script again and rewrites the files. Where node throws, its stack trace is not ported: the
port prints the line of it that names the error. No case runs on a real story: the tool writes into the story's
folder of content/ and asks Commons, and these cases reach every branch it has without either."""

import base64
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import pytest
import requests
import yaml
from PIL import Image
from requests.structures import CaseInsensitiveDict

from story.images import fetch_candidates as port

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "fetch-candidates.mjs"
EXPECTED = Path(__file__).resolve().parent / "expected" / "fetch_candidates"
PICTURES = EXPECTED / "pictures"
RECORD = os.environ.get("RECORD_NODE") == "1"
TOLERANCE = 10.0  # of sheet_compare: the mean difference of a thumbnail's channels, of 255
BACKGROUND = (0xF4, 0xF2, 0xEC)


def write(path, text):
    """Writes a file, its folders first: bytes as they are, a text, or YAML of anything else."""
    path.parent.mkdir(parents=True, exist_ok=True)
    if isinstance(text, bytes):
        path.write_bytes(text)
    else:
        path.write_text(text if isinstance(text, str) else yaml.safe_dump(text, sort_keys=False, allow_unicode=True))


def picture(n):
    """The bytes of one of the four pictures."""
    return (PICTURES / f"{n}.jpg").read_bytes()


def made_up(root):
    """The book of every case below root."""
    content = root / "content"
    write(content / "shared" / "images" / "held-src" / "image.yaml",
          {"source": "https://commons.wikimedia.org/wiki/File%3AHeld%20one.jpg", "file": "image.jpg"})
    write(content / "shared" / "images" / "nosha" / "image.yaml", {"file": "image.jpg"})
    write(content / "shared" / "images" / "nosha" / "image.jpg", picture(0))
    story = content / "group" / "fetchy"
    write(story / "story.yaml", {"title": "fetchy"})
    done = story / ".candidates" / "x"
    entries = []
    for i in range(30):
        name = f"{i + 1:02d}-cand_{i}.jpg"
        write(done / "second" / name, b"no picture" if i % 7 == 3 else picture(i % 4))
        entries.append({"file": name, "title": f"Cand {i}.jpg", "page": f"https://commons.wikimedia.org/wiki/{i}",
                        "license": ["CC BY-SA 4.0", "Public domain & <free> of all rights whatsoever", 7, None][i % 4],
                        "width": 640, "height": 480})
    entries.append({"file": None, "held": "nosha", "title": "Held.jpg"})
    write(done / "second" / "readme.txt", "not a candidate")
    (done / "second" / "31-folder").mkdir()
    write(done / "done-page" / "01-a.jpg", picture(1))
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
    write(root / "q-filenum.yaml", {"fetchy": {"p": {"files": [3]}}})
    write(root / "q-dup.yaml", "fetchy: {}\nfetchy: {}\n")
    write(root / "q-blank.yaml", "\n")
    write(story / ".candidates" / "blank" / "index.yaml", "")
    write(root / "q-net.yaml", {"fetchy": {
        "net-a": {"queries": ["lion", "empty search"], "files": ["Held one.jpg", "File:Direct.jpg", "Dropped.jpg"],
                  "articles": ["https://de.wikipedia.org/wiki/L%C3%B6we_(Tier)", "No such article"]},
        "net-b": ["lion", "cat"],
        "net-c": {"queries": []}}})
    write(root / "q-crash.yaml", {"fetchy": {"p": {"queries": ["broken"]}}})
    write(root / "q-gone.yaml", {"fetchy": {"p": {"queries": ["gone"]}}})


CASES = {
    "earlier": ["fetchy", "--queries", "q.yaml", "--out", "x"],
    "no-out": ["fetchy", "--queries", "q-empty.yaml"],
    "nothing": ["fetchy", "--queries", "q-empty.yaml", "--out", "y", "--limit", "2"],
    "redo": ["fetchy", "--queries", "q-redo.yaml", "--out", "x", "--pages", "done-page,second"],
    "redo-none": ["fetchy", "--queries", "q-redo.yaml", "--out", "x", "--pages", "nothing"],
    "out-last": ["fetchy", "--queries", "q-empty.yaml", "--out"],
    "no-folder": ["ghost", "--queries", "q-empty.yaml", "--out", "g"],
    "no-story": ["--queries", "q-empty.yaml"],
    "no-story-queries": ["--queries", "q.yaml"],
    "unknown-story": ["nostory", "--queries", "q.yaml"],
    "default-queries": ["fetchy"],
    "no-arguments": [],
    "null-page": ["fetchy", "--queries", "q-null.yaml"],
    "files-text": ["fetchy", "--queries", "q-files.yaml"],
    "files-number": ["fetchy", "--queries", "q-filenum.yaml"],
    "duplicate-key": ["fetchy", "--queries", "q-dup.yaml"],
    "blank-queries": ["fetchy", "--queries", "q-blank.yaml"],
    "blank-index": ["fetchy", "--queries", "q-empty.yaml", "--out", "blank"],
    "missing-queries": ["fetchy", "--queries", "nowhere.yaml"],
}
# the cases that ask the faked Commons, run in this process on the port's side
FAKED = {
    "commons": ["fetchy", "--queries", "q-net.yaml", "--out", "net", "--limit", "2"],
    "dropped": ["fetchy", "--queries", "q-crash.yaml", "--out", "crash"],
    "refused": ["fetchy", "--queries", "q-gone.yaml", "--out", "gone"],
}


def info(title, url, n, thumb=True, **extra):
    """An imageinfo page of the faked Commons."""
    ii = {"url": url, "descriptionurl": "https://commons.wikimedia.org/wiki/" + title.replace(" ", "_"),
          "width": 400 + n, "height": 300, "extmetadata": {
              "LicenseShortName": {"value": ["CC BY-SA 4.0", "Public domain", "CC0"][n % 3]},
              "Artist": {"value": f"<a href=\"//x\">Some  \n Body {n}</a> <i>and</i> co"},
              "DateTimeOriginal": {"value": f"<time>18{n:02d}</time>"},
              "ImageDescription": {"value": "<p>A long description, " + "of the lion " * 40 + "</p>"}}}
    if thumb:
        ii["thumburl"] = url.replace("/x/", "/thumb/") + "/1280px-" + url.rsplit("/", 1)[1]
        if url.endswith(".tif"):
            ii["thumburl"] += ".jpg"
    ii.update(extra)
    return {"ns": 6, "title": title, "imageinfo": [ii]}


def routes():
    """The answers of the faked Commons by key, as key() makes it: a list each, the last one repeated. A JSON
    answer is a text, so that both sides parse the same text."""
    up = "https://upload.wikimedia.org/x/"
    titles_a = "|".join(["File:Held one.jpg", "File:Direct.jpg", "File:Dropped.jpg", "File:Art one.jpg",
                         "File:Lion A.jpg", "File:Lion B.PNG", "File:Lion C (été) — x.tif"])
    search = {"batchcomplete": "", "query": {"search": [
        {"ns": 6, "title": "File:Lion A.jpg"}, {"ns": 6, "title": "File:Lion B.PNG"},
        {"ns": 6, "title": "File:Drawing.svg"}, {"ns": 6, "title": "File:Held one.jpg"},
        {"ns": 6, "title": "File:Lion C (été) — x.tif"}]}}
    info_a = {"query": {"pages": {
        "-1": {"ns": 6, "title": "File:Direct.jpg", "missing": ""},
        "20": info("File:Held one.jpg", up + "Held_one.jpg", 1),
        "5": info("File:Art one.jpg", up + "Art_one.jpg", 2),
        "-2": info("File:Lion A.jpg", up + "Lion_A.jpg", 3),
        "-3": info("File:Lion B.PNG", up + "Lion_B.PNG", 4, thumb=False),
        "-4": info("File:Dropped.jpg", up + "Dropped.jpg", 5),
        "-5": info("File:Lion C (été) — x.tif", up + "Lion_C.tif", 6)}}}
    info_b = {"query": {"pages": {"-1": info("File:Cat.jpg", up + "Cat.jpg", 7)}}}
    text = lambda value: {"text": json.dumps(value, ensure_ascii=False)}
    jpeg = lambda n: {"base64": base64.b64encode(picture(n)).decode(), "headers": {"content-type": "image/jpeg"}}
    return {
        "de.wikipedia.org|images|Löwe (Tier)": [text({"query": {"pages": {"77": {"title": "Löwe (Tier)", "images": [
            {"title": "Datei:Map.svg"}, {"title": "File:Art one.jpg"}, {"title": "File:Lion A.jpg"}]}}}})],
        "en.wikipedia.org|images|No such article": [text({"query": {"pages": {"-1": {"title": "No such article",
                                                                                     "missing": ""}}}})],
        "commons.wikimedia.org|search|lion filetype:bitmap": [{"status": 429, "headers": {"Retry-After": "3"}},
                                                              text(search)],
        "commons.wikimedia.org|search|empty search filetype:bitmap": [text({"batchcomplete": ""})],
        "commons.wikimedia.org|imageinfo|" + titles_a: [text(info_a)],
        "commons.wikimedia.org|search|cat filetype:bitmap": [text({"query": {"search": [
            {"ns": 6, "title": "File:Lion A.jpg"}, {"ns": 6, "title": "File:Cat.jpg"}]}})],
        "commons.wikimedia.org|imageinfo|File:Cat.jpg": [text(info_b)],
        "commons.wikimedia.org|search|broken filetype:bitmap": [{"fail": True}],
        "commons.wikimedia.org|search|gone filetype:bitmap": [{"status": 500, "headers": {"retry-after": "x"}},
                                                             {"status": 403, "text": "forbidden"}],
        info_a["query"]["pages"]["5"]["imageinfo"][0]["thumburl"]: [jpeg(0)],
        info_a["query"]["pages"]["-2"]["imageinfo"][0]["thumburl"]: [{"status": 503}, jpeg(1)],
        up + "Lion_B.PNG": [{"status": 404, "text": "not here"}],
        info_a["query"]["pages"]["-4"]["imageinfo"][0]["thumburl"]: [{"fail": True}],
        info_a["query"]["pages"]["-5"]["imageinfo"][0]["thumburl"]: [jpeg(2)],
        info_b["query"]["pages"]["-1"]["imageinfo"][0]["thumburl"]: [jpeg(3)],
    }


def key(url):
    """The key of a request: an API call by its host, its list or prop and its search or titles; any other by its
    URL. The same as the preload's."""
    parts = requests.utils.urlparse(url)
    if parts.path.endswith("/api.php"):
        from urllib.parse import parse_qs
        q = {k: v[0] for k, v in parse_qs(parts.query, keep_blank_values=True).items()}
        return f"{parts.netloc}|{q.get('list') or q.get('prop')}|{q.get('srsearch') or q.get('titles')}"
    return url


PRELOAD = r"""
import fs from 'fs';
const file = process.env.FAKE_COMMONS;
const routes = JSON.parse(fs.readFileSync(file, 'utf8'));
const used = {};
const key = u => {
  const url = new URL(u);
  if (!url.pathname.endsWith('/api.php')) return u;
  const p = url.searchParams;
  return `${url.host}|${p.get('list') || p.get('prop')}|${p.get('srsearch') || p.get('titles')}`;
};
globalThis.fetch = async (u, opts) => {
  fs.appendFileSync(file + '.log', JSON.stringify([String(u), opts?.headers?.['User-Agent'] ?? null]) + '\n');
  const k = key(String(u)), list = routes[k];
  if (!list) return new Response('no route', { status: 418 });
  used[k] = (used[k] ?? -1) + 1;
  const r = list[Math.min(used[k], list.length - 1)];
  if (r.fail) throw new TypeError('fetch failed');
  const body = r.base64 !== undefined ? Buffer.from(r.base64, 'base64') : r.text ?? '';
  return new Response(body, { status: r.status ?? 200, headers: r.headers ?? {} });
};
const later = globalThis.setTimeout;
globalThis.setTimeout = (f, ms, ...rest) => later(f, 0, ...rest);
"""


class FakeSession:
    """requests.Session's get, answered from the routes; each request is logged as the preload logs it."""

    def __init__(self, table, log):
        self.table, self.log, self.used = table, log, {}

    def get(self, url, headers=None, timeout=None):
        self.log.append([url, (headers or {}).get("User-Agent")])
        k = key(url)
        if k not in self.table:
            return self.answer({"status": 418, "text": "no route"})
        self.used[k] = self.used.get(k, -1) + 1
        r = self.table[k][min(self.used[k], len(self.table[k]) - 1)]
        if r.get("fail"):
            raise requests.ConnectionError("fetch failed")
        return self.answer(r)

    @staticmethod
    def answer(r):
        res = requests.Response()
        res.status_code = r.get("status", 200)
        res.headers = CaseInsensitiveDict(r.get("headers", {}))
        res._content = base64.b64decode(r["base64"]) if "base64" in r else r.get("text", "").encode()
        return res


def tree(root):
    """Every file below a folder by its path, with its bytes, and every empty folder; the sheets apart."""
    files, sheets = {}, {}
    for path in sorted(root.rglob("*")):
        rel = str(path.relative_to(root))
        if path.is_file():
            (sheets if re.search(r"-sheet-\d+\.png\Z", rel) else files)[rel] = path.read_bytes()
        elif path.is_dir() and not any(path.iterdir()):
            files[rel + "/"] = b""
    return files, sheets


def changes(files, base):
    """What a run did to the book: {"files": each file it wrote or changed, with its bytes, "removed": each path
    it took away}, against the book as made_up() makes it."""
    return {"files": {rel: data for rel, data in files.items() if base.get(rel) != data},
            "removed": sorted(rel for rel in base if rel not in files)}


def keep_sheets(sheets):
    """The script's sheets kept as PNG files of expected/fetch_candidates/sheets/, by a hash of their pixels, saved
    again by Pillow to make them smaller: {sheet: file name}."""
    import hashlib
    from io import BytesIO
    kept = {}
    for rel, data in sheets.items():
        im = Image.open(BytesIO(data)).convert("RGB")
        name = hashlib.sha256(im.tobytes()).hexdigest()[:16] + ".png"
        (EXPECTED / "sheets").mkdir(parents=True, exist_ok=True)
        if not (EXPECTED / "sheets" / name).exists():
            im.save(EXPECTED / "sheets" / name, "PNG", optimize=True)
        kept[rel] = name
    return kept


def encode(value, root):
    """A JSON form of bytes, texts, lists and dicts, the case's folder kept as <root>."""
    if isinstance(value, bytes):
        value = value.replace(os.fsencode(root), b"<root>")
        try:
            return {"text": value.decode("utf-8")}
        except UnicodeDecodeError:
            return {"base64": base64.b64encode(value).decode()}
    if isinstance(value, str):
        return value.replace(str(root), "<root>")
    if isinstance(value, list):
        return [encode(v, root) for v in value]
    if isinstance(value, dict):
        return {k: encode(v, root) for k, v in value.items()}
    return value


def decode(value, root):
    """The value encode() kept, with this run's folder put back."""
    if isinstance(value, dict) and set(value) == {"text"}:
        return value["text"].replace("<root>", str(root)).encode("utf-8")
    if isinstance(value, dict) and set(value) == {"base64"}:
        return base64.b64decode(value["base64"])
    if isinstance(value, str):
        return value.replace("<root>", str(root))
    if isinstance(value, list):
        return [decode(v, root) for v in value]
    if isinstance(value, dict):
        return {k: decode(v, root) for k, v in value.items()}
    return value


def run_node(root, args, faked):
    """The script's run in the book at root: status, stdout, stderr, files, sheets and the requests it made."""
    env = dict(os.environ)
    if faked:
        write(root.parent / "preload.mjs", PRELOAD)
        (root.parent / "commons.json").write_text(json.dumps(routes(), ensure_ascii=False))
        env["FAKE_COMMONS"] = str(root.parent / "commons.json")
        env["NODE_OPTIONS"] = f"--import={(root.parent / 'preload.mjs').as_uri()}"
    done = subprocess.run(["node", str(SCRIPT), *args], cwd=root, capture_output=True, env=env, timeout=60)
    files, sheets = tree(root)
    log = root.parent / "commons.json.log"
    urls = [json.loads(line) for line in log.read_text().splitlines()] if log.exists() else []
    return {"status": done.returncode, "stdout": done.stdout, "stderr": done.stderr, "files": files,
            "sheets": sheets, "urls": urls}


def run_port(root, args, faked, monkeypatch, capfdbinary):
    """The port's run in the book at root, as run_node gives it: a subprocess, or in this process against the
    faked Commons with its waits skipped."""
    urls = []
    if not faked:
        env = {**os.environ, "PYTHONPATH": str(REPO)}
        done = subprocess.run([sys.executable, "-m", "story.images.fetch_candidates", *args], cwd=root, env=env,
                              capture_output=True, timeout=60)
        status, out, err = done.returncode, done.stdout, done.stderr
    else:
        monkeypatch.chdir(root)
        table = routes()
        monkeypatch.setattr(port.requests, "Session", lambda: FakeSession(table, urls))
        capfdbinary.readouterr()
        try:
            status = port.fetch_candidates(args, pause=lambda seconds: None)["status"]
        except port.Crash as e:
            port.say("err", str(e))
            status = 1
        out, err = capfdbinary.readouterr()
        monkeypatch.chdir(REPO)
    files, sheets = tree(root)
    return {"status": status, "stdout": out, "stderr": err, "files": files, "sheets": sheets, "urls": urls}


def layouts(root, args):
    """The port's layout of the sheets its run drew: {sheet: [[label, has a picture, file]]}, by the sheet's path
    from root."""
    if not args or args[0].startswith("--"):
        return {}
    os.chdir(root)
    try:
        folder = port.story_dir(args[0])
        if not folder:
            return {}
        name = os.path.basename(os.path.dirname(port.join(str(folder), ".candidates", port._arg(args, "--out") or "",
                                                          "index.yaml")))
        _, _, _, drawn = port.candidates_sheet(args[0], name)
    finally:
        os.chdir(REPO)
    return {os.path.normpath(s["file"]): [[t["label"], t["picture"], t["file"]] for t in s["tiles"]] for s in drawn}


def pixels(data):
    """A PNG's bytes as an array of RGB levels."""
    from io import BytesIO
    return np.asarray(Image.open(BytesIO(data)).convert("RGB"), dtype=np.int16)


def same_sheet(theirs, mine, tiles):
    """sheet_compare's test without sharp: the same size, a tile with no picture blank on both, and each
    thumbnail within TOLERANCE of the script's and nearer to it than to the script's thumbnail of another file."""
    node, ours = pixels(theirs), pixels(mine)
    assert node.shape == ours.shape
    w, h, label, cols = port.SW, port.SH, port.SLABEL, port.SCOLS
    boxes = []
    for i, (_, has, _) in enumerate(tiles):
        left, top = (i % cols) * w, (i // cols) * (h + label)
        box = (slice(top + 4, top + h - 4), slice(left + 4, left + w - 4))
        if not has:
            assert (node[box] == BACKGROUND).all() and (ours[box] == BACKGROUND).all(), f"tile {i} is no label alone"
            continue
        boxes.append((i, node[box], ours[box]))
    for i, a, b in boxes:
        near = np.abs(b - a).mean()
        assert near < TOLERANCE, f"tile {i} differs by {near:.2f}"
        for j, other, _ in boxes:
            if tiles[j][2] != tiles[i][2] and not np.array_equal(other, a):
                assert np.abs(b - other).mean() >= near, f"tile {i} is nearer tile {j} than its own"


def check(name, args, faked, tmp_path, monkeypatch, capfdbinary):
    """Runs the port on its book and compares it with the script's run, recorded or, where RECORD_NODE=1, run now."""
    for side in ("node", "port", "base"):
        made_up(tmp_path / side / "book")
    base, _ = tree(tmp_path / "base" / "book")
    mine = run_port(tmp_path / "port" / "book", args, faked, monkeypatch, capfdbinary)
    drawn = layouts(tmp_path / "port" / "book", args)
    file = EXPECTED / f"{name}.json"
    if RECORD:
        theirs = run_node(tmp_path / "node" / "book", args, faked)
        sys.path.insert(0, str(REPO / "tests" / "images"))
        from sheet_compare import compare
        assert sorted(drawn) == sorted(theirs["sheets"])
        for rel, tiles in drawn.items():
            # the labels as sharp draws them, which only node can render
            compare(tmp_path / "node" / "book" / rel, tmp_path / "port" / "book" / rel,
                    [{"label": t[0], "picture": t[1], "file": t[2]} for t in tiles],
                    (port.SW, port.SH, port.SLABEL, port.SCOLS), sheet_svg, tmp_path / "strips" / rel)
        theirs["labels"] = drawn
        theirs.update(changes(theirs["files"], base))
        theirs["sheets"] = keep_sheets(theirs["sheets"])
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(json.dumps(encode(theirs, tmp_path / "node" / "book"), ensure_ascii=False, indent=1) + "\n")
    theirs = decode(json.loads(file.read_text()), tmp_path / "port" / "book")
    assert (mine["status"], mine["stdout"]) == (theirs["status"], theirs["stdout"])
    if theirs["status"] == 1 and b"\n    at " in theirs["stderr"]:
        assert mine["stderr"].strip() and mine["stderr"].strip() in theirs["stderr"].splitlines()
    else:
        assert mine["stderr"] == theirs["stderr"]
    assert mine["urls"] == theirs["urls"]
    did = changes(mine["files"], base)
    assert did["removed"] == theirs["removed"]
    assert did["files"].keys() == theirs["files"].keys()
    for rel, data in theirs["files"].items():
        assert did["files"][rel] == data, rel
    assert sorted(mine["sheets"]) == sorted(theirs["sheets"])
    assert drawn == theirs["labels"]
    for rel, name in theirs["sheets"].items():
        same_sheet((EXPECTED / "sheets" / name).read_bytes(), mine["sheets"][rel], drawn[rel])
    return theirs


def sheet_svg(text):
    """The label SVG of scripts/candidates-sheet.mjs for a text."""
    text = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    return (f'<svg width="{port.SW}" height="{port.SLABEL}"><rect width="{port.SW}" height="{port.SLABEL}" '
            f'fill="#fff"/><text x="4" y="15" font-family="sans-serif" font-size="12" fill="#111">{text}</text></svg>')


@pytest.mark.parametrize("name", CASES)
def test_offline(name, tmp_path, monkeypatch, capfdbinary):
    theirs = check(name, CASES[name], False, tmp_path, monkeypatch, capfdbinary)
    if name == "earlier":
        assert len(theirs["sheets"]) == 3


@pytest.mark.parametrize("name", FAKED)
def test_faked_commons(name, tmp_path, monkeypatch, capfdbinary):
    theirs = check(name, FAKED[name], True, tmp_path, monkeypatch, capfdbinary)
    if name == "commons":
        out = theirs["stdout"].decode()
        for line in ("429, waiting 3s", "503, waiting 2s", "599, waiting 64s", "held already: held-src",
                     "held already: nosha", "skip File:Lion B.PNG: 404 for", "skip File:Dropped.jpg: fetch failed",
                     'no article "No such article"', "net-c: nothing found"):
            assert line in out, line
        assert len(theirs["sheets"]) == 2
