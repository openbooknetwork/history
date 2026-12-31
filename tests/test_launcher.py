"""The launcher starts each agent from its role file alone: every role a workflow names has a file, the file gives
the agent the Winslow tools, a model and an effort, and the command loads the file and defines nothing of its own.
Its dispatch carries the agent's task keys and what Winslow asked of it, each result has a file of its own, and each
agent that ends leaves a line in the costs file. No test here starts a process or reaches a server."""

import asyncio
from collections import Counter
import json
import os
import re
from datetime import UTC, datetime
from pathlib import Path
from types import SimpleNamespace

import pytest

import launcher

ROOT = Path(__file__).resolve().parents[1]
WINSLOW = {f"mcp__winslow__{tool}" for tool in ("roster", "apply_filter", "check_tasks", "run_tasks", "batch")}


def workflow_roles():
    """Every role a task of a workflow names in `groups`."""
    found = set()
    for file in ROOT.glob("workflows/*/tasks/**/*.py"):
        found |= set(re.findall(r'^\s*groups\s*=\s*"([a-z-]+)"', file.read_text(), re.M))
    return sorted(found)


def test_roles_are_found():
    assert "reader" in workflow_roles() and "overseer" in workflow_roles()


@pytest.mark.parametrize("role", workflow_roles())
def test_role_file(role):
    file = ROOT / ".claude" / "agents" / f"{role}.md"
    assert file.is_file(), f"no role file for {role}"
    fields = launcher.front_matter(role)
    tools = {t.strip() for t in fields.get("tools", "").split(",")}
    assert WINSLOW <= tools, f"{role} lacks Winslow tools: {WINSLOW - tools}"
    assert "Agent" not in tools, f"{role} may start agents"
    assert fields.get("model"), f"{role} names no model"
    assert fields.get("effort"), f"{role} names no effort"
    assert file.read_text().split("---", 2)[2].strip(), f"{role} has no body"


@pytest.mark.parametrize("role", workflow_roles())
def test_command_loads_the_role_file(role):
    cmd = launcher.command(role, "story: x")
    assert cmd[cmd.index("--agent") + 1] == role
    assert "--agents" not in cmd, "the launcher defines a role of its own"
    tools = cmd[cmd.index("--allowedTools") + 1:]
    assert WINSLOW <= set(tools)


def test_unknown_role_stops():
    with pytest.raises(SystemExit):
        launcher.command("no-such-role", "story: x")


FIRST = ("story: a-story\nwinslow session: s-1\nagent name: fact-checker-040\nsection: \"040-the-march\"\n\n"
         "Read `agents/winslow.md` in full: it says how you find your tasks, what each one wants, and when you are "
         "done.")
ROSTER = [
    {"key": "check-texts-1", "groups": ["fact-checker"], "agent_name": "fact-checker-040",
     "parameters": {"section": "040-the-march"}},
    {"key": "check-plan-1", "groups": ["fact-checker"], "agent_name": "fact-checker-040"},
    {"key": "check-images-1", "groups": ["fact-checker"], "agent_name": "fact-checker-040"},
    {"key": "write-texts-1", "groups": ["section-writer"], "agent_name": "section-writer-040"},
]
OUTCOMES = {
    "check-texts-1": {"status": "ACTION_REQUIRED", "signal_message": "1 producer to review\nof 2",
                      "signal_context": {"write": "reviews/check-texts-1/review-7",
                                         "review": "reviews/check-texts-1/review-6", "note": "Kiso, 源義仲"}},
    "check-plan-1": {"status": "COMPLETED"},
    "check-images-1": {"status": "ACTION_REQUIRED", "signal_message": "3 images to check",
                       "signal_context": {"write": "reviews/check-images-1/review-1"}},
    "write-texts-1": {"status": "COMPLETED"},
}


class Process:
    """A started agent that has not ended, until a test says so."""

    def __init__(self):
        self.returncode = None

    def poll(self):
        return self.returncode


@pytest.fixture
def local(tmp_path, monkeypatch):
    """The launcher's folders on tmp_path, a clock the test sets, and the commands that Popen was given."""
    monkeypatch.setattr(launcher, "LOGS", tmp_path / "agents")
    monkeypatch.setattr(launcher, "REVIEWS", tmp_path / "reviews")
    monkeypatch.setattr(launcher, "SESSIONS", tmp_path / "state" / "open")
    manifest(tmp_path, "s-1", "build", "a-story", "build-a-story-1")
    clock = SimpleNamespace(now=datetime(2026, 12, 3, 14, 2, 11, tzinfo=UTC), started=[], ps="", refuses=False)
    monkeypatch.setattr(launcher, "now", lambda: clock.now)

    def popen(cmd, **given):
        if clock.refuses:
            raise OSError(7, "Argument list too long")
        clock.started.append(cmd)
        return Process()

    monkeypatch.setattr(launcher.subprocess, "Popen", popen)
    monkeypatch.setattr(launcher.subprocess, "run", lambda *a, **k: SimpleNamespace(stdout=clock.ps))
    clock.path = tmp_path
    return clock


def manifest(path, session, workflow, story, namespace):
    """Writes the manifest of a session, as Winslow keeps it while the session is open."""
    file = path / "state" / "open" / session / "manifest.json"
    file.parent.mkdir(parents=True, exist_ok=True)
    file.write_text(json.dumps({"session_id": session, "workflow_class": workflow, "workflow_namespace": namespace,
                                "workflow_values": {"story": story}}))


def a_launcher(outcomes=OUTCOMES, roster=ROSTER, dry=False):
    """A launcher whose Winslow is a fake `call`: a roster, and one finished batch with the outcomes."""
    async def call(tool, **values):
        if tool == "roster":
            return SimpleNamespace(content=[SimpleNamespace(text=json.dumps(task)) for task in roster])
        answer = {"batch_uuid": "b"} if tool != "batch" else {"status": "FINISHED", "tasks": outcomes}
        return SimpleNamespace(content=[SimpleNamespace(text=json.dumps(answer))])
    return launcher.Launcher(call, "build", "a-story", "s-1", dry, None)


def dispatch_of(cmd):
    return cmd[cmd.index("-p") + 1]


def asks_of(dispatch):
    """The asks of a dispatch, read back from its lines of JSON."""
    return [json.loads(line) for line in dispatch.split("\n") if line.startswith("{")]


def costs(local):
    return [json.loads(line) for line in (local.path / "agents" / "costs.jsonl").read_text().splitlines()]


def test_the_dispatch_carries_the_keys_and_the_asks(local):
    one = a_launcher()
    asyncio.run(one.round())
    assert len(local.started) == 1
    dispatch = dispatch_of(local.started[0])
    paragraphs = dispatch.split("\n\n")
    assert "\n\n".join(paragraphs[:2]) == FIRST
    block = paragraphs[2].split("\n")
    # the keys of all the tasks of the name, the completed one too
    assert block[0] == 'Your task keys: ["check-texts-1", "check-plan-1", "check-images-1"]'
    assert block[1] == "What Winslow asked of you at 2026-12-03T14:02:11Z, one task a line:"
    assert asks_of(dispatch) == [
        {"key": key, "message": OUTCOMES[key]["signal_message"], "context": OUTCOMES[key]["signal_context"]}
        for key in ("check-texts-1", "check-images-1")]
    assert block[4].startswith("Start your first task from its line: do not ask Winslow")
    assert "You MUST check all\nyour task keys after your work and before you report" in dispatch
    assert all(len(line) <= 120 for line in block[4:])


def test_a_note_follows_the_asks(local, capsys):
    one = a_launcher(dry=True)
    one.note = "The overseer gives the rulings."
    asyncio.run(one.round())
    assert not local.started and not (local.path / "agents").exists()
    said = capsys.readouterr().out
    assert said.index("Your task keys") < said.index("never these lines.") < said.index("The overseer gives")


def test_the_rulings_reach_the_overseer_alone(local, capsys):
    roster = [{**task, "groups": ["overseer"]} for task in ROSTER]
    for groups, told in ((None, False), (["overseer"], True)):
        one = a_launcher(roster=ROSTER if groups is None else roster, dry=True)
        one.rulings = "The user is away: the rulings are yours."
        asyncio.run(one.round())
        assert ("The user is away" in capsys.readouterr().out) is told


def test_no_agent_is_started_for_a_ruling_that_nobody_handed_over(local, capsys):
    # 31 Dec 2026, korea-pusan-perimeter: the overseer's agent was started twice for the user's rulings, and proposed
    roster = [{"key": "settle-brief-1", "name": "settle-brief", "groups": ["overseer"], "agent_name": "overseer"},
              {"key": "write-rules-1", "name": "write-rules", "groups": ["overseer"], "agent_name": "overseer"}]
    waits = {"settle-brief-1": asked("9 points have no ruling"), "write-rules-1": PASSED}
    one = a_winslow([waits], roster)
    while asyncio.run(one.round()):
        assert not one.agents
    said = capsys.readouterr().out.splitlines()
    assert not local.started and said[-1].startswith("waits: settle-brief-1 for a ruling")
    assert any("no --rulings line hands it over: 9 points have no ruling" in line for line in said)
    # its other tasks need nobody's word, and with the line the ruling is the agent's
    one = a_winslow([{**waits, "write-rules-1": asked("rules.md is not written")}], roster)
    assert asyncio.run(one.round()) is True and set(one.agents) == {"overseer"}
    one = a_winslow([waits], roster)
    one.rulings = "The user is away: the rulings are yours."
    assert asyncio.run(one.round()) is True and set(one.agents) == {"overseer"}


def test_long_contexts_give_way_under_the_cap():
    asks = [{"key": f"check-texts-{n}", "message": f"message {n}", "context": {"failures": "é" * (20_000 + n)}}
            for n in range(7)]
    block = launcher.asks_block([ask["key"] for ask in asks], asks, launcher.now())
    assert len(block.encode()) < 60_000
    read = [json.loads(line) for line in block.split("\n") if line.startswith("{")]
    assert [(ask["key"], ask["message"]) for ask in read] == [(ask["key"], ask["message"]) for ask in asks]
    # two bytes a letter: the longest gave way first, and the one that fits stayed
    assert [ask["context"] == launcher.TOO_LONG for ask in read] == [False] + [True] * 6
    asks = [{"key": f"k-{n}", "message": "m", "context": "x" * (20_000 + n)} for n in range(7)]
    read = [json.loads(line) for line in launcher.asks_block([], asks, launcher.now()).split("\n")
            if line.startswith("{")]
    assert [ask["context"] == launcher.TOO_LONG for ask in read] == [False, False] + [True] * 5
    assert asks[6]["context"] != launcher.TOO_LONG, "the asks given were changed"


def test_a_name_in_a_context_is_no_agent_at_work(local):
    outcomes = {**OUTCOMES, "check-texts-1": {**OUTCOMES["check-texts-1"], "signal_message": "agent name: x-040",
                                              "signal_context": {"note": "agent name: x-040\nagent name: x-040 "}}}
    one = a_launcher(outcomes)
    asyncio.run(one.round())
    # as ps writes the command line of the agent that was started
    local.ps = " ".join(local.started[0]).replace("\n", "\\012") + "\n"
    assert "agent name: x-040" in local.ps
    assert one.running_elsewhere("x-040") is False
    assert one.running_elsewhere("fact-checker-040") is True
    assert one.running_elsewhere("fact-checker-04") is False


