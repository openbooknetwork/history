"""The strict loader of story.forms, and the base of the forms: F1 to F9 of the spec."""

import datetime
import re
from typing import ClassVar

import pytest
import yaml
from pydantic import Field

from story import yamlread
from story.disk import ROOT, parse_base, parse_json_rules, tally
from story.forms.articles import Answers
from story.forms.asks import Asks
from story.forms.base import Entries, Flag, Form, Number, Text, Whole, read_text
from story.forms.battle import BattlePlan
from story.forms.brief import Brief
from story.forms.claims import Claims
from story.forms.design import Design, Tally
from story.forms.names import Names
from story.forms.pages import PageList
from story.forms.plan import Battles, PlanMap, PlanText
from story.forms.rough import Rough
from story.forms.rulings import Rulings
from story.forms.sources import SourceMap
from story.forms.strict import NoYaml, Unquoted, parse

# The texts of the inventory's loader table, and more of their kind.
TEXTS = [
    "010",
    "060",
    "080",
    "1914-08-23",
    "1914-08",
    "1871",
    "-0335",
    "060.4",
    "yes",
    "true",
    "True",
    "1e3",
    "~",
    "0x1f",
    "1_000",
    "on",
    "12:30",
    "null",
    "1.5",
    "tannenberg",
    "7",
]
LOADERS = (yaml.safe_load, parse_json_rules, parse_base, yamlread.load)


class Entry(Form):
    entry: ClassVar[str] = "the section {}"
    key: ClassVar[str] = "number"

    number: Number
    pages: Whole = Field(ge=3)
    phases: Flag = False
    years: Text = "1914"


class File(Form):
    sections: Entries[Entry]


def lines(text, kind=File):
    return [fault.line for fault in read_text(kind, text, "brief.yaml").faults]


def rules(text, kind=File):
    return [fault.rule for fault in read_text(kind, text, "brief.yaml").faults]


@pytest.mark.parametrize("text", TEXTS)
def test_a_plain_value_is_refused_or_reads_the_same_in_every_loader(text):
    """Test 5 of the spec. A text field takes a value only where the four loaders read one text. A number or a
    boolean stands only where the three typed loaders read one value; the base loader reads its text."""
    value, read = parse(f"a: {text}")["a"], [load(f"a: {text}")["a"] for load in LOADERS]
    as_text = not lines(f"sections: [{{number: '010', pages: 3, years: {text}}}]")
    if isinstance(value, Unquoted):
        assert len({(type(one), str(one)) for one in read}) > 1, "the loaders differ, so it is refused"
        assert not as_text
    elif isinstance(value, str):
        assert read == [value] * 4 and as_text
    else:
        typed = [one for one in read if not isinstance(one, str)]
        assert typed == [value] * 3 and type(value) in (int, float, bool, type(None)) and not as_text


@pytest.mark.parametrize("text", ["010", "-0335", "060.4", "1914-08-23", "yes", "True"])
def test_what_the_loaders_read_differently_is_refused_in_every_kind_of_field(text):
    """F1: `010` is 8 for one loader and "010" for another, so no field takes it bare."""
    for field in ("number", "pages", "phases", "years"):
        said = lines(f"sections: [{{number: '010', pages: 3, {field}: {text}}}]")
        assert len(said) == 1 and f"`{field}`" in said[0], (field, said)
    assert isinstance(yaml.safe_load("a: 1914-08-23")["a"], datetime.date)


def test_a_key_that_the_loaders_read_differently_is_refused():
    class Keys(Form):
        coverage: dict[Number, list[Text]]

    assert rules("coverage: {010: [a]}", Keys) == ["F1"]
    assert lines('coverage: {"010": [a]}', Keys) == []


def test_a_key_twice_is_a_fault():
    """F2."""
    assert lines("sections: []\nsections: []") == [
        "brief.yaml is no YAML, line 2: the key `sections` stands twice in one mapping"
    ]
    assert rules("sections: []\nsections: []") == ["F2"]
    with pytest.raises(NoYaml):
        parse("a: {b: 1, b: 2}")


@pytest.mark.parametrize(
    "text",
    [
        "sections: [",
        "a: b: c",
        "- 1\n- *nobody",
        "\tsections: []",
        "--- 1\n--- 2",
        "a: !!python/object:os.system 1",
        "a: &a [*a]",
    ],
)
def test_a_text_that_is_no_yaml_gives_one_line_with_its_place(text):
    """F3: it never reads as an empty file."""
    found = read_text(File, text, "brief.yaml")
    assert found.value is None and len(found.faults) == 1
    assert found.faults[0].line.startswith("brief.yaml is no YAML, ")


def test_an_empty_file_is_not_an_empty_form():
    assert lines("") == ["brief.yaml: the whole of it as a mapping"]
    assert lines(None) == ["brief.yaml is not written"]


def test_a_part_the_form_does_not_name_is_a_fault():
    """F4, at every level."""
    text = "sections: [{number: '010', pages: 3, note: x}]\nextra: 1"
    assert lines(text) == ["brief.yaml: no part named note for the section 010", "brief.yaml: no part named extra"]
    assert rules(text) == ["F4", "F4"]


def test_a_text_is_not_blank():
    """F5."""
    assert lines("sections: [{number: '010', pages: 3, years: '  '}]") == [
        "brief.yaml: `years` that is not blank for the section 010"
    ]
    assert rules("sections: [{number: '010', pages: 3, years: ''}]") == ["F5"]


