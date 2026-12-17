"""The launcher starts each agent from its role file alone: every role a workflow names has a file, the file gives
the agent the Winslow tools, a model and an effort, and the command loads the file and defines nothing of its own.
Its dispatch carries the agent's task keys and what Winslow asked of it, each result has a file of its own, and each
agent that ends leaves a line in the costs file. No test here starts a process or reaches a server."""

import asyncio
import json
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
