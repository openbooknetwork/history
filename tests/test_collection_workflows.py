"""The workflows `collection` and `briefs` as Winslow loads them, on the small collection of tests/a_collection.py:
which task asks whom, what waits for what, and the walks that go back to a producer."""

import asyncio
import os
import time
from concurrent.futures import ThreadPoolExecutor
from types import SimpleNamespace

import pytest
import yaml
from winslow import Reviewer

from story import changes, collection, constraints, rules
from story.fingerprint import of_collection
from story.sources import Sources
from story.tools import agree_collection, collection_reviews, owner_change, rule_declined
from tests import a_collection as made
from tests import early
from tests.early import root  # noqa: F401 - the fixture

ASKS, BLOCKED = "ACTION REQUIRED", "BLOCKED"


@pytest.fixture
def plans(root, tmp_path, monkeypatch):  # noqa: F811
    """The folder of the plans, with the whole collection in it. The snapshots are the test's own: one of an earlier
    run would make a list that has just changed look old."""
    monkeypatch.setattr(changes, "SNAPSHOTS", tmp_path / "snapshots")
    monkeypatch.setattr(collection, "PLANS", root / "plans")
    made.build(root / "plans")
    return root / "plans"


def load(name, monkeypatch):
    return early.load(name, made.NAME, monkeypatch, option="--collection")


def change(plans, name, edit):
    file = plans / made.NAME / name
    data = yaml.safe_load(file.read_text())
    edit(data)
    made.write(plans / made.NAME, name, data)


def passed(workflow, *names):
    """A round that passes for each reviewer, or for those named."""
    early.passed(workflow, but=[task.get_name() for task in workflow.tasks if names and task.get_name() not in names])


def failed(workflow, reviewer, producer, failure, **params):
    """A round of the reviewer with one failure for the producer. Returns the file."""
    def of(task, name):
        return task.get_name() == name and all(getattr(task, k, v) == v for k, v in params.items())
    one = next(task for task in workflow.tasks if of(task, reviewer))
    key = next(task.identity_key for task in workflow.tasks if of(task, producer))
    return one.write_review({key: [failure]}, one.get_fingerprints()) / f"{key}.yaml"


def agreed_stories(plans, monkeypatch):
    workflow = load("collection", monkeypatch)
    passed(workflow)
    early.batch(workflow)
    agree_collection.agree(made.NAME, "stories", "owner")
    return workflow


def go_on(workflow):
    """A round of the launcher with no agent: a check, a run of what it left, and a check. A run alone passes over a
    task whose last check passed."""
    early.batch(workflow)
    early.batch(workflow, "run")
    return early.batch(workflow)


def left(found):
    return {name: one.status for name, one in found.items() if one.status not in early.PASSING}


# collection


def test_each_part_has_its_surveyor_and_its_own_historian(plans, monkeypatch):
    workflow = load("collection", monkeypatch)
    agents = {task.get_agent_name() for task in workflow.tasks if getattr(task, "agent_name", None)}
    assert agents == {"surveyor-west", "surveyor-east", "collection-planner", "collection-historian",
                      "collection-historian-west", "collection-historian-east", "overseer"}


def test_a_new_scope_asks_the_surveyors_alone(plans, monkeypatch):
    folder = plans / made.NAME
    for name in ("sources/west.urls", "sources/east.urls", "events/west.yaml", "events/east.yaml", "stories.yaml",
                 "plan.md"):
        (folder / name).unlink()
    found = early.batch(load("collection", monkeypatch))
    assert {name for name, one in found.items() if one.status == ASKS} == {"find-overviews west", "find-overviews east"}
    assert found["write-stories"].status == found["agree-stories"].status == BLOCKED


def test_the_planner_waits_until_the_events_are_reviewed(plans, monkeypatch):
    (plans / made.NAME / "stories.yaml").unlink()
    workflow = load("collection", monkeypatch)
    found = early.batch(workflow)
    assert found["review-part west"].status == found["review-part east"].status == ASKS
    assert found["review-events"].status == found["write-stories"].status == BLOCKED
    passed(workflow, "review-part")
    found = early.batch(workflow)
    assert found["review-events"].status == ASKS and found["write-stories"].status == BLOCKED
    passed(workflow, "review-events")
    assert early.batch(workflow)["write-stories"].status == ASKS


