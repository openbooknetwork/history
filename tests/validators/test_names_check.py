"""Runs story/validators/names_check.py, the port of the retired scripts/names-check.mjs, on wrong arguments and on
made-up stories in a temporary folder for the branches the real stories do not reach, and asserts the same stdout,
stderr and exit code as the script gave, kept under expected/test_names_check/ (see recorded.py). On a sample of the
real stories it asserts only that the port runs to an end. Where node threw, its stack trace is not ported: the port
prints the line of it that names the error.

The port differs from the script in one thing, on purpose: the script's lines "is first named in" are gone, as a
row's "First named in" says where the sources name it and is no promise about the texts. `first_named()` gives the
editor the rows the texts name in an earlier section."""

import json
import os
import subprocess
import sys
from pathlib import Path

import pytest

from recorded import assert_smoke, recorded, small_sections

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "names-check.mjs"
MODULE = "story.validators.names_check"


def port(cwd, args):
    """The port's (status, stdout, stderr)."""
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    r = subprocess.run([sys.executable, "-m", MODULE, *args], cwd=cwd, env=env, capture_output=True)
    return r.returncode, r.stdout, r.stderr


def run(cwd, args):
    """The script's (status, stdout, stderr), as recorded, and the port's, for the same arguments and folder."""
    def node():
        r = subprocess.run(["node", str(SCRIPT), *args], cwd=cwd, capture_output=True)
        return r.returncode, r.stdout, r.stderr
    return recorded(node, roots=[cwd]), port(cwd, args)


def without_first_named(code, out):
    """What the script gave without its lines "is first named in": `ok` and status 0 where it gave no other."""
    lines = out.split(b"\n")
    kept = [line for line in lines if b" is first named in " not in line]
    if kept == lines:
        return code, out
    return (code, b"\n".join(kept)) if any(kept) else (0, b"ok\n")


def assert_same(cwd, args):
    """The port answers as the script did, less the lines on where a name is first named."""
    (ncode, nout, nerr), (pcode, pout, perr) = run(cwd, args)
    assert (pcode, pout) == without_first_named(ncode, nout)
    if ncode == 1 and b"\n    at " in nerr:
        assert perr.strip() and perr.strip() in nerr.splitlines()
    else:
        assert perr == nerr


@pytest.mark.parametrize("args", [[], ["no-such-story"]], ids=lambda a: " ".join(a) or "no arguments")
def test_arguments(tmp_path, args):
    (tmp_path / "node_modules").symlink_to(REPO / "node_modules")
    (tmp_path / "content").mkdir()
    assert_same(tmp_path, args)


@pytest.mark.parametrize("args", [list(c) for c in small_sections()], ids=" ".join)
def test_real_stories(args):
    code, _, err = port(REPO, args)
    assert_smoke(code, err)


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


def test_no_line_says_where_a_name_is_first_named(made_up):
    code, out, _ = port(made_up, ["made-up"])
    assert code == 1 and b" is first named in " not in out and b"has no row in names.md" in out


def test_first_named_gives_the_rows_named_before_their_section_and_none_named_after(made_up):
    env = {**os.environ, "PYTHONPATH": str(REPO)}
    code = "from story.validators.names_check import first_named; print(chr(10).join(first_named('made-up')))"
    said = subprocess.run([sys.executable, "-c", code], cwd=made_up, env=env, capture_output=True, text=True)
    lines = said.stdout.strip().split("\n")
    one = "content/made-up/pages/010-start/010-one/text/en.md"
    three = "content/made-up/pages/020-next/group-a/010-three/text/en.md"
    # Alexander, Philip III and the three officers have rows of 020 and stand in 010; Gedrosia's row is 030
    assert lines == sorted([
        f'"Alexander" is named in 010-start, in {one}, before the section of its row, 020: see that this page '
        "introduces it",
        f'"Andromachus Menedemus Caranus" is named in 010-start, in {one}, before the section of its row, 020: see '
        "that this page introduces it",
        f'"Gedrosia" is named in 020-next, in {three}, before the section of its row, 030: see that this page '
        "introduces it",
        f'"Philip III" is named in 010-start, in {one}, before the section of its row, 020: see that this page '
        "introduces it",
    ])
    # Lonely and the Bastard of Orléans have rows of 010 and are first named in 020: no line
    assert not any("Lonely" in line or "Bastard" in line for line in lines)


