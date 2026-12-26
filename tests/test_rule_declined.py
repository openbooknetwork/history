"""The overseer rules on the failures a producer declined: the task `rule-declined` (story.tasks.declined) and its
tool (story.tools.rule_declined), on the pre-plan of the story of tests/new_form_story.py. That workflow has one
reviewer, the editor, and one producer for each section."""

import asyncio
import io
import os
import sys
import time
from pathlib import Path

import pytest
import yaml
from winslow import Reviewer
from winslow.review import ReviewFile

from story import constraints
from story.tools import rule_declined
from tests import early
from tests.early import root  # noqa: F401 - the fixture

ASKS, BLOCKED = "ACTION REQUIRED", "BLOCKED"
SAYS = "The page stands in 010 too."
REPLY = "The brief gives the page to 020 alone."


@pytest.fixture
def lists(root, monkeypatch):  # noqa: F811
    """The pre-plan of the story, with every review passed."""
    early.build(root)
    workflow = early.load("pre-plan", early.STORY, monkeypatch, root / "content")
    early.passed(workflow)
    return workflow


def failed(workflow, *failures):
    """The editor's next round, with these failures for the page list of 020. Returns that producer's file."""
    reviewer = next(task for task in workflow.tasks if isinstance(task, Reviewer))
    producer = next(task for task in reviewer.reviewed_tasks if task.section == "020")
    folder = reviewer.write_review({producer.identity_key: list(failures)}, reviewer.get_fingerprints())
    return folder / f"{producer.identity_key}.yaml"


def decline(file, reply=REPLY):
    """What a producer does that leaves its work as it is: a `reply` on each failure, and `actioned`."""
    data = yaml.safe_load(file.read_text())
    data["failures"] = [{**failure, "reply": reply} for failure in data["failures"]]
    file.write_text(yaml.safe_dump({**data, "actioned": True}, sort_keys=False))


def test_a_declined_file_asks_the_overseer_with_the_failure_and_its_reply(lists):
    # written first: a state asked for as an enum member matches no pair, and the task then passes for good
    file = failed(lists, {"page": "the-lakes", "says": SAYS})
    decline(file)
    found = early.batch(lists)
    assert found["write-page-list 020"].status == BLOCKED
    one = found["rule-declined"]
    assert one.status == ASKS and one.agent == "overseer"
    assert one.message == "1 declined failure has no ruling"
    assert one.context["instructions"] == "workflows/pre_plan/tasks/overseer/rule_declined.md"
    (pair,) = one.context["declined"]
    assert pair["file"] == str(file.resolve()) and pair["producer"].startswith("write-page-list-")
    assert pair["reviewer"].startswith("review-page-lists-")
    assert pair["failures"] == [{"index": 0, "page": "the-lakes", "says": SAYS, "reply": REPLY}]


def test_with_nothing_declined_the_task_is_completed(lists):
    assert early.batch(lists)["rule-declined"].status in early.PASSING
    # a failure the producer has still to answer is Winslow's own to ask for
    failed(lists, {"page": "the-lakes", "says": SAYS})
    found = early.batch(lists)
    assert found["write-page-list 020"].status == ASKS and found["rule-declined"].status in early.PASSING


def ruled_on(file, rulings, **more):
    """The tool's lines for these rulings on the file, given as the entries of its YAML."""
    return rule_declined.rule(early.STORY, str(file), yaml.safe_dump(rulings), **more)


def decisions(lists):
    file = lists.tasks[0].story / ".plan" / "decisions.md"
    return file.read_text().splitlines() if file.is_file() else []


