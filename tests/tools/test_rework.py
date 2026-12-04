"""The measure of a build's rework (story.tools.rework), on a small folder of rounds, snapshots and sessions: a
fact checker and a section reviewer of one section and the story auditor, each file and session with its own time."""

import json
import os

import pytest
import yaml

from story import changes
from story.tools import rework

WORKFLOW = "build-a-story-12345678"
PAGES = "content/a-story/pages/050-ichi-no-tani"
MARCH, CLIFF = f"{PAGES}/021-the-march/text/en.md", f"{PAGES}/022-the-cliff/text/en.md"
TEXT = {MARCH: "In 1184 Noriyori marches on the Taira camp.", CLIFF: "Yoshitsune rides down the cliff with 70 men."}
SNAPSHOTS = {"a": TEXT, "b": {**TEXT, CLIFF: TEXT[CLIFF].replace("70", "30")},
             "c": {MARCH: TEXT[MARCH].replace("1184", "1185"), CLIFF: TEXT[CLIFF].replace("70", "30")}}
# reviewer, round, the time of its file, the file
ROUNDS = [
    ("check-texts-1", 1, 100, {"fingerprint": "a"}),
    ("review-texts-1", 1, 200, {"fingerprint": "a", "changes": ["section-fact"], "after": "b",
                                "fixed": [{"page": "022-the-cliff", "did": "70 men; the source gives 30."}]}),
    ("check-texts-1", 2, 300, {"fingerprint": "b"}),                                  # woken by the section reviewer
    ("audit-story-1", 1, 400, {"fingerprint": "b", "changes": ["story-fact"], "after": "c"}),
    ("check-texts-1", 3, 500, {"fingerprint": "c"}),                                  # woken by the story auditor
    ("review-texts-1", 2, 600, {"fingerprint": "c"}),                                 # the same
]
# agent, the number of its session, the time it ended, its cost
IMAGES = ("check-images-1", 1, 290, {"fingerprint": "a"})   # written in the fact checker's second session
SESSIONS = [("fact-checker-050", 1, 110, 1.0), ("fact-checker-050", 2, 310, 0.8), ("fact-checker-050", 3, 510, 0.6),
            ("section-reviewer-050", 1, 210, 0.5), ("section-reviewer-050", 2, 610, 0.4),
            ("story-auditor", 1, 410, 5.0), ("section-writer-050", 1, 50, 2.0)]


def at(file, time):
    os.utime(file, (time, time))


@pytest.fixture
def local(tmp_path, monkeypatch):
    monkeypatch.setattr(changes, "SNAPSHOTS", tmp_path / "snapshots")
    changes.SNAPSHOTS.mkdir()
    for name, files in SNAPSHOTS.items():
        (changes.SNAPSHOTS / f"{name}.json").write_text(json.dumps({"part": "{}", **files}))
    for reviewer, number, time, data in ROUNDS:
        file = tmp_path / "reviews" / WORKFLOW / reviewer / f"review-{number}" / "write-texts-1.yaml"
        file.parent.mkdir(parents=True)
        file.write_text(yaml.safe_dump({"failures": [], "actioned": False, **data}))
        at(file, time)
    (tmp_path / "agents").mkdir()
    for agent, number, time, cost in SESSIONS:
        file = tmp_path / "agents" / f"a-story-{agent}-{number}.json"
        file.write_text(json.dumps({"total_cost_usd": cost, "duration_ms": 5000}))
        at(file, time)
    return tmp_path


def measured(local, until=None):
    return rework.measure(WORKFLOW, local / "reviews", local / "agents", until)


def add(local, reviewer, number, time, data, producer="write-texts-1"):
    file = local / "reviews" / WORKFLOW / reviewer / f"review-{number}" / f"{producer}.yaml"
    file.parent.mkdir(parents=True)
    file.write_text(yaml.safe_dump({"failures": [], "actioned": False, **data}))
    at(file, time)


