"""Runs scripts/images-place.mjs and its port, story/validators/images_place.py, side by side and asserts the same
stdout, stderr, exit code and files written: on every story of content/, with and without --dry-run, on wrong
arguments, and on made-up stories for the branches the real ones do not reach. The port fixes two bugs of the
script, and the cases they change are expected to differ in those two ways only: the script passes by a card's
flow list, "images: [a, b]", and it takes a name that ends in "-" and six hex digits for an image's id even where
no image folder has it. The script writes into a story, so
each side runs on its own copy, in a folder laid out as the repository: $VALIDATOR_SCRATCH where it is set, else a
temporary folder. Nothing under content/ is run on or changed. Where node throws, its stack trace is not ported: the
port prints the line of it that names the error."""

import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "images-place.mjs"
MODULE = "story.validators.images_place"


def stories(folder=REPO / "content", top=True):
    """The story folders of content/, found as scripts/story-dir.mjs finds them, group folders included."""
    found = []
    for entry in sorted(folder.iterdir()):
        if not entry.is_dir() or entry.name.startswith(".") or (top and entry.name == "shared"):
            continue
        found += [entry] if (entry / "story.yaml").exists() else stories(entry, False)
    return found


@pytest.fixture(scope="module")
def scratch(tmp_path_factory):
    """The folder the copies go in."""
    if os.environ.get("VALIDATOR_SCRATCH"):
        base = Path(os.environ["VALIDATOR_SCRATCH"]) / "images-place"
        shutil.rmtree(base, ignore_errors=True)
        base.mkdir(parents=True)
        return base
    return tmp_path_factory.mktemp("images-place")


def clone(source, target):
    """A copy of a folder; on macOS a clone of its blocks, which costs no room and little time."""
    target.parent.mkdir(parents=True, exist_ok=True)
    if sys.platform == "darwin":
        subprocess.run(["cp", "-cR", str(source), str(target)], check=True)
    else:
        shutil.copytree(source, target, symlinks=True)


def repository(root, story=None):
    """A folder laid out as the repository, with a copy of a real story of content/ in it and of the shared/
    folders of content/ and of its group folders, whose images the port reads."""
    (root / "content").mkdir(parents=True)
    if story:
        clone(story, root / story.relative_to(REPO))
        for folder in story.relative_to(REPO / "content").parents:
            if (REPO / "content" / folder / "shared").is_dir():
                clone(REPO / "content" / folder / "shared", root / "content" / folder / "shared")
    return root


def tree(folder):
    """Every file under folder and its bytes, by path."""
    found = {}
    for dirpath, _, names in os.walk(folder):
        for name in names:
            path = Path(dirpath) / name
            found[str(path.relative_to(folder))] = path.read_bytes()
    return found


def run_node(cwd, args):
    """The script's (status, stdout, stderr)."""
    r = subprocess.run(["node", str(SCRIPT), *args], cwd=cwd, capture_output=True)
    return r.returncode, r.stdout, r.stderr


def run_port(cwd, args):
    """The port's (status, stdout, stderr)."""
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    r = subprocess.run([sys.executable, "-m", MODULE, *args], cwd=cwd, env=env, capture_output=True)
    return r.returncode, r.stdout, r.stderr


def assert_same(node_root, port_root, args):
    """The port answers as the script does and leaves the same files; where node threw, the port's one line stands
    in its error. Where js-yaml words a fault its own way, the port names the same kind of error."""
    ncode, nout, nerr = run_node(node_root, args)
    pcode, pout, perr = run_port(port_root, args)
    assert (pcode, pout) == (ncode, nout)
    if ncode == 1 and b"\n    at " in nerr:
        line = perr.strip()
        assert line in nerr.splitlines() or (line.startswith(b"YAMLException: ") and b"\nYAMLException: " in nerr)
    else:
        assert perr == nerr
    assert tree(port_root / "content") == tree(node_root / "content")
    return nout


def real_cases():
    """Every story, dry and not, and wrong arguments."""
    cases = [([], None), ([""], None), (["--dry-run"], None), (["no-such-story"], None)]
    for story in stories():
        cases += [([story.name, "--dry-run"], story), ([story.name], story), (["--dry-run", story.name], story)]
    return cases


# the real stories the two fixes change, and why
FIXED = {"zz-plan-test": "its cards list their images as flow lists, and reims-cathedral-facade is no image's id"}
HEX_NAME = re.compile(r"-[0-9a-f]{6}\Z")
WAITING = re.compile(rb"\d+(?= placeholders that no file of )")


def fixed(root, line):
    """Whether a placeholder the port lists as waiting, and the script does not, is one of the two fixes: a name of
    a card's flow list, or a name that only looks like an image's id."""
    file, name = line.decode().rsplit(": ", 1)
    text = (root / file).read_text()
    return bool(HEX_NAME.search(name)) or (file.endswith("battle.yaml") and re.search(
        rf"^\s*images:\s*\[[^\]]*(?<![\w-]){re.escape(name)}(?![\w-])", text, re.M) is not None)