def test_a_dropped_failure_leaves_the_file_and_the_producer_goes_on(lists):
    file = failed(lists, {"page": "the-lakes", "says": SAYS})
    decline(file)
    # a last line with no end, as a hand leaves it
    (lists.tasks[0].story / ".plan" / "decisions.md").write_text("- step pre-plans: done")
    said = ruled_on(file, [{"index": 0, "ruling": "drop", "reason": "The brief gives it to 020."}], today="2026-12-27")
    assert said[-1] == "the pair should now read passed, or review where the reviewer's own change is still to be read"
    data = yaml.safe_load(file.read_text())
    assert data["failures"] == [] and data["actioned"] is False
    # the failure and its reply stay readable, for the reviewer's next round and for whoever reads the run
    assert data["ruled"] == [{"page": "the-lakes", "says": SAYS, "reply": REPLY, "ruling": "drop",
                              "reason": "The brief gives it to 020.", "date": "2026-12-27"}]
    found = early.batch(lists)
    assert not {name: one.status for name, one in found.items() if one.status not in early.PASSING}
    reviewer, producer = file.parents[1].name, file.stem
    line = (f"- 2026-12-27 ruling on a declined failure: {reviewer} on {producer}, page the-lakes: dropped — "
            "The brief gives it to 020.")
    assert decisions(lists) == ["- step pre-plans: done", line]


def test_an_upheld_failure_comes_back_to_its_producer_with_the_ruling(lists):
    file = failed(lists, {"page": "the-lakes", "says": SAYS})
    decline(file)
    said = ruled_on(file, [{"index": 0, "ruling": "uphold", "reason": "010 tells the lakes too."}])
    assert said[-1].startswith("the pair should now read fix")
    found = early.batch(lists)
    one = found["write-page-list 020"]
    assert one.status == ASKS and one.message == "the reviews have failures"
    assert list(one.context["failures"].values()) == [[
        {"page": "the-lakes", "says": SAYS, "reply": REPLY, "ruling": "uphold", "reason": "010 tells the lakes too."}]]
    assert found["rule-declined"].status in early.PASSING
    assert decisions(lists)[-1].endswith("page the-lakes: upheld — 010 tells the lakes too.")


def test_a_failure_declined_again_after_its_ruling_is_a_persons(lists):
    file = failed(lists, {"page": "the-lakes", "says": SAYS})
    decline(file)
    ruled_on(file, [{"index": 0, "ruling": "uphold", "reason": "010 tells the lakes too."}])
    decline(file, "It does not.")
    one = early.batch(lists)["rule-declined"]
    # no ask: a second ruling of the overseer on the same failure would go round for ever
    assert one.status == BLOCKED
    assert one.message == "1 failure is declined again after its ruling: a person rules with --again"
    assert one.context["rule"] == f"uv run python -m story.tools.rule_declined {early.STORY} <file> --again"
    assert one.context["declined"][0]["failures"][0]["ruling"] == "uphold"
    # the person's ruling ends it
    ruled_on(file, [{"index": 0, "ruling": "drop", "reason": "The producer is right."}], again=True)
    assert not {name: o.status for name, o in early.batch(lists).items() if o.status not in early.PASSING}
    assert decisions(lists)[-1].endswith(
        'page the-lakes: dropped (before: upheld, "010 tells the lakes too.") — The producer is right.')


def test_a_failure_that_waits_blocks_the_task_and_asks_nobody(lists):
    file = failed(lists, {"page": "the-lakes", "says": SAYS}, {"page": "the-march", "says": "It has no end."})
    decline(file)
    said = ruled_on(file, [{"index": 0, "ruling": "wait", "for": "plan", "reason": "The plan names no stage."},
                           {"index": 1, "ruling": "uphold", "reason": "The page has no end."}])
    assert said[-1] == ("the pair should now read declined, as before: 1 of its failures wait, so the producer is "
                        "not asked")
    data = yaml.safe_load(file.read_text())
    # the producer is asked for its whole file or not at all
    assert data["actioned"] is True and [f.get("waits") for f in data["failures"]] == ["plan", None]
    found = early.batch(lists)
    assert found["write-page-list 020"].status == BLOCKED
    one = found["rule-declined"]
    assert one.status == BLOCKED and one.message == "1 declined failure waits for the plan"
    assert one.context["declined"][0]["failures"][0]["reason"] == "The plan names no stage."
    assert "--again" in one.context["rule"]
    # the wait ends with a second ruling, once the plan is put right; the upheld failure keeps its ruling
    ruled_on(file, [{"index": 0, "ruling": "uphold", "reason": "The plan now names it."}], again=True)
    data = yaml.safe_load(file.read_text())
    assert data["actioned"] is False and [f["ruling"] for f in data["failures"]] == ["uphold", "uphold"]
    found = early.batch(lists)
    assert found["write-page-list 020"].status == ASKS and found["rule-declined"].status in early.PASSING
    assert decisions(lists)[-1].endswith(
        'page the-lakes: upheld (before: waits for the plan, "The plan names no stage.") — The plan now names it.')