def test_a_review_waits_for_a_list_that_has_just_changed(plans, monkeypatch):
    workflow = load("collection", monkeypatch)
    monkeypatch.setattr(constraints, "QUIET", 300)
    change(plans, "events/west.yaml", lambda data: data["events"][0].update(says="Something else happened."))
    assert early.batch(workflow)["review-part west"].status == BLOCKED


def test_a_changed_list_is_read_again_by_its_own_historian_alone(plans, monkeypatch):
    workflow = load("collection", monkeypatch)
    passed(workflow)
    change(plans, "events/west.yaml", lambda data: data["events"][0].update(says="Something else happened."))
    found = early.batch(workflow)
    assert found["review-part west"].status == ASKS and found["review-part east"].status in early.PASSING
    assert found["review-events"].status == BLOCKED


def test_the_planner_waits_for_the_historian_of_each_part(plans, monkeypatch):
    workflow = load("collection", monkeypatch)
    passed(workflow)
    failed(workflow, "review-part", "write-events", {"event": "town-1914", "says": "Another day."}, part="west")
    found = early.batch(workflow)
    assert found["write-events west"].status == ASKS and found["write-stories"].status == BLOCKED


def test_the_historians_see_what_code_lists(plans, monkeypatch):
    def doubt(data):
        data["events"][0].update(disputed="A day later in one work.")
    change(plans, "events/west.yaml", doubt)
    change(plans, "events/east.yaml", lambda data: data["events"][0].update(first="1914-08-02", last="1914-08-02"))
    file = plans / made.NAME / "events/east.yaml"
    data = yaml.safe_load(file.read_text())
    data["events"][0]["proof"][0]["when"] = "1914-08-02"
    made.write(plans / made.NAME, "events/east.yaml", data)
    workflow = load("collection", monkeypatch)
    found = early.batch(workflow)
    assert "A day later" in str(found["review-part west"].context["disputed"])
    assert found["review-part east"].context["disputed"] == []
    passed(workflow, "review-part")
    assert "march-1914" in str(early.batch(workflow)["review-events"].context["close"])
    passed(workflow, "review-events")
    assert "march-1914" in str(early.batch(workflow)["review-stories"].context["close"])


def test_the_stop_asks_no_agent_and_opens_once_the_owner_agreed(plans, monkeypatch):
    workflow = load("collection", monkeypatch)
    passed(workflow)
    found = early.batch(workflow)
    assert list(left(found)) == ["agree-stories"]
    assert found["agree-stories"].status == BLOCKED and found["agree-stories"].agent is None
    assert "agree_collection a-war --stories" in found["agree-stories"].context["how"]
    agree_collection.agree(made.NAME, "stories", "owner")
    assert left(early.batch(workflow)) == {}


def test_nothing_is_agreed_that_no_historian_passed(plans, monkeypatch):
    workflow = load("collection", monkeypatch)
    with pytest.raises(agree_collection.Refused, match="review-part"):
        agree_collection.agree(made.NAME, "stories", "owner")
    passed(workflow, "review-part")
    with pytest.raises(agree_collection.Refused, match="review-events"):
        agree_collection.agree(made.NAME, "stories", "owner")
    passed(workflow, "review-events")
    with pytest.raises(agree_collection.Refused, match="review-stories"):
        agree_collection.agree(made.NAME, "stories", "owner")
    with pytest.raises(agree_collection.Refused, match="before"):
        agree_collection.agree(made.NAME, "stories", "owner", in_briefs=True)
    assert not (plans / made.NAME / "agreed.yaml").exists()


def test_the_owners_change_asks_the_planner_and_then_the_historian(plans, monkeypatch):
    workflow = agreed_stories(plans, monkeypatch)
    owner_change.change(made.NAME, "stories", "Call the first story The Western War.")
    found = early.batch(workflow)
    assert found["write-stories"].status == ASKS
    assert "Western War" in str(found["write-stories"].context)
    change(plans, "stories.yaml", lambda data: data["stories"][0].update(title="The Western War"))
    assert early.batch(workflow)["review-stories"].status == ASKS
    with pytest.raises(owner_change.Refused):       # the planner's work is with the historian now
        owner_change.change(made.NAME, "stories", "Another.")


