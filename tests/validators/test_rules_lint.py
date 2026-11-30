"""story/validators/rules_lint.py beside scripts/rules-lint.mjs: both run on the same inputs, and their stdout,
stderr and exit status must be the same, byte for byte. The script writes no file, and neither may the port.

The inputs are every story of content/, alone and with each of its sections, the command line's error forms, and
made-up stories in a temporary content/ folder for the branches the real stories do not reach: every fault, the
YAML js-yaml refuses, the values YAML gives that are not text, and the quoting of the dump. Run from the root:

    uv run --no-project --python 3.12 --with pyyaml --with regex --with pytest pytest tests/validators
"""

import json
import os
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "rules-lint.mjs"
sys.path.insert(0, str(REPO))

from story.validators.rules_lint import js_num_str, locale_key  # noqa: E402


def run(args, cwd):
    """The script's and the port's (stdout, stderr, status) on the same arguments, run at the same time. Their
    output goes to files: the script ends with process.exit() straight after writing, which cuts its output to a
    pipe short after 64 KB, while a file gets all of it."""
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    commands = [["node", str(SCRIPT), *args], [sys.executable, "-m", "story.validators.rules_lint", *args]]

    def one(command):
        with tempfile.TemporaryFile() as out, tempfile.TemporaryFile() as err:
            status = subprocess.run(command, cwd=cwd, env=env, stdout=out, stderr=err, timeout=600).returncode
            out.seek(0)
            err.seek(0)
            return out.read(), err.read(), status

    with ThreadPoolExecutor(2) as pool:
        return list(pool.map(one, commands))


def snapshot(folder):
    """Every file under a folder with its size and time, to see that a run wrote nothing."""
    return {p: (p.stat().st_size, p.stat().st_mtime_ns) for p in Path(folder).rglob("*")}


def stories(content):
    """The story folders under a content/ folder, group folders included, as harita finds them."""
    found = []
    for story_yaml in sorted(Path(content).rglob("story.yaml")):
        folder = story_yaml.parent
        if not any(part.startswith(".") for part in folder.relative_to(content).parts):
            found.append(folder)
    return found


REAL = stories(REPO / "content")
REAL_CASES = [[s.name] for s in REAL]
REAL_CASES += [[s.name, section.name.split("-")[0]] for s in REAL for section in sorted((s / "pages").glob("*"))
               if section.is_dir()]
REAL_CASES += [[s.name, "010", "030"] for s in REAL] + [[REAL[0].name, "999"]]
# folders with a story.yaml that no story is, under .plan/, and a name no folder has
REAL_CASES += [["faults"], ["no-such-story"], [], [""]]


@pytest.fixture(scope="module")
def real_content():
    """content/ as it was before the runs, checked to be as it was after them."""
    before = snapshot(REPO / "content")
    yield REPO
    assert snapshot(REPO / "content") == before


@pytest.mark.parametrize("args", REAL_CASES, ids=lambda a: " ".join(a) or "<none>")
def test_real_stories(real_content, args):
    """Every story of content/, alone and by section, gives the same answer."""
    node, port = run(args, real_content)
    assert port == node


# made-up stories

LONG = " ".join(["word"] * 360)
SHORT = "A short body of a few words."
BODY = " ".join(["Rome"] * 160)
LONG_NOTE = "\\* A note that runs on for far too many words, more than twenty-five of them, so that a reader is lost" \
    " in it and on and on."

ODD_IDS = ["*star", "true", "123", "-dash", "a: b", "#x", " lead", "=", "2020-01-01", "~", "null", "0x1F", "1_000",
           "1:30", ".5", "<<", "it's", "tab\tid", "é", "line sep", "x\n\n", " lead\nnext", "esc\x85\x01", "",
           "yes", "1e5", "- item", "?q", "plain words", "---", "a #b", "trailing ", "\"dq\"", "3.0", "0o17", "+1"]


def yaml_str(s):
    """A string as YAML in double quotes."""
    return json.dumps(s)