# The rules a story states for a script: two places of one name, and the `checks` and `works` of names.yaml. The
# script never had them, so nothing is recorded: each case is a wording a reviewer fixed in a real build.

RULES_NAMES = """# Names of a made-up story

## People

| Name | Who | First named in | Other forms in the sources |
|---|---|---|---|
| Yoritomo | lord of Kamakura | 010 | |
| Lanza | commander at Palermo | 010 | |
| Francis II | king of the Two Sicilies | 010 | |
| Taguchi Shigeyoshi | a magnate of Shikoku | | Shigeyoshi of Awa, Awa no Mimbu Shigeyoshi |

## Places

| Name | Years | Today | First named in |
|---|---|---|---|
| Awa (Bōsō) | whole story | Chiba Prefecture | 010 |
| Awa (Shikoku) | whole story | Tokushima Prefecture | 010 |
| Awaji | whole story | Awaji Island | 010 |
| Iyo (old) | whole story | Ehime Prefecture | 010 |
| Iyo (new) | whole story | Ehime Prefecture | 010 |
| the Awa-Naruto strait | whole story | the Naruto Strait | 010 |

## States and peoples

| Name | Adjective | Years | First named in |
|---|---|---|---|
| the Taira; Heike | Taira | whole story | 010 |

## Rules

- Works are in italics: The Tale of the Heike.
"""

RULES_YAML = """works:
  - name: "The Tale of the Heike"
    claim: "010.1"
checks:
  - phrase: "the Heike"
    within: ["The Tale of the Heike"]
    say: "the Heike is the tale's title; the clan is the Taira"
  - phrase: "the King"
    needs: ["Francis", "Victor Emmanuel"]
    say: "name the king: two kings are in this story"
  - phrase: "no teller"
  - "no mapping"
"""

RULES_PAGES = {
    "010-heike": ("By the Heike, the Taira open with a bow duel.\n\n*The Tale of the Heike* says so.\n", {
        "duel": {"label": "duel", "note": "the bow duel, as the Heike has it"}}),
    "020-italics": ("The Tale of the Heike tells of it.\n\n_The Tale of the Heike_ and **bold** tell it.\n\n"
                    "The Tale of the Heike\\* is a song.\n\n***The Tale of the Heike*** is sung.\n\n"
                    "* The Tale of the Heike is in a list, *sung*.\n", {}),
    "030-awa": ("Yoritomo escapes by boat across the bay to Awa.\n", {
        "sea": {"label": "Awa", "note": "Yoritomo escapes by sea to Awa"},
        "camp": {"label": "the King's camp, as the Heike has it"}}),
    "040-awaji": ("They pass Awaji and the Awa-Naruto strait.\n", {}),
    "050-told": ("Yoritomo lands in Awa.\n\nThe Bōsō peninsula lies east.\n", {
        "shore": {"label": "landing", "note": "Yoritomo lands in Awa"}}),
    "060-king": ("Lanza is the King's commander.\n\nIt is for the king to say.\n\nThe King waits.\n", {}),
    "070-teller": ("Lanza is the King's commander.\n\nIn the end Francis II sails.\n", {
        "palace": {"label": "palace", "note": "the King's palace"}}),
    "090-forms": ("Awa no Mimbu Shigeyoshi changed sides. Iyo is far.\n", {}),
    "080-note": ("Lanza waits.\n", {
        "court": {"label": "court", "note": "the King's court"},
        "fort": {"label": "fort", "note": "held for the King, Francis II"}}),
}

SHARED = ("070-teller", "080-note")   # the pages that show the marker of shared/markers.yaml
PAGE = "content/rules/pages/010-start/{}/"
NOTE = PAGE + "markers.yaml"
SAYS = {"within": "the Heike is the tale's title; the clan is the Taira",
        "needs": "name the king: two kings are in this story",
        "places": 'the page does not say which place it is; names.md has "Awa (Bōsō)", "Awa (Shikoku)"'}


def in_note(page, marker, note, phrase, say, file=None):
    """The line of a breach in a marker's note: it opens with the folder of the page that shows the marker."""
    return (f'{PAGE.format(page)}: the note of the marker {marker}, in {file or NOTE.format(page)}, reads '
            f'"{note}", where "{phrase}": {SAYS[say]}')


