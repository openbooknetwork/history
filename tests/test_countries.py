"""The tool that lists the countries of the atlas in a box: story/tools/countries.py. Each box here is one where a
plain reading of the atlas differs from the engine's, by a box the design's review found."""

from pathlib import Path

import pytest

from story import atlas
from story.rules import plan as plan_rules
from story.tools import countries

pytestmark = pytest.mark.skipif(atlas.ask() is None, reason="the map engine does not list its countries")


def names(*box):
    within, near = countries.inside(*box)
    return [name for name, _ in within], [name for name, _ in near]


def test_every_piece_of_an_island_is_listed():
    within, near = names(25, 12, 60, 45)
    assert {"Cyprus", "N. Cyprus", "Cyprus U.N. Buffer Zone", "Akrotiri", "Dhekelia"} <= set(within)
    assert len(within) == 37 and within == sorted(within)
    # a country the engine still draws for this frame, since it lies within its margin, is told apart
    assert "Hungary" in near and "Hungary" not in within


@pytest.mark.parametrize("box, absent", [
    ((-10, 64, 5, 66), "Russia"), ((-30, 60, -10, 70), "Russia"), ((-150, 62, -140, 70), "Russia"),
    ((0, -20, 20, -12), "Fiji"), ((-80, -18, -60, -15), "Fiji"),
])
def test_a_country_that_crosses_the_180th_meridian_has_no_ground_between(box, absent):
    """Its ring jumps from 180 to -180: read as it is written, it runs round the world through the Atlantic."""
    within, near = names(*box)
    assert absent not in within and absent not in near


def test_russia_stands_on_both_sides_of_the_180th_meridian():
    assert "Russia" in names(170, 60, 180, 70)[0] and "Russia" in names(-180, 62, -170, 70)[0]


def test_the_ground_the_engine_joins_to_a_neighbour_is_that_neighbours():
    """The cosmodrome is a hole in Kazakhstan in the atlas, and no country to the engine."""
    assert names(63.2, 45.8, 63.5, 46.0)[0] == ["Kazakhstan"]
    assert all("Baikonur" not in group for group in names(50, 40, 80, 55))


# harita 0.20.1 mends this: the mark goes once that patch is installed
@pytest.mark.xfail(strict=True, reason="harita 0.20.0, countriesIn of src/world.mjs, leaves out a country whose "
                   "ground in the box measures 0 km2, and the atlas draws the Vatican as a line: a fault of the "
                   "engine, which the tool listed while it measured the atlas itself")
def test_a_country_drawn_without_area_is_found():
    assert "Vatican" in names(12.3, 41.8, 12.6, 42.0)[0]


def test_every_name_it_prints_is_a_name_the_check_takes():
    known = atlas.countries("the atlas of these tests").names
    within, near = names(-20, 30, 60, 72)
    assert within and set(within) | set(near) <= known


def test_what_it_prints(capsys):
    assert countries.main(["63.2,45.8,63.5,46.0"]) == 0
    out = capsys.readouterr().out.splitlines()
    assert out[0] == "with ground in 63.2,45.8,63.5,46.0, by the names `land` and `countries` take: 1"
    assert out[1].split() == ['"Kazakhstan"', "516", "km2"] and out[-1] == 'countries: ["Kazakhstan"]'
    assert out[2] == "with ground only in the margin the engine keeps round it: 3"
    assert countries.main(["-140,-50,-130,-45"]) == 0
    assert capsys.readouterr().out.splitlines() == [
        "with ground in -140,-50,-130,-45, by the names `land` and `countries` take: 0", "  none", "countries: []"]


def test_ground_under_a_km2_is_not_printed_as_none(capsys):
    countries.main(["12.5,41.9,12.505,41.905"])
    assert ['"Italy"', "<1", "km2"] in [line.split() for line in capsys.readouterr().out.splitlines()]


@pytest.mark.parametrize("argv", [
    [], ["1,2,3"], ["10,50,5,60"], ["a,b,c,d"], ["1,2,3,4", "more"], ["200,0,210,50"], ["0,0,10,95"]])
def test_a_box_that_does_not_read_gets_the_line_of_use(argv, capsys):
    assert countries.main(argv) == 2 and capsys.readouterr().err.startswith("usage: ")


def test_without_the_engine_it_names_the_install(monkeypatch, tmp_path, capsys):
    monkeypatch.setattr(atlas, "HARITA", tmp_path / "none")
    assert countries.main(["1,2,3,4"]) == 1 and "`npm ci` installs it" in capsys.readouterr().err


def test_it_keeps_no_copy_of_the_engines_code():
    """The join, the ring past the 180th meridian and the margin are the engine's: the tool asks, and measures
    nothing itself."""
    text = Path(countries.__file__).read_text()
    assert "shapely" not in text and "unwrap" not in text and "MARGIN" not in text


def test_the_check_names_this_tool_as_it_is_run():
    assert "python -m story.tools.countries <west,south,east,north>" in plan_rules.LISTED
    assert "python -m story.tools.countries <west,south,east,north>" in countries.USE
