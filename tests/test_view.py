"""The map maths of view.py: a point beyond a web map's edge is drawn on the edge, and a point that is no place on
Earth raises OffMap with a message that says what is wrong, which the checks report in place of a crash."""

import math

import pytest

from story.validators.view import EDGE, OffMap, merc


def test_a_point_on_the_map():
    x, y = merc([0, 0])
    assert x == 0 and y == pytest.approx(0, abs=1e-12)


def test_beyond_the_edge_is_drawn_on_the_edge():
    assert merc([10, 89.9]) == merc([10, EDGE])
    assert merc([10, -90]) == merc([10, -EDGE])


@pytest.mark.parametrize("point", [[45, 95], [10, -91], [181, 0], [-200, 10], [math.nan, 0], [0, math.inf]])
def test_no_place_on_earth(point):
    with pytest.raises(OffMap, match="no place on Earth.*lng and lat swapped"):
        merc(point)
