"""Runs scripts/contact-sheet.mjs and its port, story/images/contact_sheet.py, side by side: on every story of
content/ and on made-up stories in a temporary folder for the branches the real ones do not reach. Each runs in a
folder of its own, where it writes .cache/, with content/ linked in or made up there. They print the same stdout,
stderr and status, write the same sheets, and each sheet is compared by tests/images/sheet_compare.py: its size,
its labels to the pixel, its thumbnails within a tolerance. Where node throws, its stack trace is not ported: the
port prints the line of it that names the error."""

import os
import shutil
import subprocess
import sys
from pathlib import Path

import pytest
import yaml
from PIL import Image

from sheet_compare import compare
from story.images import contact_sheet as port

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "contact-sheet.mjs"


def stories(folder=REPO / "content", top=True):
    """The story folders of content/, found as scripts/story-dir.mjs finds them, group folders included."""
    found = []
    for entry in sorted(folder.iterdir()):
        if not entry.is_dir() or entry.name.startswith(".") or (top and entry.name == "shared"):
            continue
        found += [entry] if (entry / "story.yaml").exists() else stories(entry, False)
    return found


def label_svg(text):
    """The script's label SVG for a text."""
    return (f'<svg width="{port.W}" height="{port.LABEL}"><text x="4" y="14" font-family="sans-serif" '
            f'font-size="12" fill="#222">{text}</text></svg>')


def run(cwd, args):
    """The script's and the port's (status, stdout, stderr), each run in its own folder below cwd."""
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    node = subprocess.run(["node", str(SCRIPT), *args], cwd=cwd / "node", capture_output=True)
    mine = subprocess.run([sys.executable, "-m", "story.images.contact_sheet", *args], cwd=cwd / "port", env=env,
                          capture_output=True)
    return (node.returncode, node.stdout, node.stderr), (mine.returncode, mine.stdout, mine.stderr)


def assert_same(cwd, args, monkeypatch):
    """Same output and status, the same sheets; returns how many thumbnails were compared."""
    (ncode, nout, nerr), (pcode, pout, perr) = run(cwd, args)
    assert (pcode, pout) == (ncode, nout)
    if ncode == 1 and b"\n    at " in nerr:
        line = perr.strip()
        if line.startswith(b"Error: Input buffer has corrupt header"):
            assert b"Input buffer has corrupt header: glib: XML parse error" in nerr
        else:
            assert line and line in nerr.splitlines()
    else:
        assert perr == nerr
    sheets = sorted(p.name for p in (cwd / "node" / ".cache").glob("*")) if (cwd / "node" / ".cache").exists() else []
    assert sheets == (sorted(p.name for p in (cwd / "port" / ".cache").glob("*"))
                      if (cwd / "port" / ".cache").exists() else [])
    if ncode != 0:
        return 0
    monkeypatch.chdir(cwd / "port")
    result = port.contact_sheet(args[0])
    assert "\n".join(result["lines"]).encode() + b"\n" == pout
    compared = 0
    for sheet in result["sheets"]:
        compared += compare(cwd / "node" / sheet["file"], cwd / "port" / sheet["file"], sheet["tiles"],
                            (port.W, port.H, port.LABEL, port.COLS), label_svg, cwd / "strips" / sheet["file"])
    return compared


def linked(tmp_path):
    """Two folders, for the script and the port, each with the book's content/ linked in."""
    for side in ("node", "port"):
        (tmp_path / side).mkdir()
        (tmp_path / side / "content").symlink_to(REPO / "content")
    return tmp_path


@pytest.mark.parametrize("args", [[s.name] for s in stories()] + [[], [""], ["no-such-story"]],
                         ids=lambda a: " ".join(a) or "no arguments")
def test_real_stories(args, tmp_path, monkeypatch):
    assert_same(linked(tmp_path), args, monkeypatch)


def write(path, text):
    """Writes a file, its folders first."""
    path.parent.mkdir(parents=True, exist_ok=True)
    if isinstance(text, bytes):
        path.write_bytes(text)
    else:
        path.write_text(text if isinstance(text, str) else yaml.safe_dump(text))


def originals():
    """Two originals of the book on this machine, JPEGs of different shapes."""
    found = sorted(REPO.glob("content/*/shared/images/*/image.jpg"))
    if len(found) < 3:
        pytest.skip("no originals of images on this machine")
    return found[0], found[len(found) // 2], found[-1]


def image(folder, original=None, data=None, file="image.jpg"):
    """An image folder: image.yaml naming its file, and the file where one is given."""
    write(folder / "image.yaml", {"caption": "x", "file": file})
    if original:
        shutil.copy(original, folder / file)
    if data is not None:
        write(folder / file, data)


def made_up(root):
    """The made-up stories: one that reaches every branch of a good run, and one for each way node throws."""
    a, b, c = originals()
    content = root / "content"
    story = content / "group" / "made-up"
    write(story / "story.yaml", {"title": "x"})
    images = story / "shared" / "images"
    image(images / "pic-a", a)
    rgba = Image.new("RGBA", (300, 100), (200, 30, 30, 255))
    rgba.paste((0, 0, 0, 0), (100, 0, 200, 100))
    image(images / "pic-b", file="image.png")
    rgba.save(images / "pic-b" / "image.png")
    image(images / "grouped" / "pic-c", c)
    image(images / "stored")
    image(images / "broken", data=b"no jpeg at all")
    image(images / "small", data=b"", file="image.png")
    Image.new("RGB", (20, 60), (10, 120, 10)).save(images / "small" / "image.png")
    image(content / "shared" / "images" / "shared-pic", b)
    image(content / "shared" / "images" / "pic-a", c)  # read after the story's own pic-a, and so shown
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
    write(pages / "group-x" / "03-gamma" / "text" / "en.md", "x\r@image broken @image shared-pic")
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
    crash("crash-nullfile", {}, extra=lambda s: write(s / "shared" / "images" / "x" / "image.yaml", {"file": None}))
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


@pytest.fixture
def made_up_root(tmp_path):
    """The made-up content, once for the script and once for the port."""
    for side in ("node", "port"):
        made_up(tmp_path / side)
    return tmp_path


CASES = ["made-up", "crash-markers", "crash-proto", "crash-yaml", "crash-battle", "crash-nofile", "crash-nullfile",
         "no-pages", "crash-amp", "entity", "group"]


@pytest.mark.parametrize("story", CASES)
def test_made_up(story, made_up_root, monkeypatch):
    compared = assert_same(made_up_root, [story], monkeypatch)
    if story == "made-up":
        assert compared == 9
