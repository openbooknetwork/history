"""The replay of a build's review files (story.tools.replay_wakes): a scratch folder of rounds, then the two
finished builds that self-check-and-compartments-spec.md measured, read from the main checkout where it is there."""

import json
from pathlib import Path

import pytest
import yaml

from story import changes
from story.tools import replay_wakes
from story.tools.replay_wakes import Types

TEXT = "In 1181 Kiyomori dies in Kyoto."
# the types before the wall, and those the tasks of the build declare
TODAY, WALL = Types.plain(), Types.today()


def write(folder, reviewer, number, **fields):
    path = folder / reviewer / f"review-{number}" / "write-texts-1.yaml"
    path.parent.mkdir(parents=True)
    path.write_text(yaml.safe_dump({"failures": [], "actioned": False, **fields}))


@pytest.fixture
def folder(tmp_path, monkeypatch):
    monkeypatch.setattr(changes, "SNAPSHOTS", tmp_path / "snapshots")
    changes.SNAPSHOTS.mkdir()
    texts = {"a": TEXT, "b": TEXT.replace("1181", "1180"), "c": TEXT.replace("1181", "1180").replace("dies", "died")}
    for name, text in texts.items():
        (changes.SNAPSHOTS / f"{name}.json").write_text(json.dumps({"text/en.md": text}))
    reviews = tmp_path / "build-x"
    write(reviews, "check-texts-1", 1, fingerprint="a")
    write(reviews, "review-texts-1", 1, fingerprint="a")
    # one fix of a story role, read by the two section roles
    write(reviews, "edit-story-1", 1, fingerprint="a", changes=["fact"], after="b",
          fixed=[{"page": "kiyomori-dies", "did": "1181; the source gives 1180."}])
    write(reviews, "check-texts-1", 2, fingerprint="b")
    write(reviews, "review-texts-1", 2, fingerprint="b")
    return reviews


def test_a_story_fix_is_read_by_a_section_role_today_and_by_none_with_the_wall(folder):
    today = replay_wakes.replay(folder, TODAY)
    assert today["counts"] == {"recorded": 1, "refused": 0, "fix rounds": 1, "fix rounds with after": 1,
                               "later reads": 2}
    assert today["reads"] == {"another": [2, 2], "own": [0, 0]}
    assert today["directions"] == {("story", "section"): [2, 2]}
    wall = replay_wakes.replay(folder, WALL)
    # the files give the two reads; with the wall's types the change is `story-fact`, which no section role reads
    assert wall["directions"] == {("story", "section"): [2, 0]}
    assert wall["reads"]["another"] == [2, 0]


def test_a_section_fix_is_still_read_by_a_story_role_and_an_own_fix_is_counted_apart(folder):
    write(folder, "review-texts-1", 3, fingerprint="b", changes=["wording"], after="c")
    write(folder, "edit-story-1", 2, fingerprint="c")     # the editor reads the section reviewer's wording
    write(folder, "review-texts-1", 4, fingerprint="c")   # the section reviewer names the version it made
    wall = replay_wakes.replay(folder, WALL)
    # a change of words by the section: the editor lists `section-fact`, not `section-wording`, so it has passed
    assert wall["directions"][("section", "story")] == [1, 0]
    assert wall["reads"]["own"] == [1, 0]
    today = replay_wakes.replay(folder, TODAY)
    assert today["directions"][("section", "story")] == [1, 0] and today["reads"]["own"] == [1, 0]


def test_a_fix_with_no_after_is_not_replayed_and_a_copied_file_is_no_read(folder):
    write(folder, "audit-story-1", 1, fingerprint="b", fixed=[{"page": "kiyomori-dies", "did": "A word."}])
    write(folder, "check-texts-1", 3, fingerprint="b")    # the file copied forward: no read
    result = replay_wakes.replay(folder, TODAY)
    assert result["counts"]["fix rounds"] == 2 and result["counts"]["fix rounds with after"] == 1
    assert result["counts"]["later reads"] == 2 and result["reads"]["another"] == [2, 2]


def test_a_missing_snapshot_is_a_refusal(folder):
    write(folder, "edit-story-1", 2, fingerprint="b", changes=["fact"], after="gone")
    write(folder, "check-texts-1", 3, fingerprint="gone")
    for types in (TODAY, WALL):
        result = replay_wakes.replay(folder, types)
        assert result["counts"]["refused"] == 1
        # a refused change asks every reviewer, with any types
        assert result["directions"][("story", "section")][1] >= 1