def test_the_owner_is_refused_where_the_reviews_are_used_up(plans, monkeypatch):
    workflow = load("collection", monkeypatch)
    for number in range(collection_reviews.LIMIT - 1):
        failed(workflow, "review-stories", "write-stories", {"says": f"Fault {number}."})
        change(plans, "stories.yaml", lambda data: data["stories"][0].update(title=f"Title {number}"))
    passed(workflow, "review-stories")
    with pytest.raises(owner_change.Refused, match="rounds"):
        owner_change.change(made.NAME, "stories", "Another.")


def test_the_overseer_rules_on_a_failure_of_a_collection(plans, monkeypatch):
    workflow = load("collection", monkeypatch)
    passed(workflow)
    file = failed(workflow, "review-stories", "write-stories", {"story": "the-west", "says": "It is too short."})
    data = yaml.safe_load(file.read_text())
    data["failures"][0]["reply"] = "The owner wants it short."
    file.write_text(yaml.safe_dump({**data, "actioned": True}))
    assert early.batch(workflow)["rule-declined"].status == ASKS
    ruling = yaml.safe_dump([{"index": 0, "ruling": "drop", "reason": "It is the owner's rule."}])
    with pytest.raises(rule_declined.Refused):
        rule_declined.rule(made.NAME, str(file), ruling)
    rule_declined.rule(made.NAME, str(file), ruling, collection=True)
    assert "owner's rule" in (plans / made.NAME / "decisions.md").read_text()
    assert early.batch(workflow)["rule-declined"].status in early.PASSING


# briefs


def test_no_brief_is_started_before_the_owner_agreed(plans, monkeypatch):
    found = early.batch(load("briefs", monkeypatch))
    assert found["cut-events the-west"].status == BLOCKED and "not agreed" in found["cut-events the-west"].message


def test_a_fresh_list_asks_each_writer_for_sources_after_the_cut(plans, monkeypatch):
    agreed_stories(plans, monkeypatch)
    folder = plans / made.NAME / "stories"
    for name in ("the-west", "the-east"):
        for file in ("events.yaml", "draft.yaml", "sources.urls", "brief.md", "brief.yaml"):
            (folder / name / file).unlink()
    (plans / made.NAME / "reading.md").unlink()
    workflow = load("briefs", monkeypatch)
    assert not [name for name, one in early.batch(workflow).items() if one.status == ASKS]
    found = go_on(workflow)
    assert {name for name, one in found.items() if one.status == ASKS} == {
        "find-sources the-west", "find-sources the-east"}


def test_a_source_that_cannot_be_fetched_asks_its_finder(plans, monkeypatch):
    agreed_stories(plans, monkeypatch)
    next((plans / made.NAME / "stories/the-west/.sources").iterdir()).unlink()
    workflow = load("briefs", monkeypatch)
    task = next(t for t in workflow.tasks if t.get_name() == "fetch-sources" and t.member == "the-west")
    assert early.batch(workflow)["fetch-sources the-west"].status not in {ASKS, *early.PASSING}
    monkeypatch.setattr(Sources, "fetch", lambda self, log=None: None)
    monkeypatch.setattr(Sources, "refused", property(lambda self: {address: "403" for address in self.missing}))
    assert task.sources.missing
    found = early.batch(workflow)["fetch-sources the-west"]
    assert found.status == ASKS and found.agent == "brief-writer-the-west" and found.context["failed"]


def test_the_reader_waits_until_every_draft_passed_its_own_review(plans, monkeypatch):
    agreed_stories(plans, monkeypatch)
    workflow = load("briefs", monkeypatch)
    found = early.batch(workflow)
    assert found["review-draft the-west"].status == ASKS and found["review-collection"].status == BLOCKED
    passed(workflow, "review-draft")
    assert early.batch(workflow)["review-collection"].status == ASKS
    passed(workflow)
    assert list(left(early.batch(workflow))) == ["agree-briefs"]
    agree_collection.agree(made.NAME, "briefs", "owner")
    assert left(early.batch(workflow)) == {}