def test_classes_sessions_and_findings_of_each_round(local):
    build = measured(local)
    assert (build.story, build.pages, build.spend) == ("a-story", 2, pytest.approx(10.3))
    assert [(r.agent, r.number, r.kind, r.session, r.cost, r.fixed) for r in build.rounds] == [
        ("fact-checker-050", 1, "first", "alone", 1.0, False),
        ("section-reviewer-050", 1, "first", "alone", 0.5, True),
        ("fact-checker-050", 2, "fix-only", "alone", 0.8, False),
        ("story-auditor", 1, "first", "alone", 5.0, True),
        # a fix of the story auditor: fix-only
        ("fact-checker-050", 3, "fix-only", "alone", 0.6, False),
        ("section-reviewer-050", 2, "fix-only", "alone", 0.4, False),
    ]
    assert build.rounds[2].wakers == {("review-texts-1", 1)}
    assert build.rounds[4].wakers == {("audit-story-1", 1)}


def test_the_figures_of_the_report(local):
    f = rework.figures(measured(local))
    assert (f.all.count, f.all.alone, f.all.usd) == (6, 6, pytest.approx(8.3))
    assert (f.fix_only.count, f.fix_only.usd, f.fix_only.nothing, f.fix_only.failures) == (3, pytest.approx(1.8), 3, 0)
    assert (f.nothing.count, f.nothing.usd) == (3, pytest.approx(1.8))
    assert {kind: s.count for kind, s in f.by_class.items() if s.count} == {"first": 3, "fix-only": 3}
    assert (f.by_task["check-texts"].count, f.by_task["check-texts"].usd) == (2, pytest.approx(1.4))
    assert f.unchecked.count == 2
    assert f.wakers == {("review-texts", "check-texts"): 1, ("audit-story", "check-texts"): 1,
                        ("audit-story", "review-texts"): 1}


def test_a_round_that_shares_its_session_or_has_none_is_counted_and_not_priced(local):
    # the fact checker's second session also checked the images, and its fourth round has no session
    add(local, IMAGES[0], IMAGES[1], IMAGES[2], IMAGES[3], producer="find-images-1")
    add(local, "check-texts-1", 4, 700, {"fingerprint": "c"})
    build = measured(local)
    by_round = {(r.agent, r.number): (r.session, r.cost) for r in build.rounds}
    assert by_round[("fact-checker-050", 2)] == ("shared", None)
    assert by_round[("fact-checker-050", 3)] == ("alone", 0.6)
    assert by_round[("fact-checker-050", 4)] == ("none", None)
    assert all(r.task != "check-images" for r in build.rounds)
    f = rework.figures(build)
    # the fix-only rounds: one shares a session, two are alone, and the USD is of those two
    assert (f.fix_only.count, f.fix_only.alone, f.fix_only.shared, f.fix_only.unmatched) == (3, 2, 1, 0)
    assert f.fix_only.usd == pytest.approx(1.0)
    assert (f.all.count, f.all.alone, f.all.shared, f.all.unmatched, f.all.usd) == (7, 5, 1, 1, pytest.approx(7.5))
    text = "\n".join(rework.report(build, verbose=True))
    assert "| check-texts | 2 | 1 | 0.60 | 0.60 | 1 | 0 | 2 | 0 | 0 |" in text
    assert "| no change | 1 | 0 | 0.00 | - | 0 | 1 |" in text
    assert "fact-checker-050 round 2: fix-only, nothing, shares a session" in text
    assert "fact-checker-050 round 4: no change, nothing, no session" in text
    assert "median" not in text