RULE_REPORTS = {
    "within": [PAGE.format("010-heike") + f'text/en.md: "the Heike" (line 1): {SAYS["within"]}',
               in_note("010-heike", "duel", "the bow duel, as the Heike has it", "the Heike", "within")],
    "works": [PAGE.format("020-italics") + f'text/en.md: "The Tale of the Heike" (line {line}): a work is written '
              "in italics, *The Tale of the Heike*; a \\* is no italics" for line in (1, 5, 9)],
    "places": [in_note("030-awa", "sea", "Yoritomo escapes by sea to Awa", "Awa", "places"),
               PAGE.format("030-awa") + f'text/en.md: "Awa" (line 1): {SAYS["places"]}'],
    "needs": [PAGE.format("060-king") + f'text/en.md: "the King" (line {line}): {SAYS["needs"]}' for line in (1, 5)]
    + [in_note("080-note", "court", "the King's court", "the King", "needs"),
       in_note("080-note", "throne", "the King's throne", "the King", "needs", "content/rules/shared/markers.yaml")],
}


def rules_story(root, names_yaml):
    """A made-up story with a page for each rule a script checks, under root/content/rules."""
    s = "content/rules/"
    files = {s + "story.yaml": "title: rules\n", s + ".plan/names.md": RULES_NAMES}
    if names_yaml:
        files[s + ".plan/names.yaml"] = names_yaml
    files[s + "shared/markers.yaml"] = {"throne": {"label": "throne", "note": "the King's throne"}}
    for page, (text, markers) in RULES_PAGES.items():
        folder = s + f"pages/010-start/{page}/"
        files[folder + "page.yaml"] = {"markers": [*markers, *(["throne"] if page in SHARED else [])]}
        files[folder + "text/en.md"] = text
        if markers:
            files[folder + "markers.yaml"] = markers
    write(root, files)


def rule_problems(root, monkeypatch, sections=()):
    """What the check says of the made-up story of the rules."""
    from story.validators.names_check import names_check
    monkeypatch.chdir(root)
    return names_check("rules", sections)


@pytest.fixture
def rules(tmp_path, monkeypatch):
    """The problems of the made-up story of the rules, with its `checks` and `works`."""
    rules_story(tmp_path, RULES_YAML)
    return rule_problems(tmp_path, monkeypatch)


def test_rules_report_the_real_fixes_and_no_more(rules):
    """One wording per check from the fixes of two builds. Not reported: "Awaji" and "Awa-Naruto" for "Awa", "the
    king" in lower case, a name in italics, a page or a note that tells elsewhere, and every label."""
    assert rules == sorted(line for lines in RULE_REPORTS.values() for line in lines)


@pytest.mark.parametrize("check", list(RULE_REPORTS))
def test_rules_cases(rules, check):
    for line in RULE_REPORTS[check]:
        assert line in rules


def test_rules_possessive_matches_and_lower_case_does_not(rules):
    king = [line for line in rules if "060-king" in line]
    assert [line.split(": ")[1] for line in king] == ['"the King" (line 1)', '"the King" (line 5)']


def test_rules_note_mark_is_no_italics(rules):
    marks = [line for line in rules if "020-italics" in line]
    assert "(line 5)" in marks[1] and not any("(line 3)" in line for line in marks)


def test_rules_bold_italics_count_and_a_list_mark_opens_none(rules):
    marks = [line for line in rules if "020-italics" in line]
    assert len(marks) == 3 and "(line 9)" in marks[2] and not any("(line 7)" in line for line in marks)


def test_rules_longer_form_of_another_row_is_no_place(rules):
    """ "Awa no Mimbu Shigeyoshi" is a man, by the other forms of his row. """
    assert not [line for line in rules if "090-forms" in line and '"Awa"' in line.split(": ")[1]]


def test_rules_brackets_with_no_telling_word_raise_nothing(rules):
    """ "Iyo (old)" and "Iyo (new)": no page could clear the report. """
    assert not [line for line in rules if '"Iyo"' in line]


def test_rules_teller_elsewhere_on_the_page_meets_needs(rules):
    assert not [line for line in rules if "070-teller" in line or "050-told" in line or "marker fort" in line]


def test_rules_label_is_not_read(rules):
    assert not [line for line in rules if "marker camp" in line]