FILES = {
    "content/shared/markers.yaml": "athens: {lnglat: [23.7, 37.98], label: Athens, note: The city of Athens}\n",

    # a story with every fault
    "content/alpha/story.yaml": "title: Alpha\ndefault_language: en\n",
    "content/alpha/markers.yaml": """\
rome: {lnglat: [12.5, 41.9], label: Rome, note: "Rome, 264 BC"}
carthage: {lnglat: [10.3, 36.85], label: Carthage}
utica: {lnglat: [10.06, 37.05], label: "Utica, the old city on the coast", note: "x"}
saguntum: {lnglat: [-0.27, 39.68], note: "Hannibal takes the town after a siege of eight months long, in 219 BC"}
both: {label: "A label of more than thirty letters", note: "A note of more than sixty letters, far too long here"}
near1: {lnglat: [16.0, 41.0], rank: 2}
near2: {lnglat: [16.0001, 41.0001], image: a.jpg}
near3: {lnglat: [16.0002, 41.0], rank: "10"}
near4: {lnglat: [16.0003, 41.0001], rank: 9}
cannae-m: {lnglat: [16.13, 41.3]}
multi: {note: "line one\\nline two"}
tabbed: {note: "tab\\there"}
quoted: {note: "with: colon and 'quote' and # hash"}
""" + "".join(f"m{i}: {{lnglat: [{i}, {i}]}}\n" for i in range(8)),
    "content/alpha/zones.yaml": """\
rome-264: {name: Rome in 264 BC}
old-zone: {name: {en: Rome 300 BC, fr: Rome en 300 av. J.-C.}}
alias-zone: {zone: rome-264}
loop-a: {zone: loop-b}
loop-b: {zone: loop-a}
numbered: {name: 5}
listed: {name: [Rome 400 BC]}
plain: Rome
""",
    "content/alpha/zones/carth.geojson": '{"type": "Feature", "properties": {"name": "Carthage 1200"}}',
    "content/alpha/zones/hall/zone.geojson": '{"type": "FeatureCollection", "features": [{"properties": '
                                             '{"name": "Hall of 100 BC – 50 BC"}}]}',
    "content/alpha/zones/bad.geojson": "{not json",
    "content/alpha/zones/nan.geojson": '{"properties": {"name": NaN}}',
    "content/alpha/battles/cannae/battle.yaml": "date: 216 BC\nlnglat: [16.13, 41.3]\n",
    "content/alpha/battles/cannae-216/battle.yaml": "date: 2 August 216 BC\nlnglat: [16.13, 41.3]\n",
    "content/alpha/.plan/010-before/pages.yaml": "- id: a\n  id: b\n",
    "content/alpha/.plan/020-war/pages.yaml": "- id: carthage\n  rests_on: [010.1]\n",
    "content/alpha/.plan/research.md": "- 010.1 Claim: a thing; disputed by many\n",

    "content/alpha/pages/010-before/010-carthage/page.yaml": """\
date: c. 270 BC
markers: [rome, carthage, utica, saguntum, both, multi, tabbed, quoted]
zones: [rome-264, loop-a, numbered, listed, plain, nowhere, bad, nan]
bbox: [5, 30, 20, 45]
""",
    "content/alpha/pages/010-before/010-carthage/text/en.md": f"""\
# Carthage

@image carthage.jpg

{BODY} The map shows the city. On the map, Rome is red. The map of Cresques shows it too. A later chapter tells it.
This page follows Arrian. The account here is short. By Lang's count, ten thousand died. She said nothing.
Historians disagree. He told his judges “he said no”. Polybius puts the army at ten thousand.
Livy dates it to spring.

### Notes

\\* A note of a few words.
{LONG_NOTE}
\\* A third note, [with a link](https://example.org), which is one note too many.

Sources: Polybius
""",
    "content/alpha/pages/010-before/020-war/page.yaml": """\
when: "-0260"
date: 260 BC
markers: [rome, multi, quoted, tabbed, athens]
zones: [old-zone, alias-zone, carth, hall]
""",
    "content/alpha/pages/010-before/020-war/text/en.md": f"{LONG}\n\n[^1]: The first footnote is not read as a note.\n"
                                                         "[^2]: A second footnote.\n",
    "content/alpha/pages/020-war/010-cannae/page.yaml": "date: 216 BC\nbattle: cannae\nbbox: [0, 0, 5, 5]\n"
                                                        "markers: [cannae-m]\n",
    "content/alpha/pages/020-war/010-cannae/text/en.md": f"{SHORT}\n\nSources:\n\n- Polybius\n",
    "content/alpha/pages/020-war/020-cannae-216/page.yaml": """\
when: {from: "-0216", to: "-0216"}
date: 2 August 216 BC
battle: cannae-216
bbox: [15, 40, 17, 42]
markers: [cannae-m, near1, near2, near3, near4]
""",
    "content/alpha/pages/020-war/020-cannae-216/text/en.md": f"{BODY} The fight at (@near2) and (@near4).\n",
    "content/alpha/pages/020-war/030-icons/page.yaml": "when: {from: -218, to: -216}\nbattle: hastati\nmarkers: ["
                                                       + ", ".join(f"m{i}" for i in range(8)) + "]\n"
                                                       "bbox: [-1, -1, 9, 9]\n",
    "content/alpha/pages/020-war/040-zama/page.yaml": "battle: zama\nmarkers: [m0, m1]\nbbox: [0, 0, 0.0001, 0.0001]\n",

    # a story in a group folder, with shared folders at both levels
    "content/grp/shared/markers.yaml": "athens: {lnglat: [23.7, 37.98], note: Athens of the group}\n",
    "content/grp/shared/zones/league/zone.geojson": '{"properties": {"name": "League of 1450"}}',
    "content/grp/gamma/story.yaml": "default_language: fr\n",
    "content/grp/gamma/pages/010-one/010-a/page.yaml": "when: 1300\nzones: [league]\nmarkers: [athens]\n",
    "content/grp/gamma/pages/010-one/010-a/text/fr.md": f"{SHORT}\n",
    "content/grp/gamma/pages/010-one/020-b/page.yaml": "when: 1301\nmarkers: [athens]\n",

    # YAML that js-yaml refuses or reads otherwise than PyYAML's default
    "content/beta/story.yaml": "",
    "content/beta/markers.yaml": "a: {note: one}\na: {note: two}\n",
    "content/beta/more/markers.yaml": "# only a comment\n",
    "content/beta/zones.yaml": "x: {name: X 1200}\n---\ny: {name: Y}\n",
    "content/beta/battles/b/battle.yaml": "'1': x\n\"1\": y\n",
    "content/beta/.plan/010-x/pages.yaml": "",
    "content/beta/pages/010-x/010-a/page.yaml": "---\n",
    "content/beta/pages/010-x/020-b/page.yaml": """\
when: 2020-01-01
date: yes
markers: [1, 2.0, null, true, "", 0x10, 1_000]
id: custom
""",
    "content/beta/pages/010-x/030-c/page.yaml": "date: [1200, 1201]\ntext: elsewhere.md\nbattle: b\n",
    "content/beta/pages/010-x/040-d/page.yaml": "date: {year: 1200}\nmarkers: [1, 2.0, null, true, '', 16, '1_000']\n",
    "content/beta/pages/020-y/010-a/page.yaml": "- a\n- b\n",
    "content/beta/pages/020-y/020-b/page.yaml": "just text\n",
    "content/beta/pages/page.yaml": "date: 1500\n",

    # folder names whose order localeCompare and code points disagree on
    "content/delta/story.yaml": "title: Delta\n",
    "content/delta/markers.yaml": "rome-d: {note: Rome here}\n",
    **{f"content/delta/pages/010-s/{name}/page.yaml": f"date: {1000 + i}\nmarkers: [rome-d]\n"
       for i, name in enumerate(["010-a_b", "010-a-b", "010-A", "010-a", "010-a.b", "010-aB", "010-Ab", "010-a b"])},
    "content/delta/pages/020_t/010-x/page.yaml": "date: 900\nmarkers: [rome-d]\n",
    "content/delta/pages/020-t/010-x/page.yaml": "date: 901\nmarkers: [rome-d]\n",

    # ids that the dump has to quote, and values that are not text
    "content/epsilon/story.yaml": "title: Epsilon\n",
    "content/epsilon/markers.yaml": "".join(f"{yaml_str(i)}: {{note: {yaml_str('note of ' + i)}}}\n" for i in ODD_IDS)
    + """\
"12345678901234567000": {note: big}
"0": {note: minus zero}
"1e+21": {note: large}
"2.5": {note: half}
"1,2": {note: a list}
"[object Object]": {note: an object}
"long-one": {label: "Ünïcödé label of more than thirty letters", note: n}
""",
    "content/epsilon/pages/010-a/010-a/page.yaml": "date: 1 May 1200\nmarkers: [" + ", ".join(
        yaml_str(i) for i in ODD_IDS) + ", 12345678901234567890, -0, 1e21, 2.5, [1, 2], {a: 1}, long-one]\n",
    "content/epsilon/pages/010-a/020-b/page.yaml": "date: 2 May 1200\nmarkers: [" + ", ".join(
        yaml_str(i) for i in ODD_IDS) + ", 12345678901234567890, -0, 1e21, 2.5, [1, 2], {a: 1}]\n"
        "battle: card\nbbox: [\"1\", 2, 3.5, 4e0]\n",
    "content/epsilon/battles/card/battle.yaml": "lnglat: [10, 10]\n",
}