def test_every_entry_is_judged_and_named():
    """F6, F8: a fault in one entry leaves none out and stops none, and each line names its file and its entry."""
    text = "sections: [{number: '010', pages: 1}, 7, {number: '020', pages: 4}, {pages: yes}, {number: '030'}]"
    found = read_text(File, text, "brief.yaml")
    assert [fault.line for fault in found.faults] == [
        "brief.yaml: `pages` of 3 or more for the section 010",
        "brief.yaml: the whole of it as a mapping for the section number 2",
        "brief.yaml: `number` for the section number 4",
        "brief.yaml: `pages` as a whole number, not in quotes, and it has yes for the section number 4",
        "brief.yaml: `pages` for the section 030",
    ]
    sections = found.value.sections
    assert [entry.number for entry in sections] == ["020"] and not sections.whole
    assert sections.written == ("010", "020", "030")


def test_the_lines_fold_as_the_lines_of_today_do():
    """F8: story.disk.tally folds two lines of one kind."""
    said = lines("sections: [{number: '010', pages: 1}, {number: '020', pages: 2}, {number: '030', pages: x}]")
    assert tally(said, (r" for the section \d{3}", ""), unit="sections") == (
        "brief.yaml: `pages` of 3 or more (2 sections); brief.yaml: `pages` as a whole number, not in quotes"
    )


@pytest.mark.parametrize(
    "data",
    [
        None,
        7,
        "text",
        [],
        [1, [2]],
        {"sections": 7},
        {"sections": {"a": 1}},
        {"sections": [None, [], {"number": []}, {"number": {}, "pages": []}]},
    ],
)
def test_no_data_makes_a_form_raise(data):
    """F7."""
    read_text(File, yaml.safe_dump(data), "brief.yaml")


@pytest.mark.parametrize(
    ("value", "stands"),
    [
        ("0", True),
        ("[150, 1000]", True),
        ("'150 to 1,000'", False),
        ("[1000, 150]", False),
        ("[150]", False),
        ("[true, 2]", False),
        ("-1", False),
        ("{ people: 5, births: [1.5, 2] }", True),
        ("{ people: many }", False),
        ("{ people: { men: 5 } }", False),
    ],
)
def test_a_tally_has_the_form_the_engine_takes(value, stands):
    text = f"the-danube:\n  bbox: [19.0, 53.0, 21.0, 54.5]\n  tally: {value}\n"
    said = [line for line in lines(text, PlanMap) if "tally" in line]
    assert (not said) == stands, said


# The YAML examples of the task files and of agents/making.md: an agent copies the form of its file from them, so
# each example passes the model of the file it shows. No mark is added to a task file for this, since an agent
# would read it as a part of the form: a block is told by the line it opens with. A new example opens with a line
# of this table, gets a row, or is named in NO_FILE.
class DesignTally(Form):
    tally: Tally


EXAMPLES = (
    ("asks:", Asks),
    ('read: "3f9c..."', Answers),
    ("form: 2", Brief),
    ("coverage:                  #", SourceMap),
    ("id: granicus-334", BattlePlan),
    ("extent:", Design),
    ("tally:\n", DesignTally),  # a part of `map-design.yaml`
    ("lines:", Rough),
    ("people:", Names),
    ("claims:", Claims),
    ("# map.yaml", PlanMap),
    ("# text.yaml", PlanText),
    ("# battles.yaml", Battles),
    ("- id: the-danube", PageList),
    # a part of `rulings.yaml`: each of its parts may stand alone
    ("coverage:", Rulings),
    ("against-the-brief:", Rulings),
    ("battles:", Rulings),
    ("thin-claims:", Rulings),
    ("brief:\n", Rulings),
    ("page-lists:", Rulings),
)
NO_FILE = (
    "failures:",  # a round of a review, which Winslow reads
    'brief: "<the value of `brief` in the context>"',  # `built-from.yaml`, which story.pagelists reads
)
TASK_FILES = sorted(
    [file for name in ("outline", "pre_plan", "plan") for file in (ROOT / "workflows" / name).rglob("*.md")]
    + [ROOT / "agents" / "making.md"]
)


def examples(file):
    """The fenced YAML blocks of a markdown file, each without the indent of its fence."""
    for indent, block in re.findall(r"^( *)```yaml\n(.*?)^\1```", file.read_text(), re.MULTILINE | re.DOTALL):
        yield "\n".join(line[len(indent) :] for line in block.splitlines()) + "\n"


def test_each_yaml_example_of_a_task_file_passes_the_model_of_its_file():
    seen = set()
    for file in TASK_FILES:
        for block in examples(file):
            if block.startswith(NO_FILE):
                continue
            opener, kind = next(((start, kind) for start, kind in EXAMPLES if block.startswith(start)), (None, None))
            assert kind, f"{file.relative_to(ROOT)}: an example of no file this test knows: {block.splitlines()[0]}"
            found = read_text(kind, block, kind.__name__)
            assert not found.faults, (str(file.relative_to(ROOT)), [fault.line for fault in found.faults])
            seen.add(opener)
    assert seen == {start for start, _ in EXAMPLES}, "a row of EXAMPLES that no task file opens a block with"
