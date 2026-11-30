"""Runs scripts/names-check.mjs and its port, story/validators/names_check.py, side by side and asserts the same
stdout, stderr and exit code: on every story of content/ with each of its sections, and on made-up stories in a
temporary folder for the branches the real ones do not reach. The script writes nothing, so content/ is read in
place. Where node throws, its stack trace is not ported: the port prints the line of it that names the error."""

import json
import os
import subprocess
import sys
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "names-check.mjs"


def stories(folder=REPO / "content", top=True):
    """The story folders of content/, found as scripts/story-dir.mjs finds them, group folders included."""
    found = []
    for entry in sorted(folder.iterdir()):
        if not entry.is_dir() or entry.name.startswith(".") or (top and entry.name == "shared"):
            continue
        found += [entry] if (entry / "story.yaml").exists() else stories(entry, False)
    return found


def sections(story):
    """The section folders of a story's pages, by name."""
    pages = story / "pages"
    return sorted(d.name for d in pages.iterdir() if d.is_dir() and d.name[:1].isdigit()) if pages.is_dir() else []


def real_cases():
    """Every story alone; each section of a story with a names.md as `030` and as `30`, and two together."""
    cases = [[], ["no-such-story"]]
    for story in stories():
        cases.append([story.name])
        if (story / ".plan" / "names.md").exists():
            numbers = [s[:3] for s in sections(story)]
            cases += [[story.name, n] for n in numbers] + [[story.name, str(int(n))] for n in numbers]
            cases.append([story.name, *numbers[:2]])
    return cases


def run(cwd, args):
    """The script's and the port's (status, stdout, stderr) for the same arguments, run from the same folder."""
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    node = subprocess.run(["node", str(SCRIPT), *args], cwd=cwd, capture_output=True)
    port = subprocess.run([sys.executable, "-m", "story.validators.names_check", *args], cwd=cwd, env=env,
                          capture_output=True)
    return (node.returncode, node.stdout, node.stderr), (port.returncode, port.stdout, port.stderr)


def assert_same(cwd, args):
    """The port answers as the script does; where node threw, the port's one line stands in its error."""
    (ncode, nout, nerr), (pcode, pout, perr) = run(cwd, args)
    assert (pcode, pout) == (ncode, nout)
    if ncode == 1 and b"\n    at " in nerr:
        assert perr.strip() and perr.strip() in nerr.splitlines()
    else:
        assert perr == nerr


@pytest.mark.parametrize("args", real_cases(), ids=lambda a: " ".join(a) or "no arguments")
def test_real_stories(args):
    assert_same(REPO, args)


NAMES = """# Names of a made-up story

Dates follow the Julian calendar, as Froissart writes them.

## People

| Name | Who | First named in | Other forms |
|---|---|---|---|
| Memnon of Rhodes | Greek mercenary general in Persian service | 010 (010.1) | |
| Memnon governor of Thrace | strategos of Thrace who revolts against Antipater | 020 | |
| Philip II | king of Macedon; "Philip" alone means him | 010 | |
| Philip III | the name Arrhidaeus takes, always with the numeral | 020 | |
| Medius of Larissa | a companion of Alexander, host of the last feast | 010 | |
| Andromachus, Menedemus, Caranus | three officers killed at the river | 020 | |
| Alexander | king of Macedon | 020 | |
| the Bastard of Orléans | Jean, commander in the city | 010 | |
| Cleitus and Ptolemy | two officers | 010 | |
| Nicanor, the fleet commander | admiral of the fleet; to keep him apart from the other | 010 | |
| Nicanor son of Parmenion | commander of the hypaspists, a different man | 010 | |
| Ptolemy | | | |
| Cyrus the Great | founder of the empire | 010 | |
| Lonely | | 010 | |

## Places

| Name | Who | First named in |
|:---|---|---:|
| Gedrosia | desert | 030 |
| Athens; Athenai | city | 010 |
| Plataea (city) | |

## Notes

| Not | a table of names |
|---|---|
| Zebedee | skipped |

## Rules

| Name |
|---|
| Ruled Name |
"""

ONE = """# Heading Zorg

Memnon marched on Athens. Then Memnon of Rhodes came, and Memnon again. The Gedrosians fled, and Plataeans too.
Philip saw it at Zorgon's Bridge. Qwerty Uiop arrived in January. Walking Home is a song.
"Quoted Xyzzy said" and [Linkname Foo](http://x.y/Target) went. Xenon came (Philip III watched).

Nicanor sailed off. The admiral Nicanor came back. Medius drank. Medius of Larissa drank more.
Cyrus ruled; Andromachus fell. Alexander slept 4 \\* 5 _times_ with **Bold Boldo** and `Codey`.

> Blockquote Blorp

@image Imagey

- Listy Name went home.
1. Numbered Nemo went home.
+ Plussy went home.

**Sources**

Sourcey Name
"""