def test_rules_story_with_no_checks(tmp_path, monkeypatch):
    """With no names.yaml, and with one that has no `checks` and no `works`, only the two places are told apart."""
    rules_story(tmp_path, "")
    assert rule_problems(tmp_path, monkeypatch) == RULE_REPORTS["places"]
    rules_story(tmp_path, "rules:\n  - \"Dates are Julian.\"\n")
    assert rule_problems(tmp_path, monkeypatch) == RULE_REPORTS["places"]


def test_rules_of_one_section_only(tmp_path, monkeypatch):
    rules_story(tmp_path, RULES_YAML)
    assert rule_problems(tmp_path, monkeypatch, ["020"]) == []


def section_of_rules():
    """The texts and the maps of the made-up section, as the checks of write-texts and draw-maps filter with."""
    from types import SimpleNamespace

    from story.disk import ROOT
    from story.maps import SectionMaps
    from story.texts import SectionTexts
    maps, texts = SectionMaps.__new__(SectionMaps), SectionTexts.__new__(SectionTexts)
    story = ROOT / "content/rules"
    # `own` reads the plan's map.yaml for the shared routes the section names: this section has no plan
    maps.story, maps.folder = story, story / "pages/010-start"
    maps.list = SimpleNamespace(pages=[], folder=story / ".plan/010-start")
    texts.maps = maps
    return texts, maps


@pytest.mark.parametrize("check", list(RULE_REPORTS))
def test_texts_own_keeps_a_report_of_each_check(rules, check):
    texts, _ = section_of_rules()
    reports = [line for line in RULE_REPORTS[check] if "/text/" in line]
    assert reports and all(texts.own(line) for line in reports)
    assert set(reports) <= {line for line in rules if texts.own(line)}


@pytest.mark.parametrize("check", ["within", "places", "needs"])
def test_maps_own_keeps_a_report_of_each_check(rules, check):
    """A work is read in the texts alone. The note of `needs` in shared/markers.yaml is kept too: its line opens
    with the folder of the page that shows it."""
    _, maps = section_of_rules()
    reports = [line for line in RULE_REPORTS[check] if "/text/" not in line]
    assert reports and all(maps.own(line) for line in reports)
    assert set(reports) <= {line for line in rules if maps.own(line)}


def test_maps_own_keeps_a_note_of_the_shared_markers(rules):
    _, maps = section_of_rules()
    shared = [line for line in rules if "shared/markers.yaml" in line]
    assert len(shared) == 1 and maps.own(shared[0]) and "/080-note/" in shared[0]


# Initials. In the build of the Texas Revolution the story auditor wrote two full names of names.md, and the check
# reported `"J" stands without the words that tell who it is`: it ended a sentence at the full stop of the
# initial, so it never saw the name whole, and it took "J" for a name that two other people share.

INITIALS_NAMES = """# Names of a made-up story

## People

| Name | Who | First named in | Other forms in the sources |
|---|---|---|---|
| J. W. E. Wallace; Wallace | Moore's second in command at Gonzales | 010 | |
| J. M. Porro Gutiérrez; Porro Gutiérrez | Spanish historian | 010 | |
| Thomas J. Rusk; Rusk | secretary of war of the interim government | 010 | |
| Thomas J. Green; Green | general of the volunteers from the United States | 010 | |
| Santa Anna; General Santa Anna | president of Mexico | 010 | |
"""

GREEN = "But 130 or 230 volunteers under General Thomas J. Green have just come.\n"
RUSK = "The cabinet sends Thomas J. Rusk, its secretary of war, to bring on a battle.\n"


def initials(root, monkeypatch, pages):
    """What the check says of a made-up story with the people of INITIALS_NAMES and the given page texts."""
    s = "content/initials/"
    files = {s + "story.yaml": "title: initials\n", s + ".plan/names.md": INITIALS_NAMES}
    for page, text in pages.items():
        files[s + f"pages/010-start/{page}/page.yaml"] = {}
        files[s + f"pages/010-start/{page}/text/en.md"] = text
    write(root, files)
    from story.validators.names_check import names_check
    monkeypatch.chdir(root)
    return names_check("initials")


def test_a_full_name_with_an_initial_is_read_whole(tmp_path, monkeypatch):
    """The two real sentences. "Thomas" alone would be reported on the second page: nothing there tells Rusk
    from Green but the name itself."""
    assert initials(tmp_path, monkeypatch, {"010-green": GREEN, "020-rusk": "Santa Anna waits. " + RUSK}) == []


