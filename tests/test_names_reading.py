"""The names check keeps what it read (`Names` of story/validators/names_check.py): after each change to a
made-up story, a call on the warm table must answer as a call on an empty one, and as the check answered before it
kept anything.

Warm against cold alone would pass a fault of the kept reading or of its replay, which is the same warm and cold.
So the answers of the old code, d1cb995e0, stay beside this file as names_reading_old.json, as recorded.py of
tests/validators keeps node's. A changed list of steps needs the file written again, from a clone that has that
commit:

    RECORD_OLD_NAMES=1 uv run --with pytest python -m pytest tests/test_names_reading.py -k old

Each step must move the old answer: a change the check does not see would test nothing."""

import hashlib
import importlib.util
import json
import os
import shutil
import subprocess
import threading
from pathlib import Path

import pytest
import regex

from story.validators import names_check as nc

OLD_COMMIT = "d1cb995e0"
OLD_ANSWERS = Path(__file__).with_name("names_reading_old.json")
RECORD = os.environ.get("RECORD_OLD_NAMES") == "1"
STORY = "content/made"
ASKS = [(), ("010",), ("20",), ("030",)]
ALL = "all"

NAMES = """# Names of a made-up story

## People

| Name | Who | First named in | Other forms |
|---|---|---|---|
| Zoran Alfić | the gunner of Valjevo | 020 | |
| Zoran Betić | the baker of Skopje | 010 | |
| Thomas J. Green | a writer who kept a diary | 010 | |
| Mira | the queen | 030 | |

## Places

| Name | Who | First named in | Other forms |
|---|---|---|---|
| Awa (Bōsō) | a province in the east | 010 | |
| Awa (Shikoku) | a province in the south | 020 | Awa no Mimbu |
| Valjevo | a town | 010 | |
| Skopje; Uskub | a town | 010 | |
| the Drina | a river | 010 | |

## Rules

- Dates are given in the new style.
"""

NAMES_YAML = """checks:
  - phrase: "the Kaiser"
    needs: ["Wilhelm", "Karl"]
    say: "name him"
  - phrase: "Emperor"
    within: ["Emperor Karl"]
    say: "write Emperor Karl whole"
works:
  - name: "Gesta"
"""

MARKERS = """ford:
  label: "the ford of Zoran"
  note: "Awa stands here"
town:
  label: "Valjevo"
"""

A = """Zoran Alfić rode to Valjevo. Zoran came to the Drina. Thomas J. Green wrote of it. [Mira](#mira) saw him.

The Kaiser came to Skopje with Karl. Zoran the baker, Betić by name, spoke. Awa fell in the east.

### Notes

Notey Person gives the day.
"""
B = """Soldiers marched to Uskub. Zoran slept in Skopje. Zorblax fell here.

### Notes

Another Giver says it.
"""
C = """Mira ruled in Valjevo. The Gesta tells of Awa.

### Notes

A Third gives it.
"""
D = """Thomas J. Green left. Emperor Karl spoke. J. W. Blorp went home. He slept.

The _[Gesta](#the_gesta)_ was read.

### Notes

Nobody Else.
"""
E = """Zoran Betić baked in Skopje for the soldiers. Quuxville burned.

### Notes

Last Giver.
"""

FILES = {
    "story.yaml": "title: Made up\n",
    ".plan/names.md": NAMES,
    ".plan/names.yaml": NAMES_YAML,
    "shared/markers.yaml": MARKERS,
    "pages/010-first/010-a/page.yaml": "markers: [ford]\n",
    "pages/010-first/010-a/text/en.md": A,
    "pages/010-first/020-b/page.yaml": "routes: [march]\n",
    "pages/010-first/020-b/text/en.md": B,
    "pages/010-first/020-b/routes/march.geojson": json.dumps(
        {"features": [{"properties": {"name": "the march of Zoran"}}]}),
    "pages/020-second/010-c/page.yaml": "markers: []\n",
    "pages/020-second/010-c/text/en.md": C,
    "pages/020-second/020-d/page.yaml": "markers: []\n",
    "pages/020-second/020-d/text/en.md": D,
    "pages/030-third/010-e/page.yaml": "markers: [town]\n",
    "pages/030-third/010-e/text/en.md": E,
}


def put(path, data):
    path = Path(STORY, path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data if isinstance(data, bytes) else data.encode("utf-8"))