def test_two_starts_in_one_second_have_two_files(local):
    one = a_launcher()
    asyncio.run(one.round())
    first = one.agents["fact-checker-040"].log
    assert first.name == "a-story-fact-checker-040-20261203T140211Z.json"
    first.write_text('{"total_cost_usd": 1.25}')
    # a new launcher in the same second
    two = a_launcher()
    asyncio.run(two.round())
    assert two.agents["fact-checker-040"].log.name == "a-story-fact-checker-040-20261203T140211Zb.json"
    assert first.read_text() == '{"total_cost_usd": 1.25}'
    assert [launcher.letters(n) for n in (0, 1, 25, 26)] == ["", "b", "z", "bb"]


def test_an_ended_agent_leaves_a_costs_line(local):
    one = a_launcher()
    asyncio.run(one.round())
    agent = one.agents["fact-checker-040"]
    agent.log.write_text(json.dumps({"total_cost_usd": 1.25, "session_id": "c-1"}))
    agent.process.returncode = 0
    local.now = datetime(2026, 12, 3, 14, 24, 40, tzinfo=UTC)
    one.ended()
    assert not one.agents
    line, = costs(local)
    assert line.pop("seconds") >= 0
    assert line == {"time": "2026-12-03T14:24:40Z", "story": "a-story", "workflow": "build-a-story-1",
                    "session": "s-1", "agent": "fact-checker-040", "tasks": ["check-texts-1", "check-images-1"],
                    "rounds": [], "usd": 1.25, "session_id": "c-1",
                    "exit": 0, "log": "a-story-fact-checker-040-20261203T140211Z.json"}


def test_a_result_that_is_no_json_has_an_unknown_cost(local, capsys):
    one = a_launcher()
    asyncio.run(one.round())
    agent = one.agents["fact-checker-040"]
    agent.log.write_text("Error: the model did not answer")
    agent.process.returncode = 1
    one.ended()
    line, = costs(local)
    assert line["usd"] is None and line["usd"] != 0
    assert (line["exit"], line["session_id"], line["tasks"]) == (1, None, ["check-texts-1", "check-images-1"])
    assert "ended fact-checker-040: exit 1, see" in capsys.readouterr().out


def test_the_rounds_of_a_line_are_the_folders_new_since_the_start(local):
    old = local.path / "reviews" / "build-a-story-1" / "check-texts-1" / "review-6"
    old.mkdir(parents=True)
    (old / "write-texts-1.yaml").write_text("actioned: false")
    one = a_launcher()
    asyncio.run(one.round())
    agent = one.agents["fact-checker-040"]
    # a retype in an old round, a round of an asking task, one of a task that did not ask, and one of another agent
    (old / "write-texts-1.yaml").write_text("actioned: true")
    for key, name in (("check-texts-1", "review-7"), ("check-plan-1", "review-1"), ("write-texts-1", "review-1"),
                      ("check-texts-1", ".review-8.abc.tmp")):
        (local.path / "reviews" / "build-a-story-1" / key / name).mkdir(parents=True)
    agent.process.returncode = 0
    one.ended()
    line, = costs(local)
    assert "check-plan-1" not in line["tasks"]
    assert line["rounds"] == ["build-a-story-1/check-plan-1/review-1", "build-a-story-1/check-texts-1/review-7"]


def test_two_agents_that_end_in_one_call_leave_two_lines(local):
    outcomes = {**OUTCOMES, "write-texts-1": {"status": "ACTION_REQUIRED", "signal_message": "2 pages to write",
                                              "signal_context": None}}
    one = a_launcher(outcomes)
    asyncio.run(one.round())
    assert set(one.agents) == {"fact-checker-040", "section-writer-040"}
    for cost, agent in enumerate(one.agents.values(), 1):
        agent.log.write_text(json.dumps({"total_cost_usd": cost}))
        agent.process.returncode = 0
    one.ended()
    text = (local.path / "agents" / "costs.jsonl").read_text()
    assert text.endswith("\n") and len(text.splitlines()) == 2
    assert [(line["agent"], line["usd"]) for line in costs(local)] == [
        ("fact-checker-040", 1), ("section-writer-040", 2)]


def test_the_rounds_are_those_of_the_sessions_own_workflow(local):
    one = a_launcher()
    asyncio.run(one.round())
    agent = one.agents["fact-checker-040"]
    # another story's build holds the same key, and so does this story's plan
    for folder in ("build-a-story-1", "build-b-story-2", "plan-a-story-3"):
        (local.path / "reviews" / folder / "check-texts-1" / "review-7").mkdir(parents=True)
    agent.process.returncode = 0
    one.ended()
    line, = costs(local)
    assert (line["workflow"], line["rounds"]) == ("build-a-story-1", ["build-a-story-1/check-texts-1/review-7"])


@pytest.mark.parametrize("answer", [{"error": "session s-1 is not open"}, "no such session"])
def test_a_session_that_gives_no_roster_ends_the_launcher(local, capsys, answer):
    # the overseer ended the session while the launcher ran: Winslow answers with no task
    one = a_launcher(roster=[answer])
    assert asyncio.run(one.round()) is False
    assert not one.agents
    assert "session s-1 gives no roster" in capsys.readouterr().out


@pytest.mark.parametrize("name", ["pre_plan", "pre-plan"])
def test_a_workflow_is_found_by_its_folder_name_or_by_winslows(local, name):
    # Winslow writes `pre-plan` in the manifest; the workflow's folder is `pre_plan`
    manifest(local.path, "s-1", "pre-plan", "a-story", "pre-plan-a-story-1")
    one = a_launcher()
    one.workflow = name
    assert one.namespace() == "pre-plan-a-story-1"


@pytest.mark.parametrize("workflow, story", [("plan", "a-story"), ("build", "b-story"), (None, None)])
def test_with_no_manifest_of_the_session_the_rounds_are_unknown(local, workflow, story):
    # the manifest is of another workflow or story, or there is none: no folder is guessed
    (local.path / "state" / "open" / "s-1" / "manifest.json").unlink()
    if workflow:
        manifest(local.path, "s-1", workflow, story, "build-a-story-1")
    one = a_launcher()
    asyncio.run(one.round())
    agent = one.agents["fact-checker-040"]
    (local.path / "reviews" / "build-a-story-1" / "check-texts-1" / "review-7").mkdir(parents=True)
    agent.process.returncode = 0
    one.ended()
    line, = costs(local)
    assert (line["workflow"], line["rounds"]) == (None, None)


def test_a_name_that_ended_in_a_round_waits_for_the_next_check(local):
    one = a_launcher()
    asyncio.run(one.round())
    one.agents["fact-checker-040"].process.returncode = 0
    # the agent ended after the check of this round, which still holds what was asked before its work
    asyncio.run(one.round())
    assert len(local.started) == 1 and not one.agents and one.tried["fact-checker-040"] == 1
    assert asyncio.run(one.round()) is True
    assert len(local.started) == 2 and one.tried["fact-checker-040"] == 2


def test_long_messages_are_cut_so_the_block_fits():
    asks = [{"key": f"check-texts-{n}", "message": "é\"" * 15_000, "context": {"failures": "x" * (30_000 + n)}}
            for n in range(4)]
    block = launcher.asks_block([ask["key"] for ask in asks], asks, launcher.now())
    assert len(block.encode()) <= launcher.CAP
    read = [json.loads(line) for line in block.split("\n") if line.startswith("{")]
    assert [ask["key"] for ask in read] == [ask["key"] for ask in asks]
    assert all(ask["context"] == launcher.TOO_LONG for ask in read)
    said = [ask["message"].removesuffix(launcher.CUT) for ask in read]
    assert all(ask["message"].endswith(launcher.CUT) for ask in read)
    assert all(len(one) > 3_000 and one == asks[0]["message"][:len(one)] for one in said)
    assert len({len(one) for one in said}) == 1, "one message was cut more than another"
    assert len(block.encode()) > launcher.CAP - 100, "more was cut than the cap asks"
    # a message is cut only where the contexts were not enough
    asks = [{"key": "k", "message": "m" * 50_000, "context": "x" * 50_000}]
    read = json.loads(launcher.asks_block(["k"], asks, launcher.now()).split("\n")[2])
    assert read == {"key": "k", "message": "m" * 50_000, "context": launcher.TOO_LONG}


def test_a_start_the_system_refuses_leaves_a_line_and_the_launcher_goes_on(local, capsys):
    local.refuses = True
    one = a_launcher()
    assert asyncio.run(one.round()) is True
    assert not one.agents and not local.started
    line, = costs(local)
    assert (line["agent"], line["usd"], line["exit"]) == ("fact-checker-040", None, None)
    assert (local.path / "agents" / line["log"]).read_text() == ""
    said = capsys.readouterr().out
    assert "could not start fact-checker-040 (fact-checker): [Errno 7] Argument list too long" in said
    # the next round starts it, as its second try
    local.refuses = False
    asyncio.run(one.round())
    assert set(one.agents) == {"fact-checker-040"} and one.tried["fact-checker-040"] == 2


@pytest.mark.parametrize("workflow, images, values", [
    ("build", "later", {"story": "a-story", "images": "later"}),
    ("build", None, {"story": "a-story"}),
    # an option of the build alone: Winslow refuses a value a workflow has no option for
    ("plan", "later", {"story": "a-story"}),
    ("pre_plan", "later", {"story": "a-story"}),
])
def test_only_a_build_is_started_with_its_images_later(workflow, images, values):
    assert launcher.start_values(workflow, "a-story", images) == values


def test_the_note_of_a_session_whose_images_are_found_later_is_read_from_its_manifest(local):
    assert launcher.images_later("s-1") is False and launcher.images_later("no-such-session") is False
    file = local.path / "state" / "open" / "s-1" / "manifest.json"
    held = json.loads(file.read_text())
    held["workflow_values"]["images"] = "later"
    file.write_text(json.dumps(held))
    assert launcher.images_later("s-1") is True
    assert launcher.with_images(None, False) is None and launcher.with_images("a note", False) == "a note"
    assert launcher.with_images(None, True) == launcher.IMAGES_LATER
    assert launcher.with_images("a note", True) == "a note\n\n" + launcher.IMAGES_LATER


LATE = [
    {"key": "write-texts-1", "groups": ["section-writer"], "agent_name": "section-writer-020"},
    {"key": "edit-story-1", "groups": ["editor"], "agent_name": "editor"},
]
PASSED = {"status": "COMPLETED"}
BEHIND = {"status": "BLOCKED", "signal_message": "waiting for producers: write-texts (020) (ACTION REQUIRED)"}


def asked(message, **context):
    return {"status": "ACTION_REQUIRED", "signal_message": message, "signal_context": context}


class Raw(str):
    """An answer of `runnability` that Winslow sends as it is, not as JSON: the text of an error."""


FREE = {"dependencies": [], "constraints": [], "can_run": {"name": "can_run", "passed": True}}