def test_a_brief_held_back_is_not_agreed(plans, monkeypatch):
    agreed_stories(plans, monkeypatch)
    workflow = load("briefs", monkeypatch)
    with pytest.raises(agree_collection.Refused, match="review-draft"):
        agree_collection.agree(made.NAME, "briefs", "owner")
    passed(workflow)
    agree_collection.agree(made.NAME, "briefs", "owner", held=["the-east"])
    assert "the-east" in early.batch(workflow)["agree-briefs"].context["left"]


def correction(plans):
    made.write(plans / made.NAME, "stories/the-east/corrections.yaml", {"corrections": [
        {"kind": "date", "event": "lakes-1914", "says": "It began on the 11th.", "file": made.source("the-east"),
         "quote": made.QUOTE}]})


def test_a_correction_goes_to_the_planner_and_back_to_its_writer_alone(plans, monkeypatch):
    agreed_stories(plans, monkeypatch)
    workflow = load("briefs", monkeypatch)
    passed(workflow)
    correction(plans)
    found = early.batch(workflow)
    assert found["settle-corrections"].status == ASKS and found["write-draft the-east"].status == BLOCKED
    assert found["write-draft the-west"].status in early.PASSING

    def moved(data):
        event = data["events"][1]
        event["first"] = event["last"] = event["proof"][0]["when"] = "1914-10-11"

    change(plans, "events/east.yaml", moved)
    change(plans, "stories/the-east/corrections.yaml",
           lambda data: data["corrections"][0].update(answer="changed", reason="The source is right."))
    found = go_on(workflow)
    # a date is no change of what the owner agreed, and the other story is not asked for anything
    assert found["cut-events the-east"].status in early.PASSING
    assert found["write-draft the-east"].status == ASKS
    assert found["write-draft the-west"].status in early.PASSING
    assert found["review-draft the-west"].status in early.PASSING
    assert "1914-10-11" in (plans / made.NAME / "stories/the-east/events.yaml").read_text()


def test_the_cut_waits_until_the_lists_have_stood(plans, monkeypatch):
    agreed_stories(plans, monkeypatch)
    workflow = load("briefs", monkeypatch)
    monkeypatch.setattr(constraints, "QUIET", 300)
    change(plans, "events/east.yaml", lambda data: data["events"][1].update(says="Another thing."))
    found = early.batch(workflow)["cut-events the-east"]
    assert found.status == BLOCKED and 0 < found.context["quiet_in"] <= 301


def test_a_changed_owner_stops_for_the_owner_of_the_collection(plans, monkeypatch):
    agreed_stories(plans, monkeypatch)
    workflow = load("briefs", monkeypatch)
    passed(workflow)

    def move(data):
        west, east = data["stories"]
        west["owns"] = [one for one in west["owns"] if one["event"] != "town-1914"]
        west["owns"][0]["pages"] = 2
        east["owns"].insert(0, {"event": "town-1914", "as": "page"})

    change(plans, "stories.yaml", move)
    found = go_on(workflow)
    assert found["cut-events the-west"].status == found["cut-events the-east"].status == BLOCKED
    # the reader has not seen the new list, and the owner's word does not wait for that
    agree_collection.agree(made.NAME, "stories", "owner", in_briefs=True)
    found = go_on(workflow)
    assert found["write-draft the-west"].status == found["write-draft the-east"].status == ASKS


def test_a_fault_of_the_lists_that_the_reader_finds_asks_the_planner(plans, monkeypatch):
    agreed_stories(plans, monkeypatch)
    workflow = load("briefs", monkeypatch)
    passed(workflow)
    failed(workflow, "review-collection", "settle-corrections", {"says": "The siege is told nowhere."})
    found = early.batch(workflow)
    assert found["settle-corrections"].status == ASKS and "siege" in str(found["settle-corrections"].context)
    assert found["write-draft the-west"].status in early.PASSING