def edit(path, old, new):
    text = Path(STORY, path).read_bytes().decode("utf-8")
    assert text.count(old) == 1, f"{path}: {old!r} stands {text.count(old)} times"
    put(path, text.replace(old, new))


def move(old, new):
    os.rename(Path(STORY, old), Path(STORY, new))


def swap(one, other):
    first, second = Path(STORY, one).read_bytes(), Path(STORY, other).read_bytes()
    put(one, second)
    put(other, first)


def second_root():
    shutil.copytree("content", "../second/content")
    os.chdir("../second")
    edit(TEXT_A, "He slept.", "He slept in Quuxburg.")


def first_root():
    os.chdir("../first")


NAMES_MD, YAML, TEXT_A, TEXT_B, TEXT_C = ".plan/names.md", ".plan/names.yaml", "pages/010-first/010-a/text/en.md", \
    "pages/010-first/020-b/text/en.md", "pages/020-second/010-c/text/en.md"
ZORBLAX = "\n\nThe men saw the zorblax."
GREEN_AND_BLORP = "| Thomas J. Green | a writer who kept a diary | 010 | |\n"

# Each step: what it is, the change, and what the first call after it must build: (readings of names.md, of
# texts), where ALL is every text of the story as it then stands.
STEPS = [
    ("the story as it is made", lambda: None, (1, ALL)),
    ("a sentence changed", lambda: edit(TEXT_A, "saw him.", "saw Quuxtown."), (0, 1)),
    ("the sentence changed back", lambda: edit(TEXT_A, "saw Quuxtown.", "saw him."), (0, 1)),
    ("two sentences in the other order", lambda: edit(
        TEXT_A, "Zoran Alfić rode to Valjevo. Zoran came to the Drina.",
        "Zoran came to the Drina. Zoran Alfić rode to Valjevo."), (0, 1)),
    ("a word in lower case in another text makes an opener here",
     lambda: edit(TEXT_C, "tells of Awa.", "tells of Awa." + ZORBLAX), (0, 1)),
    ("that word is taken out again", lambda: edit(TEXT_C, ZORBLAX, ""), (0, 1)),
    ("names.md: a form added", lambda: edit(NAMES_MD, "| Skopje; Uskub |", "| Skopje; Uskub; Quuxville |"),
     (1, ALL)),
    ("names.md: a form with initials added", lambda: edit(
        NAMES_MD, GREEN_AND_BLORP, GREEN_AND_BLORP + "| J. W. Blorp | a clerk | 030 | |\n"), (1, ALL)),
    ("a form that holds a shared name, and a form that holds another form", lambda: (
        edit(NAMES_MD, "| Valjevo | a town | 010 | |\n", "| Valjevo | a town | 010 | |\n| Zoran Pass | a pass | 020 | |\n"
                                                         "| Valjevo Heights | a ridge | 020 | |\n"),
        edit(TEXT_C, "tells of Awa.", "tells of Awa. They crossed Zoran Pass. The guns stood on Valjevo Heights.")),
     (1, ALL)),
    ("names.md: a form removed", lambda: edit(NAMES_MD, "| Skopje; Uskub; Quuxville |", "| Skopje; Quuxville |"),
     (1, ALL)),
    ("names.md: a row removed", lambda: edit(NAMES_MD, "| Mira | the queen | 030 | |\n", ""), (1, ALL)),
    ("names.md: only a Who cell", lambda: edit(NAMES_MD, "the baker of Skopje", "the baker by the river"),
     (1, ALL)),
    ("names.md: only a First named in cell", lambda: edit(
        NAMES_MD, "| the gunner of Valjevo | 020 |", "| the gunner of Valjevo | 030 |"), (1, ALL)),
    ("names.md: a line of Rules", lambda: edit(
        NAMES_MD, "in the new style.\n", "in the new style.\n- Zorblax is a beast.\n"),
     (1, ALL)),
    ("names.yaml: the needs of a check", lambda: edit(YAML, '["Wilhelm", "Karl"]', '["Zzz"]'), (0, 0)),
    ("names.yaml: the within of a check", lambda: edit(YAML, '["Emperor Karl"]', '["Emperor Franz"]'), (0, 0)),
    ("names.yaml: a work added", lambda: edit(YAML, '  - name: "Gesta"\n', '  - name: "Gesta"\n  - name: "Drina"\n'),
     (0, 0)),
    ("a page.yaml lists a marker", lambda: edit(
        "pages/020-second/010-c/page.yaml", "markers: []", "markers: [ford]"), (0, 0)),
    ("a marker's note", lambda: edit("shared/markers.yaml", "Awa stands here", "Awa in Shikoku stands here"),
     (0, 0)),
    ("a marker's label", lambda: edit("shared/markers.yaml", "the ford of Zoran", "the ford of Zoran Alfić"),
     (0, 0)),
    ("the name of a route's geojson", lambda: put("pages/010-first/020-b/routes/march.geojson", json.dumps(
        {"features": [{"properties": {"name": {"en": "the march of Zoran Betić"}}}]})), (0, 0)),
    ("names.md without rows", lambda: (move(NAMES_MD, ".plan/names.kept"), put(NAMES_MD, "# Names\n")), (4, 0)),
    ("names.md mended", lambda: (os.remove(Path(STORY, NAMES_MD)), move(".plan/names.kept", NAMES_MD)), (0, 0)),
    ("a text deleted", lambda: os.remove(Path(STORY, "pages/030-third/010-e/text/en.md")), (0, 0)),
    ("a page added", lambda: (put("pages/030-third/020-f/page.yaml", "markers: []\n"),
                              put("pages/030-third/020-f/text/en.md", "Blorptown fell.\n")), (0, 1)),
    ("a page's folder renamed", lambda: move("pages/010-first/020-b", "pages/010-first/005-b"), (0, 0)),
    ("a section's folder renamed", lambda: move("pages/020-second", "pages/025-second"), (0, 0)),
    ("two texts change places", lambda: swap(TEXT_A, "pages/025-second/020-d/text/en.md"), (0, 0)),
    ("one text copied over another", lambda: put(
        "pages/030-third/020-f/text/en.md", Path(STORY, TEXT_A).read_bytes()), (0, 0)),
    ("a text with a BOM, CRLF line ends and a byte that is no UTF-8", lambda: put(
        "pages/010-first/005-b/text/en.md", b"\xef\xbb\xbf" + B.replace("Zorblax fell here.", "Zoran Bet").replace(
            "\n", "\r\n").encode("utf-8").replace(b"Zoran Bet", b"Zoran Bet\xffi\xc4\x87 fell here.")), (0, 1)),
    ("a second root with the same story id and another text", second_root, (1, ALL)),
    ("the first root again", first_root, (0, 0)),
]


