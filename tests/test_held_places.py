"""H3 of story/rules/build.py, the validation `held-places`: each drawn marker lies in the land its page shows of its
`holder`. Germany lies west of the meridian 20 and Russia east of it, drawn here as squares, and Germany's family has
the lower priority number, so its zone shows over Russia's."""

import json
import math

import pytest

from story import rules
from tests.new_form_story import build, dump, fresh

GERMANY, RUSSIA = (19.0, 53.0, 20.0, 54.5), (20.0, 53.0, 21.0, 54.5)
LAT = 53.5
KM = 1 / (111.32 * math.cos(math.radians(LAT)))  # the degrees of longitude in a km there
MAP = ".plan/020-the-battle/map.yaml"
PAGE = "pages/020-the-battle/010-tannenberg"


def ring(west, south, east, north):
    return [[west, south], [east, south], [east, north], [west, north], [west, south]]


def zone(family, *rings):
    """A zone's file: a polygon with its first ring as the land and the others as holes."""
    shape = {"type": "Polygon", "coordinates": rings}
    return json.dumps({"type": "Feature", "properties": {"family": family}, "geometry": shape})


def folders(pages):
    """The page folder of each page that is no phase page, by the page's id, as a cartographer numbers them."""
    return {page["id"]: f"{number:02}0-{page['id']}" for number, page in enumerate(pages, 1) if "phase_of" not in page}


def drawn(files, point=(19.5, LAT), holder="germany", zones=(GERMANY, RUSSIA)):
    """The story with its maps drawn: a page file for each page that is no phase page, the two zones, and the marker
    `allenstein` at a point. The marker `tannenberg` has nobody as its holder."""
    for section in ("010-the-march", "020-the-battle"):
        for name in folders(files[f".plan/{section}/pages.yaml"]).values():
            files[f"pages/{section}/{name}/page.yaml"] = {"title": name}
    for name, box in zip(("germany-1914", "russia-1914"), zones):
        files[f"shared/zones/{name}.geojson"] = zone(name.split("-")[0], ring(*box))
    files["shared/markers.yaml"] = {"allenstein": {"lnglat": list(point), "label": "Allenstein"}}
    markers = files[MAP]["tannenberg"]["markers"]
    markers["tannenberg"]["holder"], markers["allenstein"]["holder"] = "none", holder


def story(tmp_path, *changes, **more):
    """The drawn story, after more changes."""

    def change(files):
        drawn(files, **more)
        for one in changes:
            one(files)

    return build(tmp_path, change)


def found(folder):
    answer = rules.run("held-places", folder)
    assert answer.unwritten is None and {fault.rule for fault in answer.faults} <= {"H3"}, answer
    return answer.lines


def line(point, holder, lies):
    return (
        f"shared/zones: the point {point[0]}, {point[1]} of the marker `allenstein` in land of `{holder}`, its "
        f"`holder`, and it lies in {lies}, for the page `tannenberg`"
    )


def test_a_place_in_its_holders_land_gives_no_line(tmp_path):
    assert found(story(tmp_path)) == []


def test_a_place_in_another_zone_is_a_line_that_may_be_asked_of_the_overseer(tmp_path):
    folder = story(tmp_path, holder="russia")
    (fault,) = rules.run("held-places", folder).faults
    assert fault.line == line((19.5, LAT), "russia", f"`germany-1914`, {0.5 / KM:.1f} km from that land")
    assert (fault.rule, fault.ask, fault.key) == ("H3", "overseer", "H3 allenstein tannenberg russia")


@pytest.mark.parametrize("km, lines", [(0.4, 0), (0.6, 1)])
def test_a_place_on_the_border_is_spared(tmp_path, km, lines):
    assert len(found(story(tmp_path, holder="russia", point=(20 - km * KM, LAT)))) == lines


@pytest.mark.parametrize("word", ["contested", "none", None])
def test_a_marker_that_names_no_family_is_not_judged(tmp_path, word):
    """`none` is a ship on sea that a zone runs over, and no holder a story planned before the word."""

    def given(files):
        marker = files[MAP]["tannenberg"]["markers"]["allenstein"]
        if word is None:
            del marker["holder"]

    assert found(story(tmp_path, given, holder=word)) == []


def test_a_place_on_no_zone_is_silent(tmp_path):
    assert found(story(tmp_path, holder="russia", point=(22.0, LAT))) == []


def test_the_holders_zone_under_another_is_still_a_fault(tmp_path):
    """The holder's zone is drawn whole and runs on under the one that shows: the reader sees the other's land. A test
    of "inside a zone of the holder" would pass it."""
    under = (19.0, 53.0, 21.0, 54.5)
    near = (20 - 0.9 * KM, LAT)
    assert found(story(tmp_path, holder="russia", point=near, zones=(GERMANY, under))) == [
        line(near, "russia", "`germany-1914`, 0.9 km from that land")
    ]


def test_a_zone_wholly_under_others_shows_no_land(tmp_path):
    lines = found(story(tmp_path, holder="russia", zones=(GERMANY, (19.2, 53.2, 19.8, 54.2))))
    assert lines == [line((19.5, LAT), "russia", "`germany-1914`, and the page shows no land of that family")]