TWO = ("Uiop came.\r\nQwerty Uiop left!  Zorgon’s Bridge fell? Yes. Memnon of Rhodes died.\r\n\r\n"
       "## Further reading\r\n\r\nMore Names\r\n")
THREE = """The Bastard of Orléans rode. Gedrosia burned; Memnon of Rhodes and Memnon governor of Thrace met.
Memnon spoke.
Lonely went there. Qwerty Uiop again, with Alexander. Arrhidaeus came. Anna 𝒜lpha came. Then nicanor came.
"""


def write(root, files):
    """Writes files under a folder, by path to text or to a value written as JSON."""
    for path, body in files.items():
        f = root / path
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(body if isinstance(body, str) else json.dumps(body), encoding="utf-8", newline="")


@pytest.fixture(scope="module")
def made_up(tmp_path_factory):
    """A content/ folder of made-up stories: one that reaches every branch of the check it can, one with no
    table rows, one with no pages, one in a group folder, and a `shared` folder the scripts do not look into."""
    root = tmp_path_factory.mktemp("names-check")
    s = "content/made-up/"
    page = "markers: [m1, m3, m4, 1429, gone]\nroutes: [r1]\nzones: [z1, z2, z3]\n"
    write(root, {
        s + "story.yaml": "title: made up\n",
        s + ".plan/names.md": NAMES,
        s + "shared/markers.yaml": ("m1:\n  label: Memnon's camp\n  note: the satraps' council\n"
                                    "m2:\n  label: {en: Memnon of Rhodes lands}\nm3:\n  label: yes\n  note: 12\n"
                                    "m4: {label: {fr: Nicanor sails}}\n1429: {label: Medius drinks, note: ~}\n"
                                    "m6: {label: [Nicanor, x]}\n"),
        s + "shared/zones.yaml": "z1: {name: Medius' estate}\nz2: {name: ''}\nz3: {name: {en: null, fr: Memnon}}\n",
        s + "shared/routes/r1.geojson": {"type": "FeatureCollection",
                                         "features": [{"properties": {"name": "Nicanor"}}]},
        s + "shared/zones/z2.geojson": {"properties": {"name": "Memnon's land"}},
        s + "shared/zones/bad.geojson": "{not json",
        s + "shared/zones/nan.geojson": '{"properties": {"name": NaN}}',
        s + ".hidden/markers.yaml": "m1: {label: Memnon hidden}\n",
        s + "pages/010-start/group.yaml": "title: start\n",
        s + "pages/010-start/010-one/page.yaml": page,
        s + "pages/010-start/010-one/text/en.md": ONE,
        s + "pages/010-start/010-one/markers.yaml": "m5: {label: a}\nm5: {label: b}\n",
        s + "pages/010-start/020-two/page.yaml": "markers: [m2, m6]\n",
        s + "pages/010-start/020-two/text/en.md": TWO,
        s + "pages/010-start/B-two/page.yaml": "- not a mapping\n",
        s + "pages/010-start/B-two/text/en.md": "Memnon of Rhodes sat. Bee Gee sang.\n",
        s + "pages/010-start/a_two/page.yaml": "{}\n",
        s + "pages/010-start/a_two/text/en.md": "Memnon of Rhodes sat. Ay Bee sang.\n",
        s + "pages/020-next/group-a/010-three/page.yaml": "zones: [z1]\n",
        s + "pages/020-next/group-a/010-three/text/en.md": THREE,
        s + "pages/030-last/010-four/page.yaml": "markers: [m1]\n",
        "content/norows/story.yaml": "title: x\n",
        "content/norows/.plan/names.md": "# Names\n\nNo tables here.\n",
        "content/nopages/story.yaml": "title: x\n",
        "content/nopages/.plan/names.md": NAMES,
        "content/grp/inner/story.yaml": "title: x\n",
        "content/grp/inner/.plan/names.md": NAMES,
        "content/grp/inner/pages/010-a/010-b/page.yaml": "{}\n",
        "content/grp/inner/pages/010-a/010-b/text/en.md": "Memnon came. Philip went.\n",
        "content/shared/story.yaml": "title: x\n",
    })
    return root


MADE_UP_CASES = [
    ["made-up"], ["made-up", "010"], ["made-up", "20"], ["made-up", "030"], ["made-up", "0x14"],
    ["made-up", "abc"], ["made-up", ""], ["made-up", "10", "2e1"], ["norows"], ["nopages"], ["inner"],
    ["inner", "010"], ["grp"], ["shared"], [""],
]


@pytest.mark.parametrize("args", MADE_UP_CASES, ids=lambda a: " ".join(a) or "empty")
def test_made_up_stories(made_up, args):
    assert_same(made_up, args)