def old_module(folder):
    source = subprocess.run(["git", "show", f"{OLD_COMMIT}:story/validators/names_check.py"], capture_output=True,
                            cwd=Path(__file__).parent, check=True).stdout
    file = folder / "names_check_old.py"
    file.write_bytes(source)
    # under the package's name, so that the old file's relative imports find story/
    spec = importlib.util.spec_from_file_location("story.validators.names_check_old", file)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def answers(scan):
    """As JSON gives it back, so that a call's answer and a recorded one compare: the problems of each of ASKS,
    or its error, and the rows first named. The rows are held once: the sections asked for do not change them,
    which is asserted here, and with every call they made half of the recorded file."""
    asked, rows = [], []
    for sections in ASKS:
        try:
            problems, named = scan("made", sections)
        except FileNotFoundError as error:
            asked.append({"error": [type(error).__name__, str(error)]})
        except Exception as error:
            if type(error).__name__ != "NamesFileError":   # the old module raises a class of its own
                raise
            asked.append({"error": [type(error).__name__, str(error)]})
        else:
            asked.append(problems)
            rows.append([[row.name, row.first, list(row.forms), section, file] for row, section, file in named])
    assert all(named == rows[0] for named in rows), "the rows first named differ with the sections asked for"
    return json.loads(json.dumps({"asked": asked, "named": rows[0] if rows else None}))


class Built:
    def __init__(self, monkeypatch):
        self.counts = {"__init__": 0, "text": 0}
        for name in self.counts:
            monkeypatch.setattr(nc.Names, name, self.counting(name, getattr(nc.Names, name)))

    def counting(self, name, method):
        lock = threading.Lock()

        def counted(*args):
            with lock:
                self.counts[name] += 1
            return method(*args)

        return counted

    def take(self):
        taken = tuple(self.counts.values())
        self.counts.update(dict.fromkeys(self.counts, 0))
        return taken


def reading():
    data = Path(STORY, NAMES_MD).read_bytes()
    return nc.READINGS.kept[os.path.abspath(STORY), hashlib.sha256(data).digest()][0].result()