def test_waits_for_the_plan_and_for_a_person_are_both_named(lists):
    file = failed(lists, {"page": "the-lakes", "says": SAYS}, {"page": "the-march", "says": "It has no end."})
    decline(file)
    ruled_on(file, [{"index": 0, "ruling": "wait", "for": "plan", "reason": "The plan names no stage."},
                    {"index": 1, "ruling": "wait", "for": "person", "reason": "It needs research."}])
    one = early.batch(lists)["rule-declined"]
    assert one.status == BLOCKED and one.message == "2 declined failures wait for the plan and for a person"


def test_a_review_file_that_cannot_be_read_asks_the_overseer(lists):
    file = failed(lists, {"page": "the-lakes", "says": SAYS})
    # a reply with a colon and no quotes
    file.write_text(file.read_text().replace("actioned: false", "actioned: true").replace(
        f"says: {SAYS}", f"says: {SAYS}\n  reply: The brief: 020 alone: no other."))
    one = early.batch(lists)["rule-declined"]
    # an unread pair must never read as "nothing declined"
    assert one.status == ASKS and one.message == "1 review cannot be read" and one.context["declined"] == []
    (unread,) = one.context["unread"]
    assert unread["producer"] == file.stem and str(file) in unread["error"]


def test_the_ruling_waits_until_the_declined_file_is_quiet(lists, monkeypatch):
    file = failed(lists, {"page": "the-lakes", "says": SAYS})
    decline(file)
    monkeypatch.setattr(constraints, "QUIET", 300)
    one = early.batch(lists)["rule-declined"]
    # the producer may still be at work: the launcher waits on `quiet_in`, and starts nobody
    assert one.status == BLOCKED and "changed 0 s ago" in one.message and 295 < one.context["quiet_in"] <= 301
    at = time.time() - 301
    os.utime(file, (at, at))
    assert early.batch(lists)["rule-declined"].status == ASKS


def test_a_file_that_waits_is_not_held_by_the_quiet(lists, monkeypatch):
    file = failed(lists, {"page": "the-lakes", "says": SAYS})
    decline(file)
    ruled_on(file, [{"index": 0, "ruling": "wait", "for": "person", "reason": "It needs research."}])
    monkeypatch.setattr(constraints, "QUIET", 300)
    one = early.batch(lists)["rule-declined"]
    # the tool has just written the file, and the overseer that checks its task reads what the failure waits for
    assert one.status == BLOCKED and one.message == "1 declined failure waits for a person"


def test_a_pair_at_its_limit_is_not_this_tasks(lists, monkeypatch):
    reviewer = next(task for task in lists.tasks if isinstance(task, Reviewer))
    monkeypatch.setattr(type(reviewer), "max_reviews", 1)
    file = failed(lists, {"page": "the-lakes", "says": SAYS})
    decline(file)
    found = early.batch(lists)
    assert found["write-page-list 020"].status == BLOCKED and "limit" in found["write-page-list 020"].message
    assert found["rule-declined"].status in early.PASSING


def test_a_long_list_is_cut_to_fit_a_signal(lists):
    long = "x" * 5000
    file = failed(lists, *({"page": f"page-{at}", "says": long} for at in range(60)))
    decline(file, long)
    one = early.batch(lists)["rule-declined"]
    assert one.status == ASKS and one.message == "60 declined failures have no ruling"
    failures = one.context["declined"][0]["failures"]
    assert len(failures) == 41 and failures[-1] == "and 20 more"
    assert failures[39] == {"index": 39, "page": "page-39", "says": long[:200], "reply": long[:200]}


# the tool


def two(lists):
    file = failed(lists, {"page": "the-lakes", "says": SAYS}, {"page": "the-march", "says": "It has no end."})
    decline(file)
    return file


DROP, UPHOLD = {"ruling": "drop", "reason": "It is wrong."}, {"ruling": "uphold", "reason": "It holds."}


