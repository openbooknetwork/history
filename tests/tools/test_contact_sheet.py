"""Checks story/images/contact_sheet.py, the port of scripts/contact-sheet.mjs, against what the script did, recorded
in tests/tools/expected/contact_sheet/<case>.json, so that it runs with no node and the script can be deleted.

Each case runs in a folder of its own, where it writes .cache/, with a made-up content/ or the book's linked in. The
port must give the recorded status, stdout and stderr, and write the recorded sheets, each of the recorded size.
Pixels are not recorded: the script draws with sharp, the port with Pillow, and they differ a little by the
resampling and the font. tests/images/test_contact_sheet.py compares the pixels while the script is there.

Where node throws, its stack trace is not ported: the port prints the line of it that names the error, and only the
lines that name an error are recorded, so that no file holds a path of the machine it was recorded on.

With RECORD_NODE=1 the script is run on each case too, its result is written over the case's file, and the port is
checked against it there and then."""

import json
import os
import re
import subprocess
import sys
from pathlib import Path

import pytest
import yaml
from PIL import Image

from story.images.contact_sheet import contact_sheet

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "contact-sheet.mjs"
EXPECTED = Path(__file__).parent / "expected" / "contact_sheet"
RECORD = os.environ.get("RECORD_NODE") == "1"


def write(path, text):
    """Writes a file, its folders first: bytes as they are, a text as it is, anything else as YAML."""
    path.parent.mkdir(parents=True, exist_ok=True)
    if isinstance(text, bytes):
        path.write_bytes(text)
    else:
        path.write_text(text if isinstance(text, str) else yaml.safe_dump(text))


def image(folder, size=None, colour=(200, 30, 30), file="image.png", data=None):
    """An image folder: image.yaml naming its file, and the file, drawn in one colour or given as bytes."""
    write(folder / "image.yaml", {"caption": "x", "file": file})
    if size:
        Image.new("RGB", size, colour).save(folder / file)
    if data is not None:
        write(folder / file, data)


