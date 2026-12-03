"""The types of a change of a producer's work, read from two snapshots (story.changes)."""

import importlib
import json
from types import SimpleNamespace

import pytest
import yaml
from winslow.review import ReviewFolder

from story import changes, fingerprint, reviews
from story.constraints import TypesComputed
from story.disk import ROOT

MARKERS = """heian-kyo-1181:
  lnglat: [135.76, 35.01]
  icon: landmark
  color: taira
  label: "Kyoto"
  note: "Kiyomori dies, March 1181; then the famine strikes"
"""
PAGE = """title: "The Death of Kiyomori"
date: "1181 – 1182"
bbox: [134.8, 34.3, 140.4, 38.3]
zones: [taira-1181, kamakura-1180]
emblem:
  units:
    - {side: taira, at: [130.97, 33.96], width: 1200, rows: 3, name: 'Taira van, 500 ships in the Heike'}
"""
ROUTE = json.dumps({"type": "Feature", "properties": {"name": "Yukiie flees to the Yahagi, 1181", "style": "solid"},
                    "geometry": {"type": "LineString", "coordinates": [[136.68, 35.34], [137.14, 34.95]]}})
TEXT = "In 1181 [[Kiyomori]] dies in Kyoto. The Taira do not give up the capital."


def snapshot(**files):
    return {"part": "{}", "markers.yaml": MARKERS, "page.yaml": PAGE, "route.geojson": ROUTE, "text/en.md": TEXT,
            **files}


def kinds(after, **before):
    return {kind for kind, _ in changes.types_of(snapshot(**before), snapshot(**after))}


@pytest.mark.parametrize("name, new, expected", [
    ("text/en.md", TEXT.replace("dies in", "dies at"), {"wording"}),
    ("text/en.md", TEXT.replace("1181", "1182"), {"fact"}),
    ("text/en.md", TEXT.replace("do not give", "give"), {"fact"}),
    ("markers.yaml", MARKERS.replace("then the famine strikes", "the famine follows"), {"wording"}),
    ("markers.yaml", MARKERS.replace("March 1181", "April 1181"), {"fact"}),
    ("markers.yaml", MARKERS.replace('"Kyoto"', '"Fukuhara"'), {"fact"}),
    ("markers.yaml", MARKERS.replace("135.76", "135.78"), {"geometry"}),
    ("markers.yaml", MARKERS.replace("landmark", "flag"), {"layout"}),
    ("markers.yaml", MARKERS.replace("color: taira", "color: minamoto"), {"fact"}),
    ("page.yaml", PAGE.replace("134.8", "134.5"), {"layout"}),
    ("page.yaml", PAGE.replace("kamakura-1180]", "kamakura-1180, yoshinaka-1180]"), {"fact"}),
    ("page.yaml", PAGE.replace("width: 1200", "width: 900"), {"geometry"}),
    ("page.yaml", PAGE.replace("rows: 3", "rows: 2"), {"layout"}),
    ("page.yaml", PAGE.replace("500 ships", "300 ships"), {"fact"}),
    ("page.yaml", PAGE.replace("Taira van,", "The Taira van,"), {"wording"}),
    ("route.geojson", ROUTE.replace("137.14", "137.10"), {"geometry"}),
    ("route.geojson", ROUTE.replace("solid", "dashed"), {"layout"}),
    ("route.geojson", ROUTE.replace("flees to", "runs to"), {"wording"}),
])
def test_each_field_has_its_type(name, new, expected):
    assert kinds({name: new}) == expected


def test_a_generator_script_alone_changes_nothing():
    assert kinds({"pages030.mjs": "b"}, **{"pages030.mjs": "a"}) == set()


def test_a_file_added_or_removed_is_a_fact():
    assert kinds({"extra.yaml": "a: 1"}) == {"fact"}


def test_accepts_a_change_only_of_its_named_types(tmp_path, monkeypatch):
    monkeypatch.setattr(changes, "SNAPSHOTS", tmp_path)
    before, after = snapshot(), snapshot(**{"markers.yaml": MARKERS.replace("135.76", "135.78"),
                                            "text/en.md": TEXT.replace("dies in", "dies at")})
    for name, data in (("a", before), ("b", after)):
        (tmp_path / f"{name}.json").write_text(json.dumps(data))
    every = changes.ALL
    assert changes.accepts(["geometry", "wording"], "a", "b", every)
    assert changes.accepts(["geometry", "fact"], "a", "b", every)       # a fact may reword
    assert not changes.accepts(["wording"], "a", "b", every)
    assert not changes.accepts(["geometry"], "a", "b", every)
    assert not changes.accepts(["wording"], "a", "missing", every)      # no snapshot records every type
    assert changes.accepts(every, "a", "missing", every)


@pytest.mark.parametrize("computed, expected", [
    ({"geometry"}, {"geometry"}),                          # a subset: as computed
    ({"fact", "geometry"}, {"fact", "geometry"}),
    (set(), {"fact", "geometry"}),                         # no type, such as a script's: the declared set
    ({"layout"}, {"fact", "geometry"}),                    # a type the producer does not declare
    ({"fact", "layout"}, {"fact", "geometry"}),            # mixed
    (None, {"fact", "geometry"}),                          # a missing snapshot
])
def test_a_change_records_its_computed_types_or_else_the_declared_set(computed, expected):
    assert changes.recorded(computed, ("fact", "geometry")) == expected