def waiting_for(*dependencies, active=False):
    """What `runnability` answers for a task with these dependencies open, each a (label, status)."""
    rows = [{"key": key, "label": f"the task {key}", "status": status, "active": active}
            for key, status in dependencies]
    return {**FREE, "dependencies": rows, "can_run": {"name": "can_run", "passed": None}}


def a_winslow(checks, roster=LATE, dry=False, answers=({},), **options):
    """A launcher whose Winslow answers each check batch with the next of `checks`, and the last of them from then
    on. `seen` holds the number of each check made, so a test can tell a round's check from a last look, and `ran`
    the keys of each run. A run changes no answer. `answers` goes with `checks`: after each check, what `runnability`
    answers for a key, and a key it does not name can run. A tuple gives the answers of one key in turn, for the
    asks made after one check."""
    seen, ran, turns = [], [], Counter()

    async def call(tool, **values):
        if tool == "roster":
            return SimpleNamespace(content=[SimpleNamespace(text=json.dumps(task)) for task in roster])
        if tool == "check_tasks":
            seen.append(min(len(seen), len(checks) - 1))
        if tool == "run_tasks":
            ran.append(values["keys"])
        answer = {"batch_uuid": "b"} if tool != "batch" else {"status": "FINISHED", "tasks": checks[seen[-1]]}
        if tool == "runnability":
            answer = answers[min(seen[-1], len(answers) - 1)].get(values["task_key"], FREE)
            if isinstance(answer, tuple):
                # by the count of checks, not the clamped number: each check starts the turns again
                turn = turns[len(seen), values["task_key"]]
                turns[len(seen), values["task_key"]] += 1
                answer = answer[min(turn, len(answer) - 1)]
            if isinstance(answer, Raw):
                return SimpleNamespace(content=[SimpleNamespace(text=str(answer))])
        return SimpleNamespace(content=[SimpleNamespace(text=json.dumps(answer))])
    one = launcher.Launcher(call, "build", "a-story", "s-1", dry, None, **options)
    one.seen, one.ran_keys = seen, ran
    return one


def rounds(one, most=12):
    """Runs the launcher's rounds until it ends, each started agent ending before the next round. Returns what
    each round answered."""
    went = []
    while len(went) < most and (not went or went[-1]):
        for agent in one.agents.values():
            agent.process.returncode = 0
        went.append(asyncio.run(one.round()))
    return went


def test_the_last_look_sees_what_an_agent_changed_after_the_round_checked_it(local, capsys):
    # 20 Dec 2026, ww1-south-1914-1918: a round of six minutes checked the writer's task, then the editor failed
    # that work and ended, and the round's stale answer had no task that asked
    stale = {"write-texts-1": PASSED, "edit-story-1": BEHIND}
    failed = {"write-texts-1": asked("the reviews have failures"), "edit-story-1": BEHIND}
    one = a_winslow([{"write-texts-1": PASSED, "edit-story-1": asked("the work is not reviewed")}, stale, failed])
    assert asyncio.run(one.round()) is True and set(one.agents) == {"editor"}
    one.agents["editor"].process.returncode = 0
    assert asyncio.run(one.round()) is True, "the launcher ended on the answer of before the editor's work"
    assert one.seen == [0, 1, 2] and len(local.started) == 1, "the last look itself starts no agent"
    said = capsys.readouterr().out
    assert "the last look found work, so the launcher goes on: section-writer-020 is asked for write-texts-1" in said
    assert "done:" not in said
    assert asyncio.run(one.round()) is True and set(one.agents) == {"section-writer-020"}


def test_the_last_look_sees_a_fix_that_no_check_of_its_agent_registered(local, capsys):
    # the writer made its fix and ended before its own check was through: its task asks the same in the round's
    # answer, and only a later check reads the fix
    roster = LATE + [{"key": "check-texts-1", "groups": ["fact-checker"], "agent_name": "fact-checker-020"}]
    asks = {"write-texts-1": asked("the reviews have failures"), "edit-story-1": BEHIND, "check-texts-1": BEHIND}
    fixed = {"write-texts-1": PASSED, "edit-story-1": BEHIND, "check-texts-1": asked("1 producer to review")}
    one = a_winslow([asks] * 5 + [fixed], roster)
    # two runs and the rounds they ended in, then the round that would end on the same ask
    assert rounds(one, most=5) == [True] * 5
    assert one.seen == [0, 1, 2, 3, 4, 5] and len(local.started) == 2
    assert "the launcher goes on: fact-checker-020 is asked for check-texts-1" in capsys.readouterr().out
    assert asyncio.run(one.round()) is True and set(one.agents) == {"fact-checker-020"}


RULED = LATE + [{"key": "rule-declined-1", "groups": ["overseer"], "agent_name": "overseer"}]
DECLINED = {"status": "BLOCKED", "signal_message": "actioned, but the work is the version that failed"}


def test_the_overseer_is_started_for_a_declined_failure_while_its_producer_is_blocked(local, capsys):
    # 24 Dec 2026, ww1-ottoman-1914-1918: four producers declined a failure, no task asked anybody, and the launcher
    # ended with blocked tasks. The task `rule-declined` asks the overseer (story.tasks.declined)
    asks = {"write-texts-1": DECLINED, "edit-story-1": BEHIND,
            "rule-declined-1": asked("1 declined failure has no ruling", declined=[{"file": "a.yaml"}])}
    ruled = {"write-texts-1": asked("the reviews have failures"), "edit-story-1": BEHIND, "rule-declined-1": PASSED}
    one = a_winslow([asks, ruled], RULED)
    assert asyncio.run(one.round()) is True and set(one.agents) == {"overseer"}
    one.agents["overseer"].process.returncode = 0
    # the ruling upheld the failure: the producer is asked again, and by Winslow's own state
    assert asyncio.run(one.round()) is True and set(one.agents) == {"section-writer-020"}
    assert "stuck" not in capsys.readouterr().out


def test_a_failure_that_waits_ends_the_launcher_with_a_blocked_line_and_nobody_stuck(local, capsys):
    # a ruling `wait` blocks the task and asks nobody: an ask that stays would be met twice and called stuck
    waits = {"write-texts-1": DECLINED, "edit-story-1": BEHIND, "rule-declined-1": {
        "status": "BLOCKED", "signal_message": "1 declined failure waits for the plan"}}
    one = a_winslow([waits], RULED)
    assert asyncio.run(one.round()) is False and not local.started
    said = capsys.readouterr().out
    assert "BLOCKED rule-declined-1: 1 declined failure waits for the plan" in said and "stuck" not in said


def test_a_ruling_that_waits_for_a_quiet_file_holds_the_launcher_and_starts_nobody(local):
    quiet = {"write-texts-1": DECLINED, "edit-story-1": BEHIND, "rule-declined-1": {
        "status": "BLOCKED", "signal_message": "a declined review file changed 9 s ago",
        "signal_context": {"quiet_in": 292}}}
    one = a_winslow([quiet], RULED)
    assert asyncio.run(one.round()) is True and not local.started


def test_a_last_look_that_changes_nothing_ends_the_launcher(local, capsys):
    left = {"write-texts-1": {"status": "BLOCKED", "signal_message": "the maps do not stand"}, "edit-story-1": BEHIND}
    one = a_winslow([left])
    assert asyncio.run(one.round()) is False
    assert len(one.seen) == 2 and not local.started
    said = capsys.readouterr().out
    assert "done: {'BLOCKED': 2}" in said and "BLOCKED write-texts-1: the maps do not stand" in said
    assert "stuck" not in said and "last look" not in said


def test_a_status_that_changed_with_nothing_to_do_for_it_ends_the_launcher(local, capsys):
    before = {"write-texts-1": {"status": "BLOCKED", "signal_message": "the maps do not stand"}, "edit-story-1": BEHIND}
    after = {"write-texts-1": {"status": "ERROR", "signal_message": "no such file"}, "edit-story-1": BEHIND}
    one = a_winslow([before, after])
    assert asyncio.run(one.round()) is False
    # what is left is printed as the last look gave it
    assert "ERROR write-texts-1: no such file" in capsys.readouterr().out


def test_an_agent_that_asked_the_same_twice_stays_stopped_through_the_last_look(local, capsys):
    same = {"write-texts-1": asked("the reviews have failures", failures=["a"]), "edit-story-1": BEHIND}
    one = a_winslow([same])
    assert rounds(one) == [True, True, True, True, False]
    assert len(local.started) == 2 and len(one.seen) == 6
    lines = capsys.readouterr().out.strip().split("\n")
    assert ("stuck: section-writer-020 asks the same after 2 sessions: "
            "[('write-texts-1', 'the reviews have failures')]") in lines
    assert lines[-1] == ("stuck: section-writer-020 started no more, with 1 of 2 tasks that still ask: "
                         "a person looks at each")


def test_an_agent_that_asked_the_same_twice_is_started_for_a_new_ask_of_the_last_look(local):
    same = {"write-texts-1": asked("the reviews have failures", failures=["a"]), "edit-story-1": BEHIND}
    new = {"write-texts-1": asked("the reviews have failures", failures=["b"]), "edit-story-1": BEHIND}
    one = a_winslow([same] * 5 + [new])
    assert rounds(one, most=6) == [True] * 6
    assert len(local.started) == 3 and one.tried["section-writer-020"] == 1


def test_an_agent_at_its_most_starts_stays_stopped_whatever_the_last_look_asks(local, capsys):
    checks = [{"write-texts-1": asked("the reviews have failures", failures=[n]), "edit-story-1": BEHIND}
              for n in range(8)]
    one = a_winslow(checks, starts=1)
    # the round its one run ended in is the last: the look, made after that run, asks a new thing in vain
    assert rounds(one) == [True, False]
    assert len(local.started) == 1 and one.seen == [0, 1, 2]
    assert "stuck: section-writer-020 still asks after 1 sessions for one task: " in capsys.readouterr().out


def test_a_last_look_whose_work_the_next_round_does_not_find_is_the_last(local):
    # a check that answers differently each time: one look goes on, and the round after it ends with no other
    nothing = {"write-texts-1": PASSED, "edit-story-1": BEHIND}
    one = a_winslow([nothing, {"write-texts-1": {"status": "FAILED"}, "edit-story-1": BEHIND}, nothing])
    assert asyncio.run(one.round()) is True
    assert asyncio.run(one.round()) is False
    assert one.seen == [0, 1, 2] and not local.started


def test_a_dry_run_takes_no_last_look(local):
    one = a_winslow([{"write-texts-1": PASSED, "edit-story-1": BEHIND}], dry=True)
    assert asyncio.run(one.round()) is False and len(one.seen) == 1


NOTHING = {"write-texts-1": PASSED, "edit-story-1": BEHIND}
WRITER = {"write-texts-1": asked("the reviews have failures"), "edit-story-1": BEHIND}
OWN = LATE + [{"key": "slice-brief", "groups": [], "agent_name": None}]
BROKEN = {**NOTHING, "slice-brief": {"status": "FAILED", "signal_message": "the brief has no sections"}}


