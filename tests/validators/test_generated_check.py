"""Runs story/validators/generated_check.py, the port of the retired scripts/generated-check.mjs, on made-up
stories for the branches the real stories do not reach, and asserts the same stdout, stderr, exit code and files
left as the script gave, kept under expected/test_generated_check/ (see recorded.py). The port runs the story's page
generators with node and puts the files back, so it runs on a copy, in a folder laid out as the repository:
$VALIDATOR_SCRATCH where it is set, else a temporary folder. On wrong arguments and the two smallest real stories,
with --no-run, it asserts only that the port runs to an end. Nothing under content/ is run on or changed. Where node
threw, its stack trace is not ported: the port prints the line of it that names the error."""

import os
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

from recorded import assert_smoke, recorded

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "generated-check.mjs"
MODULE = "story.validators.generated_check"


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
        base = Path(os.environ["VALIDATOR_SCRATCH"]) / "generated-check"
        shutil.rmtree(base, ignore_errors=True)
        base.mkdir(parents=True)
        return base
    return tmp_path_factory.mktemp("generated-check")


def clone(source, target):
    """A copy of a folder; on macOS a clone of its blocks, which costs no room and little time."""
    target.parent.mkdir(parents=True, exist_ok=True)
    if sys.platform == "darwin":
        subprocess.run(["cp", "-cR", str(source), str(target)], check=True)
    else:
        shutil.copytree(source, target, symlinks=True)


def repository(root, story=None):
    """A folder laid out as the repository, with a copy of a real story of content/ in it and of the shared/
    folders of content/ and of its group folders, and node_modules/ for the generators that import from it."""
    (root / "content").mkdir(parents=True)
    (root / "node_modules").symlink_to(REPO / "node_modules")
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


def port(root, args):
    """The port's (status, stdout, stderr), run in root."""
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    r = subprocess.run([sys.executable, "-m", MODULE, *args], cwd=root, env=env, capture_output=True)
    return r.returncode, r.stdout, r.stderr


def assert_same(node_root, port_root, args):
    """The port answers as the script did and leaves the same files; where node threw, the port's one line stands
    in its error. Where js-yaml words a fault its own way, the port names the same kind of error."""
    def node():
        r = subprocess.run(["node", str(SCRIPT), *args], cwd=node_root, capture_output=True)
        return r.returncode, r.stdout, r.stderr, tree(node_root / "content")
    ncode, nout, nerr, ntree = recorded(node, roots=[node_root])
    pcode, pout, perr = port(port_root, args)
    assert (pcode, pout) == (ncode, nout)
    if ncode == 1 and b"\n    at " in nerr:
        line = perr.strip()
        assert line in nerr.splitlines() or (line.startswith(b"YAMLException: ") and b"\nYAMLException: " in nerr)
    else:
        assert perr == nerr
    assert tree(port_root / "content") == ntree
    return nout


def size(story):
    """The number of files of a story's folder."""
    return sum(1 for _ in story.rglob("*"))


def real_cases():
    """Wrong arguments, and the two smallest stories without their generators run."""
    cases = [([], None), ([""], None), (["--no-run"], None), (["no-such-story"], None)]
    for story in sorted(stories(), key=size)[:2]:
        cases.append(([story.name, "--no-run"], story))
    return cases


@pytest.mark.parametrize("args,story", real_cases(),
                         ids=lambda a: (" ".join(a) or "no arguments") if isinstance(a, list) else "")
def test_real_stories(scratch, args, story, request):
    case = scratch / request.node.name.replace("/", "_")
    code, _, err = port(repository(case, story), args)
    assert_smoke(code, err)


def write(root, files):
    """Writes the files of a made-up story under root/content/, text by path."""
    for name, body in files.items():
        path = root / "content" / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(body)


LISTS = """\
- placeholder: coin
  image: coin-3f9a1c
- placeholder: wall
  image: none
- placeholder: tower
- placeholder: dot.star
  image: dot-star-abcdef
- placeholder: 7
  image: 0
- placeholder: 8
  image: 1.5
- placeholder: 0
  image: zero-000000
- just a text
"""

STANDING = """\
coin at the start
@image coin-3f9a1c
xcoin coin_x coin-y y-coin
(coin) 'coin' "wall" tower
dot.star dotxstar 8
\tcoin\r
"""

GOOD = """\
import fs from 'node:fs';
const S = 'content/s';
fs.writeFileSync(`${S}/pages/a/page.yaml`, 'title: same\\n');
fs.writeFileSync(`${S}/shared/z.yml`, 'z: 1\\n');
"""