def test_the_report_gives_the_classes_the_tables_and_the_rates(local):
    text = "\n".join(rework.report(measured(local), verbose=True))
    assert "a-story (build-a-story-12345678), 2 pages" in text
    assert "6 rounds of the five text reviewers. All sessions of the story cost 10.30 USD." in text
    assert "| first | 3 | 3 | 6.50 | 2.17 | 0 | 0 |" in text
    assert "| fix-only | 3 | 3 | 1.80 | 0.60 | 0 | 0 |" in text
    assert "| producer rework | 0 | 0 | 0.00 | - | 0 | 0 |" in text
    assert "| all classes | 6 | 6 | 8.30 | 1.38 | 0 | 0 |" in text
    assert "| re-rounds (after a reviewer's first) that found nothing | 3 | 3 | 1.80 | 0.60 | 0 | 0 |" in text
    assert "| check-texts | 2 | 2 | 1.40 | 0.70 | 0 | 0 | 2 | 0 | 0 |" in text
    assert "- Fix-only rounds per page: 1.50." in text
    assert "- Failures raised in fix-only rounds: 0, in 0 rounds." in text
    assert "  - audit-story: check-texts 1, review-texts 1\n  - review-texts: check-texts 1" in text
    assert "fact-checker-050 round 2: fix-only, nothing, 0.80 USD" in text
    assert all(len(line) <= 120 for line in text.splitlines())


def test_failures_and_until(local):
    add(local, "check-texts-1", 4, 700, {"fingerprint": "c",
                                         "failures": [{"page": "021-the-march", "says": "No source gives 1185."}]})
    last = measured(local).rounds[-1]
    # nothing changed since its last file
    assert (last.kind, last.failed, last.failures) == ("no change", True, 1)
    # the files and the sessions before a time
    early = measured(local, until=350)
    assert [(r.agent, r.number) for r in early.rounds] == [
        ("fact-checker-050", 1), ("section-reviewer-050", 1), ("fact-checker-050", 2)]
    assert early.spend == pytest.approx(4.3)


def test_a_producer_change_is_no_fix_only_round(local):
    # the writer changed the texts after the fact checker failed them
    add(local, "check-texts-1", 4, 700, {"fingerprint": "c", "failures": [{"says": "No source gives 1185."}]})
    add(local, "check-texts-1", 5, 800, {"fingerprint": "a"})
    last = measured(local).rounds[-1]
    assert last.kind == "producer rework"


def test_the_command_reads_the_folders_beside_the_reviews(local, capsys, monkeypatch):
    rework.main([WORKFLOW, "--reviews", str(local / "reviews")])
    assert "6 rounds of the five text reviewers" in capsys.readouterr().out
    with pytest.raises(SystemExit):
        rework.main([])


def costs_file(local, *lines, workflow=WORKFLOW, mode="w"):
    """Writes the launcher's costs file: for each line its rounds, its cost and the file of its result."""
    text = [json.dumps({"time": "1970-01-01T00:05:00Z", "story": "a-story", "workflow": workflow,
                        "agent": "fact-checker-050", "usd": usd, "log": log,
                        "rounds": rounds and [f"{workflow}/{name}" for name in rounds]})
            for rounds, usd, log in lines]
    with (local / "agents" / "costs.jsonl").open(mode) as file:
        file.write("".join(line + "\n" for line in text))


def priced(build):
    return {(r.agent, r.number): (r.session, r.cost) for r in build.rounds}


def counts(some):
    return some.count, pytest.approx(some.usd), some.unknown


def test_a_round_alone_on_a_line_has_the_cost_of_the_line(local):
    # by time the round is in the session of 0.8 USD: the line says 0.7
    costs_file(local, (["check-texts-1/review-2"], 0.7, "a-story-fact-checker-050-2.json"))
    build = measured(local)
    assert priced(build)[("fact-checker-050", 2)] == ("alone", 0.7)
    # a round that no line names is joined by time
    assert priced(build)[("fact-checker-050", 3)] == ("alone", 0.6)
    c = build.lines
    assert (counts(c.no_round), counts(c.several), counts(c.all), c.unnamed) == ((0, 0, 0), (0, 0, 0), (1, 0.7, 0), 6)


def test_the_rounds_of_a_line_with_several_share_its_cost(local):
    add(local, IMAGES[0], IMAGES[1], IMAGES[2], IMAGES[3], producer="find-images-1")
    costs_file(local, (["check-texts-1/review-2", "check-texts-1/review-3"], 1.4, "a.json"),
               (["check-images-1/review-1"], 0.2, "b.json"), ([], 2.0, "c.json"))
    build = measured(local)
    assert priced(build)[("fact-checker-050", 2)] == ("shared", None)
    assert priced(build)[("fact-checker-050", 3)] == ("shared", None)


