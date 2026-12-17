"""The form of a page list, which the first planning step reads."""

import pytest

from story.pagelists import PageList

PAGE = {"id": "artois", "title": "T", "date": "May 1915", "when": "1915-05", "tells": "T.", "markers": []}


@pytest.mark.parametrize("count, refused", [(0, False), (1, False), (2, True)])
def test_a_page_holds_one_battle_at_most(count, refused):
    battles = [{"id": f"battle-{n}-1915", "phases": "false"} for n in range(count)]
    lacks = PageList.page_lacks(None, {**PAGE, "battles": battles})
    assert lacks == (["one battle at most in `battles`, two battles get two pages"] if refused else [])
