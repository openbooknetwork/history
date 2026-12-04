"""The five readers of a reviewer's own check (story.selfcheck), on snapshots and round files in a scratch folder."""

import json

import pytest
import yaml

from story import changes, selfcheck
from story.validators.names_check import NamesFileError

PAGES = "content/a-story/pages/050-ichi-no-tani"
MARCH, CLIFF = f"{PAGES}/021-the-march/text/en.md", f"{PAGES}/022-the-cliff/text/en.md"
CARD = "content/a-story/shared/battles/ichi-no-tani/battle.yaml"
OLD = "# The cliff\n\nYoshitsune rides down the cliff with 70 men. The Taira run to their boats.\n"
NEW = "# The cliff\n\nYoshitsune rides down the cliff with 30 men. The Taira run to their boats. Few reach them.\n"


@pytest.fixture
def snapshots(tmp_path, monkeypatch):
    monkeypatch.setattr(changes, "SNAPSHOTS", tmp_path / "snapshots")
    changes.SNAPSHOTS.mkdir()
    march = "In 1184 Noriyori marches on the Taira camp.\n"
    files = {"a": {"part": "{}", MARCH: march, CLIFF: OLD, CARD: "result: a rout\n"},
             "b": {"part": "{}", MARCH: march, CLIFF: NEW}}
    for name, content in files.items():
        (changes.SNAPSHOTS / f"{name}.json").write_text(json.dumps(content))
    return tmp_path


def test_differing_gives_each_file_that_differs_and_none_for_a_missing_snapshot(snapshots):
    assert selfcheck.differing("a", "b") == {CLIFF: (OLD, NEW), CARD: ("result: a rout\n", None)}
    assert selfcheck.differing("a", "a") == {}
    assert selfcheck.differing("a", "gone") is None and selfcheck.differing("gone", "b") is None


def test_sentences_pairs_what_changed_and_lists_the_lines_of_another_file():
    assert selfcheck.sentences(OLD, NEW) == [
        ("Yoshitsune rides down the cliff with 70 men.", "Yoshitsune rides down the cliff with 30 men."),
        (None, "Few reach them.")]
    assert selfcheck.sentences(NEW, OLD)[1] == ("Few reach them.", None)
    assert selfcheck.sentences(None, "One sentence. Two.") == [(None, "One sentence."), (None, "Two.")]
    assert selfcheck.sentences(OLD, OLD) == []
    # a file that is no text is listed by its lines, and the part of a shared file a field a line
    assert selfcheck.sentences("at: [1, 2]\nname: A\n", "at: [1, 3]\nname: A\n", "markers.yaml") == [
        ("at: [1, 2]", "at: [1, 3]")]
    assert selfcheck.sentences('{"a": ["x"]}', '{"a": ["y"]}', "part") == [('"x"', '"y"')]


def test_reports_keeps_the_lines_of_the_files_and_words_them_as_the_writers_check_does(monkeypatch):
    said = [f'{CLIFF}: "the King" (line 5): name the king', f'{MARCH}: "Awa" (line 2): which Awa',
            f'content/a-story/.plan/names.md: "Awa" is first named in 050, in {CLIFF}, and its row says 040',
            f'{CLIFF}: "Noriyori" is first named in 050']
    faults = [{"file": CLIFF, "field": "text", "new": "a long sentence"}, {"file": MARCH, "field": "text", "old": "x"},
              {"file": f"{PAGES}/022-the-cliff/page.yaml", "field": "title", "new": "y"}]
    asked = []
    monkeypatch.setattr(selfcheck, "names_check", lambda story, sections: asked.append((story, sections)) or said)
    monkeypatch.setattr(selfcheck, "lint", lambda story, sections: (faults, ["a message"]))
    assert selfcheck.reports("a-story", "050", [CLIFF]) == [
        f'names-check: {CLIFF}: "the King" (line 5): name the king', f"rules-lint: {CLIFF}: text: a long sentence"]
    assert asked == [("a-story", ["050"])]
    assert selfcheck.reports("a-story", "050", []) == []
    assert len(selfcheck.reports("a-story", "050", [CLIFF, MARCH])) == 4