def test_the_owners_change_of_a_brief_asks_its_writer(plans, monkeypatch):
    agreed_stories(plans, monkeypatch)
    workflow = load("briefs", monkeypatch)
    passed(workflow)
    owner_change.change(made.NAME, "brief", "Open with the people.", "the-west")
    found = early.batch(workflow)
    assert found["write-draft the-west"].status == ASKS and found["write-draft the-east"].status in early.PASSING


def test_a_correction_with_no_true_quote_goes_back_to_its_writer(plans, monkeypatch):
    agreed_stories(plans, monkeypatch)
    workflow = load("briefs", monkeypatch)
    passed(workflow)
    correction(plans)
    change(plans, "stories/the-east/corrections.yaml",
           lambda data: data["corrections"][0].update(quote="words that no source of this collection has"))
    found = early.batch(workflow)
    assert found["write-draft the-east"].status == ASKS and found["settle-corrections"].status in early.PASSING


def test_an_overview_with_a_fault_asks_the_planner_and_holds_the_cut_and_the_agreement(plans, monkeypatch):
    agreed_stories(plans, monkeypatch)
    workflow = load("briefs", monkeypatch)
    passed(workflow)
    file = plans / made.NAME / "sources/west.urls"
    whole = file.read_text()
    file.write_text(whole + "https://example.org/a-new-one\n")            # with no note, and not fetched
    found = early.batch(workflow)
    assert found["settle-corrections"].status == ASKS
    assert found["cut-events the-west"].status == found["agree-briefs"].status == BLOCKED
    file.write_text("".join(whole.splitlines(keepends=True)[:4]))
    assert early.batch(workflow)["settle-corrections"].status == ASKS


def test_a_fault_in_the_events_of_any_part_asks_the_planner(plans, monkeypatch):
    agreed_stories(plans, monkeypatch)
    workflow = load("briefs", monkeypatch)
    change(plans, "events/east.yaml", lambda data: data["events"][1].update(first="1914-10-09"))
    found = early.batch(workflow)
    assert found["settle-corrections"].status == ASKS and "lakes-1914" in str(found["settle-corrections"].context)


def test_a_broken_list_of_stories_asks_the_planner_and_no_surveyor(plans, monkeypatch):
    """An event proved by a source of a story, as the planner takes it from a correction, stays proved while the list
    of stories is broken, or has the story no more."""
    change(plans, "events/west.yaml",
           lambda data: data["events"][2]["proof"][0].update(file=made.source("the-west")))
    workflow = load("collection", monkeypatch)
    passed(workflow, "review-part", "review-events")
    file = plans / made.NAME / "stories.yaml"
    whole = file.read_text()
    for broken in ("stories: [", whole.replace("the-west", "the-front").replace("town-1914", "town-1915")):
        file.write_text(broken)
        found = early.batch(workflow)
        assert found["write-events west"].status in early.PASSING and found["write-stories"].status == ASKS


def test_no_brief_is_agreed_on_lists_that_fail_or_changed(plans, monkeypatch):
    agreed_stories(plans, monkeypatch)
    workflow = load("briefs", monkeypatch)
    passed(workflow)
    failed(workflow, "review-collection", "settle-corrections", {"says": "The siege is told nowhere."})
    with pytest.raises(agree_collection.Refused, match="passed the lists"):
        agree_collection.agree(made.NAME, "briefs", "owner")
    passed(workflow)
    change(plans, "events/east.yaml", lambda data: data["events"][1].update(says="Another thing."))
    with pytest.raises(agree_collection.Refused, match="cut from the lists"):
        agree_collection.agree(made.NAME, "briefs", "owner")


def test_the_owners_wish_goes_to_the_planner_and_the_stop_comes_again(plans, monkeypatch):
    with pytest.raises(owner_change.Refused, match="never agreed"):
        owner_change.change(made.NAME, "wish", "Give it a line.", "the-west")
    agreed_stories(plans, monkeypatch)
    workflow = load("briefs", monkeypatch)
    passed(workflow)
    change(plans, "stories.yaml", lambda data: data["stories"][0].update(about="It ends in the autumn."))
    assert go_on(workflow)["cut-events the-west"].status == BLOCKED
    owner_change.change(made.NAME, "wish", "Let it end in September.", "the-west")
    assert early.batch(workflow)["settle-corrections"].status == ASKS
    change(plans, "stories.yaml", lambda data: data["stories"][0].update(about="It ends on 1 September 1914."))
    change(plans, "stories/the-west/corrections.yaml",
           lambda data: data["corrections"][0].update(answer="changed", reason="The owner's."))
    found = go_on(workflow)
    assert found["settle-corrections"].status in early.PASSING and found["cut-events the-west"].status == BLOCKED