def test_one_call_rules_on_a_whole_file(lists):
    file = two(lists)
    said = ruled_on(file, [{"index": 0, **DROP}, {"index": 1, **UPHOLD}])
    assert [line.split(", ", 1)[1] for line in said[:-1]] == ["page the-lakes: dropped — It is wrong.",
                                                              "page the-march: upheld — It holds."]
    data = yaml.safe_load(file.read_text())
    # the second failure is the one that was upheld: no index was read after the drop moved it
    assert [(f["page"], f["ruling"]) for f in data["failures"]] == [("the-march", "uphold")]
    assert [(f["page"], f["ruling"]) for f in data["ruled"]] == [("the-lakes", "drop")]
    assert data["actioned"] is False and len(decisions(lists)) == 2


def test_the_file_is_moved_in_under_a_name_winslow_does_not_read(lists, monkeypatch):
    file, moved = two(lists), []
    replace = os.replace
    monkeypatch.setattr(rule_declined.os, "replace", lambda new, old: (moved.append(Path(new)), replace(new, old)))
    ruled_on(file, [{"index": 0, **DROP}, {"index": 1, **UPHOLD}])
    # Winslow reads every `*.yaml` of a round, a dot name too, and a round is parsed when its folder changes
    (new,) = moved
    assert new.parent == file.parent and new.name.startswith(".") and new.suffix != ".yaml"
    assert not list(file.parent.glob(".*")) and ReviewFile.read(file, 2).failures[0]["ruling"] == "uphold"


REFUSED = [
    ([{"index": 0, **DROP}], "no entry for 1"),
    ([{"index": 0, **DROP}, {"index": 2, **UPHOLD}], "index 2: the file has 2 failures"),
    ([{"index": 0, **DROP}, {"index": 1, **UPHOLD}, {"index": 1, **DROP}], "index 1 has two entries"),
    ([{"index": 0, **DROP}, {"index": 1, "ruling": "pass", "reason": "It holds."}], "the ruling is 'pass'"),
    ([{"index": 0, **DROP}, {"index": 1, "ruling": "uphold", "reason": " "}], "index 1: no reason"),
    ([{"index": 0, **DROP}, {"index": 1, "ruling": "wait", "reason": "Later."}], "a wait names what it waits for"),
    ([{"index": 0, **DROP}, {"index": 1, **UPHOLD, "for": "plan"}], "`for` goes with `wait` alone"),
    ([], "the rulings on stdin are a list"),
    ({"index": 0, **DROP}, "the rulings on stdin are a list"),
]


@pytest.mark.parametrize("rulings, why", REFUSED)
def test_a_call_that_cannot_be_carried_out_whole_writes_nothing(lists, rulings, why):
    file = two(lists)
    before = file.read_text()
    with pytest.raises(rule_declined.Refused, match=why):
        ruled_on(file, rulings)
    assert file.read_text() == before and not decisions(lists)


def test_a_ruling_is_replaced_only_with_again(lists):
    file = two(lists)
    ruled_on(file, [{"index": 0, **UPHOLD}, {"index": 1, "ruling": "wait", "for": "person", "reason": "Later."}])
    before = file.read_text()
    with pytest.raises(rule_declined.Refused, match="index 1 carries a ruling already"):
        ruled_on(file, [{"index": 1, **UPHOLD}])
    # nothing to rule on is no ruling: it would set `actioned` back with no line in decisions.md
    with pytest.raises(rule_declined.Refused, match="the rulings on stdin are a list"):
        ruled_on(file, [], again=True)
    assert file.read_text() == before and len(decisions(lists)) == 2
    ruled_on(file, [{"index": 1, **DROP}], again=True)
    assert yaml.safe_load(file.read_text())["failures"] == [
        {"page": "the-lakes", "says": SAYS, "reply": REPLY, "ruling": "uphold", "reason": "It holds."}]


def test_a_file_whose_producer_declined_nothing_is_refused(lists):
    file = failed(lists, {"page": "the-lakes", "says": SAYS})
    before = file.read_text()
    with pytest.raises(rule_declined.Refused, match="does not hold `actioned: true`"):
        ruled_on(file, [{"index": 0, **DROP}])
    assert file.read_text() == before


