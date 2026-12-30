"""The proofs a reviewer reads (story/tools/proofs.py): each quote in its text, a part whole over as many calls."""

import pytest

from story import collection
from story.tools import proofs
from tests import a_collection as made


def plan(tmp_path, change=None):
    return collection.Collection(made.build(tmp_path, change))


def test_each_quote_stands_in_the_text_around_it(tmp_path):
    said = proofs.report(plan(tmp_path), "west")
    assert said.count("## ") == 3 and said.count(f">>>{made.QUOTE}<<<") == 4    # the river has two proofs
    assert "the source says that >>>" in said and "<<< in the morning." in said
    assert "!! does not give the day" in said and said.endswith("All 3 entries of `west` are shown to the last.")


def test_a_quote_that_is_not_there_and_a_claim_are_marked(tmp_path):
    def change(files):
        town = files["events/west.yaml"]["events"][2]
        town["says"] = "It is the first town to fall."
        town["proof"][0]["quote"] = "words that no source has"
    said = proofs.report(plan(tmp_path, change), "west", "town-1914")
    assert "!! not in its file" in said and "!! claims to find in a file: first" in said
    assert "river-1914" not in said


def test_every_page_of_a_draft_is_shown_with_its_phases(tmp_path):
    said = proofs.report(plan(tmp_path), "the-west")
    assert "## 010.1: opens border-1914" in said and "phase 2, 1914-08-09 to 1914-08-12: They go back." in said
    assert "no proof of its own: river-1914 begins on 1914-08-05" in said


@pytest.mark.parametrize("name", ["west", "the-west"])
def test_a_long_list_is_read_whole_over_several_calls(tmp_path, monkeypatch, name):
    monkeypatch.setattr(proofs, "MOST", 300)
    here, seen, start = plan(tmp_path), [], None
    for _ in range(5):
        said = proofs.report(here, name, start)
        seen += [line for line in said.splitlines() if line.startswith("## ")]
        if "--from " not in said:
            break
        start = said.rsplit("--from ", 1)[1]
    assert len(seen) == len(set(seen)) == 3 and "shown to the last" in said


def test_a_name_that_is_neither_part_nor_story_is_refused(tmp_path):
    with pytest.raises(SystemExit, match="no part and no story"):
        proofs.report(plan(tmp_path), "north")
    with pytest.raises(SystemExit, match="no entry"):
        proofs.report(plan(tmp_path), "west", "lakes-1914")
