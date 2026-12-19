"""A review waits until the work it is asked for has stood as it is (story.constraints.Quiet)."""

import asyncio
import os
import time
from types import SimpleNamespace

import pytest
from test_launcher import a_launcher, local  # noqa: F401
from winslow.exceptions import ConstraintRejection
from winslow.review.state import ReviewState

from story import changes, constraints, reviews


@pytest.fixture
def work(tmp_path, monkeypatch):
    """A reviewer of two producers, each with a snapshot of its work, and the wait at five minutes."""
    monkeypatch.setattr(changes, "SNAPSHOTS", tmp_path)
    monkeypatch.setattr(constraints, "QUIET", 300)
    producers = [
        SimpleNamespace(
            identity_key=key, review_fingerprint=lambda key=key: f"fp-{key}", get_name=lambda: "write-texts"
        )
        for key in ("texts-010", "texts-020")
    ]
    states = {p.identity_key: ReviewState.REVIEW for p in producers}
    reviewer = SimpleNamespace(review_states=lambda: [SimpleNamespace(producer=k, state=s) for k, s in states.items()])
    monkeypatch.setattr(reviews, "reviewed", lambda task: producers)
    for producer in producers:
        (tmp_path / f"{producer.review_fingerprint()}.json").write_text("{}")
    return SimpleNamespace(reviewer=reviewer, states=states, path=tmp_path)


def aged(work, key, seconds):
    at = time.time() - seconds
    os.utime(work.path / f"fp-{key}.json", (at, at))


def test_the_age_of_a_work_is_the_age_of_its_snapshot(work):
    aged(work, "texts-010", 90)
    assert 89 < changes.age("fp-texts-010") < 92
    assert changes.age("fp-of-no-snapshot") is None


def test_a_review_waits_while_a_work_it_is_asked_for_has_just_changed(work):
    aged(work, "texts-010", 400)
    aged(work, "texts-020", 100)
    with pytest.raises(ConstraintRejection) as refused:
        constraints.Quiet(None).apply(work.reviewer)
    assert "changed 100 s ago" in str(refused.value) and "5 minutes" in str(refused.value)


def test_a_review_starts_once_each_work_has_stood_for_the_wait(work):
    aged(work, "texts-010", 400)
    aged(work, "texts-020", 301)
    assert constraints.Quiet(None).apply(work.reviewer) is True


def test_a_work_the_reviewer_passed_holds_nothing_back(work):
    # a typed change that does not ask this reviewer: its pass carries over, and it has nothing to wait for
    aged(work, "texts-010", 400)
    aged(work, "texts-020", 5)
    work.states["texts-020"] = ReviewState.PASSED
    assert constraints.Quiet(None).apply(work.reviewer) is True


def test_a_work_with_no_snapshot_holds_nothing_back(work):
    for file in work.path.glob("*.json"):
        file.unlink()
    assert constraints.Quiet(None).apply(work.reviewer) is True


def test_no_wait_is_no_wait(work, monkeypatch):
    monkeypatch.setattr(constraints, "QUIET", 0)
    assert constraints.Quiet(None).apply(work.reviewer) is True


ROSTER = [{"key": "check-texts-1", "groups": ["fact-checker"], "agent_name": "fact-checker-040"}]


def test_the_launcher_goes_on_while_a_review_waits_and_starts_nobody(local):  # noqa: F811
    waiting = {
        "check-texts-1": {
            "status": "BLOCKED",
            "signal_message": "the work of write-texts changed 8 s ago",
            "signal_context": {"quiet_in": 293},
        }
    }
    one = a_launcher(waiting, ROSTER)
    assert asyncio.run(one.round()) is True
    assert not local.started


def test_the_launcher_ends_on_a_task_that_is_blocked_for_another_reason(local):  # noqa: F811
    blocked = {"check-texts-1": {"status": "BLOCKED", "signal_message": "a producer has open failures"}}
    assert asyncio.run(a_launcher(blocked, ROSTER).round()) is False