def made_up(root):
    """A made-up content/ in root: one story that reaches every branch of a good run, and one for each way node
    throws. The images are drawn here, so the case needs no original of the book."""
    content = root / "content"
    story = content / "group" / "made-up"
    write(story / "story.yaml", {"title": "x"})
    images = story / "shared" / "images"
    image(images / "pic-a", (400, 300))
    image(images / "pic-b", (300, 100), (30, 30, 200))
    image(images / "grouped" / "pic-c", (120, 400), (30, 160, 30))
    image(images / "stored")
    image(images / "broken", data=b"no picture at all")
    image(images / "small", (20, 60), (10, 120, 10))
    image(content / "shared" / "images" / "shared-pic", (200, 200), (90, 90, 90))
    image(content / "shared" / "images" / "pic-a", (50, 50), (0, 0, 0))  # read after the story's own pic-a
    write(story / "shared" / "markers.yaml", {"m1": {"image": "pic-b"}, "m2": {"name": "no image"}})
    write(content / "shared" / "markers.yaml", {"m3": {"image": "pic-c"}, "m1": {"image": "pic-a"}})
    write(content / "shared" / "battles" / "b1" / "battle.yaml", {"images": ["pic-a", "shared-pic"]})
    write(story / "shared" / "battles" / "b2" / "battle.yaml", {"images": [123, "small"]})
    write(content / "shared" / "battles" / "b3" / "battle.yaml", {"name": "no images"})
    pages = story / "pages"
    write(pages / "01-alpha" / "page.yaml", {"markers": ["m1", "m3", "toString", "missing", "m2"]})
    write(pages / "01-alpha" / "text" / "en.md", "@image pic-a\n@image  placeholder-x\ntext @image no\n@image\tpic-a\n")
    write(pages / "01-alpha" / "markers.yaml", {"own": {"image": "stored"}, "plain": {"name": "x"}})
    write(pages / "02-beta" / "page.yaml", {"battle": "b1"})
    write(pages / "02-beta" / "text" / "en.md", "@image 123\n")
    write(pages / "group-x" / "03-gamma" / "page.yaml", {"battle": "b2"})
    write(pages / "group-x" / "03-gamma" / "text" / "en.md", "x\r@image broken @image shared-pic")
    write(pages / "04-delta" / "page.yaml", "")
    write(pages / "04-delta" / "text" / "en.md", "".join(f"@image filler-{i}\n" for i in range(45)))
    write(pages / "10-ten" / "page.yaml", {"battle": "b3", "markers": None})
    write(pages / "10-ten" / "markers.yaml", "  \n")
    write(pages / "9-nine" / "page.yaml", {"battle": 7})
    write(pages / "9-nine" / "text" / "en.md", "@image grouped\n")
    write(pages / "B-upper" / "page.yaml", "just text")
    write(pages / "B-upper" / "text" / "en.md", "@image pic-b\n@image constructorx\n")
    write(pages / "a-lower" / "page.yaml", {"battle": "nowhere"})
    write(pages / "a-lower" / "text" / "en.md", "@image 123\n@image small\n")
    write(pages / "loose.yaml", "a file among the pages")

    def crash(name, page=None, text=None, extra=None):
        """A story that makes node throw."""
        s = content / name
        write(s / "story.yaml", {"title": name})
        if page is not None:
            write(s / "pages" / "01-p" / "page.yaml", page)
        if text is not None:
            write(s / "pages" / "01-p" / "text" / "en.md", text)
        if extra:
            extra(s)
    crash("crash-markers", {"markers": "abc"})
    crash("crash-proto", {}, "@image constructor\n")
    crash("crash-yaml", "a: 1\na: 2\n")
    crash("crash-battle", {"battle": "b4"},
          extra=lambda s: write(s / "shared" / "battles" / "b4" / "battle.yaml", {"images": {"a": 1}}))
    crash("crash-nofile", {}, extra=lambda s: write(s / "shared" / "images" / "x" / "image.yaml", {"caption": 1}))
    crash("no-pages")
    amp = content / "crash-amp"
    write(amp / "story.yaml", {"title": "amp"})
    write(amp / "pages" / "01-first" / "page.yaml", {})
    write(amp / "pages" / "01-first" / "text" / "en.md", "".join(f"@image f-{i}\n" for i in range(40)))
    write(amp / "pages" / "02-a&b" / "page.yaml", {})
    write(amp / "pages" / "02-a&b" / "text" / "en.md", "@image g\n")
    write(content / "entity" / "story.yaml", {"title": "entity"})
    write(content / "entity" / "pages" / "01-a&amp;b>c" / "page.yaml", {})
    write(content / "entity" / "pages" / "01-a&amp;b>c" / "text" / "en.md", "@image e\n")


def sheets(folder):
    """The sheets written in folder's .cache/: each file's name and its width and height."""
    cache = folder / ".cache"
    if not cache.exists():
        return {}
    return {p.name: list(Image.open(p).size) for p in sorted(cache.iterdir())}


def run(command, cwd):
    """A command's status, stdout, stderr and the sheets it wrote, run in cwd."""
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    done = subprocess.run(command, cwd=cwd, env=env, capture_output=True, timeout=60)
    return {"status": done.returncode, "stdout": done.stdout.decode(), "stderr": done.stderr.decode(),
            "sheets": sheets(cwd)}


def side(tmp_path, name, real):
    """A folder to run one side in, its content/ the book's or a made-up one."""
    folder = tmp_path / name
    folder.mkdir()
    if real:
        (folder / "content").symlink_to(REPO / "content")
    else:
        made_up(folder)
    return folder


def error_lines(stderr):
    """Of a stack trace node printed, the lines that name an error, such as "TypeError [ERR_X]: ..."."""
    return "".join(line + "\n" for line in stderr.splitlines() if re.match(r"[A-Za-z]\w*( \[\w+\])?: ", line))