def test_a_names_file_that_cannot_be_read_is_a_report(monkeypatch):
    def broken(story, sections):
        raise NamesFileError("content/a-story/.plan/names.md: no table rows found")

    monkeypatch.setattr(selfcheck, "names_check", broken)
    monkeypatch.setattr(selfcheck, "lint", lambda story, sections: ([], []))
    assert selfcheck.reports("a-story", "050", [CLIFF]) == [
        "names-check: content/a-story/.plan/names.md: no table rows found"]


def test_earlier_gives_every_fixed_entry_of_the_pages_from_every_reviewer(tmp_path):
    def write(reviewer, number, fixed, producer="write-texts-1"):
        file = tmp_path / reviewer / f"review-{number}" / f"{producer}.yaml"
        file.parent.mkdir(parents=True)
        file.write_text(yaml.safe_dump({"failures": [], "fingerprint": "a", "fixed": fixed}))

    write("check-texts-1", 1, [{"page": "the-cliff", "did": "70 men; the source gives 30."},
                               {"page": "the-march", "did": "A date."}])
    write("edit-story-1", 2, [{"page": "022-the-cliff", "did": "Named Yoshitsune."}, "no mapping"])
    write("edit-story-1", 3, [{"page": "the-cliff", "did": "Another producer's."}], producer="write-texts-2")
    write("review-texts-1", 1, None)
    (tmp_path / "review-texts-1" / ".review-2.tmp").mkdir()
    assert selfcheck.earlier(tmp_path, "write-texts-1", ["the-cliff"]) == [
        {"reviewer": "check-texts-1", "round": 1, "page": "the-cliff", "did": "70 men; the source gives 30."},
        {"reviewer": "edit-story-1", "round": 2, "page": "the-cliff", "did": "Named Yoshitsune."}]
    assert selfcheck.earlier(tmp_path, "write-texts-1", []) == []
    assert selfcheck.earlier(tmp_path / "none", "write-texts-1", ["the-cliff"]) == []


def test_close_keeps_the_lines_of_the_new_sentences(monkeypatch):
    found = [{"text": CLIFF, "sentence": "Yoshitsune rides down the cliff with 30 men.", "share": 0.8,
              "claim": "050.3", "src": "ichi-no-tani.md"},
             {"text": CLIFF, "sentence": "The Taira run to their boats.", "share": 0.6, "claim": "050.4", "src": "x.md"}]
    asked = []
    monkeypatch.setattr(selfcheck.closeness, "close_wording",
                        lambda story, section, pages: asked.append((story, section, pages)) or found)
    new = ["Yoshitsune rides down the cliff with 30 men.", None]
    lines = selfcheck.close("a-story", "050", ["022-the-cliff"], new)
    assert lines == [f"{CLIFF}: 0.80 of its words follow 050.3 (ichi-no-tani.md): "
                     "Yoshitsune rides down the cliff with 30 men."]
    assert asked == [("a-story", "050", ["the-cliff"])]
    # no new sentence: the script is not run
    assert selfcheck.close("a-story", "050", ["the-cliff"], []) == [] and len(asked) == 1


def test_close_says_why_the_script_cannot_run(monkeypatch):
    def broken(story, section, pages):
        raise selfcheck.closeness.CloseWordingError("no passages")

    monkeypatch.setattr(selfcheck.closeness, "close_wording", broken)
    assert selfcheck.close("a-story", "050", ["the-cliff"], ["A sentence."]) == ["close-wording: no passages"]


def test_the_page_of_a_file():
    assert selfcheck.page_of(CLIFF) == "the-cliff" and selfcheck.page_of(CARD) is None
    assert selfcheck.page_of("part") is None
