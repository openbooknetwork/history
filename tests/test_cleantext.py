"""A glossary link is no part of a text's work: the fingerprint, the snapshot and the checks read the word alone."""

import json

import pytest

from story import changes, cleantext, reviews

PLAIN = "The Romans fit their ships with the corvus, a bridge 11 metres long. They sail to [Lipara](@lipara).\n"
BOUND = PLAIN.replace("the corvus", "the [corvus](#corvus)")


@pytest.fixture
def snapshots(tmp_path, monkeypatch):
    monkeypatch.setattr(changes, "SNAPSHOTS", tmp_path / "snapshots")
    return tmp_path


def test_a_bound_word_is_read_as_the_word_and_a_marker_link_stays():
    assert cleantext.clean(BOUND) == PLAIN
    assert cleantext.clean(PLAIN) == PLAIN


def test_binding_a_word_keeps_the_fingerprint_of_a_text(snapshots):
    text = snapshots / "en.md"
    text.write_text(PLAIN)
    before = reviews.digest({"sources": ["Polybius"]}, [text])
    text.write_text(BOUND)
    assert reviews.digest({"sources": ["Polybius"]}, [text]) == before
    text.write_text(PLAIN.replace("11 metres", "12 metres"))
    assert reviews.digest({"sources": ["Polybius"]}, [text]) != before


def test_binding_a_word_keeps_the_fingerprint_of_a_folder(snapshots):
    folder = snapshots / "phase"
    (folder / "text").mkdir(parents=True)
    (folder / "page.yaml").write_text("id: phase\n")
    (folder / "text" / "en.md").write_text(PLAIN)
    before = reviews.digest({}, [folder])
    (folder / "text" / "en.md").write_text(BOUND)
    assert reviews.digest({}, [folder]) == before


def test_a_snapshot_holds_the_text_without_its_bindings(snapshots):
    text = snapshots / "en.md"
    text.write_text(BOUND)
    value = reviews.digest({}, [text])
    saved = json.loads((changes.SNAPSHOTS / f"{value}.json").read_text())
    assert PLAIN in saved.values() and BOUND not in saved.values()


def test_a_path_that_binds_nothing_is_given_as_it_is(snapshots):
    text = snapshots / "en.md"
    text.write_text(PLAIN)
    with cleantext.clean_paths([text, snapshots / "missing.md"]) as paths:
        assert paths == [text, snapshots / "missing.md"]