def test_a_port_in_the_wrong_zone_is_a_fault_beside_the_coast(tmp_path):
    """The coast is an edge of the zone too, 0.1 km away, and the holder's land is far."""
    port = (19 + 0.1 * KM, LAT)
    assert len(found(story(tmp_path, holder="russia", point=port))) == 1


def test_a_hole_of_a_zone_is_not_its_land(tmp_path):
    """A town of Russia in a hole of Germany's zone, where Russia's runs on below: the place shows as Russia's."""
    hole = ring(19.4, 53.4, 19.6, 53.6)

    def holed(files):
        files["shared/zones/germany-1914.geojson"] = zone("germany", ring(*GERMANY), hole)

    under = (GERMANY, (19.0, 53.0, 21.0, 54.5))
    assert found(story(tmp_path / "a", holed, holder="russia", zones=under)) == []
    assert len(found(story(tmp_path / "b", holed, holder="germany", zones=under))) == 1


def test_a_zone_through_zones_yaml_is_read(tmp_path):
    def entry(files):
        files["shared/zones/the-west.geojson"] = files.pop("shared/zones/germany-1914.geojson")
        files["shared/zones.yaml"] = {"germany-1914": {"zone": "the-west", "name": "Germany", "family": "germany"}}

    assert len(found(story(tmp_path, entry, holder="russia"))) == 1


def test_a_zone_added_by_rule_is_the_pages_whatever_the_order(tmp_path):
    """The zones a page shows are the plan's and those `build` added, and the one on top is told by its family's
    number, not by its place in the list."""

    def added(files):
        files[MAP]["tannenberg"]["zones"] = ["russia-1914"]
        files[".plan/zone-patches.yaml"] = {"tannenberg": {"zones": ["germany-1914"]}}

    (said,) = found(story(tmp_path, added, holder="russia", zones=(GERMANY, (19.0, 53.0, 21.0, 54.5))))
    assert "it lies in `germany-1914`" in said


def test_a_page_with_a_rough_shape_alone_is_silent(tmp_path):
    """The rough shape is a guess of the plan, and nothing a reader sees."""
    folder = story(tmp_path, lambda files: files.pop("shared/zones/russia-1914.geojson"), holder="russia")
    assert "russia-1914" in fresh()[".plan/rough-zones.yaml"]["zones"] and found(folder) == []


def test_nothing_is_said_until_the_last_page_is_drawn(tmp_path):
    """The map keeper is asked once, for all lines: a section still at work has no maps. A phase page is none of the
    cartographer's, and is not waited for."""
    folder = story(tmp_path, holder="russia")
    last = folder / "pages/020-the-battle/050-the-end/page.yaml"
    kept = last.read_text()
    last.unlink()
    answer = rules.run("held-places", folder)
    assert answer.faults == () and answer.unwritten == "pages/020-the-battle/050-the-end/page.yaml"
    last.parent.rmdir()
    assert rules.run("held-places", folder).unwritten == "pages/020-/the-end/page.yaml"
    last.parent.mkdir()
    last.write_text(kept)
    assert len(found(folder)) == 1


def test_a_changed_point_is_judged_anew(tmp_path):
    """A page's own markers come first, then the shared ones, and a marker with no point yet is silent."""
    folder = story(tmp_path, holder="russia")
    shared, own = folder / "shared/markers.yaml", folder / PAGE / "markers.yaml"
    assert len(found(folder)) == 1
    shared.write_text(dump({"allenstein": {"lnglat": [20.5, LAT]}}))
    assert found(folder) == []
    own.write_text(dump({"allenstein": {"lnglat": [19.5, LAT]}}))
    assert len(found(folder)) == 1
    own.unlink()
    shared.write_text(dump({"allenstein": {"label": "Allenstein"}}))
    assert found(folder) == []


def named(files, family="germany"):
    """The family's zones are a name over the land of others, and hold none."""
    families = files[".plan/map-design.yaml"]["families"]
    next(one for one in families if one["id"] == family)["holds_land"] = False


def test_a_zone_that_is_a_name_alone_hides_no_land(tmp_path):
    """Germany's zone lies on top of Russia's, which runs on below: the place is Russia's."""
    under = (GERMANY, (19.0, 53.0, 21.0, 54.5))
    assert len(found(story(tmp_path / "a", holder="russia", zones=under))) == 1
    assert found(story(tmp_path / "b", named, holder="russia", zones=under)) == []


def test_a_name_alone_holds_no_marker(tmp_path):
    """A marker may not take the name for its holder: the land below is what shows."""
    under = (GERMANY, (19.0, 53.0, 21.0, 54.5))
    (said,) = found(story(tmp_path / "a", named, holder="germany", zones=under))
    assert said == line((19.5, LAT), "germany", "`russia-1914`, and the page shows no land of that family")


def test_a_family_marked_as_holding_land_is_judged(tmp_path):
    def holds(files):
        named(files)
        files[".plan/map-design.yaml"]["families"][0]["holds_land"] = True
        files[".plan/map-design.yaml"]["families"][1]["holds_land"] = True

    assert len(found(story(tmp_path, holds, holder="russia", zones=(GERMANY, (19.0, 53.0, 21.0, 54.5))))) == 1