def assert_matches(mine, node):
    """The port gave what node gave, but for node's stack trace, of which the port prints the error's line. sharp
    reports a label that is no SVG with the words of its XML parser, which the port names in its own words."""
    assert (mine["status"], mine["stdout"], mine["sheets"]) == (node["status"], node["stdout"], node["sheets"])
    if node.get("trace"):
        line = mine["stderr"].strip()
        if line.startswith("Error: Input buffer has corrupt header"):
            assert "Error: Input buffer has corrupt header: glib: XML parse error" in node["stderr"]
        else:
            assert line and line in node["stderr"].splitlines()
    else:
        assert mine["stderr"] == node["stderr"]


MADE_UP = ["made-up", "group", "crash-markers", "crash-proto", "crash-yaml", "crash-battle", "crash-nofile",
           "no-pages", "crash-amp", "entity"]
# (case, its arguments, whether it runs on the book's content/): black-death is finished and has no originals here
CASES = ([(name, [name], False) for name in MADE_UP]
         + [("no-arguments", [], False), ("empty-argument", [""], False), ("no-such-story", ["no-such-story"], False),
            ("black-death", ["black-death"], True)])


@pytest.mark.parametrize("case,args,real", CASES, ids=[c[0] for c in CASES])
def test_contact_sheet(case, args, real, tmp_path):
    expected_file = EXPECTED / f"{case}.json"
    if RECORD:
        node_side = side(tmp_path, "node", real)
        (node_side / "node_modules").symlink_to(REPO / "node_modules")
        node = run(["node", str(SCRIPT), *args], node_side)
        if node["status"] == 1 and "\n    at " in node["stderr"]:
            node.update(stderr=error_lines(node["stderr"]), trace=True)
        EXPECTED.mkdir(parents=True, exist_ok=True)
        expected_file.write_text(json.dumps(node, indent=2, ensure_ascii=False) + "\n")
    node = json.loads(expected_file.read_text())
    mine = run([sys.executable, "-m", "story.images.contact_sheet", *args], side(tmp_path, "port", real))
    assert_matches(mine, node)


def test_the_sheet_shows_the_image_a_name_took(tmp_path, monkeypatch):
    """A text, a marker and a card hold names: the story's image index gives the image of each, or `none`."""
    story = tmp_path / "content" / "named"
    write(story / "story.yaml", {"title": "x"})
    for name in ("first", "second", "third"):
        image(story / "shared" / "images" / name, (40, 40))
    write(story / "shared" / "images.yaml",
          {"wanted": "first", "on-marker": "second", "on-card": "third", "not-found": "none"})
    page = story / "pages" / "01-one"
    write(page / "page.yaml", {"battle": "b"})
    write(page / "text" / "en.md", "@image wanted\n@image not-found\n")
    write(page / "markers.yaml", {"m": {"image": "on-marker"}})
    write(story / "shared" / "battles" / "b" / "battle.yaml", {"images": ["on-card"]})
    monkeypatch.chdir(tmp_path)
    tiles = [tile for sheet in contact_sheet("named")["sheets"] for tile in sheet["tiles"]]
    assert [tile["id"] for tile in tiles] == ["first", "second", "third"]


def test_before_the_index_stands_the_finders_lists_give_the_image(tmp_path, monkeypatch):
    """The index is written once every image check has passed: before it, .plan/images/ gives each placeholder's
    image, and the index wins where it holds the name."""
    story = tmp_path / "content" / "listed"
    write(story / "story.yaml", {"title": "x"})
    for name in ("first", "second", "third"):
        image(story / "shared" / "images" / name, (40, 40))
    write(story / ".plan" / "images" / "010.yaml",
          [{"placeholder": "wanted", "image": "first"}, {"placeholder": "dropped", "image": "none"},
           {"placeholder": "indexed", "image": "second"}])
    write(story / ".plan" / "images" / "020.yaml", "- [not yaml\n")
    write(story / "shared" / "images.yaml", {"indexed": "third"})
    write(story / "pages" / "01-one" / "page.yaml", {})
    write(story / "pages" / "01-one" / "text" / "en.md", "@image wanted\n@image dropped\n@image indexed\n")
    monkeypatch.chdir(tmp_path)
    tiles = [tile for sheet in contact_sheet("listed")["sheets"] for tile in sheet["tiles"]]
    assert [(tile["id"], tile["picture"]) for tile in tiles] == [("first", True), ("third", True)]