def test_every_producer_declares_types():
    from winslow import Producer

    found = {}
    for file in sorted((ROOT / "workflows" / "build" / "tasks").glob("*/tasks.py")):
        module = importlib.import_module(f"workflows.build.tasks.{file.parent.name}.tasks")
        found |= {v.get_name(): v.get_content_types() for v in vars(module).values()
                  if isinstance(v, type) and issubclass(v, Producer) and v.__module__ == module.__name__}
    assert found and all(found.values())
    assert found == {name: frozenset(types) for name, types in changes.DECLARED.items()}


# The types a reviewer copies: story.fingerprint --since computes them, and TypesComputed holds the file to them.
NAMED = TEXT.replace("dies in Kyoto", "dies in Kyoto, mourned by Tomomori's brother Shigehira")


@pytest.fixture
def snapshots(tmp_path, monkeypatch):
    """Saves the snapshots `a` (the text), `b` (a name added) and `c` (a word changed)."""
    folder = tmp_path / "snapshots"
    folder.mkdir()
    monkeypatch.setattr(changes, "SNAPSHOTS", folder)
    for name, text in (("a", TEXT), ("b", NAMED), ("c", TEXT.replace("dies in", "dies at"))):
        (folder / f"{name}.json").write_text(json.dumps(snapshot(**{"text/en.md": text})))
    return folder


def test_since_prints_after_and_the_recorded_types(snapshots, monkeypatch, capsys):
    texts = changes.DECLARED["write-texts"]
    assert fingerprint.since("a", "b", texts) == 'after: "b"\nchanges: [fact]'
    assert fingerprint.since("a", "c", texts) == 'after: "c"\nchanges: [wording]'
    assert fingerprint.since("a", "c", ("fact", "geometry")) == 'after: "c"\nchanges: [fact, geometry]'
    assert fingerprint.since("missing", "a", texts) == 'after: "a"\nchanges: [fact, wording]'
    assert fingerprint.since("a", "a", texts).startswith("no change")
    monkeypatch.setattr(fingerprint, "fingerprint", lambda *args: "b")
    fingerprint.main(["genpei-war", "texts", "030", "--since", "a"])
    assert capsys.readouterr().out == 'after: "b"\nchanges: [fact]\n'
    fingerprint.main(["genpei-war", "texts", "030"])
    assert capsys.readouterr().out == "b\n"


class Signal(Exception):
    pass


class FakeReviewer:
    """A reviewer with one producer, `write-texts-1`, and a folder of rounds."""

    def __init__(self, folder):
        self.review_folder = ReviewFolder(folder)

    def require_action(self, message, context=None):
        raise Signal(message, context)


def round_file(folder, number, **fields):
    path = folder / f"review-{number}" / "write-texts-1.yaml"
    path.parent.mkdir(parents=True)
    path.write_text(yaml.safe_dump({"failures": [], "actioned": False, **fields}))
    return path


@pytest.fixture
def reviewer(tmp_path, monkeypatch, snapshots):
    producer = SimpleNamespace(identity_key="write-texts-1", get_content_types=lambda: frozenset({"fact", "wording"}),
                               review_fingerprint=lambda: "b")
    monkeypatch.setattr(reviews, "reviewed", lambda _: [producer])
    return FakeReviewer(tmp_path / "check-texts-1")


def check(reviewer):
    return TypesComputed(None)(reviewer)


def test_a_change_named_wording_that_alters_a_name_is_rejected(reviewer):
    path = round_file(reviewer.review_folder.path, 1, fingerprint="a", changes=["wording"], after="b")
    with pytest.raises(Signal) as signal:
        check(reviewer)
    assert signal.value.args[1] == {"retype": {str(path): 'after: "b"\nchanges: [fact]'}}


def test_the_computed_types_are_accepted(reviewer):
    round_file(reviewer.review_folder.path, 1, fingerprint="a", changes=["fact"], after="b")
    assert check(reviewer)
    assert reviews.wrong_changes(reviewer) == {}


def test_more_types_than_computed_are_rejected(reviewer):
    round_file(reviewer.review_folder.path, 1, fingerprint="a", changes=["fact", "wording"], after="c")
    with pytest.raises(Signal):
        check(reviewer)


def test_only_the_last_round_counts_and_a_file_with_no_change_passes(reviewer):
    round_file(reviewer.review_folder.path, 1, fingerprint="a", changes=["wording"], after="b")
    round_file(reviewer.review_folder.path, 2, fingerprint="b")
    assert check(reviewer)


def test_a_missing_snapshot_asks_for_the_declared_set(reviewer):
    path = round_file(reviewer.review_folder.path, 1, fingerprint="gone", changes=["wording"], after="b")
    assert reviews.wrong_changes(reviewer) == {str(path): 'after: "b"\nchanges: [fact, wording]'}
    path.write_text(path.read_text().replace("- wording", "- wording\n- fact"))
    assert check(reviewer)


def test_a_change_that_changed_nothing_asks_to_remove_both_lines(reviewer):
    round_file(reviewer.review_folder.path, 1, fingerprint="a", changes=["wording"], after="a")
    assert "remove the lines" in next(iter(reviews.wrong_changes(reviewer).values()))


def test_a_file_with_one_of_the_two_lines_gets_both(reviewer):
    path = round_file(reviewer.review_folder.path, 1, fingerprint="a", changes=["fact"])
    assert reviews.wrong_changes(reviewer) == {str(path): 'after: "b"\nchanges: [fact]'}   # the work now is "b"
    path.write_text(path.read_text().replace("changes:\n- fact\n", 'after: "b"\n'))
    assert reviews.wrong_changes(reviewer) == {str(path): 'after: "b"\nchanges: [fact]'}


def test_a_lone_after_with_no_change_is_removed(reviewer):
    round_file(reviewer.review_folder.path, 1, fingerprint="b", after="b")
    assert "remove the lines" in next(iter(reviews.wrong_changes(reviewer).values()))