def test_what_the_stories_leave_out_waits_for_the_owner_too(plans, monkeypatch):
    agreed_stories(plans, monkeypatch)
    workflow = load("briefs", monkeypatch)
    change(plans, "events/east.yaml", lambda data: data["events"].append(
        made.event("raid-1914", "1914-10-20", kind="raid", part="east")))
    change(plans, "stories.yaml",
           lambda data: data.update(left_out=[{"event": "raid-1914", "reason": "Too small."}]))
    go_on(workflow)
    passed(workflow)
    go_on(workflow)
    passed(workflow)
    found = early.batch(workflow)["agree-briefs"]
    assert found.status == BLOCKED and found.context["left"] == ["raid-1914"]


def test_what_is_made_of_a_draft_is_made_again_before_it_is_read(plans, monkeypatch):
    agreed_stories(plans, monkeypatch)
    workflow = load("briefs", monkeypatch)
    brief, reading = plans / made.NAME / "stories/the-west/brief.md", plans / made.NAME / "reading.md"
    whole = brief.read_text()
    brief.write_text("An older brief.")
    assert "not made of the draft" in early.batch(workflow)["review-draft the-west"].message
    brief.write_text(whole)
    passed(workflow, "review-draft")
    reading.write_text("An older reading.")
    assert "not made of the drafts" in early.batch(workflow)["review-collection"].message


def test_no_draft_is_asked_for_while_a_source_is_missing(plans, monkeypatch):
    agreed_stories(plans, monkeypatch)
    (plans / made.NAME / "stories/the-west/draft.yaml").unlink()
    next((plans / made.NAME / "stories/the-west/.sources").iterdir()).unlink()
    found = early.batch(load("briefs", monkeypatch))["write-draft the-west"]
    assert found.status == BLOCKED and "not fetched" in found.message


def test_an_answer_the_planner_wrote_badly_asks_the_planner(plans, monkeypatch):
    """The story waits for the owner, so its writer cannot be asked to put the file right."""
    agreed_stories(plans, monkeypatch)
    workflow = load("briefs", monkeypatch)
    passed(workflow)
    correction(plans)
    change(plans, "stories.yaml", lambda data: data["stories"][1].update(about="It ends in the spring."))
    file = plans / made.NAME / "stories/the-east/corrections.yaml"
    file.write_text(file.read_text() + "    reason: the line: broken\n")
    found = go_on(workflow)
    assert found["cut-events the-east"].status == BLOCKED and found["settle-corrections"].status == ASKS
    assert "corrections.yaml" in str(found["settle-corrections"].context)


# what stands beside them


def test_the_fingerprints_of_the_command_are_the_producers_own(plans, monkeypatch):
    for name in ("collection", "briefs"):
        for task in load(name, monkeypatch).tasks:
            work = {"write-events": lambda: ("events", task.part), "write-stories": lambda: ("stories",),
                    "write-draft": lambda: ("draft", task.member), "settle-corrections": lambda: ("lists",),
                    }.get(task.get_name())
            if work:
                assert of_collection((made.NAME, *work())) == task.review_fingerprint()
                assert changes.age(task.review_fingerprint()) is not None


def test_the_tools_find_the_reviews_where_winslow_keeps_them(plans, monkeypatch):
    for name in ("collection", "briefs"):
        workflow = load(name, monkeypatch)
        passed(workflow)
        for task in workflow.tasks:
            if isinstance(task, Reviewer):
                own = {key: getattr(task, key) for key in ("member", "part") if getattr(task, key, None)}
                assert collection_reviews.folder(made.NAME, name, task.get_name(), own).path == task.review_folder.path