def test_a_wait_the_last_look_finds_holds_the_launcher_with_one_check_a_round(local, capsys):
    wait = {"write-texts-1": PASSED, "edit-story-1": {
        "status": "BLOCKED", "signal_message": "the work of write-texts (020) changed 9 s ago",
        "signal_context": {"quiet_in": 292}}}
    one = a_winslow([NOTHING, wait, wait, wait, NOTHING])
    # the wait ends by the clock alone, story.constraints.Quiet: no round in between takes a look of its own
    assert rounds(one) == [True, True, True, False]
    assert one.seen == [0, 1, 2, 3, 4] and not local.started
    assert "the launcher goes on: a review waits for its work to be quiet" in capsys.readouterr().out


def test_each_end_after_a_start_takes_a_last_look_of_its_own(local):
    # the case of 20 Dec 2026 twice in one run: the second stale round is no end either
    editor = {"write-texts-1": PASSED, "edit-story-1": asked("the work is not reviewed")}
    one = a_winslow([editor, NOTHING, WRITER, editor, NOTHING, WRITER])
    assert rounds(one, most=4) == [True] * 4
    assert one.seen == [0, 1, 2, 3, 4, 5] and len(local.started) == 2


def test_an_end_after_a_run_takes_a_last_look_of_its_own(local):
    failed = {**NOTHING, "slice-brief": {"status": "FAILED"}}
    done = {**NOTHING, "slice-brief": PASSED}
    one = a_winslow([done, failed, failed, done, {**WRITER, "slice-brief": PASSED}], OWN)
    # the first look finds the task to run; the round that ends after its run looks again, and finds the writer
    assert rounds(one, most=3) == [True] * 3
    assert one.seen == [0, 1, 2, 3, 4] and one.ran_keys == [["slice-brief"]]


def test_an_end_after_an_agent_of_another_launcher_takes_a_last_look_of_its_own(local):
    # a look found work that the next check did not show, and then an agent this launcher did not start worked
    # through a round that had checked its task already
    one = a_winslow([NOTHING, WRITER, NOTHING, NOTHING, WRITER])
    assert asyncio.run(one.round()) is True
    local.ps = "claude -p story: a-story\\012winslow session: s-1\\012agent name: editor\\012\\012Read\n"
    assert asyncio.run(one.round()) is True and one.seen == [0, 1, 2]
    local.ps = ""
    assert asyncio.run(one.round()) is True, "the launcher ended on the answer of before that agent's end"
    assert one.seen == [0, 1, 2, 3, 4] and not local.started


def test_a_task_that_is_failed_after_every_run_ends_the_launcher(local, capsys):
    one = a_winslow([BROKEN], OWN)
    assert rounds(one) == [True, True, False]
    # the round that ends runs it too, and its last look is the check after that run
    assert one.ran_keys == [["slice-brief"]] * 3 and len(one.seen) == 4
    lines = capsys.readouterr().out.strip().split("\n")
    assert "stuck: slice-brief is FAILED after 3 runs: the brief has no sections" in lines
    assert lines[-1] == "stuck: slice-brief FAILED after every run: a person looks at each"


def test_a_failed_task_that_passed_in_between_has_its_runs_again(local):
    one = a_winslow([BROKEN, BROKEN, {**WRITER, "slice-brief": PASSED}, BROKEN, BROKEN, BROKEN], OWN)
    assert rounds(one, most=5) == [True] * 5
    assert not one.spent("slice-brief") and len(one.ran_keys) == 4


def test_a_spent_task_does_not_end_the_launcher_while_other_work_is_left(local, capsys):
    one = a_winslow([BROKEN, BROKEN, BROKEN, {**BROKEN, **WRITER}], OWN)
    # the third round would end; its last look finds the writer asked, and the launcher goes on to start it
    assert rounds(one, most=4) == [True] * 4
    assert set(one.agents) == {"section-writer-020"} and "done:" not in capsys.readouterr().out


def test_the_run_of_a_spent_task_is_no_reason_for_another_last_look(local):
    # a check that answers differently each time, beside a task that is run in every round
    one = a_winslow([BROKEN] * 3 + [{**BROKEN, **WRITER}, BROKEN] * 20, OWN)
    assert rounds(one) == [True, True, True, False]
    assert one.seen == [0, 1, 2, 3, 4] and not local.started


@pytest.mark.parametrize("first", [0, 1])
def test_an_ask_that_alternates_between_two_ends_the_launcher(local, capsys, first):
    two = [{"write-texts-1": asked("the reviews have failures", failures=[n]), "edit-story-1": BEHIND}
           for n in ("a", "b")]
    one = a_winslow([two[(first + n) % 2] for n in range(200)])
    went = rounds(one, most=60)
    # each start counts against the one task, whatever it asks: `--starts` ends what the rule of the same ask
    # does not
    assert went[-1] is False and len(local.started) <= one.starts
    assert capsys.readouterr().out.strip().split("\n")[-1].startswith("stuck: section-writer-020 started no more")


WAITS = {"slice-brief": waiting_for(("check-images-5", "BLOCKED"))}
UNSAID = {**NOTHING, "slice-brief": {"status": "FAILED", "signal_message": None}}


def test_a_failed_task_that_waits_for_a_dependency_is_not_run_and_not_stuck(local, capsys):
    # the case of 24 Dec 2026: place-images, FAILED by its check while its reviews were blocked, was run three
    # times, refused three times, and named as stuck with no message
    one = a_winslow([UNSAID], OWN, answers=[WAITS])
    assert rounds(one) == [False]
    assert one.ran_keys == [] and not one.ran["slice-brief"] and len(one.seen) == 2
    lines = capsys.readouterr().out.strip().split("\n")
    assert "waits: slice-brief is FAILED and cannot run yet: it waits for check-images-5 (BLOCKED)" in lines
    assert lines[-1] == "waits: slice-brief cannot run yet: a person looks at what each waits for"
    assert not any(line.startswith("stuck:") for line in lines)


def test_a_wait_names_four_dependencies_and_counts_the_rest():
    answer = waiting_for(*[(f"review-{n}", "BLOCKED") for n in range(13)])
    assert launcher.held(answer) == ("it waits for review-0 (BLOCKED), review-1 (BLOCKED), review-2 (BLOCKED), "
                                     "review-3 (BLOCKED) and 9 more")


@pytest.mark.parametrize("answer, line", [
    (FREE, None),
    ({**FREE, "can_run": {"name": "can_run", "passed": None, "error": "KeyError: 'x'"}}, None),
    ({**FREE, "constraints": [{"name": "HasCover", "passed": None}]}, None),
    ({**FREE, "can_run": {"name": "can_run", "passed": False, "message": "no cover"}},
     "its gate can_run refuses the run: no cover"),
    ({**FREE, "constraints": [{"name": "HasCover", "passed": False, "message": ""}]},
     "its gate HasCover refuses the run"),
])
def test_only_an_open_dependency_or_a_gate_that_says_no_holds_a_task(answer, line):
    assert launcher.held(answer) == line


def test_a_task_a_gate_refuses_is_not_run_and_has_the_gates_message(local, capsys):
    refused = {**FREE, "can_run": {"name": "can_run", "passed": False, "message": "story.yaml names no cover"}}
    one = a_winslow([UNSAID], OWN, answers=[{"slice-brief": refused}])
    assert rounds(one) == [False] and one.ran_keys == []
    assert ("waits: slice-brief is FAILED and cannot run yet: its gate can_run refuses the run: story.yaml names no "
            "cover") in capsys.readouterr().out


def test_a_held_task_is_run_once_its_dependency_is_complete(local):
    done = {**NOTHING, "slice-brief": PASSED}
    one = a_winslow([{**UNSAID, **WRITER}, UNSAID, done], OWN, answers=[WAITS, {}, {}])
    # the writer's agent keeps the launcher going; the next check finds the dependency complete
    assert rounds(one, most=2) == [True, True]
    assert one.ran_keys == [["slice-brief"]] and one.ran["slice-brief"] == 1


def test_a_dependency_in_a_batch_of_another_client_keeps_the_launcher_going(local, capsys):
    moving = {"slice-brief": waiting_for(("check-images-5", "RUNNING"), active=True)}
    one = a_winslow([UNSAID], OWN, answers=[moving])
    assert rounds(one, most=3) == [True] * 3 and one.ran_keys == []
    assert "done:" not in capsys.readouterr().out


def test_a_round_in_which_a_task_is_held_keeps_its_count(local, capsys):
    # run, run, held, and free again at the last look: the third run is the one that spends it
    one = a_winslow([BROKEN] * 5, OWN, answers=[{}, {}, WAITS, {}, {}])
    assert rounds(one)[-1] is False and one.ran_keys == [["slice-brief"]] * 3
    assert "stuck: slice-brief is FAILED after 3 runs: the brief has no sections" in capsys.readouterr().out


def test_the_last_look_asks_again_what_holds_a_task(local, capsys):
    # free at each round's check and spent by the third; held at the last look, whose answer the ending rests on
    one = a_winslow([BROKEN] * 4, OWN, answers=[{}, {}, {}, WAITS])
    assert rounds(one)[-1] is False
    lines = capsys.readouterr().out.strip().split("\n")
    assert lines[-1] == "waits: slice-brief cannot run yet: a person looks at what each waits for"


def test_the_last_look_goes_on_for_a_dependency_in_a_batch(local, capsys):
    moving = {"slice-brief": waiting_for(("check-images-5", "RUNNING"), active=True)}
    one = a_winslow([UNSAID] * 2, OWN, answers=[WAITS, moving])
    assert rounds(one, most=1) == [True]
    assert "the launcher goes on: slice-brief waits for a task in a batch" in capsys.readouterr().out


TWO = OWN + [{"key": "place-images", "groups": [], "agent_name": None}]
BOTH = {**BROKEN, "place-images": {"status": "FAILED", "signal_message": None}}
PLACE = {"place-images": waiting_for(("check-images-5", "BLOCKED"))}


def test_a_held_task_beside_a_free_one_is_not_run_and_not_counted(local, capsys):
    one = a_winslow([BOTH], TWO, answers=[PLACE])
    assert rounds(one)[-1] is False
    assert one.ran_keys == [["slice-brief"]] * 3 and not one.ran["place-images"]
    lines = capsys.readouterr().out.strip().split("\n")
    assert "waits: place-images is FAILED and cannot run yet: it waits for check-images-5 (BLOCKED)" in lines
    # the last line names both, for whoever reads it alone
    assert lines[-1] == ("stuck: slice-brief FAILED after every run; place-images cannot run yet: "
                         "a person looks at each")


@pytest.mark.parametrize("later, goes_on", [(FREE, True), (PLACE["place-images"], False)])
def test_with_no_last_look_left_a_held_task_is_asked_for_again_after_a_run(local, later, goes_on):
    # the run of a spent task can be what the held task waited for, and no last look follows that run
    one = a_winslow([BOTH], TWO, answers=[{"place-images": (PLACE["place-images"], later)}])
    one.looked = True
    one.ran["slice-brief"] = launcher.TRIES + 1
    assert asyncio.run(one.round()) is goes_on and one.ran_keys == [["slice-brief"]]


def test_a_dry_run_names_a_held_task_and_runs_nothing(local, capsys):
    one = a_winslow([UNSAID], OWN, dry=True, answers=[WAITS])
    assert asyncio.run(one.round()) is False and one.ran_keys == []
    assert "waits: slice-brief is FAILED and cannot run yet" in capsys.readouterr().out