def assert_fixed(node_root, port_root, args):
    """The port answers as the script does but for the placeholders the two fixes find, which it lists as waiting
    and the script passes by; the files are the same, as these stories place nothing."""
    ncode, nout, nerr = run_node(node_root, args)
    pcode, pout, perr = run_port(port_root, args)
    extra = [line for line in pout.splitlines() if b": " in line and line not in nout.splitlines()]
    assert extra and all(fixed(port_root, line) for line in extra)
    rest = [line for line in pout.splitlines() if line not in extra]
    count = sum(1 for line in rest if b".yaml: " in line or b".md: " in line)
    rest = [WAITING.sub(str(count).encode(), line) for line in rest]
    assert rest == nout.splitlines() and (pcode, perr) == (1, nerr)
    assert tree(port_root / "content") == tree(node_root / "content")


@pytest.mark.parametrize("args,story", real_cases(),
                         ids=lambda a: (" ".join(a) or "no arguments") if isinstance(a, list) else "")
def test_real_stories(scratch, args, story, request):
    case = scratch / request.node.name.replace("/", "_")
    roots = repository(case / "node", story), repository(case / "port", story)
    if story and story.name in FIXED:
        assert_fixed(*roots, args)
    else:
        assert_same(*roots, args)


def write(root, files):
    """Writes the files of a made-up story under root/content/, text or bytes by path."""
    for name, body in files.items():
        path = root / "content" / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(body if isinstance(body, bytes) else body.encode())


LISTS = {
    "010.yaml": """\
- placeholder: coin
  image: coin-3f9a1c
- placeholder: wall
  image: none
- placeholder: tower
- placeholder: dot.star
  image: dot-star-abcdef
- placeholder: 7
  image: 1.5
- placeholder: 7
  image: true
- placeholder: ''
  image: lost-000000
- just a text
- [a, list]
""",
    "020.yaml": "- placeholder: river\n  image: [river-111111, x]\n- placeholder: field\n  image: field-222222\n",
    "notes.txt": "- placeholder: coin\n  image: other-333333\n",
}

TEXT = """\
# A page

@image coin

@image wall

Some text.
@image wall
@image tower caption
  @image  river trailing words
@image coin-3f9a1c
@image unknown-one
@image field\r
@image 7
@image wall"""

MARKERS = "- name: a\n  image: coin\n- name: b\n  image:   field  \n- name: c\n  image: wall\n  image: coin\r\n" \
          "  image: unknown-two\n  image: coin extra\n"

BATTLE = """\
title: x
images:
- coin
  - wall
-   field
- unknown-three
- coin-3f9a1c
other:
- coin
sides:
- images:
  - field
"""

GENERATOR = """\
const a = 'coin', b = "coin", c = `coin`, d = 'coin", e = 'coins';
const f = ['wall', 'tower', 'dot.star', 'dotxstar', '7', "field"];
"""


def made_up(lists=LISTS, extra=None):
    """A story with every kind of file the script switches placeholders in, and some it passes by."""
    files = {"s/story.yaml": "title: s\n", **{f"s/.plan/images/{n}": b for n, b in lists.items()},
             "s/pages/010-a/010-p/text/en.md": TEXT, "s/pages/010-a/010-p/text/fr-ca.md": "@image coin\n",
             "s/pages/010-a/010-p/text/en_gb.md": "@image coin\n", "s/pages/010-a/010-p/notes/en.md": "@image coin\n",
             "s/pages/010-a/010-p/markers.yaml": MARKERS, "s/pages/010-a/010-p/page.yaml": "image: coin\n",
             "s/pages/.hidden/text/en.md": "@image coin\n", "s/pages/images/text/en.md": "@image coin\n",
             "s/shared/battles/b/battle.yaml": BATTLE, "s/.plans/pages010.mjs": GENERATOR,
             "s/.plans/zones.cjs": "x('wall')\n", "s/.plans/lib.js": "'coin'\n", "s/.plans/notes.ts": "'coin'\n",
             "s/.plans/sub/a.mjs": "'coin'\n", "s/shared/images/coin-3f9a1c/image.yaml": "", **(extra or {})}
    return files


MADE_UP = {
    "every branch": made_up(),
    "no lists": made_up({}),
    "nothing to place": made_up({"010.yaml": "- placeholder: coin\n  image: coin-3f9a1c\n"},
                                {"s/pages/010-a/010-p/text/en.md": "@image coin-3f9a1c\n"}),
    "lists not a list": made_up({"010.yaml": "placeholder: coin\nimage: coin-3f9a1c\n", "020.yaml": "text\n",
                                 "030.yaml": "null\n"}),
    "a placeholder twice": made_up({"010.yaml": "- placeholder: coin\n  image: a-111111\n",
                                    "020.yaml": "- placeholder: wall\n- placeholder: coin\n  image: none\n"}),
    "a list no YAML reads": made_up({"010.yaml": "- placeholder: coin\n  placeholder: wall\n"}),
    "a list that is empty": made_up({"010.yaml": ""}),
    "a list of bad YAML": made_up({"010.yaml": "a: [\n"}),
    "a generator with no image": {"s/story.yaml": "", "s/.plan/images/010.yaml": "- placeholder: wall\n",
                                  "s/.plans/a.mjs": "'wall'\n"},
    "undecodable bytes": made_up(extra={"s/pages/010-a/010-p/text/de.md": b"\xff\xfe@image coin\n\n@image wall\n"}),
    "group folder": {"g/s/story.yaml": "", "g/s/.plan/images/010.yaml": "- placeholder: coin\n  image: c-123456\n",
                     "g/s/pages/010-a/text/en.md": "@image coin\n", "shared/s/story.yaml": ""},
}