def test_the_launcher_walks_an_agreed_list_to_the_owners_stop(plans, monkeypatch, capsys):
    """The real launcher: the reviewers are started once each, and the stop starts nobody and ends the run."""
    agreed_stories(plans, monkeypatch)
    workflow = load("briefs", monkeypatch)

    def reviews(live, name, sent):
        for task in workflow.tasks:
            if isinstance(task, Reviewer) and task.get_agent_name() == name:
                task.write_review({}, task.get_fingerprints())

    live = early.Live(workflow, monkeypatch, {"brief-reviewer": reviews, "collection-reader": reviews},
                      story=made.NAME).go()
    assert sorted(live.names()) == ["brief-reviewer-the-east", "brief-reviewer-the-west", "collection-reader"]
    assert not live.rounds[-1]
    said = capsys.readouterr().out
    assert "agree-briefs" in said and "stuck" not in said


def test_the_launcher_starts_a_historian_for_each_part_and_then_one_for_all(plans, monkeypatch):
    workflow = load("collection", monkeypatch)

    def reviews(live, name, sent):
        for task in workflow.tasks:
            if isinstance(task, Reviewer) and task.get_agent_name() == name and task.get_name() in str(sent):
                task.write_review({}, task.get_fingerprints())

    live = early.Live(workflow, monkeypatch, {"collection-historian": reviews}, story=made.NAME).go()
    names = live.names()
    assert sorted(names[:2]) == ["collection-historian-east", "collection-historian-west"]
    assert set(names[2:]) == {"collection-historian"}
    assert [key for key, one in live.last.items() if one["status"] == "BLOCKED"][0].startswith("agree-stories")


def test_the_launcher_starts_a_collection_by_its_own_option():
    import launcher

    assert launcher.start_values("briefs", made.NAME) == {"collection": made.NAME}
    assert launcher.start_values("outline", "a-story") == {"story": "a-story"}


# at the size of a large collection


def test_a_half_list_starts_nobody_until_its_surveyor_ends(plans, monkeypatch):
    """The surveyor's first save stands by every rule, so its task is complete and its review is asked for."""
    (plans / made.NAME / "stories.yaml").unlink()
    whole = yaml.safe_load((plans / made.NAME / "events/west.yaml").read_text())
    (plans / made.NAME / "events/west.yaml").unlink()
    workflow, read = load("collection", monkeypatch), []

    def surveys(live, name, sent):
        made.write(plans / made.NAME, "events/west.yaml", {"events": whole["events"][:1]})
        live.launcher.agents[name] = at_work

    def reads(live, name, sent):
        read.append((name, len(yaml.safe_load((plans / made.NAME / "events/west.yaml").read_text())["events"])))

    at_work = SimpleNamespace(process=SimpleNamespace(poll=lambda: None))
    live = early.Live(workflow, monkeypatch, {"surveyor-west": surveys, "collection-historian": reads}, story=made.NAME)
    monkeypatch.setattr(live.launcher, "costs_line", lambda *given: {"usd": 0, "seconds": 0})
    for _ in range(3):
        assert asyncio.run(live.launcher.round())
    assert "collection-historian-east" in live.names() and "collection-historian-west" not in live.names()
    made.write(plans / made.NAME, "events/west.yaml", whole)
    at_work.process.poll, at_work.log = (lambda: 0), plans / "none"
    at_work.process.returncode = 0
    for _ in range(2):
        asyncio.run(live.launcher.round())
    assert ("collection-historian-west", 3) in read