def test_an_initial_is_no_shared_name(tmp_path, monkeypatch):
    """Two people whose names open with "J." share no "J", in a text or after the end of a sentence."""
    from story.validators.names_check import group_people, read_rows
    write(tmp_path, {"names.md": INITIALS_NAMES})
    assert sorted(group_people(read_rows(str(tmp_path / "names.md"), set(), set()))) == ["Santa", "Thomas"]
    assert initials(tmp_path, monkeypatch, {"010-j": "Santa Anna reads the plan J. Wallace rides.\n"}) == []


def test_a_month_is_no_shared_name(tmp_path, monkeypatch):
    """A commander called August must not have every date in August reported as his bare first name."""
    table = INITIALS_NAMES + "| August Kork; Kork | commander of the 15th Army | 010 | |\n"
    monkeypatch.setitem(globals(), "INITIALS_NAMES", table)
    assert initials(tmp_path, monkeypatch, {"010-date": "Santa Anna waits until 14 August.\n"}) == []


def test_a_shared_name_beside_initials_still_reports(tmp_path, monkeypatch):
    """ "Thomas" alone is still asked for the words that tell who it is, and a sentence still ends at an initial
    that no name of names.md runs over: "Green" opens the second one and tells nothing of the first. """
    pages = {"010-bare": "Thomas rides to the river.\n", "020-cut": "Santa Anna meets Thomas J. Green rides away.\n",
             "030-told": "Thomas, the secretary of war, rides to the river.\n"}
    says = ': "Thomas" stands without the words that tell who it is; names.md has "Thomas J. Rusk; Rusk", ' \
           '"Thomas J. Green; Green"'
    page = "content/initials/pages/010-start/{}/text/en.md"
    assert initials(tmp_path, monkeypatch, pages) == [page.format("010-bare") + says]


def test_a_name_with_several_initials_is_read_whole():
    """Each cut inside the name is undone, and the sentence still ends after the name."""
    from story.validators.names_check import INITIAL, finder, sentences
    forms = ["J. W. E. Wallace", "José M. J. Carbajal", "Thomas J. Green", "Wallace"]
    whole = [finder(f) for f in forms if INITIAL.search(f)]
    text = "Moore rides with J. W. E. Wallace. Then José M. J. Carbajal meets Thomas J. Green. Rusk waits.\n"
    assert sentences(text, whole) == ["Moore rides with J. W. E. Wallace.",
                                      "Then José M. J. Carbajal meets Thomas J. Green.", "Rusk waits."]
    assert sentences("He takes plan J. W. Smith rides. E. Wallace too.\n", whole) == [
        "He takes plan J.", "W.", "Smith rides.", "E.", "Wallace too."]


def test_a_name_of_one_letter_with_no_full_stop_is_shared(tmp_path):
    """ "U Thant" and "U Nu" share "U": only a letter with its full stop is an initial."""
    from story.validators.names_check import group_people, read_rows
    table = INITIALS_NAMES + "| U Thant | secretary-general | 010 | |\n| U Nu | prime minister | 010 | |\n"
    write(tmp_path, {"names.md": table})
    assert sorted(group_people(read_rows(str(tmp_path / "names.md"), set(), set()))) == ["Santa", "Thomas", "U"]


def test_the_notes_of_a_text_are_not_read(tmp_path, monkeypatch):
    """The notes name who gives a figure, and the giver needs no row: agents/text.md, Notes. A name of the body
    that no row writes is still reported."""
    from story.validators.names_check import names_check
    write(tmp_path, {
        "content/notes/story.yaml": "title: notes\n",
        "content/notes/.plan/names.md": NAMES,
        "content/notes/pages/010-a/010-b/page.yaml": "{}\n",
        "content/notes/pages/010-a/010-b/text/en.md":
            "Memnon came with Qwerty.\\*\n\n### Notes\n\n\\* Figures: Humphries; Reichsarchiv for the guns.\n",
    })
    monkeypatch.chdir(tmp_path)
    said = "\n".join(map(str, names_check("notes")))
    assert "Qwerty" in said
    assert not any(word in said for word in ("Humphries", "Reichsarchiv", "Figures"))
