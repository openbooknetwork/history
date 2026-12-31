"""The gates of `collection` and `briefs` that only one thing holds: without it an owner agrees an old page, or an
agent works on what is not there yet. And the hand-over that broke off."""

from pathlib import Path

import pytest
import yaml

from story import collection, constraints, rules
from story.tools import agree_collection, hand_over
from tests import a_collection as made
from tests import early
from tests.early import root  # noqa: F401 - the fixture
from tests.test_collection_workflows import BLOCKED, agreed_stories, change, load, passed, plans  # noqa: F401


def test_a_plan_page_that_is_out_of_date_is_not_agreed(plans, monkeypatch):  # noqa: F811
    passed(load("collection", monkeypatch))
    (plans / made.NAME / "plan.md").write_text("An older plan.")
    with pytest.raises(agree_collection.Refused, match="plan.md is not made of the lists"):
        agree_collection.agree(made.NAME, "stories", "owner")


def test_a_surveyor_is_not_asked_for_events_before_the_overviews_are_fetched(plans, monkeypatch):  # noqa: F811
    folder = plans / made.NAME
    (folder / "events/west.yaml").unlink()
    next((folder / "sources/.west").iterdir()).unlink()
    found = early.batch(load("collection", monkeypatch))["write-events west"]
    assert found.status == BLOCKED and "not fetched" in found.message


def test_the_reader_waits_for_drafts_that_have_just_changed(plans, monkeypatch):  # noqa: F811
    agreed_stories(plans, monkeypatch)
    workflow = load("briefs", monkeypatch)
    passed(workflow, "review-draft")
    assert early.batch(workflow)["review-collection"].status != BLOCKED
    monkeypatch.setattr(constraints, "QUIET", 300)
    found = early.batch(workflow)["review-collection"]
    assert found.status == BLOCKED and found.context["quiet_in"] > 0


def test_no_brief_is_agreed_while_an_overview_is_missing(plans, monkeypatch):  # noqa: F811
    agreed_stories(plans, monkeypatch)
    workflow = load("briefs", monkeypatch)
    passed(workflow)
    next((plans / made.NAME / "sources/.east").iterdir()).unlink()
    found = early.batch(workflow)["agree-briefs"]
    assert found.status == BLOCKED and "overviews of the part east" in found.message


def test_the_years_of_a_story_are_a_part_of_what_the_owner_agreed(plans, monkeypatch):  # noqa: F811
    agreed_stories(plans, monkeypatch)
    change(plans, "stories.yaml", lambda data: data["stories"][0].update(years="1914 – 1915"))
    assert collection.Collection(plans / made.NAME).not_agreed("stories") == ["the-west"]


def test_a_hand_over_that_broke_off_is_made_again(tmp_path, monkeypatch):
    folder = made.build(tmp_path / "home/collections/.plan")
    plan = collection.Collection(folder)
    made.write(folder, "agreed.yaml", {"briefs": {"the-west": {"digest": plan.brief_digest("the-west")}}})
    call = (tmp_path / "home", made.NAME, "the-west", tmp_path / "content")
    home, write = tmp_path / "content/the-west", Path.write_text

    def full(self, text, *args, **more):
        if self.name == "brief.md":
            raise OSError("no room on the disk")
        return write(self, text, *args, **more)

    monkeypatch.setattr(Path, "write_text", full)
    with pytest.raises(OSError):
        hand_over.hand_over(*call)
    monkeypatch.setattr(Path, "write_text", write)
    assert (home / "story.yaml").is_file() and not (home / ".plan/brief.md").exists()
    hand_over.hand_over(*call)
    assert (home / ".plan/brief.md").read_text() == (folder / "stories/the-west/brief.md").read_text()
    # the days of the draft's phases go with it, and the collection's own brief, which the owner agreed, has none
    battles = yaml.safe_load((home / ".plan/brief.yaml").read_text())["sections"][0]["battles"]
    assert battles[0]["phase_days"] == ["1914-08-05", "1914-08-09"] and "phase_days" not in battles[1]
    assert [battle["when"] for battle in battles] == ["1914-08-05", "1914-09-01"]
    agreed = (folder / "stories/the-west/brief.yaml").read_text()
    assert "phase_days" not in agreed
    # a story handed over before briefs had the days gets them, and one whose brief moved on does not
    file = home / ".plan/brief.yaml"
    dated = file.read_text()
    file.write_text(agreed)
    assert hand_over.fill_days(*call) == [file] and file.read_text() == dated
    with pytest.raises(hand_over.Refused, match="has changed since"):
        hand_over.fill_days(*call)
    # nor is the draft of a story that was handed over judged again
    whole = (folder / "stories/the-west/draft.yaml").read_text()
    pages = yaml.safe_load(whole)
    pages["sections"][0]["pages"][1]["phases"][1].update(first="1914-09-02", last="1914-09-02")
    made.write(folder, "stories/the-west/draft.yaml", pages)
    found = lambda: [f for f in rules.run("draft", folder, member="the-west").faults if f.rule == "D2"]  # noqa: E731
    assert len(found()) == 1
    made.write(folder, "stories/the-west/handed-over.yaml", {"to": "a folder"})
    assert found() == []
    made.write(folder, "stories/the-west/draft.yaml", whole)
    # a file of the story's own is never written over
    (home / ".plan/brief.md").unlink()
    (home / "story.yaml").write_text("id: the-west\ntitle: Mine\n")
    with pytest.raises(hand_over.Refused, match="story.yaml"):
        hand_over.hand_over(*call)