def test_a_planner_that_adds_an_address_and_then_an_event_is_not_stuck(plans, monkeypatch, capsys):
    folder = plans / made.NAME
    stories = yaml.safe_load((folder / "stories.yaml").read_text())
    (folder / "stories.yaml").unlink()
    workflow, steps = load("collection", monkeypatch), []

    def reviews(live, name, sent):
        for task in workflow.tasks:
            if isinstance(task, Reviewer) and task.get_agent_name() == name and task.get_name() in str(sent):
                task.write_review({}, task.get_fingerprints())

    def plans_it(live, name, sent):
        steps.append(sent[0]["message"])
        if len(steps) == 1:
            address = made.PLACES["west"].format(6)
            with (folder / "sources/west.urls").open("a") as urls:
                urls.write(f"{address}  # one more history\n")
            made.write(folder, f"sources/.west/{made.source('west', 6).split('/', 1)[1]}", made.TEXT)
        elif len(steps) == 2:
            change(plans, "events/west.yaml",
                   lambda data: data["events"].append(made.event("bridge-1914", "1914-09-20", kind="movement")))
        else:
            stories["stories"][0]["owns"].append({"event": "bridge-1914", "as": "page"})
            made.write(folder, "stories.yaml", stories)

    early.Live(workflow, monkeypatch, {"collection-historian": reviews, "collection-planner": plans_it},
               story=made.NAME).go()
    assert steps == ["stories.yaml is not written"] * 3
    assert "stuck" not in capsys.readouterr().out


def test_an_address_the_planner_adds_for_a_missing_event_is_a_new_ask_in_briefs(plans, monkeypatch):
    agreed_stories(plans, monkeypatch)
    made.write(plans / made.NAME, "stories/the-west/corrections.yaml", {"corrections": [
        {"kind": "missing", "says": "The bridge.", "file": made.source("west"), "quote": made.QUOTE}]})
    workflow = load("briefs", monkeypatch)
    before = early.batch(workflow)["settle-corrections"]
    with (plans / made.NAME / "sources/west.urls").open("a") as urls:
        urls.write(f"{made.PLACES['west'].format(6)}  # one more history\n")
    after = early.batch(workflow)["settle-corrections"]
    assert before.status == after.status == ASKS and before.message == after.message
    assert before.context != after.context


def test_every_reviewer_of_a_collection_has_the_one_limit(plans, monkeypatch):
    found = {task.get_name(): task.get_max_reviews() for name in ("collection", "briefs")
             for task in load(name, monkeypatch).tasks if isinstance(task, Reviewer)}
    assert found == dict.fromkeys(
        ("review-part", "review-events", "review-stories", "review-draft", "review-collection"),
        collection_reviews.LIMIT)
    assert collection_reviews.LIMIT == 10


def test_failures_too_long_for_a_signal_are_read_in_their_file(plans, monkeypatch):
    workflow = load("collection", monkeypatch)
    one = next(task for task in workflow.tasks if task.get_name() == "review-part" and task.part == "west")
    key = one.reviewed_tasks[0].identity_key
    failures = [{"event": f"e-{number}", "says": "The source says another day. " * 20} for number in range(70)]
    folder = one.write_review({key: failures}, one.get_fingerprints())
    found = early.batch(workflow)["write-events west"]
    assert found.status == ASKS and found.message == "the reviews have failures"
    assert found.context["failures"][one.identity_key].endswith(str(folder / f"{key}.yaml"))
    assert found.context["instructions"].endswith("write_events.md")


def test_one_thread_judges_a_changed_list_and_the_others_take_its_answer(plans, monkeypatch):
    judged, count = rules.judged, []

    def slow(chosen, files, params):
        count.append(chosen.name)
        time.sleep(0.05)
        return judged(chosen, files, params)

    monkeypatch.setattr(rules, "judged", slow)
    change(plans, "events/west.yaml", lambda data: data["events"][0].update(says="Another text."))
    with ThreadPoolExecutor(12) as pool:
        found = list(pool.map(lambda _: rules.run("events", plans / made.NAME, part="west"), range(12)))
    assert count == ["events"] and all(one is found[0] for one in found)


def test_the_plan_reads_no_file_again_that_has_its_old_stamp(plans, monkeypatch):
    folder, asked = plans / made.NAME, []
    unchanged = collection.unchanged
    monkeypatch.setattr(collection, "unchanged", lambda seen: asked.append(1) or unchanged(seen))
    plan = collection.current(folder)
    names = plan.members
    collection.current(folder)
    asked.clear()
    assert collection.current(folder) is plan and not asked
    os.utime(folder / "stories.yaml", (1, 1))
    assert collection.current(folder) is plan and asked, "a file with a new time and the same words is the same file"
    change(plans, "stories.yaml", lambda data: data["stories"][0].update(id="the-far-west"))
    assert collection.current(folder).members != names