def test_the_names_of_a_change_with_the_wall(folder):
    assert WALL.named(["fact"], "edit-story") == {"story-fact"}
    assert WALL.named(["wording"], "review-texts") == {"section-wording"}
    assert WALL.named(None, "edit-story") == WALL.declared == set(changes.TEXT_TYPES)
    assert WALL.reviewers["read-story"] == {"fact", "wording"} and WALL.compartment["revise-facts"] == "revise"


def test_round_files_that_name_the_walls_types_are_read_too(folder):
    write(folder, "review-texts-1", 3, fingerprint="b", changes=["section-wording"], after="c")
    write(folder, "edit-story-1", 2, fingerprint="c")
    wall = replay_wakes.replay(folder, WALL)
    assert wall["counts"]["recorded"] == 2 and wall["directions"][("section", "story")] == [1, 0]


def test_a_file_of_types_is_read(folder, tmp_path):
    file = tmp_path / "types.yaml"
    file.write_text(yaml.safe_dump({
        "write-texts": {"content_types": ["section-fact", "story-fact", "story-wording"]},
        "check-texts": {"content_types": ["story-wording"], "compartment": "section"},
        "review-texts": {"content_types": None, "compartment": "section"},
        "edit-story": {"content_types": ["story-fact"], "compartment": "story"}}))
    result = replay_wakes.replay(folder, Types.read(file))
    # the change is `story-fact`: the fact checker of this file reads words alone, the reviewer every change
    assert result["directions"] == {("story", "section"): [2, 1]}


def test_the_command_prints_both_counts(folder, capsys):
    # the folder of the workflow, as the other counts take it
    arguments = [str(folder), "--snapshots", str(changes.SNAPSHOTS)]
    replay_wakes.main(list(arguments))
    out = capsys.readouterr().out
    assert "reads of another reviewer's fix: the files 2, these types 0" in out
    assert "a fix of story read by section: the files 2, these types 0" in out
    replay_wakes.main([*arguments, "--plain"])
    assert "a fix of story read by section: the files 2, these types 2" in capsys.readouterr().out
    with pytest.raises(SystemExit):
        replay_wakes.main([])
    # a path that is no folder, and an option with no value: the usage, no traceback
    for wrong in ([str(folder / "none")], ["build-x"], [str(folder), "--until"], [str(folder), "--until", "soon"],
                  [str(folder), "--types", str(folder / "none.yaml")]):
        with pytest.raises(SystemExit) as exit_:
            replay_wakes.main(wrong)
        assert "python -m story.tools.replay_wakes <reviews folder of the workflow>" in str(exit_.value)


def test_the_snapshots_are_those_beside_the_reviews_where_none_are_given(tmp_path, capsys, monkeypatch):
    monkeypatch.setattr(changes, "SNAPSHOTS", tmp_path / "elsewhere")
    local = tmp_path / ".winslow" / "local"
    (local / "snapshots").mkdir(parents=True)
    for name, text in (("a", TEXT), ("b", TEXT.replace("1181", "1180"))):
        (local / "snapshots" / f"{name}.json").write_text(json.dumps({"text/en.md": text}))
    reviews = local / "reviews" / "build-x"
    write(reviews, "check-texts-1", 1, fingerprint="a")
    write(reviews, "edit-story-1", 1, fingerprint="a", changes=["fact"], after="b")
    write(reviews, "check-texts-1", 2, fingerprint="b")
    replay_wakes.main([str(reviews)])
    assert "1 recorded changes of a text, 0 refused" in capsys.readouterr().out


LIVE = Path("/Users/can/code/openbooknetwork/history/.winslow/local")
BUILDS = ("build-genpei-war-ff5b6496", "build-expedition-of-the-thousand-3ef5e78b")


@pytest.mark.skipif(not all((LIVE / "reviews" / w).is_dir() for w in BUILDS), reason="no live review folders")
def test_reproduces_the_counts_of_the_spec(monkeypatch):
    # the two builds are finished; it reads only
    monkeypatch.setattr(changes, "SNAPSHOTS", LIVE / "snapshots")
    until = replay_wakes.datetime.fromisoformat("2026-12-04T23:59").timestamp()
    today = replay_wakes.total([replay_wakes.replay(LIVE / "reviews" / w, TODAY, until) for w in BUILDS])
    assert today["reads"]["another"][0] == 76 and today["reads"]["own"][0] == 13
    assert today["directions"][("story", "section")] == [21, 21]
    assert (today["counts"]["fix rounds"], today["counts"]["fix rounds with after"]) == (104, 40)
    wall = replay_wakes.total([replay_wakes.replay(LIVE / "reviews" / w, WALL, until) for w in BUILDS])
    assert wall["directions"][("story", "section")] == [21, 0]