NO_ANSWER = [{"error": "s-1 has ended"}, Raw("Unknown tool: runnability"), [], "the task has no dependencies",
             ["dependencies"], None]


@pytest.mark.parametrize("answer", NO_ANSWER)
def test_an_answer_that_is_no_answer_ends_the_launcher_and_runs_nothing(local, capsys, answer):
    # the incident's own line was the other way to end here: the task run, refused, and called stuck
    one = a_winslow([UNSAID], OWN, answers=[{"slice-brief": answer}])
    assert rounds(one) == [False] and one.ran_keys == []
    out = capsys.readouterr().out
    assert "does not say whether slice-brief can run, so the launcher ends" in out and "stuck:" not in out


def test_a_stuck_task_keeps_what_its_run_said(local, capsys):
    one = a_winslow([UNSAID], OWN)

    async def call(tool, **values):
        answer = await one.fake(tool, **values)
        if tool == "batch" and one.ran_keys and len(one.ran_keys) > one.read:
            one.read = len(one.ran_keys)
            said = {**UNSAID, "slice-brief": {"status": "ERROR", "signal_message": "the index is not written"}}
            return SimpleNamespace(content=[SimpleNamespace(text=json.dumps({"status": "FINISHED", "tasks": said}))])
        return answer
    one.fake, one.read, one.call = one.call, 0, call
    assert rounds(one)[-1] is False
    assert "stuck: slice-brief is FAILED after 3 runs: the index is not written" in capsys.readouterr().out


def test_a_server_without_the_tool_ends_the_launcher_with_one_line(monkeypatch):
    class Client:
        def __init__(self, *streams):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *error):
            return False

        async def initialize(self):
            pass

        async def list_tools(self):
            return SimpleNamespace(tools=[SimpleNamespace(name="roster"), SimpleNamespace(name="check_tasks")])

    class Streams(Client):
        async def __aenter__(self):
            return None, None

    monkeypatch.setattr(launcher, "streamable_http_client", Streams)
    monkeypatch.setattr(launcher, "ClientSession", Client)
    monkeypatch.setattr("sys.argv", ["launcher.py", "build", "a-story"])
    with pytest.raises(SystemExit) as end:
        asyncio.run(launcher.main())
    assert "has no tool `runnability`" in str(end.value) and "start it again" in str(end.value)


@pytest.mark.parametrize("answer", NO_ANSWER[:2])
def test_no_answer_at_the_last_look_ends_the_launcher(local, capsys, answer):
    one = a_winslow([BROKEN] * 4, OWN, answers=[{}, {}, {}, {"slice-brief": answer}])
    assert rounds(one)[-1] is False
    out = capsys.readouterr().out
    assert "does not say whether slice-brief can run, so the launcher ends" in out and "done:" not in out


def test_no_answer_at_the_second_ask_ends_the_launcher(local, capsys):
    one = a_winslow([BOTH], TWO, answers=[{"place-images": (PLACE["place-images"], {"error": "s-1 has ended"})}])
    one.looked = True
    one.ran["slice-brief"] = launcher.TRIES + 1
    assert asyncio.run(one.round()) is False
    out = capsys.readouterr().out
    assert "does not say whether place-images can run" in out and "done:" not in out


@pytest.mark.parametrize("dry, ran", [(True, True), (False, False)])
def test_the_second_ask_follows_a_run_of_this_round_alone(local, dry, ran):
    # in a dry run, and in a round that ran nothing, no run can have released a held task
    checks = BOTH if ran else {**NOTHING, "place-images": BOTH["place-images"]}
    one = a_winslow([checks], TWO, dry=dry, answers=[{"place-images": (PLACE["place-images"], FREE)}])
    one.looked = True
    one.ran["slice-brief"] = launcher.TRIES + 1
    assert asyncio.run(one.round()) is False


def test_a_task_that_is_free_at_each_second_ask_cannot_keep_the_launcher_alive(local, capsys):
    # slice-brief is FAILED by its check and COMPLETED by its run, every round; place-images waits for it, so it is
    # held when the round asks and free when the round asks again after the run
    one = a_winslow([BOTH], TWO, answers=[{"place-images": (PLACE["place-images"], FREE)}])
    one.looked = True
    one.ran["slice-brief"] = launcher.TRIES + 1
    went = rounds(one, most=6)
    assert went == [True, False], "the second ask found the task free twice in a row and went on twice"
    assert "waits: place-images is FAILED and cannot run yet" in capsys.readouterr().out


def test_the_last_line_names_a_held_task_beside_an_agent_at_its_limit(local, capsys):
    both = {**WRITER, "slice-brief": UNSAID["slice-brief"]}
    one = a_winslow([both], OWN, answers=[WAITS])
    assert rounds(one)[-1] is False
    last = capsys.readouterr().out.strip().split("\n")[-1]
    assert last.startswith("stuck: section-writer-020 started no more") and "; slice-brief cannot run yet: " in last


def test_the_report_gives_what_the_second_ask_said_of_a_task_still_held(local, capsys):
    later = waiting_for(("audit-maps-7", "BLOCKED"))
    one = a_winslow([BOTH], TWO, answers=[{"place-images": (PLACE["place-images"], later)}])
    one.looked = True
    one.ran["slice-brief"] = launcher.TRIES + 1
    assert asyncio.run(one.round()) is False
    assert "waits: place-images is FAILED and cannot run yet: it waits for audit-maps-7 (BLOCKED)" in (
        capsys.readouterr().out)


# The workflow `translation` ------------------------------------------------------------------------------------------
# What the launcher holds of the stop (lisan): when the day's budget is used up nothing starts, and nothing takes the
# work over. lisan's own tests hold the gates and `before_agents`; these hold that the launcher makes the calls.

from lisan import doors, launch  # noqa: E402
from lisan.budget import CardError  # noqa: E402
from lisan.cloudflare import TOKEN_VARIABLE  # noqa: E402

from story.translation import GlossaryEntries, StoryPages  # noqa: E402

TR = [
    {"key": "read-budget-1", "groups": ["overseer"], "agent_name": "overseer"},
    {"key": "translate-pages-cloudflare-1", "groups": ["overseer"], "agent_name": "overseer", "parameters": {"lang": "tr"}},
    {"key": "translate-strings-claude-1", "groups": ["translator"], "agent_name": "translator-tr", "parameters": {"lang": "tr"}},
    {"key": "review-translation-1", "groups": ["translation-reviewer"], "agent_name": "translation-reviewer-tr",
     "parameters": {"lang": "tr"}},
]
UNDRAFTED = {"status": "FAILED", "signal_message": None}
STRINGS = asked("the strings of tr lack 2 things", task="translate-strings-claude")
REVIEW = asked("1 producer to review", task="review")
USED_UP = "the run is stopped: nothing starts: today's neuron budget is used up: 9,990 of 10,000 used"


def typed(**given):
    """What a person typed for a translation, as argparse gives it."""
    return SimpleNamespace(**{"story": "a-story", "session": None, "source": "cloudflare", "languages": ["tr", "de"],
                              "into_stamped": False, "spend_up_to": None, **given})


def a_translation(checks, stops, roster=TR, monkeypatch=None, source="cloudflare", **options):
    """A launcher of a translation whose Winslow is scripted as `a_winslow` scripts it, and whose question before
    agents is answered from `stops` in turn, the last of them from then on. `asked_at` holds, for each time the
    question was asked, how many checks had been made by then."""
    card = SimpleNamespace(fault=None)
    one = a_winslow(checks, roster, translation=SimpleNamespace(source=source, languages=["tr"], card=card),
                    **options)
    one.asked_at, one.given = [], []

    def before_agents(root, story, source, languages, **more):
        one.asked_at.append(len(one.seen))
        one.given.append((Path(root), story, source, list(languages), more))
        return stops[min(len(one.asked_at) - 1, len(stops) - 1)]

    monkeypatch.setattr(launcher.launch, "before_agents", before_agents)
    return one


def started(local):
    return [cmd[cmd.index("--agent") + 1] for cmd in local.started]


def test_a_translation_is_started_with_its_three_options_always(local):
    run = SimpleNamespace(source="cloudflare", languages=["tr", "de"], into_stamped=False)
    # all three, the one left at its default too: a manifest that lacks one cannot be held against a later run
    assert launcher.start_values("translation", "a-story", None, run) == {
        "story": "a-story", "source": "cloudflare", "languages": ["tr", "de"], "into_stamped": False}
    assert launcher.start_values("build", "a-story", "later", run) == {"story": "a-story", "images": "later"}
    assert launcher.start_values("glossary", "a-story") == {"story": "a-story"}
    # the chains of a glossary are typed for each new session, and given in one order
    assert launcher.start_values("glossary", "a-story", kinds=["people", "terms"]) == {
        "story": "a-story", "kinds": ["terms", "people"]}
    assert launcher.start_values("build", "a-story", kinds=["people"]) == {"story": "a-story"}