@pytest.fixture(scope="module")
def made_up(tmp_path_factory):
    """A temporary root with a content/ folder of the made-up stories."""
    root = tmp_path_factory.mktemp("rules-lint")
    for name, text in FILES.items():
        (root / name).parent.mkdir(parents=True, exist_ok=True)
        (root / name).write_text(text, encoding="utf-8")
    before = snapshot(root)
    yield root
    assert snapshot(root) == before


MADE_UP_CASES = [["alpha"], ["alpha", "010"], ["alpha", "020", "999"], ["alpha", "999"], ["gamma"], ["beta"],
                 ["beta", "010"], ["delta"], ["epsilon"], ["epsilon", "010"]]


@pytest.mark.parametrize("args", MADE_UP_CASES, ids=" ".join)
def test_made_up_stories(made_up, args):
    """Each made-up story gives the same answer."""
    node, port = run(args, made_up)
    assert port == node


def test_made_up_stories_reach_every_fault(made_up):
    """The made-up stories print each of the script's faults and messages at least once."""
    out = b"".join(run([s], made_up)[0][0] + run([s], made_up)[0][1] for s in ("alpha", "beta"))
    for part in ("a marker id of this page's own", "characters or fewer", "seven icons at most", "a `when` for",
                 "ends before", "starts after", "waits under the card", "waits under near", "with the battle's folder",
                 "<year>", "a bbox that holds", "under the hard lower limit", "over the hard upper limit",
                 "without the map", "without the witness", "two notes at most", "a note of 25 words",
                 "duplicated mapping key", "the input is empty", "expected a single document"):
        assert part.encode() in out, part