def test_only_a_reviewers_last_file_of_the_story_is_ruled_on(lists, tmp_path):
    old = two(lists)
    new = two(lists)
    with pytest.raises(rule_declined.Refused, match="the reviewer's last round is"):
        ruled_on(old, [{"index": 0, **DROP}, {"index": 1, **DROP}])
    with pytest.raises(rule_declined.Refused, match="is a review of a-story, not of another-story"):
        rule_declined.place("another-story", str(new))
    # a file of the same form that Winslow does not read: a copy of the reviews, kept in another folder
    stray = tmp_path / "a-copy" / new.relative_to(new.parents[3])
    stray.parent.mkdir(parents=True)
    stray.write_text(new.read_text())
    for path in (stray, new.parent, new.with_name("no-such-producer.yaml")):
        with pytest.raises(rule_declined.Refused, match="is no file of a producer in a round"):
            ruled_on(path, [{"index": 0, **DROP}, {"index": 1, **DROP}])
    with pytest.raises(rule_declined.Refused, match="no story no-story"):
        rule_declined.rule("no-story", str(new), "[]")
    assert yaml.safe_load(old.read_text())["actioned"] is True and yaml.safe_load(new.read_text())["actioned"] is True


def test_the_command_reads_stdin_and_ends_with_status_1_where_it_refuses(lists, monkeypatch, capsys):
    file = two(lists)
    monkeypatch.setattr(sys, "stdin", io.StringIO("- index: 0\n  ruling: drop\n  reason: \"It is wrong.\"\n"))
    with pytest.raises(SystemExit) as ended:
        rule_declined.main([early.STORY, str(file)])
    assert str(ended.value.code).startswith("refused, and nothing is written:\nno entry for 1")
    monkeypatch.setattr(sys, "stdin", io.StringIO(
        "- index: 0\n  ruling: drop          # the reply holds\n  reason: \"It is wrong.\"\n"
        "- index: 1\n  ruling: wait\n  for: plan\n  reason: \"The plan names no stage: it must.\"\n"))
    rule_declined.main([early.STORY, str(file), "--again"])
    assert "page the-march: waits for the plan — The plan names no stage: it must." in capsys.readouterr().out
    # the file is read as Winslow reads it, colon and all
    assert ReviewFile.read(file, 2).failures[0]["reason"] == "The plan names no stage: it must."


# the launcher, on the live workflow


def test_the_launcher_starts_the_overseer_and_the_producer_goes_on_after_the_ruling(lists, monkeypatch, capsys):
    file = failed(lists, {"page": "the-lakes", "says": SAYS})
    decline(file)

    def overseer(live, name, sent):
        (ask,) = sent
        (pair,) = ask["context"]["declined"]
        ruled_on(pair["file"], [{"index": 0, "ruling": "drop", "reason": "The brief gives it to 020."}])

    live = early.Live(lists, monkeypatch, {"overseer": overseer})
    while asyncio.run(live.launcher.round()):
        assert len(live.started) < 4
    # the producer was BLOCKED all the while: nothing but the overseer's ruling moves it
    assert [name for name, _ in live.started] == ["overseer"]
    assert {one["status"] for one in live.last.values()} <= {"COMPLETED", "COMPLETED_PREVIOUSLY"}
    assert "stuck" not in capsys.readouterr().out


def test_the_launcher_ends_with_a_blocked_line_where_a_failure_waits(lists, monkeypatch, capsys):
    file = failed(lists, {"page": "the-lakes", "says": SAYS})
    decline(file)

    def overseer(live, name, sent):
        ruled_on(file, [{"index": 0, "ruling": "wait", "for": "plan", "reason": "The plan names no stage."}])

    live = early.Live(lists, monkeypatch, {"overseer": overseer})
    while asyncio.run(live.launcher.round()):
        assert len(live.started) < 4
    said = capsys.readouterr().out
    key = next(task.identity_key for task in lists.tasks if task.get_name() == "rule-declined")
    assert [name for name, _ in live.started] == ["overseer"]
    assert f"BLOCKED {key}: 1 declined failure waits for the plan" in said and "stuck" not in said