def test_a_glossary_with_no_kinds_or_with_people_and_no_list_of_names_is_refused(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    assert launcher.kinds_refused("glossary", "a-story", None) == launcher.NO_KINDS
    assert launcher.kinds_refused("glossary", "a-story", ["terms"]) is None
    assert launcher.kinds_refused("glossary", "a-story", ["terms", "people"]) == launcher.NO_NAMES
    (tmp_path / "content" / "a-story" / ".plan").mkdir(parents=True)
    (tmp_path / "content" / "a-story" / ".plan" / "names.yaml").write_text("people: []\n")
    assert launcher.kinds_refused("glossary", "a-story", ["people"]) is None
    # a session that runs already holds its chains, and no other workflow has any
    assert launcher.kinds_refused("glossary", "a-story", None, session="s1") is None
    assert launcher.kinds_refused("build", "a-story", None) is None


def test_a_launcher_that_holds_the_token_ends_before_anything(local, monkeypatch):
    """Every agent inherits the launcher's environment. This holds the launcher's own environment and no more:
    a launcher started with the variable taken out passes, while the session that started it keeps the token."""
    with pytest.raises(SystemExit) as end:
        launcher.translation_of(typed(), {TOKEN_VARIABLE: "FAKE-TOKEN"}, "a-story")
    assert str(end.value) == launch.TOKEN_IN_SHELL and "FAKE-TOKEN" not in str(end.value)
    # through main: no connection is made, so no session, no task and no agent is started
    monkeypatch.setenv(TOKEN_VARIABLE, "FAKE-TOKEN")
    monkeypatch.setattr(launcher, "branch", lambda: "a-story")
    monkeypatch.setattr(launcher, "streamable_http_client", lambda url: pytest.fail("the launcher connected"))
    monkeypatch.setattr("sys.argv", ["launcher.py", "translation", "a-story", "--source", "cloudflare",
                                     "--languages", "tr"])
    with pytest.raises(SystemExit) as end:
        asyncio.run(launcher.main())
    assert str(end.value) == launch.TOKEN_IN_SHELL


def test_a_translation_ends_on_main_and_without_its_source_or_languages(local):
    with pytest.raises(SystemExit) as end:
        launcher.translation_of(typed(), SHELL, "main")
    assert str(end.value) == launch.ON_MAIN
    for lacking in ({"source": None}, {"languages": None}):
        with pytest.raises(SystemExit) as end:
            launcher.translation_of(typed(**lacking), SHELL, "a-story")
        assert "typed for each run" in str(end.value)
    with pytest.raises(SystemExit) as end:
        launcher.translation_of(typed(spend_up_to="lots"), SHELL, "a-story")
    assert "a whole number above 0" in str(end.value)
    assert launcher.translation_of(typed(spend_up_to="12000"), SHELL, "a-story").card.limit == 12000


@pytest.mark.parametrize("held, given, word", [
    ({"source": "cloudflare", "languages": ["tr", "de"], "into_stamped": False}, {"source": "claude"}, "source"),
    ({"source": "cloudflare", "languages": ["tr", "de"], "into_stamped": False}, {"languages": ["tr"]}, "languages"),
    # an option the manifest does not hold stands at its default there
    ({"source": "cloudflare", "languages": ["tr", "de"]}, {"into_stamped": True}, "into_stamped"),
])
def test_an_option_typed_differently_from_the_sessions_ends_the_launcher(local, held, given, word):
    file = local.path / "state" / "open" / "s-9" / "manifest.json"
    file.parent.mkdir(parents=True)
    file.write_text(json.dumps({"workflow_class": "translation", "workflow_values": {"story": "a-story", **held}}))
    assert launcher.translation_of(typed(session="s-9"), SHELL, "a-story").source == "cloudflare"
    with pytest.raises(SystemExit) as end:
        launcher.translation_of(typed(session="s-9", **given), SHELL, "a-story")
    assert str(end.value).startswith(f"{word} was typed as") and "nothing is started" in str(end.value)


def test_the_card_is_named_as_the_server_looks_for_it_and_a_server_of_another_folder_ends_the_run(
        local, tmp_path, monkeypatch):
    """A task of the server looks for the run card under the story and the server's own folder. So the launcher
    names its card by its own folder, and ends where the server that holds the session runs in another one: a
    card under another name would be read by nobody, and a limit typed for the run would hold for nothing."""
    here, elsewhere = tmp_path / "book", tmp_path / "other"
    here.mkdir(), elsewhere.mkdir()
    monkeypatch.chdir(here)
    run = launcher.translation_of(typed(), SHELL, "a-story")
    assert run.card.name == doors.card_name(Path.cwd(), "a-story") == doors.card_name(here, "a-story")
    assert run.card.name != doors.card_name(elsewhere, "a-story")
    # a session taken up whose manifest this folder does not hold: the server runs elsewhere
    with pytest.raises(SystemExit) as end:
        launcher.translation_of(typed(session="s-of-another-folder"), SHELL, "a-story")
    assert "the Winslow server runs from another folder" in str(end.value)


class Server:
    """A Winslow that starts a session and answers one round with nothing to do. `manifest` writes the session's
    manifest, as a server of this folder does."""

    def __init__(self, local, manifest=True, outcomes=None):
        self.local, self.manifest, self.values, self.outcomes = local, manifest, None, outcomes or {}

    def client(self):
        server = self

        class Client:
            def __init__(self, *streams):
                pass

            async def __aenter__(self):
                return self

            async def __aexit__(self, *error):
                return False

            async def initialize(self):
                pass

            async def list_tools(self):
                return SimpleNamespace(tools=[SimpleNamespace(name="runnability")])

            async def call_tool(self, name, values):
                if name == "start_session":
                    server.values = values["values"]
                    if server.manifest:
                        manifest(server.local.path, "s-new", "translation", "a-story", "translation-a-story-1")
                    answer = {"session": {"session_id": "s-new"}}
                elif name == "roster":
                    return SimpleNamespace(content=[SimpleNamespace(text=json.dumps(
                        {"key": key, "groups": ["overseer"], "agent_name": "overseer"})) for key in server.outcomes])
                else:
                    answer = {"batch_uuid": "b"} if name != "batch" else {"status": "FINISHED",
                                                                         "tasks": server.outcomes}
                return SimpleNamespace(content=[SimpleNamespace(text=json.dumps(answer))])

        class Streams(Client):
            async def __aenter__(self):
                return None, None

        return Streams, Client


def run_main(monkeypatch, local, server, *more):
    """Runs the launcher's `main` for a translation against a stand-in server, with its cards on tmp_path."""
    streams, client = server.client()
    cards, real = [], launch.Card

    def card(root, story, limit):
        cards.append(real(root, story, limit, dir=local.path / "ledger"))
        return cards[-1]

    monkeypatch.delenv(TOKEN_VARIABLE, raising=False)
    monkeypatch.setattr(launcher.launch, "Card", card)
    monkeypatch.setattr(launcher, "branch", lambda: "a-story")
    monkeypatch.setattr(launcher, "streamable_http_client", streams)
    monkeypatch.setattr(launcher, "ClientSession", client)
    monkeypatch.setattr(launcher.launch, "before_agents", lambda *a, **k: None)
    monkeypatch.setattr("sys.argv", ["launcher.py", "translation", "a-story", "--source", "cloudflare",
                                     "--languages", "tr", "de", *more])
    return cards


def test_the_run_card_lives_for_the_run_and_ends_with_it(local, monkeypatch, capsys):
    server = Server(local, outcomes={"read-budget-1": PASSED})
    cards = run_main(monkeypatch, local, server, "--spend-up-to", "12000")
    seen = []
    file = local.path / "ledger" / "runs" / f"{doors.card_name(Path.cwd(), 'a-story')}.json"
    original = launcher.Launcher.round

    async def round(self):
        seen.append(json.loads(file.read_text()))
        return await original(self)

    monkeypatch.setattr(launcher.Launcher, "round", round)
    asyncio.run(launcher.main())
    assert server.values == {"story": "a-story", "source": "cloudflare", "languages": ["tr", "de"],
                             "into_stamped": False}
    assert seen[0]["limit"] == 12000 and seen[0]["pid"] == os.getpid()
    assert cards[0]._thread is not None, "the card is kept on a timer of its own, not once a round"
    assert not file.exists(), "the limit ends with the run that typed it"


def test_the_card_is_removed_when_the_run_ends_on_an_error(local, monkeypatch):
    server = Server(local, outcomes={"read-budget-1": PASSED})
    run_main(monkeypatch, local, server)
    file = local.path / "ledger" / "runs" / f"{doors.card_name(Path.cwd(), 'a-story')}.json"

    async def round(self):
        assert file.exists()
        raise RuntimeError("a round broke")

    monkeypatch.setattr(launcher.Launcher, "round", round)
    with pytest.raises(BaseException):  # noqa: B017, PT011 - whatever form the error leaves in
        asyncio.run(launcher.main())
    assert not file.exists()


def test_a_session_of_a_server_in_another_folder_ends_the_launcher(local, monkeypatch):
    server = Server(local, manifest=False)
    run_main(monkeypatch, local, server)
    monkeypatch.setattr(launcher.Launcher, "round", lambda self: pytest.fail("a round was made"))
    with pytest.raises(SystemExit) as end:
        asyncio.run(launcher.main())
    assert "s-new has no manifest in this folder" in str(end.value)


def test_a_card_that_is_no_longer_the_launchers_ends_the_run(local, monkeypatch, capsys):
    """lisan's question gives the card's fault back as its line: the launcher ends on it as on any stop."""
    one = a_translation([{"translate-strings-claude-1": STRINGS}], [None], monkeypatch=monkeypatch)
    one.translation.card.fault = "stopped: the run card was changed by another process. This run ends."
    monkeypatch.setattr(launcher.launch, "before_agents",
                        lambda root, story, source, languages, card=None, **more: card.fault)
    assert rounds(one) == [False] and not local.started
    assert capsys.readouterr().out.strip().split("\n")[-1].startswith("waits: stopped: the run card was changed")
    assert issubclass(CardError, Exception)


def test_after_a_round_that_ran_a_task_agents_start_from_a_new_check(local, monkeypatch):
    """The draft ran in this round. The check from before its run knows nothing of what it wrote: the agents are
    started from a check made after it, and lisan is asked after that check, with this book's unit."""
    before = {"translate-pages-cloudflare-1": UNDRAFTED, "translate-strings-claude-1": BEHIND}
    after = {"translate-pages-cloudflare-1": PASSED, "translate-strings-claude-1": STRINGS}
    one = a_translation([before, after], [None], monkeypatch=monkeypatch)
    assert asyncio.run(one.round()) is True
    assert one.ran_keys == [["translate-pages-cloudflare-1"]] and one.seen == [0, 1]
    assert one.asked_at == [2], "lisan is asked after the second check, straight before the start"
    assert started(local) == ["translator"]
    root, story, source, languages, more = one.given[0]
    assert (root, story, source, languages) == (Path.cwd(), "a-story", "cloudflare", ["tr"])
    # both units: a stop of the glossary's draft holds the agents of the pages too
    assert more["unit_kinds"] == (StoryPages, GlossaryEntries) and more["card"] is one.translation.card


def test_no_agent_starts_after_a_stop_and_the_launcher_ends_with_waits(local, monkeypatch, capsys):
    """The draft met the stop in this round. Winslow's answer still asks for the translator of a language that
    is drafted whole: lisan reads the disk and says no, and the launcher ends. It does not only skip the start:
    a launcher that went on would never end."""
    before = {"translate-pages-cloudflare-1": UNDRAFTED, "translate-strings-claude-1": STRINGS}
    one = a_translation([before], [USED_UP], monkeypatch=monkeypatch)
    assert rounds(one) == [False] and not local.started
    assert one.ran_keys == [["translate-pages-cloudflare-1"]], "the draft is run once, and no second round runs it again"
    lines = capsys.readouterr().out.strip().split("\n")
    assert lines[-1] == f"waits: {USED_UP}"
    assert "FAILED translate-pages-cloudflare-1: None" in lines


def test_the_launcher_names_each_entry_a_translation_held_back_before_its_last_line(local, monkeypatch, capsys):
    """An entry whose term was not found is not translated, and the site shows it in English. The launcher
    says so itself at each of its ends, a stop and an end with nothing left: the last line stays the one the
    overseer's notes bind."""
    held = "held back in tr: corvus: its term is unsourced in i18n/terms/tr.yaml: the site shows this entry in English"
    monkeypatch.setattr(launcher, "held_entries", lambda root, story, languages: [held] if languages == ["tr"] else [])
    before = {"translate-pages-cloudflare-1": UNDRAFTED, "translate-strings-claude-1": STRINGS}
    one = a_translation([before], [USED_UP], monkeypatch=monkeypatch)
    assert rounds(one) == [False]
    lines = capsys.readouterr().out.strip().split("\n")
    assert held in lines and lines[-1] == f"waits: {USED_UP}" and lines.index(held) < lines.index(
        next(line for line in lines if line.startswith("done:")))
    done = a_translation([{"read-budget-1": PASSED}], [None], monkeypatch=monkeypatch)
    assert rounds(done) == [False]
    lines = capsys.readouterr().out.strip().split("\n")
    assert held in lines and lines[-1].startswith("done:"), "the last line of an ending is its verdict"
    # no other workflow reads a glossary's terms
    other = a_winslow([{"slice-brief": PASSED}], OWN)
    assert rounds(other) == [False] and held not in capsys.readouterr().out


def test_a_stop_lets_an_agent_at_work_end_and_starts_none(local, monkeypatch, capsys):
    asking = {"translate-pages-cloudflare-1": PASSED, "translate-strings-claude-1": STRINGS, "review-translation-1": BEHIND}
    one = a_translation([asking], [None, USED_UP], monkeypatch=monkeypatch)
    assert asyncio.run(one.round()) is True and started(local) == ["translator"]
    # the stop comes while the translator works: the launcher waits for it, so its cost is written, and starts none
    assert asyncio.run(one.round()) is True and asyncio.run(one.round()) is True
    assert capsys.readouterr().out.count("1 agents at work end their work first") == 1
    one.agents["translator-tr"].process.returncode = 0
    assert asyncio.run(one.round()) is False and started(local) == ["translator"]
    assert capsys.readouterr().out.strip().split("\n")[-1] == f"waits: {USED_UP}"
    assert [line["agent"] for line in costs(local)] == ["translator-tr"]


def test_the_last_look_asks_before_it_goes_on(local, monkeypatch, capsys):
    """The last look can find an ask that leads back to a round. It asks lisan too, and ends on a stop."""
    quiet = {"translate-pages-cloudflare-1": PASSED, "translate-strings-claude-1": BEHIND}
    asking = {"translate-pages-cloudflare-1": PASSED, "translate-strings-claude-1": STRINGS}
    one = a_translation([quiet, asking], [None, USED_UP], monkeypatch=monkeypatch)
    assert rounds(one) == [False] and not local.started and one.seen == [0, 1]
    assert capsys.readouterr().out.strip().split("\n")[-1] == f"waits: {USED_UP}"


def test_a_translation_with_an_agent_as_its_source_asks_too_and_goes_on(local, monkeypatch):
    one = a_translation([{"translate-strings-claude-1": STRINGS}], [None], monkeypatch=monkeypatch, source="claude")
    assert asyncio.run(one.round()) is True and started(local) == ["translator"]
    assert one.given[0][2] == "claude"


def test_a_run_that_is_refused_ends_with_a_line_that_starts_with_waits(local, monkeypatch, capsys):
    """A refused run leaves every task BLOCKED and none FAILED. The overseer's notes bind it by the word."""
    refused = {"status": "BLOCKED", "signal_message": "tr has stamps"}
    one = a_translation([{key: refused for key in ("read-budget-1", "translate-pages-cloudflare-1")}], [None],
                        monkeypatch=monkeypatch)
    assert rounds(one) == [False]
    last = capsys.readouterr().out.strip().split("\n")[-1]
    assert last.startswith("waits: 2 tasks of the translation are not completed") and "tr has stamps" in last
    # and a translation that is whole says no such line
    done = a_translation([{"read-budget-1": PASSED, "translate-pages-cloudflare-1": {"status": "COMPLETED_PREVIOUSLY"}}], [None],
                         monkeypatch=monkeypatch)
    assert rounds(done) == [False]
    assert "waits:" not in capsys.readouterr().out
    # a workflow that is no translation says the word too, in its own line: the last line is always a verdict
    other = a_winslow([{"edit-story-1": refused}])
    assert rounds(other) == [False]
    assert capsys.readouterr().out.strip().split("\n")[-1] == (
        "waits: 1 tasks are BLOCKED, and nothing is started for them: the first is edit-story-1: tr has stamps")


def test_no_reviewer_starts_while_the_translator_of_its_language_is_at_work(local, monkeypatch):
    """The translator's task is complete once its files stand, and its agent still runs its last checks."""
    both = {"translate-strings-claude-1": STRINGS, "review-translation-1": REVIEW}
    one = a_translation([both, {"translate-strings-claude-1": PASSED, "review-translation-1": REVIEW}], [None],
                        monkeypatch=monkeypatch)
    assert asyncio.run(one.round()) is True and started(local) == ["translator"]
    assert asyncio.run(one.round()) is True and started(local) == ["translator"]
    assert one.tried["translation-reviewer-tr"] == 0, "a round that waits counts nothing against the reviewer"
    one.agents["translator-tr"].process.returncode = 0
    # the round in which the translator ends starts nothing for it; the next one starts the reviewer
    asyncio.run(one.round())
    assert asyncio.run(one.round()) is True and started(local) == ["translator", "translation-reviewer"]
    # one that another launcher started holds the reviewer too
    one = a_translation([{"review-translation-1": REVIEW}], [None], monkeypatch=monkeypatch)
    local.ps = "claude -p story: a-story\\012winslow session: s-1\\012agent name: translator-tr\\012\\012Read\n"
    assert asyncio.run(one.round()) is True and started(local) == ["translator", "translation-reviewer"]


GLOSSARY = [
    {"key": "review-translation-1", "groups": ["translation-reviewer"], "agent_name": "translation-reviewer-tr",
     "parameters": {"lang": "tr"}},
    {"key": "finish-entries-claude-1", "groups": ["glossary-translator"], "agent_name": "glossary-translator-tr",
     "parameters": {"lang": "tr"}},
    {"key": "review-entries-translation-1", "groups": ["glossary-translation-reviewer"],
     "agent_name": "glossary-translation-reviewer-tr", "parameters": {"lang": "tr"}},
]


def test_one_agent_at_a_time_writes_the_page_texts_of_a_language(local, monkeypatch):
    """The glossary's translator lays a link into a page's text, the file the reviewer of the pages fixes. Each
    of the two is asked at once; the second starts when the first has ended, and the glossary's reviewer after
    its translator."""
    entries = asked("the entries of tr lack 2 things", task="finish-entries-claude")
    asks = {"review-translation-1": REVIEW, "finish-entries-claude-1": entries,
            "review-entries-translation-1": REVIEW}
    one = a_translation([asks], [None], roster=GLOSSARY, monkeypatch=monkeypatch)
    assert asyncio.run(one.round()) is True and started(local) == ["translation-reviewer"]
    assert asyncio.run(one.round()) is True and started(local) == ["translation-reviewer"]
    assert one.tried["glossary-translator-tr"] == 0, "a round that waits counts nothing against the agent"
    one.agents["translation-reviewer-tr"].process.returncode = 0
    asyncio.run(one.round())
    asyncio.run(one.round())
    assert started(local) == ["translation-reviewer", "glossary-translator"]
    # the glossary's reviewer waits for its translator, as the reviewer of the pages does
    assert one.waits_for_its_translator("glossary-translation-reviewer-tr")
    assert one.waits_for_its_translator("translation-reviewer-tr")
    # an agent of another language waits for none of them, and no other workflow has the rule
    assert not one.waits_for_its_translator("glossary-translator-de")
    # The translator of the pages writes the same page files: it waits for the glossary's two agents, and never
    # for its own reviewer, which Winslow holds while a failure of the translator is open.
    assert one.waits_for_its_translator("translator-tr"), "the glossary's translator is at work in the pages"
    one.agents = {"translation-reviewer-tr": one.agents["glossary-translator-tr"]}
    assert not one.waits_for_its_translator("translator-tr")
    one.agents = {"glossary-translation-reviewer-tr": one.agents["translation-reviewer-tr"]}
    assert one.waits_for_its_translator("translator-tr") and not one.waits_for_its_translator("translator-de")
    other = a_winslow([{}])
    other.agents = dict(one.agents)
    assert not other.waits_for_its_translator("glossary-translation-reviewer-tr")


def test_the_finder_of_a_glossarys_terms_is_started_as_any_agent_of_the_run_and_not_after_a_stop(local, monkeypatch):
    """The task `find-entry-terms` asks, and the launcher starts its agent by the task's group. It writes the
    terms file alone, no page: so it waits for none of the four that write a language's pages. After a stop it
    is not started, as nothing is."""
    roster = [*GLOSSARY, {"key": "find-entry-terms-1", "groups": ["glossary-name-finder"],
                          "agent_name": "glossary-name-finder-tr", "parameters": {"lang": "tr"}}]
    terms = asked("the terms of tr lack 2 things", task="find-entry-terms")
    asks = {"review-translation-1": REVIEW, "find-entry-terms-1": terms}
    one = a_translation([asks], [None], roster=roster, monkeypatch=monkeypatch)
    assert asyncio.run(one.round()) is True
    assert sorted(started(local)) == ["glossary-name-finder", "translation-reviewer"]
    assert not one.waits_for_its_translator("glossary-name-finder-tr")
    assert launcher.front_matter("glossary-name-finder")["model"] == "opus"
    local.started.clear()
    stopped = a_translation([asks], [USED_UP], roster=roster, monkeypatch=monkeypatch)
    assert asyncio.run(stopped.round()) is False and started(local) == []


def test_a_gate_that_raised_holds_a_task_of_a_translation(local, monkeypatch, capsys):
    """A run of the draft pays a model. A gate that could not answer has not said the day has room for it."""
    raised = {**FREE, "constraints": [{"name": "RoomForNextText", "passed": None, "error": "OSError: no ledger"}],
              "can_run": {"name": "can_run", "passed": None}}
    assert launcher.held(raised) is None
    assert launcher.held(raised, strict=True) == "its gate RoomForNextText could not be asked: OSError: no ledger"
    one = a_translation([{"translate-pages-cloudflare-1": UNDRAFTED}], [None], monkeypatch=monkeypatch,
                        answers=[{"translate-pages-cloudflare-1": raised}])
    assert rounds(one) == [False] and one.ran_keys == []
    assert "waits: translate-pages-cloudflare-1 is FAILED and cannot run yet: its gate RoomForNextText could not be asked" in \
        capsys.readouterr().out
    # any other workflow runs such a task, as before: its run says what is wrong
    other = a_winslow([UNSAID], OWN, answers=[{"slice-brief": raised}])
    asyncio.run(other.round())
    assert other.ran_keys == [["slice-brief"]]


def test_no_agent_is_given_the_token(local, monkeypatch):
    given = {}

    def popen(cmd, **options):
        given.update(options["env"])
        return Process()

    monkeypatch.setenv(TOKEN_VARIABLE, "FAKE-TOKEN")
    monkeypatch.setenv("SOME_OTHER", "kept")
    monkeypatch.setattr(launcher.subprocess, "Popen", popen)
    # in any workflow: the build's agents have no use for it either
    asyncio.run(a_launcher().round())
    assert TOKEN_VARIABLE not in given and "FAKE-TOKEN" not in given.values()
    assert given["SOME_OTHER"] == "kept" and given["WINSLOW_PORT"] == str(launcher.PORT)


# What the review of phase 2b found ------------------------------------------------------------------------------

def main_with(monkeypatch, *argv):
    """The launcher's `main` with these words typed, and no server: a test of a line that ends it before any
    connection."""
    monkeypatch.delenv(TOKEN_VARIABLE, raising=False)
    monkeypatch.setattr(launcher, "branch", lambda: "a-story")
    monkeypatch.setattr(launcher, "streamable_http_client", lambda url: pytest.fail("the launcher connected"))
    monkeypatch.setattr("sys.argv", ["launcher.py", *argv])
    with pytest.raises(SystemExit) as end:
        asyncio.run(launcher.main())
    return str(end.value)


@pytest.mark.parametrize("held", ["Translation", "translation"])
def test_a_translations_session_is_not_taken_up_under_another_workflows_word(local, monkeypatch, held):
    """The word typed decides whether a run is a translation, with its refusals, its question before agents and
    its strict gates. `launcher.py build <story> --session <a translation's>` would drive the translation's tasks
    with none of them. Winslow keeps the class's name in the manifest, and a person types the workflow's."""
    manifest(local.path, "s-9", held, "a-story", "translation-a-story-1")
    said = main_with(monkeypatch, "build", "a-story", "--session", "s-9")
    assert said == (f"session s-9 is a session of the workflow {held}, and build was typed: a session is taken up "
                    "under its own workflow, so nothing is started")
    assert launcher.not_the_sessions("translation", "a-story", "s-9") is None
    # the other way round too: a build's session is no translation
    manifest(local.path, "s-8", "PrePlan", "a-story", "pre-plan-a-story-1")
    assert launcher.not_the_sessions("pre-plan", "a-story", "s-8") is None
    assert launcher.not_the_sessions("pre_plan", "a-story", "s-8") is None
    assert "the workflow PrePlan, and translation was typed" in launcher.not_the_sessions(
        "translation", "a-story", "s-8")


def test_a_session_is_not_taken_up_under_another_story(local, monkeypatch):
    """The story typed is the one whose disk the launcher reads before it starts agents, and whose name the run
    card has."""
    manifest(local.path, "s-9", "Translation", "a-story", "translation-a-story-1")
    said = main_with(monkeypatch, "translation", "another-story", "--session", "s-9", "--source", "cloudflare",
                     "--languages", "tr")
    assert said == ("session s-9 is a session of the story a-story, and another-story was typed: a session is "
                    "taken up under its own story, so nothing is started")
    # a session this folder has no manifest of is the translation's own line, as before
    assert launcher.not_the_sessions("build", "a-story", "s-of-another-folder") is None
    assert "has no manifest in this folder" in main_with(
        monkeypatch, "translation", "a-story", "--session", "s-of-another-folder", "--source", "cloudflare",
        "--languages", "tr")


def test_an_option_of_a_translation_is_said_to_be_left_out_for_another_workflow(local, monkeypatch, capsys):
    """As `--images` is for a workflow that is no build: taken in silence, a person would think it held."""
    async def no_rounds(args, translation=None):
        assert translation is None

    monkeypatch.setattr(launcher, "rounds", no_rounds)
    monkeypatch.setattr("sys.argv", ["launcher.py", "build", "a-story", "--source", "cloudflare", "--languages", "tr",
                                     "--spend-up-to", "12000"])
    asyncio.run(launcher.main())
    assert capsys.readouterr().out.strip() == ("--source, --languages, --spend-up-to are left out: only the "
                                               "workflow `translation` has such an option")
    monkeypatch.setattr("sys.argv", ["launcher.py", "build", "a-story"])
    asyncio.run(launcher.main())
    assert capsys.readouterr().out == ""


def test_a_story_whose_names_are_not_known_starts_no_name_finder(local, monkeypatch, capsys):
    """The task of such a story's name finder is blocked with the unit's line (tests/test_translation.py), and
    a blocked task starts nobody: the launcher ends with the line."""
    roster = [{"key": "find-name-forms-1", "groups": ["name-finder"], "agent_name": "name-finder-tr",
               "parameters": {"lang": "tr"}}]
    blocked = {"status": "BLOCKED", "signal_message": "the story has no .plan/names.yaml that can be read"}
    one = a_translation([{"find-name-forms-1": blocked}], [None], roster=roster, monkeypatch=monkeypatch)
    assert rounds(one) == [False] and not local.started
    last = capsys.readouterr().out.strip().split("\n")[-1]
    assert last.startswith("waits: 1 tasks of the translation are not completed") and "names.yaml" in last


def test_the_last_line_of_each_ending_is_its_verdict(local, monkeypatch, capsys):
    """Whatever else a launcher says at its end, an entry that was held back or a translation that was taken
    away, the last line is the verdict: `done:`, `waits:` or `stuck:`. The overseer's notes and every script
    that reads the end of the output bind that line."""
    retired = "retired in ja: content/shared/glossary/x/text/ja.md: the English of `x` was written again."
    held = "held back in tr: corvus: its term is unsourced in i18n/terms/tr.yaml: the site shows this entry in English"
    monkeypatch.setattr(launcher.retire, "unsaid", lambda root: [retired])
    monkeypatch.setattr(launcher, "held_entries", lambda root, story, languages: [held])

    def ended(run):
        assert rounds(run) == [False]
        lines = capsys.readouterr().out.strip().split("\n")
        assert retired in lines
        return lines

    # a workflow that is no translation, with nothing left
    one = a_winslow([{"slice-brief": PASSED}], OWN)
    lines = ended(one)
    assert lines[-1].startswith("done:") and held not in lines
    # a translation with nothing left, and one that stops
    lines = ended(a_translation([{"read-budget-1": PASSED}], [None], monkeypatch=monkeypatch))
    assert lines[-1].startswith("done:") and held in lines
    before = {"translate-pages-cloudflare-1": UNDRAFTED, "translate-strings-claude-1": STRINGS}
    lines = ended(a_translation([before], [USED_UP], monkeypatch=monkeypatch))
    assert lines[-1] == f"waits: {USED_UP}" and held in lines
    assert lines.index(retired) < lines.index(next(line for line in lines if line.startswith("done:")))
    # a workflow that is no translation, with a task that is BLOCKED and none FAILED
    blocked = {"status": "BLOCKED", "signal_message": "the story has no names"}
    lines = ended(a_winslow([{"slice-brief": blocked}], OWN))
    assert lines[-1] == ("waits: 1 tasks are BLOCKED, and nothing is started for them: the first is slice-brief: "
                         "the story has no names")
    assert lines.index(retired) < lines.index(next(line for line in lines if line.startswith("done:")))
    # and one in ERROR
    lines = ended(a_winslow([{"slice-brief": {"status": "ERROR", "signal_message": "it raised"}}], OWN))
    assert lines[-1] == "stuck: slice-brief in ERROR: a person looks at each"
    # the session gives no answer for a task, or no roster at all: what was retired first, the verdict last
    lines = ended(a_winslow([UNSAID], OWN, answers=[{"slice-brief": None}]))
    assert lines[-1].startswith("ended: session ") and "does not say whether slice-brief can run" in lines[-1]
    gone = a_launcher(roster=[{"error": "session s-1\nis not open"}])
    assert asyncio.run(gone.round()) is False
    lines = capsys.readouterr().out.strip().split("\n")
    assert lines[-1].startswith("ended: session s-1 gives no roster") and lines[-2] == retired


# what a launcher's shell holds for a run with Cloudflare as its source: the account's id, made up here
SHELL = {"CLOUDFLARE_ACCOUNT_ID": "0123456789abcdef0123456789abcdef"}


def test_a_translation_with_cloudflare_needs_the_account_in_the_launchers_shell_and_claude_needs_none():
    """The launcher reads the day's ledger of the account before it starts an agent, so it ends with one line
    where its shell has no id. A general name does not stand in. With `claude` as the source nothing is asked."""
    for env in ({}, {"CF_ACCOUNT_ID": "f" * 32}, {"CLOUDFLARE_ACCOUNT_ID": " "}):
        with pytest.raises(SystemExit, match="CLOUDFLARE_ACCOUNT_ID is not in this shell"):
            launcher.translation_of(typed(), env, "a-story")
    with pytest.raises(SystemExit, match="is no id of a Cloudflare account"):
        launcher.translation_of(typed(), {"CLOUDFLARE_ACCOUNT_ID": "someoneelse"}, "a-story")
    assert launcher.translation_of(typed(source="claude"), {}, "a-story").source == "claude"


def a_list(work="ACTION_REQUIRED", review="ACTION_REQUIRED", plan="BLOCKED"):
    return {key: {"status": status, "signal_message": key} for key, status in
            (("write-events-1", work), ("review-part-1", review), ("write-stories-1", plan),
             ("rule-declined-1", "BLOCKED"))}


# a surveyor, the historian of its list, the planner two steps behind, and the overseer
LISTS = [
    {"key": "write-events-1", "groups": ["surveyor"], "agent_name": "surveyor-west", "dependencies": []},
    {"key": "review-part-1", "groups": ["collection-historian"], "agent_name": "collection-historian-west",
     "dependencies": [{"key": "write-events-1"}]},
    {"key": "write-stories-1", "groups": ["collection-planner"], "agent_name": "collection-planner",
     "dependencies": [{"key": "review-part-1"}]},
    {"key": "rule-declined-1", "groups": ["overseer"], "agent_name": "overseer",
     "dependencies": [{"key": "review-part-1"}]},
]


def at_lists(workflow, *checks, elsewhere=None, local=None):
    """The agents at work after the rounds, none of which ends."""
    one = a_winslow(list(checks), roster=LISTS)
    one.workflow = workflow
    if elsewhere:
        local.ps = f"claude -p collection: a-war\\012winslow session: s-1\\012agent name: {elsewhere}\\012\\012Read\n"
    for _ in checks:
        assert asyncio.run(one.round()) is True
    return one


@pytest.mark.parametrize("workflow, both", [("collection", False), ("briefs", False), ("build", True)])
def test_no_agent_of_a_collection_reads_a_list_its_writer_is_still_at(local, workflow, both):
    # the list stands and its task is complete, and the surveyor goes on writing
    one = at_lists(workflow, a_list(review="BLOCKED"), a_list(work="COMPLETED"))
    assert ("collection-historian-west" in one.agents) is both
    if both:
        return
    one.agents["surveyor-west"].process.returncode = 0
    assert asyncio.run(one.round()) is True and not one.agents, "the check of this round is older than the last save"
    asyncio.run(one.round())
    assert list(one.agents) == ["collection-historian-west"] and one.tried["collection-historian-west"] == 1


@pytest.mark.parametrize("first, then", [
    (a_list(work="COMPLETED"), a_list(review="COMPLETED")),                                 # a reviewer that fixes
    (a_list("COMPLETED", "COMPLETED", "ACTION_REQUIRED"), a_list(review="COMPLETED")),      # two steps away
])
def test_no_writer_of_a_collection_is_started_while_an_agent_behind_it_works(local, first, then):
    one = at_lists("collection", first, then)
    assert len(one.agents) == 1 and "surveyor-west" not in one.agents


def test_two_agents_that_one_round_asks_for_do_not_start_together(local):
    assert list(at_lists("collection", a_list()).agents) == ["surveyor-west"]


def test_an_agent_of_a_launcher_before_holds_its_reader_too(local):
    one = at_lists("collection", a_list(work="COMPLETED"), elsewhere="surveyor-west", local=local)
    assert not one.agents


def test_the_overseer_holds_nobody_and_waits_for_nobody(local):
    ruling = {**a_list("COMPLETED"), "rule-declined-1": asked("1 declined failure has no ruling")}
    assert set(at_lists("collection", ruling).agents) == {"collection-historian-west", "overseer"}