@pytest.mark.xfail(reason="PyYAML's messages for broken YAML are not js-yaml's", strict=True)
def test_broken_yaml_message(tmp_path):
    """A YAML file js-yaml cannot parse: both say so, but in different words."""
    (tmp_path / "content/zeta/pages/010-a/010-a").mkdir(parents=True)
    (tmp_path / "content/zeta/story.yaml").write_text("a: [1\n")
    (tmp_path / "content/zeta/pages/010-a/010-a/page.yaml").write_text("a: @x\n")
    node, port = run(["zeta"], tmp_path)
    assert port == node


def test_locale_order():
    """locale_key orders ASCII names as localeCompare does."""
    names = ["010-a_b", "010-a-b", "010-A", "010-a", "010-a.b", "010-aB", "010-Ab", "010-a b", "zh-CN.md", "zh-TW.md",
             "en.md", "page.yaml", "Text", "text", "_x", "~x", "$x", "0x", "a\x01b", "ab", "a~b", "a+b", "a#b", "A_B"]
    names += [chr(c) for c in range(32, 127)]
    script = "const n = JSON.parse(process.argv[1]); console.log(JSON.stringify(n.sort((a, b) => a.localeCompare(b))))"
    node = json.loads(subprocess.run(["node", "-e", script, json.dumps(names)], capture_output=True, text=True,
                                     check=True).stdout)
    assert sorted(names, key=locale_key) == node


def test_number_text():
    """js_num_str prints numbers as String() does."""
    numbers = [0.1 + 0.2, 1e21, 1e-7, 123456789012345680000, 1.5, -2.25, 1e-6, 5e-324, 1.7976931348623157e308, 100.0,
               2 ** 53 + 2, 0.000001234, 123e-20, -0.0]
    script = "console.log(JSON.stringify(JSON.parse(process.argv[1]).map(String)))"
    node = json.loads(subprocess.run(["node", "-e", script, json.dumps(numbers)], capture_output=True, text=True,
                                     check=True).stdout)
    assert [js_num_str(x) for x in numbers] == node
