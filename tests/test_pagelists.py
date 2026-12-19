"""The form of a page list, which the first planning step reads."""

import pytest

from story.pagelists import PageList

PAGE = {"id": "artois", "title": "T", "date": "May 1915", "when": "1915-05", "tells": "T.", "markers": []}


@pytest.mark.parametrize("count, refused", [(0, False), (1, False), (2, True)])
def test_a_page_holds_one_battle_at_most(count, refused):
    battles = [{"id": f"battle-{n}-1915", "phases": "false"} for n in range(count)]
    lacks = PageList.page_lacks(None, {**PAGE, "battles": battles})
    assert lacks == (["one battle at most in `battles`, two battles get two pages"] if refused else [])


def test_a_page_may_have_its_until():
    """A part of the new form, which the form of today lets through; story/forms/pages.py holds its form."""
    assert PageList.page_lacks(None, {**PAGE, "battles": [], "until": "1915-06"}) == []
    assert PageList.page_lacks(None, {**PAGE, "battles": [], "till": "1915-06"}) == ["no part named till"]


def page_list(folder, entry, whens):
    """A page list of the section 020 with one page for each `when`, written from the brief's slice `s`."""
    pages = PageList(folder, {"number": "020", "id": "galicia", "pages": len(whens), **entry})
    pages.folder.mkdir(parents=True)
    lines = [
        f'- {{ id: page-{n}, title: T, date: D, when: "{when}", tells: T., markers: [], battles: [] }}'
        for n, when in enumerate(whens)
    ]
    pages.file.write_text("\n".join(lines) + "\n")
    pages.record.write_text("brief: s\n")
    return pages


@pytest.mark.parametrize("ends", [{}, {"first": "1914-08-26", "last": "1914-09"}])
def test_the_check_the_old_build_calls_holds_no_page_list_to_the_briefs_dates(tmp_path, ends):
    """Rule P6 of story/rules/pre_plan.py holds the two ends, for a story of the new form."""
    assert page_list(tmp_path, ends, ["1914-08-23", "1914-10-02"]).lacks("s") == []
