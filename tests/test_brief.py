"""The time order of the sections of a brief. The rule O9 of story/rules/outline.py holds it, for a brief of the new
form: `Brief.lacks()`, which the build of a story of the old form calls, says nothing of the dates."""

import pytest
import yaml

from story import rules
from story.brief import Brief
from story.forms.base import read
from story.forms.brief import Brief as Form


def brief(folder, *spans):
    """A story with a brief of one section for each pair of `first` and `last`."""
    sections = [
        {
            "number": f"{n:02}0",
            "id": f"part-{n}",
            "years": "1914",
            "pages": 4,
            "battles": [],
            **span,
        }
        for n, span in enumerate(({"first": first, "last": last} for first, last in spans), 1)
    ]
    plan = folder / ".plan"
    plan.mkdir()
    (plan / "brief.yaml").write_text(yaml.safe_dump({"form": 2, "max_pages": 45, "sections": sections}))
    (plan / "brief.md").write_text("".join(f"### {s['number']} {s['id']}, 1914\n\n" for s in sections))
    return Brief(folder)


def dated(folder, *spans):
    """What the validation of the brief says of the dates of its sections."""
    brief(folder, *spans)
    return [fault.line for fault in rules.run("brief", folder).faults if fault.rule == "O9"]


def test_sections_that_run_in_time_order_lack_nothing(tmp_path):
    assert dated(tmp_path, ("1914-08-17", "1914-08-26"), ("1914-08-27", "1914-09-13"), ("1914-10", "1914-12")) == []


def test_a_section_that_starts_before_the_last_page_of_the_one_ahead_is_refused(tmp_path):
    """East Prussia to 16 September, then Galicia from 23 August."""
    assert dated(tmp_path, ("1914-08-17", "1914-09-16"), ("1914-08-23", "1914-09-11")) == [
        "brief.yaml: a day that is not before 1914-09-16, the day of the `last` of the section 010, and it has "
        "1914-08-23, for the `first` of the section 020"
    ]


@pytest.mark.parametrize("first, last", [("1914-09", "1914-09-12"), ("1914", "1914-03"), ("-0334", "-0334-03")])
def test_a_month_counts_as_its_first_day_as_in_the_build(tmp_path, first, last):
    assert len(dated(tmp_path, (last, last), (first, last))) == 1
    (tmp_path / "on").mkdir()
    assert dated(tmp_path / "on", (first, first), (last, last)) == []


def test_years_before_christ_run_backwards(tmp_path):
    assert dated(tmp_path, ("-0335", "-0334"), ("-0334", "-0331")) == []
    (tmp_path / "back").mkdir()
    assert dated(tmp_path / "back", ("-0334", "-0331"), ("-0335", "-0334")) != []


@pytest.mark.parametrize(
    "first, last, said",
    [
        (None, "1914-08", "`first`"),
        ("1914-08", None, "`last`"),
        ("August 1914", "1914-09", "`first` as a year, a year and a month, or a full date, and it has August 1914"),
    ],
)
def test_a_section_without_its_two_dates_is_refused(tmp_path, first, last, said):
    span = {key: value for key, value in (("first", first), ("last", last)) if value}
    brief(tmp_path, ("1914", "1914"))
    file = tmp_path / ".plan" / "brief.yaml"
    data = yaml.safe_load(file.read_text())
    data["sections"][0] = {**{k: v for k, v in data["sections"][0].items() if k not in ("first", "last")}, **span}
    file.write_text(yaml.safe_dump(data))
    lines = [fault.line for fault in read(Form, file, "brief.yaml").faults if fault.rule == "O9"]
    assert lines == [f"brief.yaml: {said} for the section 010"]


def test_a_section_that_ends_before_it_starts_is_refused(tmp_path):
    assert dated(tmp_path, ("1914-09", "1914-08")) == [
        "brief.yaml: a day that is not before 1914-09, the day of the `first` of the section 010, and it has 1914-08, "
        "for the `last` of the section 010"
    ]


@pytest.mark.parametrize(
    "spans", [[(None, None)], [("1914-09", "1914-08")], [("1914-08", "1914-09"), ("1914", "1914")]]
)
def test_the_check_the_old_build_calls_says_nothing_of_the_dates(tmp_path, spans):
    """A story of the old form has no `first` and `last`, and its brief lacks nothing for that."""
    assert brief(tmp_path, *spans).lacks() == []


def test_a_slice_gives_every_number_in_quotes(tmp_path):
    """PyYAML leaves `080` and `090` bare, since it reads them as no number, and the book's js-yaml reads them as 80
    and 90: eight stories had a section whose number was a number in the book and a text in the checks."""
    spans = [(f"1914-{month:02}-01", f"1914-{month:02}-20") for month in range(1, 10)]
    story = brief(tmp_path, *spans)
    story.write()
    for number in story.numbers:
        text = (story.folder / f"{number}.yaml").read_text()
        assert f"number: '{number}'\n" in text
        assert yaml.safe_load(text)["number"] == number
    assert not story.stale()
