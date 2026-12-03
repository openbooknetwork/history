"""The replay of a build's review files (story.tools.replay_wakes): a small folder of rounds, then the two live
builds the spec measured, keep-or-undo-spec.md, read from the main checkout where it is there. The spec counted
three files whose `after` is their `fingerprint` as changes, which Winslow ignores; the numbers here leave them out
and count the missing snapshot it skipped."""

import json
from pathlib import Path

import pytest
import yaml

from story import changes
from story.tools import replay_wakes

TEXT = "In 1181 Kiyomori dies in Kyoto."
TYPES = {"check-texts": frozenset({"fact"}), "review-texts": frozenset({"fact", "wording"}), "audit-maps": None}


def write(folder, reviewer, number, **fields):
    path = folder / reviewer / f"review-{number}" / "write-texts-1.yaml"
    path.parent.mkdir(parents=True)
    path.write_text(yaml.safe_dump({"failures": [], "actioned": False, **fields}))


@pytest.fixture
def folder(tmp_path, monkeypatch):
    monkeypatch.setattr(changes, "SNAPSHOTS", tmp_path / "snapshots")
    changes.SNAPSHOTS.mkdir()
    named = TEXT.replace("Kyoto", "Kyoto, beside Shigehira")
    texts = {"a": TEXT, "b": named, "c": named.replace("dies in", "dies at")}
    for name, text in texts.items():
        (changes.SNAPSHOTS / f"{name}.json").write_text(json.dumps({"text/en.md": text}))
    reviews = tmp_path / "build-x"
    write(reviews, "check-texts-1", 1, fingerprint="a")
    write(reviews, "audit-maps-1", 1, fingerprint="a")
    write(reviews, "review-texts-1", 1, fingerprint="a", changes=["wording"], after="b")  # a name added: refused
    write(reviews, "review-texts-1", 2, fingerprint="b", changes=["fact"], after="c")     # accepted, more than needed
    write(reviews, "review-texts-1", 3, fingerprint="c", changes=["wording"], after="gone")  # no snapshot
    return reviews


def test_counts_the_wakes_now_and_with_computed_types(folder):
    counts = replay_wakes.replay(folder, TYPES)
    # round 1, wording that adds a name: refused, all three; recorded [fact]: the fact checker and the map auditor
    # round 2, [fact] for a wording: the same two; recorded [wording]: the map auditor alone, with no content types
    # round 3, no snapshot: refused, all three; recorded [fact, wording], the declared set: the two others
    assert counts == {"recorded": 3, "refused": 2, "two authors": 0,
                      "wakes now": 3 + 2 + 3, "wakes computed": 2 + 1 + 2}


def test_two_authors_from_one_fingerprint_stay_refused_and_no_change_is_none(folder):
    write(folder, "check-texts-1", 2, fingerprint="a", changes=["fact"], after="b")
    write(folder, "audit-maps-1", 2, fingerprint="c", changes=["layout"], after="c")   # no change: Winslow ignores it
    counts = replay_wakes.replay(folder, TYPES)
    assert counts["recorded"] == 4 and counts["two authors"] == 2 and counts["refused"] == 3
    assert counts["wakes now"] == 3 + 3 + 2 + 3 and counts["wakes computed"] == 3 + 3 + 1 + 2


LIVE = Path("/Users/can/code/openbooknetwork/history/.winslow/local")
MEASURED = {"build-genpei-war-ff5b6496": (29, 11, 0, 93, 80),
            "build-expedition-of-the-thousand-3ef5e78b": (13, 6, 0, 35, 23)}


@pytest.mark.skipif(not all((LIVE / "reviews" / w).is_dir() for w in MEASURED), reason="no live review folders")
def test_reproduces_the_measure_of_the_spec(monkeypatch):
    # the files as they stood when the spec measured them: the runs have written more since
    monkeypatch.setattr(changes, "SNAPSHOTS", LIVE / "snapshots")
    until = replay_wakes.datetime.fromisoformat("2026-12-03T16:54").timestamp()
    for workflow, measured in MEASURED.items():
        c = replay_wakes.replay(LIVE / "reviews" / workflow, replay_wakes.content_types(), until)
        assert (c["recorded"], c["refused"], c["two authors"], c["wakes now"], c["wakes computed"]) == measured