BAD = """\
import fs from 'node:fs';
const S = 'content/s';
fs.writeFileSync(`${S}/pages/a/page.yaml`, 'title: changed\\n');
fs.writeFileSync(`${S}/pages/a/new.yaml`, 'new: 1\\n');
fs.mkdirSync(`${S}/pages/b/deep`, { recursive: true });
fs.writeFileSync(`${S}/pages/b/deep/route.geojson`, '{}\\n');
fs.rmSync(`${S}/pages/a/gone.geojson`);
fs.rmSync(`${S}/shared/sub`, { recursive: true });
fs.writeFileSync(`${S}/pages/a/images/i.yaml`, 'changed: 1\\n');
fs.writeFileSync(`${S}/pages/a/notes.txt`, 'changed\\n');
fs.writeFileSync(`${S}/.plan/out.yaml`, 'written: 1\\n');
"""

FAILING = """\
process.stderr.write('\\u3000 \\n  first line of the fault  \\nsecond line\\n');
process.exit(3);
"""


def made_up(lists=LISTS, extra=None):
    """A story with placeholders left in every kind of file the script reads and page generators of every kind."""
    return {"s/story.yaml": "", "s/.plan/images/010.yaml": lists, "s/.plan/images/020.yml": "- placeholder: x\n",
            "s/pages/a/text/en.md": STANDING, "s/pages/a/page.yaml": "title: same\n",
            "s/pages/a/gone.geojson": "{}\n", "s/pages/a/images/i.yaml": "coin\n", "s/pages/a/notes.txt": "coin\n",
            "s/pages/.hidden/x.yml": "coin\n", "s/shared/z.yml": "z: 1\n", "s/shared/sub/k.yaml": "k: coin\n",
            "s/.plans/pages010.mjs": GOOD, "s/.plans/pages020.mjs": BAD, "s/.plans/pages030.cjs": FAILING,
            "s/.plans/pages04.mjs": "process.exit(1)\n", "s/.plans/zones.mjs": "const a = 'coin';\n",
            "s/.plans/lib.js": "// coin\n", "s/other/x.md": "coin\n", **(extra or {})}


MADE_UP = {
    "every branch": made_up(),
    "nothing left": {"s/story.yaml": "", "s/.plan/images/010.yaml": "- placeholder: coin\n  image: coin-3f9a1c\n",
                     "s/pages/a/text/en.md": "@image coin-3f9a1c\n", "s/.plans/pages010.mjs": GOOD,
                     "s/pages/a/page.yaml": "title: same\n", "s/shared/z.yml": "z: 1\n"},
    "no folders": {"s/story.yaml": ""},
    "lists of other values": made_up("text\n", {
        "s/.plan/images/030.yaml": "null\n", "s/.plan/images/040.yaml": "~\n",
        "s/.plan/images/050.yaml": "[[coin], {placeholder: coin, image: c}]\n"}),
    "a list that is a mapping": made_up("placeholder: coin\nimage: coin-3f9a1c\n"),
    "a list that is a number": made_up("12\n"),
    "a list with a key twice": made_up("- placeholder: coin\n  placeholder: wall\n"),
    "a list that is empty": made_up(""),
    "a list of bad YAML": made_up("a: [\n"),
    "a placeholder twice": made_up(extra={"s/.plan/images/030.yaml": "- placeholder: coin\n  image: other-111111\n"}),
    "an image index": {"s/story.yaml": "", "s/.plan/images/010.yaml":
                       "- placeholder: coin\n  image: coin-3f9a1c\n- placeholder: wall\n  image: wall-111111\n",
                       "s/shared/images.yaml": '"coin": "coin-3f9a1c"\n"wall": "wall-222222"\n',
                       "s/pages/a/text/en.md": "@image coin\n@image wall\n"},
    "group folder": {"g/s/story.yaml": "", "g/s/.plan/images/010.yaml": "- placeholder: coin\n  image: c-123456\n",
                     "g/s/pages/a/text/en.md": "@image coin\n", "shared/s/story.yaml": ""},
}


@pytest.mark.parametrize("name", MADE_UP)
@pytest.mark.parametrize("flag", [[], ["--no-run"]], ids=["run", "no-run"])
def test_made_up(scratch, name, flag):
    case = scratch / f"made-up-{name.replace(' ', '-')}-{'no-run' if flag else 'run'}"
    for side in ("node", "port"):
        write(case / side, MADE_UP[name])
    assert_same(case / "node", case / "port", ["s", *flag])


def test_made_up_reaches_the_branches(scratch):
    """The made-up story does reach the branches: a placeholder left, a file changed, added and removed, and a
    generator that fails."""
    case = scratch / "made-up-check"
    write(case / "node", MADE_UP["every branch"])
    write(case / "port", MADE_UP["every branch"])
    out = assert_same(case / "node", case / "port", ["s"])
    for words in (b"en.md:1: the placeholder coin still stands, and its image is coin-3f9a1c",
                  b"pages020.mjs writes this file, and it was not there", b"differs from what pages020.mjs writes",
                  b", which removes it", b"pages030.cjs: the generator fails: first line of the fault"):
        assert words in out