def texts_now():
    return {hashlib.sha256(Path(file).read_bytes()).digest() for file in nc.page_texts(STORY + "/pages")}


@pytest.fixture
def story(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    Path("first").mkdir()
    os.chdir("first")
    for path, text in FILES.items():
        put(path, text)
    nc.clear()
    yield tmp_path
    nc.clear()


def test_warm_equals_cold_equals_old(story, monkeypatch):
    old = old_module(story) if RECORD else None
    recorded = [] if RECORD else json.loads(OLD_ANSWERS.read_text(encoding="utf-8"))
    built, before = Built(monkeypatch), None
    assert RECORD or [step["step"] for step in recorded] == [label for label, _, _ in STEPS], \
        "the steps are not those of names_reading_old.json: record it again"
    for at, (label, change, expected) in enumerate(STEPS):
        change()
        if RECORD:
            recorded.append({"step": label, **answers(old.scan)})
        was = {key: recorded[at][key] for key in ("asked", "named")}
        assert was != before, f"{label}: the old answer did not move, so the step tests nothing"
        before = was

        warm, made = answers(nc.scan), built.take()
        assert warm == was, f"{label}: the warm table does not answer as the old code did"
        if "without rows" not in label:
            names, texts = reading(), texts_now()
            assert made == (expected[0], len(texts) if expected[1] == ALL else expected[1]), label
            assert sum(folder == os.path.abspath(STORY) for folder, _ in nc.READINGS.kept) == 1, label
            if made[1]:
                # the call that read a text keeps the texts of the pages as they are now, and no other
                assert set(names.texts.kept) == texts, label
        else:
            assert made == expected, label

        kept = dict(nc.READINGS.kept)
        nc.clear()
        assert nc.READINGS.kept == {}
        assert answers(nc.scan) == warm, f"{label}: the warm table does not answer as an empty one"
        built.take()
        nc.READINGS.kept = kept   # the next step must meet the table as this step's calls left it
    if RECORD:
        lines = ",\n".join(json.dumps(step, ensure_ascii=False) for step in recorded)
        OLD_ANSWERS.write_text(f"[\n{lines}\n]\n", encoding="utf-8")


def test_sixteen_threads_on_an_empty_table_read_each_text_once(story, monkeypatch):
    built = Built(monkeypatch)
    asks = [ASKS[i % len(ASKS)] for i in range(16)]
    barrier, got = threading.Barrier(16), [None] * 16

    def ask(i):
        barrier.wait(10)
        try:
            got[i] = sorted(nc.names_check("made", asks[i]))
        except BaseException as error:
            got[i] = error

    threads = [threading.Thread(target=ask, args=(i,), daemon=True) for i in range(16)]
    for t in threads:
        t.start()
    for t in threads:
        t.join(60)
    assert not any(t.is_alive() for t in threads)
    assert built.take() == (1, sum(path.endswith("text/en.md") for path in FILES))

    def alone(sections):
        nc.clear()
        return sorted(nc.names_check("made", sections))

    assert got == [alone(sections) for sections in asks]
    assert any(got)


def test_every_match_keeps_the_gil(story):
    """A pattern of the module that is made another way gives the GIL up at each match again, and no answer would
    show it."""
    held = {name: value for name, value in vars(nc).items() if isinstance(value, (nc.Matcher, regex.Pattern))}
    assert sorted(held) == ["CAPITAL", "ENDS_WITH_INITIAL", "INITIAL", "ONE_NAME", "SENTENCE_END", "WORD"]
    nc.names_check("made")
    names = reading()
    finders = [*held.values(), nc.finder("the Drina"), *names.whole, *names.keys.values(),
               *(rx for _, rx in names.ordered),
               *(rx for _, _, longer, key in names.places.values() for rx in [*longer, key])]
    assert names.whole and names.keys and names.places and any(longer for _, _, longer, _ in names.places.values())
    for rx in finders:
        assert type(rx) is nc.Matcher
        for method in ("search", "match", "fullmatch", "sub", "split", "findall", "finditer"):
            assert getattr(rx, method).keywords == {"concurrent": False}
    source = Path(nc.__file__).read_text(encoding="utf-8")
    assert sorted(set(regex.findall(r"\bregex\.\w+", source))) == ["regex.compile", "regex.escape"]
    assert source.count("regex.compile") == 1