@pytest.mark.parametrize("name", MADE_UP)
@pytest.mark.parametrize("dry", [False, True], ids=["write", "dry"])
def test_made_up(scratch, name, dry):
    case = scratch / f"made-up-{name.replace(' ', '-')}-{'dry' if dry else 'write'}"
    for side in ("node", "port"):
        write(case / side, MADE_UP[name])
    assert_same(case / "node", case / "port", ["s", "--dry-run"] if dry else ["s"])


def test_made_up_writes_what_it_says(scratch):
    """The made-up story does reach the branches: a switch, a removal, a generator switched and one by hand."""
    case = scratch / "made-up-check"
    write(case / "node", MADE_UP["every branch"])
    write(case / "port", MADE_UP["every branch"])
    out = assert_same(case / "node", case / "port", ["s"])
    assert out.startswith(b"9 placeholders switched for their images, 6 with no image taken out, 7 switched")
    assert b"to take out by hand" in out and b"that no file of content/s/.plan/images names" in out


CARD = """\
title: x
images: [coin, wall,field ,unknown-four, coin-3f9a1c, kept-abcdef, c-123456, river-aaaaaa]
images:   [ field ]
"""
FIX_CASES = {"s/story.yaml": "", "s/.plan/images/010.yaml": LISTS["010.yaml"] + LISTS["020.yaml"],
             "s/shared/images/coin-3f9a1c/image.yaml": "", "s/shared/battles/b/battle.yaml": CARD,
             "s/pages/010-a/text/en.md": "@image look-alike-abcdef\n@image kept-abcdef\n@image c-123456\n",
             "s/pages/010-a/markers.yaml": "- name: a\n  image: look-alike-abcdef\n",
             "shared/images/kept-abcdef/image.yaml": "", "g/shared/images/c-123456/image.yaml": "",
             "g/t/story.yaml": "", "g/t/pages/010-a/text/en.md": "@image c-123456\n@image d-123456\n"}


def test_fixed_flow_lists_and_ids(scratch):
    """The two fixes on a made-up story: a card's flow list is placed, and a name is an image's id only where a
    folder of shared/images/ in the story, its group or content/ has it. The script does neither."""
    case = scratch / "made-up-fixes"
    write(case / "node", FIX_CASES)
    write(case / "port", FIX_CASES)
    ncode, nout, _ = run_node(case / "node", ["s"])
    pcode, pout, perr = run_port(case / "port", ["s"])
    assert (ncode, nout) == (0, b"0 placeholders switched for their images, 0 with no image taken out, 0 switched "
                                 b"in the generators of .plans/.\n")
    assert (pcode, perr) == (1, b"")
    assert pout == (b"3 placeholders switched for their images, 1 with no image taken out, 0 switched in the "
                    b"generators of .plans/.\n6 placeholders that no file of content/s/.plan/images names:\n"
                    b"content/s/pages/010-a/markers.yaml: look-alike-abcdef\n"
                    b"content/s/pages/010-a/text/en.md: look-alike-abcdef\n"
                    b"content/s/pages/010-a/text/en.md: c-123456\n"
                    b"content/s/shared/battles/b/battle.yaml: unknown-four\n"
                    b"content/s/shared/battles/b/battle.yaml: c-123456\n"
                    b"content/s/shared/battles/b/battle.yaml: river-aaaaaa\n")
    assert (case / "port/content/s/shared/battles/b/battle.yaml").read_text() == (
        "title: x\nimages: [coin-3f9a1c, field-222222, unknown-four, coin-3f9a1c, kept-abcdef, c-123456, "
        "river-aaaaaa]\nimages:   [ field-222222 ]\n")
    gcode, gout, _ = run_port(case / "port", ["s", "--dry-run"])
    assert gcode == 1 and b"0 placeholders to switch" in gout


def test_fixed_group_ids(scratch):
    """A story in a group folder takes the image folders of the group's shared/images/ for ids."""
    case = scratch / "made-up-group-ids"
    write(case / "port", FIX_CASES)
    pcode, pout, _ = run_port(case / "port", ["t"])
    assert (pcode, pout.splitlines()[-1]) == (1, b"content/g/t/pages/010-a/text/en.md: d-123456")
    assert b"c-123456" not in pout