def test_the_report_gives_the_sessions_with_no_round_and_with_several_apart(local):
    # an unknown cost is counted beside the USD, never added as 0
    costs_file(local, (["check-texts-1/review-2", "check-texts-1/review-3"], 1.4, "a.json"),
               (["check-texts-1/review-1", "review-texts-1/review-1"], None, "b.json"),
               ([], 2.0, "c.json"), ([], None, "d.json"), ([], None, "e.json"),
               (["review-texts-1/review-2"], 0.2, "f.json"))
    build = measured(local)
    c = build.lines
    assert (counts(c.no_round), counts(c.several), counts(c.all)) == ((3, 2.0, 2), (2, 1.4, 1), (6, 3.6, 3))
    text = "\n".join(rework.report(build))
    assert "  - with no round: 3, 2.00 USD known, 2 of unknown cost." in text
    assert "  - with several rounds, which share one cost: 2, 1.40 USD known, 1 of unknown cost." in text
    assert "  - all, those with one round too: 6, 3.60 USD known, 3 of unknown cost." in text
    assert "- Result files of the story that no line of the costs file names: 7." in text
    assert all(len(line) <= 120 for line in text.splitlines())


def test_a_line_with_an_unknown_cost_prices_no_round(local):
    costs_file(local, (["check-texts-1/review-2"], None, "a-story-fact-checker-050-2.json"))
    build = measured(local)
    assert priced(build)[("fact-checker-050", 2)] == ("none", None)
    assert counts(build.lines.all) == (1, 0, 1)
    assert "  - all, those with one round too: 1, 0.00 USD known, 1 of unknown cost." in "\n".join(rework.report(build))
    # a line after the time asked for is left out
    assert measured(local, until=250).lines.all.count == 0


def test_the_lines_of_another_workflow_are_no_part_of_a_build(local):
    plan = "plan-a-story-87654321"
    costs_file(local, ([], 9.0, "p.json"), (["check-texts-1/review-2", "check-plan-1/review-1"], 4.0, "q.json"),
               workflow=plan)
    # a line of a launcher that did not know its workflow's folder
    costs_file(local, (None, 3.0, "r.json"), workflow=None, mode="a")
    build = measured(local)
    assert counts(build.lines.all) == (0, 0, 0) and counts(build.lines.no_round) == (0, 0, 0)
    # the plan's round of the same key and number prices nothing here: the round is joined by time
    assert priced(build)[("fact-checker-050", 2)] == ("alone", 0.8)


def test_a_result_file_that_a_line_names_prices_no_other_round(local):
    # the line of the fact checker's second session names another round, here one of the plan
    costs_file(local, (["check-plan-1/review-1"], 0.8, "a-story-fact-checker-050-2.json"),
               workflow="plan-a-story-87654321")
    build = measured(local)
    # without that file the round joins the agent's next session, which wrote round 3 too
    assert priced(build)[("fact-checker-050", 2)] == ("shared", None)
    assert priced(build)[("fact-checker-050", 3)] == ("shared", None)
    assert build.spend == pytest.approx(10.3) and build.lines.unnamed == 6
    assert priced(measured(local, until=350))[("fact-checker-050", 2)] == ("none", None)


def test_a_result_with_no_cost_is_unknown_in_the_join_by_time(local):
    file = local / "agents" / "a-story-fact-checker-050-2.json"
    file.write_text(json.dumps({"is_error": True}))
    at(file, 310)
    build = measured(local)
    assert priced(build)[("fact-checker-050", 2)] == ("none", None)
    assert rework.figures(build).all.alone == 5 and build.spend == pytest.approx(9.5)
    assert "fact-checker-050 round 2: fix-only, nothing, no session" in "\n".join(rework.report(build, verbose=True))


def test_with_no_costs_file_the_report_is_unchanged(local):
    without = rework.report(measured(local), verbose=True)
    assert measured(local).lines is None and not any("costs file" in line for line in without)
    costs_file(local)
    assert rework.report(measured(local), verbose=True)[:len(without)] == without
