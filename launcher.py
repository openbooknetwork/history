"""Starts the agents of a Winslow session, one for each agent name with a task that asks for work. It makes no
model call of its own: it reads the statuses from Winslow and starts each agent as a `claude -p` process of its
own, which ends when its work is done. Run from the root of the repository, with the Winslow server running:

    uv run winslow serve --endpoints mcp ws --port "$(scripts/winslow-port.sh)"
    uv run python launcher.py <workflow> <story> [--session <id>] [--every 20] [--most 8] [--dry-run]
                              [--images later] [--note <line>] [--rulings <line>] [--starts 6]

Each round it checks every task of the session, runs the tasks Winslow does itself, and starts an agent for each
agent name that has a task in ACTION_REQUIRED and no agent at work. A role's tools and model are those of its file
in .claude/agents/. The launcher ends when no task asks for work, no agent is at work and no review waits for its
work to be quiet (story.constraints.Quiet), and prints what is left. An agent whose tasks ask for the same thing
after two runs is started no more: a person looks at it. Nor is an agent that was started `--starts` times, six by
default, for one task that still asks: it trades one fault for another. And a task of Winslow's own that is FAILED
again after two runs keeps the launcher alive no more: no run of the launcher's puts it right.

Before it runs a FAILED task, the launcher asks Winslow what holds a run of it back, with the tool `runnability`. A
task that waits for a dependency, or that a gate of its own refuses, is held: no run is asked of Winslow, which
would refuse it, and no round counts against the task. What it waits for keeps the launcher going or not, never the
held task itself. At the end a held task has a line that begins with `waits:` and says what it waits for.

Before it ends, the launcher checks every task once more, the last look: a round takes minutes in a build, so an
agent that ended in it can have changed a task the round had checked already. Where the last look gives the launcher
something to do, a task to run, a review that waits, or an agent to start that no limit holds, it goes on. A limit
holds an agent through the last look: a new ask starts an agent that asked the same thing, and nothing starts one
that was started `--starts` times for a task that still asks. Its last lines begin with `stuck:` where a limit
stopped an agent or a task stayed FAILED after its runs, and its last line with `waits:` where held tasks alone are
left.

An agent's dispatch carries its task keys and what Winslow asked of each task that asks, so the agent starts its
first task without asking Winslow. Each agent's result is a file of its own in .winslow/local/agents/, named by the
story, the agent and the time of its start. For each agent that ends, the launcher adds a line to costs.jsonl in
that folder: its tasks, the review rounds written while it ran, its cost and its time. The rounds are those of the
session's own workflow folder, which the launcher reads from the manifest Winslow keeps of the session.

`--images later` starts a build that finds no image: its pages keep their placeholders, and a later build of the
story without it finds them. It is an option of the `build` workflow alone, and every agent's dispatch says so.

Two test files drive the launcher, and a change here runs both: tests/test_launcher.py with a scripted Winslow, and
tests/test_validation_workflows.py, about ten minutes, with a workflow that is loaded for real. A tool the launcher
calls needs an answer in each of the two stand-ins.
"""

import argparse
import asyncio
import json
import os
import re
import subprocess
import time
from collections import Counter
from datetime import UTC, datetime
from glob import escape
from pathlib import Path
from types import SimpleNamespace

from mcp import ClientSession
from mcp.client.streamable_http import streamable_http_client

def port():
    """The port of this checkout's Winslow server: `WINSLOW_PORT`, else the number in the file `.winslow/port`
    that `scripts/worktree.mjs` writes into a worktree, else 8866, the main checkout's. `scripts/winslow-port.sh`
    prints the same, and `.mcp.json` names the server by `WINSLOW_PORT`."""
    named = os.environ.get("WINSLOW_PORT") or (PORT_FILE.read_text().strip() if PORT_FILE.is_file() else "")
    return int(named) if named.isdigit() else 8866


PORT_FILE = Path(".winslow/port")
PORT = port()
URL = f"http://127.0.0.1:{PORT}/mcp"
ROLES = Path(".claude/agents")
LOGS = Path(".winslow/local/agents")
REVIEWS = Path(".winslow/local/reviews")
# Where Winslow keeps the manifest of each open session.
SESSIONS = Path(".winslow/local/state/open")
TRIES = 2
# The most starts of one agent name for one task that still asks, in one run of the launcher.
STARTS = 6
# The most bytes of a dispatch's asks: Linux allows about 128 KB for one argument of a command.
CAP = 60_000
TOO_LONG = "too long: check this task"
CUT = " [cut: check this task]"
# A round folder, as Winslow names it.
ROUND = re.compile(r"review-[1-9][0-9]*")
START = ("Start your first task from its line: do not ask Winslow for your tasks or check them first. A context with "
         "`review`\nis a later round. The lines can be minutes old and serve that first task only: once you check a "
         "task, Winslow's\nanswer replaces them all. Where the folder under `write` exists already, check the task "
         "first. You MUST check all\nyour task keys after your work and before you report: that check decides what is "
         "done, never these lines.")


def front_matter(role):
    """The fields of a role file's front matter, as text."""
    text = (ROLES / f"{role}.md").read_text() if (ROLES / f"{role}.md").is_file() else ""
    head = text.split("---")[1] if text.startswith("---") else ""
    return dict(re.findall(r"^(\w+): *(.*)$", head, re.M))


def command(role, dispatch):
    """The command that starts an agent of a role. Claude Code loads the role from its file, `.claude/agents/<role>.md`:
    its prompt, tools, model and effort. The launcher adds only the dispatch, the Winslow server, and no hooks."""
    if not (ROLES / f"{role}.md").is_file():
        raise SystemExit(f"no role file .claude/agents/{role}.md: a task names a role that has none")
    tools = [t.strip() for t in front_matter(role).get("tools", "").split(",") if t.strip()]
    mcp = json.dumps({"mcpServers": {"winslow": {"type": "http", "url": URL}}})
    return ["claude", "-p", dispatch, "--agent", role, "--mcp-config", mcp, "--strict-mcp-config",
            "--settings", json.dumps({"disableAllHooks": True}), "--output-format", "json", "--allowedTools", *tools]


def text(result):
    return "".join(part.text for part in result.content)


def now():
    """The time, in UTC."""
    return datetime.now(UTC)


def asks_block(keys, asks, at):
    """The part of a dispatch that gives an agent its task keys and what Winslow asked of each task that asks, one
    line of JSON a task. Over CAP bytes the longest context gives way to a note, then the next longest. Where the
    block is still too long with no context left, the long messages are cut to one length, the longest with which
    the block fits. Keys stay."""
    asks = [dict(ask) for ask in asks]

    def block():
        lines = "\n".join(json.dumps(ask, ensure_ascii=False) for ask in asks)
        return (f"Your task keys: {json.dumps(keys)}\nWhat Winslow asked of you at {at:%Y-%m-%dT%H:%M:%SZ}, one task "
                f"a line:\n{lines}\n{START}")

    def size(ask):
        return len(json.dumps(ask["context"], ensure_ascii=False).encode())

    while len(block().encode()) > CAP:
        long = [ask for ask in asks if ask["context"] != TOO_LONG]
        if not long:
            break
        max(long, key=size)["context"] = TOO_LONG
    if len(block().encode()) <= CAP:
        return block()
    said = [str(ask["message"] or "").encode() for ask in asks]

    def cut(limit):
        for ask, message in zip(asks, said):
            if len(message) > limit:
                ask["message"] = message[:limit].decode(errors="ignore") + CUT
        return len(block().encode()) <= CAP

    # the most bytes of a message with which the block fits: every longer message is cut to it
    least, most = 0, max(map(len, said))
    while least < most:
        middle = (least + most + 1) // 2
        least, most = (middle, most) if cut(middle) else (least, middle - 1)
    cut(least)
    return block()


def letters(number):
    """What a time stamp gains where its file exists: nothing for 0, then b to z, then bb."""
    found = ""
    while number:
        number, digit = divmod(number - 1, 25)
        found = "bcdefghijklmnopqrstuvwxyz"[digit] + found
    return found


def round_folders(namespace, keys):
    """The round folders of some task keys in one workflow's folder, `<namespace>/<key>/review-<n>`: another story's
    workflow can hold the same keys. None where the namespace is not known."""
    if namespace is None:
        return None
    return {f"{namespace}/{key}/{folder.name}"
            for key in keys for folder in (REVIEWS / namespace).glob(f"{escape(key)}/review-*")
            if folder.is_dir() and ROUND.fullmatch(folder.name)}


NAMED = 4  # the most dependencies a `waits:` line names: a task at the end of a build waits for a dozen reviews

TOOL = "runnability"
OLD = (f"the Winslow server at {URL} has no tool `{TOOL}`: it was started before winslow 0.14.0 was installed. "
       f"Stop it, run `uv sync`, start it again, and run the launcher again.")


def held(answer):
    """Why Winslow would refuse a run of a FAILED task now, as a clause, or None where a run can start. `answer` is
    what the tool `runnability` gave for the task, straight after a check of every task: a dependency's status is
    then the one a run would meet. A gate that was not called, or that raised, holds nothing: the run says so.
    A dependency is named by its key, as the launcher's `BLOCKED` lines name it."""
    waited = answer.get("dependencies") or []
    if waited:
        named = ", ".join(f"{dep['key']} ({dep['status']})" for dep in waited[:NAMED])
        return f"it waits for {named}" + (f" and {len(waited) - NAMED} more" if len(waited) > NAMED else "")
    gates = [*(answer.get("constraints") or []), answer.get("can_run") or {}]
    shut = next((gate for gate in gates if gate.get("passed") is False), None)
    if shut is None:
        return None
    said = shut.get("message")
    return f"its gate {shut['name']} refuses the run" + (f": {said}" if said else "")


def reasons(answers):
    """The held tasks among those Winslow answered for, each by its key with why it is held."""
    return {key: clause for key, answer in answers.items() if (clause := held(answer))}


def moving(answer):
    """True where a batch is at work on a dependency of the task: another client's, since the launcher's own
    batches have ended when it asks. That dependency changes with no round of this launcher."""
    return any(dep.get("active") for dep in answer.get("dependencies") or [])


class Launcher:
    def __init__(self, call, workflow, story, session, dry, note, most=None, alone=(), rulings=None, starts=STARTS):
        self.call, self.story, self.session, self.dry, self.note = call, story, session, dry, note
        # a line for the overseer's agent alone, such as who gives the rulings: another agent that read it would rule
        self.rulings = rulings
        # the most agents at work at once, or None for no limit: each builds the story, and a small machine has
        # memory for a few builds only
        self.most = most
        # the roles of which one agent works at a time, such as the image finder: Wikimedia Commons refuses the
        # downloads of several that fetch at once from one address
        self.alone = set(alone)
        self.workflow = workflow  # the workflow's name, such as `build`
        self.folder = None        # the workflow's folder under the reviews, once the session's manifest gives it
        self.tried = Counter()   # runs of an agent name while its tasks asked the same thing
        self.asked = {}          # what an agent name's tasks asked when its last run started
        self.starts = starts     # the most starts of an agent name for one task that still asks
        self.begun = Counter()   # the starts of an agent name for each task that asked, by the name and the key
        self.agents = {}         # each agent name at work: its process, the file of its result, and its start
        # the rounds in a row whose check found a task FAILED, by its key: a run that fails each time would keep
        # the launcher alive for ever
        self.ran = Counter()
        # what the last run of a task said, by its key: the check that follows a run says FAILED with no message
        self.said = {}
        # a last look that found work, with no run and no agent at work since: the next end takes no other look,
        # so a check that answers differently each time cannot keep the launcher alive
        self.looked = False
        # the held tasks were asked for again after a run, and one could run, with no round that gave the launcher
        # a reason to go on since: the next such end asks no more, so a task that is free at the second ask and
        # held again at each first one cannot keep the launcher alive
        self.again = False

    async def batch(self, tool, keys):
        """Submits a check or run batch and returns each task's outcome, by key."""
        ack = json.loads(text(await self.call(tool, session_id=self.session, keys=keys)))
        while True:
            answer = json.loads(text(await self.call("batch", session_id=self.session, batch_uuid=ack["batch_uuid"])))
            if answer["status"] == "FINISHED":
                return answer["tasks"]
            await asyncio.sleep(1)

    def namespace(self):
        """The name of the folder that holds this session's reviews, such as `build-genpei-war-ff5b6496`: the
        `workflow_namespace` of the manifest Winslow wrote for the session. None where no manifest of this
        workflow and story is found: the name ends in a digest that only Winslow computes."""
        if self.folder is None:
            try:
                manifest = json.loads((SESSIONS / self.session / "manifest.json").read_text())
            except (OSError, ValueError):
                return None
            values = manifest.get("workflow_values") or {}
            # Winslow names a workflow with hyphens, `pre-plan`, where its folder has an underscore, `pre_plan`:
            # either spelling starts it
            same = str(manifest.get("workflow_class")).replace("_", "-") == self.workflow.replace("_", "-")
            if same and values.get("story") == self.story:
                self.folder = manifest.get("workflow_namespace")
        return self.folder

    def start(self, name, task, keys, asks, at):
        """Starts the agent of a name as a process of its own, with the dispatch its tasks need: the keys of all its
        tasks, and what Winslow asked of those that ask, as the check at the time `at` gave it."""
        role = (task.get("groups") or [name])[0]
        params = "".join(f"\n{key}: \"{value}\"" for key, value in (task.get("parameters") or {}).items())
        dispatch = f"story: {self.story}\nwinslow session: {self.session}\nagent name: {name}{params}"
        dispatch += "\n\nRead `agents/winslow.md` in full: it says how you find your tasks, what each one wants, and " \
                    "when you are done."
        dispatch += f"\n\n{asks_block(keys, asks, at)}"
        dispatch += f"\n\n{self.note}" if self.note else ""
        dispatch += f"\n\n{self.rulings}" if self.rulings and role == "overseer" else ""
        if self.dry:
            print(f"would start {name} ({role}) with:\n  " + dispatch.replace("\n", "\n  "), flush=True)
            return
        LOGS.mkdir(parents=True, exist_ok=True)
        log, result = self.result_file(name)
        agent = SimpleNamespace(log=log, began=time.monotonic(), keys=keys, tasks=[ask["key"] for ask in asks],
                                rounds=round_folders(self.namespace(), keys))
        try:
            # what the agent says of itself goes beside its result, never into it: a warning of Claude Code, such
            # as one of a workspace that is not trusted, would leave the result no JSON
            with result, log.with_suffix(".err").open("w") as said:
                # the agent is given the server in its command; the port goes with it too, for what it starts itself
                agent.process = subprocess.Popen(command(role, dispatch), stdin=subprocess.DEVNULL, stdout=result,
                                                 stderr=said, env={**os.environ, "WINSLOW_PORT": str(PORT)})
        except OSError as err:
            # the system refused the command, as with an argument that is too long: the launcher goes on
            self.costs_line(name, agent, {}, None)
            print(f"could not start {name} ({role}): {err}", flush=True)
            return
        self.agents[name] = agent
        print(f"started {name} ({role})", flush=True)

    def costs_line(self, name, agent, result, code):
        """Adds an agent's line to the costs file, and returns the line: its tasks, the round folders new since its
        start, its cost and its time. The cost is None, unknown, where the result does not give it."""
        before, after = agent.rounds, round_folders(self.namespace(), agent.keys)
        line = {"time": f"{now():%Y-%m-%dT%H:%M:%SZ}", "story": self.story, "workflow": self.namespace(),
                "session": self.session, "agent": name, "tasks": agent.tasks,
                "rounds": None if after is None else sorted(after - (before or set())),
                "usd": result.get("total_cost_usd"),
                # the clock of the launcher: Claude's own duration_ms leaves out much of a long run
                "seconds": round(time.monotonic() - agent.began), "session_id": result.get("session_id"),
                "exit": code, "log": agent.log.name}
        # the whole line in one write, so that two launchers never mix their lines
        with (LOGS / "costs.jsonl").open("a") as costs:
            costs.write(json.dumps(line) + "\n")
        return line

    def result_file(self, name):
        """A new file for an agent's result, and the file open: its name holds the time of the start, and a letter
        too where that name is taken, so no result is written over."""
        number = 0
        while True:
            log = LOGS / f"{self.story}-{name}-{now():%Y%m%dT%H%M%SZ}{letters(number)}.json"
            try:
                return log, log.open("x")
            except FileExistsError:
                number += 1

    def running(self):
        """The command lines of the agents of this session that run, started by this launcher or one before it.
        ps writes the dispatch's line breaks as \\012."""
        listed = subprocess.run(["ps", "-axww", "-o", "command="], capture_output=True, text=True).stdout
        session = f"winslow session: {self.session}"
        return [line.replace("\\012", "\n") + "\n" for line in listed.splitlines()
                if line.startswith("claude -p ") and session in line]

    def running_elsewhere(self, name):
        """True when an agent of this name and session runs that this launcher did not start: one a launcher
        before it started, which goes on after that launcher ends."""
        agent = f"agent name: {name}"
        # the name is in the dispatch's first paragraph, up to the first blank line: a context after it can hold
        # the same words
        heads = [line.split("\n\n")[0] + "\n" for line in self.running()]
        return any(f"{agent}\n" in head or f"{agent} " in head for head in heads)

    def role_at_work(self, role):
        """True when an agent of this role and session runs: its name is the role, or the role and a hyphen."""
        heads = [line.split("\n\n")[0] + "\n" for line in self.running()]
        return any(re.search(rf"agent name: {re.escape(role)}(-[^ \n]*)?[ \n]", head) for head in heads)

    def ended(self):
        """Forgets each agent whose process ended, says what it cost, and adds its line to the costs file. Returns
        the names that ended."""
        names = []
        for name, agent in list(self.agents.items()):
            if agent.process.poll() is None:
                continue
            del self.agents[name]
            names.append(name)
            try:
                result = json.loads(agent.log.read_text())
            except (OSError, ValueError):
                result = None
            line = self.costs_line(name, agent, result if isinstance(result, dict) else {}, agent.process.returncode)
            said = f"exit {line['exit']}, see {agent.log}" if line["usd"] is None else f"{line['usd']:.2f} usd"
            print(f"ended {name}: {said}, {round(line['seconds'] / 60)} min", flush=True)
        return names

    async def runs(self, keys):
        """What Winslow says of a run of each of these tasks, by key, or None where it gives no answer for one: the
        launcher then ends, as it does without a roster. A refused read comes as data, `{"error": ...}`, so a task
        whose answer is no answer would pass for one that can run, and be run until it is called stuck."""
        answers = {}
        for key in keys:
            said = text(await self.call(TOOL, session_id=self.session, task_key=key))
            try:
                answers[key] = json.loads(said)
            except (ValueError, TypeError):
                answers[key] = None
            # a string that holds the word would pass a plain `in`
            known = isinstance(answers[key], dict) and "dependencies" in answers[key]
            if not known:
                print(f"session {self.session} does not say whether {key} can run, so the launcher ends: "
                      f"{said[:300]}", flush=True)
                return None
        return answers

    async def round(self):
        """One round. Returns False when nothing is left to do."""
        answer = (await self.call("roster", session_id=self.session)).content
        try:
            roster = [json.loads(part.text) for part in answer]
            tasks = {t["key"]: t for t in roster}
        except (ValueError, KeyError, TypeError):
            # no roster: the session is not open, as when its overseer ended it while the launcher ran
            said = " ".join(str(getattr(part, "text", part)) for part in answer)[:300]
            print(f"session {self.session} gives no roster, so the launcher ends: {said}", flush=True)
            return False
        outcomes = await self.batch("check_tasks", list(tasks))
        checked = now()
        failed = [key for key, o in outcomes.items() if o["status"] == "FAILED"]
        answers = await self.runs(failed)
        if answers is None:
            return False
        why = reasons(answers)
        free = [key for key in failed if key not in why]
        # a held round keeps the count of a task: built from the tasks run, a task that is held in one round and
        # run in the next would never be spent
        self.ran = Counter({key: self.ran[key] for key in failed})
        if free and not self.dry:
            # a spent task is run all the same: the work of an agent can be what its run waited for
            ran = await self.batch("run_tasks", free)
            outcomes |= ran
            self.said |= {key: ran[key].get("signal_message") for key in free}
            self.ran.update(free)
        # a held task is no reason to go on: what it waits for is, an agent, a run, or a batch of another client
        going = any(not self.spent(key) for key in free) or any(map(moving, answers.values()))
        if going:
            self.looked = self.again = False
        ended = self.ended()
        asking, sent = self.asks(tasks, outcomes)
        begun, started = set(), set()
        for name, asks in asking.items():
            # an agent that ended in this round may have worked after the check: its asks wait for the next check
            if name in self.agents or name in ended or self.running_elsewhere(name):
                continue
            # at the limit, the agent waits for a later round: nothing is counted against it
            if self.most and len(self.agents) >= self.most and not self.dry:
                continue
            role = (tasks[asks[0][0]].get("groups") or [name])[0]
            if role in self.alone and not self.dry and (role in begun or self.role_at_work(role)):
                continue
            begun.add(role)
            same = self.asked.get(name) == asks
            self.tried[name] = self.tried[name] + 1 if same else 1
            if self.tried[name] > TRIES or self.capped(name, asks):
                continue
            self.asked[name] = asks
            self.begun.update((name, key) for key, *_ in asks)
            started.add(name)
            keys = [task["key"] for task in roster if task.get("agent_name") == name]
            self.start(name, tasks[asks[0][0]], keys, sent[name], checked)
        stuck = [name for name in asking if self.tried[name] > TRIES]
        # an agent started in this round has its last start still to work
        capped = [name for name in asking
                  if name not in stuck and name not in started and self.capped(name, asking[name])]
        at_work = bool(self.agents or self.running())
        if at_work:
            # this launcher's agent or another's: it can end in a round that checked its task already
            self.looked = False
        # a run this round can open a gate the round checked before it, so a round with a run is never the last.
        # The run of a spent task is followed by the last look, which checks that gate
        if going or self.waits(outcomes) or at_work or not set(asking) <= {*stuck, *capped}:
            return True
        if not self.dry and not self.looked:
            # the round's answers can be older than the work of an agent that ended in it: the ending rests on a
            # check made after every agent has ended
            outcomes = await self.batch("check_tasks", list(tasks))
            asking, _ = self.asks(tasks, outcomes)
            answers = await self.runs([key for key, o in outcomes.items() if o["status"] == "FAILED"])
            if answers is None:
                return False
            why = reasons(answers)
            found = self.work(outcomes, asking, why, answers)
            if found:
                self.looked = True
                print(f"the last look found work, so the launcher goes on: {'; '.join(found)}", flush=True)
                return True
        elif why and free and not self.dry and not self.again:
            # no last look follows the run of a spent task, and that run can have completed what a held task
            # waited for: the launcher asks once more for the held tasks, and goes on for one that can run now
            answers = await self.runs(list(why))
            if answers is None:
                return False
            if set(reasons(answers)) != set(why):
                self.again = True
                return True
            why = reasons(answers)
        limits = {name: self.limit(name, asks) for name, asks in asking.items()}
        spent = [key for key, o in outcomes.items() if o["status"] == "FAILED" and key not in why]
        waiting = [key for key, o in outcomes.items() if o["status"] == "FAILED" and key in why]
        counts = Counter(o["status"] for o in outcomes.values())
        print("done:", dict(counts), flush=True)
        for name, limit in limits.items():
            said = (f"asks the same after {TRIES} sessions" if limit == "same"
                    else f"still asks after {self.starts} sessions for one task")
            print(f"stuck: {name} {said}: {[ask[:2] for ask in asking[name]]}", flush=True)
        for key in spent:
            said = self.said.get(key) or outcomes[key].get("signal_message")
            print(f"stuck: {key} is FAILED after {self.ran[key]} runs: {said}", flush=True)
        for key in waiting:
            print(f"waits: {key} is FAILED and cannot run yet: {why[key]}", flush=True)
        for key, o in outcomes.items():
            if o["status"] in ("BLOCKED", "ERROR"):
                print(f"{o['status']} {key}: {o.get('signal_message')}", flush=True)
        left = ([f"{', '.join(limits)} started no more, with {sum(map(len, asking.values()))} of {len(outcomes)} "
                 f"tasks that still ask"] if limits else [])
        left += [f"{', '.join(spent)} FAILED after every run"] if spent else []
        # the last line, for whoever reads the end of the output alone: it names every task that is left
        held_back = [f"{', '.join(waiting)} cannot run yet"] if waiting else []
        if left:
            print(f"stuck: {'; '.join(left + held_back)}: a person looks at each", flush=True)
        elif waiting:
            print(f"waits: {held_back[0]}: a person looks at what each waits for", flush=True)
        return False

    @staticmethod
    def asks(tasks, outcomes):
        """What each agent name's tasks ask, by name: as the launcher compares it from round to round, and as a
        dispatch sends it."""
        asking, sent = {}, {}
        for key, o in outcomes.items():
            name = tasks[key].get("agent_name")
            if o["status"] == "ACTION_REQUIRED" and name:
                # the context too: two rounds of failures can carry the same message
                said = json.dumps(o.get("signal_context"), sort_keys=True)
                asking.setdefault(name, []).append((key, o.get("signal_message"), said))
                sent.setdefault(name, []).append(
                    {"key": key, "message": o.get("signal_message"), "context": o.get("signal_context")})
        return asking, sent

    @staticmethod
    def waits(outcomes):
        """True where a review waits for its work to be quiet (story.constraints.Quiet): it starts by itself."""
        return any(o["status"] == "BLOCKED" and (o.get("signal_context") or {}).get("quiet_in")
                   for o in outcomes.values())

    def limit(self, name, asks):
        """The limit that keeps an agent name from another start for these asks, `same` or `starts`, or None. It
        counts nothing, so a look can ask it."""
        if self.asked.get(name) == asks and self.tried[name] >= TRIES:
            return "same"
        return "starts" if self.capped(name, asks) else None

    def work(self, outcomes, asking, why, answers):
        """What the last look leaves the launcher to do, a line each: only this keeps it from ending. A status that
        changed with nothing to do for it is no reason to go on, and neither is a FAILED task that is held."""
        found = [f"{key} is FAILED" for key, o in outcomes.items()
                 if o["status"] == "FAILED" and key not in why and not self.spent(key)]
        found += [f"{key} waits for a task in a batch" for key, answer in answers.items() if moving(answer)]
        found += ["a review waits for its work to be quiet"] if self.waits(outcomes) else []
        return found + [f"{name} is asked for {', '.join(key for key, *_ in asks)}"
                        for name, asks in asking.items() if not self.limit(name, asks)]

    def spent(self, key):
        """True where a task was FAILED again after TRIES runs in a row: it is no reason to go on."""
        return self.ran[key] > TRIES

    def capped(self, name, asks):
        """True where an agent name was started the most times for one of the tasks that ask now: an agent that
        trades one fault for another asks a new thing each time, so the rule of the same ask never ends it."""
        return any(self.begun[name, key] >= self.starts for key, *_ in asks)


IMAGES_LATER = ("The images of this story are found later, in another build: no image is searched, placed or judged "
                "in this one. A placeholder is no fault, and no build of yours is `--strict`, as "
                "`agents/placeholders.md` says.")


def start_values(workflow, story, images=None):
    """The values a new session of a workflow starts with. `images` is an option of `build` alone: Winslow refuses
    a value a workflow has no option for, so the other workflows are not given it."""
    values = {"story": story}
    if images and workflow.replace("_", "-") == "build":
        values["images"] = images
    return values


def images_later(session):
    """True where the session's manifest says its images are found later. A session with no manifest finds them."""
    try:
        manifest = json.loads((SESSIONS / session / "manifest.json").read_text())
    except (OSError, ValueError):
        return False
    return (manifest.get("workflow_values") or {}).get("images") == "later"


def with_images(note, later):
    """The note every agent gets, with the line of a build that finds its images later where it is one."""
    return "\n\n".join(part for part in (note, IMAGES_LATER if later else None) if part) or None


async def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("workflow")
    parser.add_argument("story")
    parser.add_argument("--session", help="the id of a running session; by default a new one starts")
    parser.add_argument("--every", type=int, default=20, help="seconds between two rounds")
    parser.add_argument("--dry-run", action="store_true", help="one round that says which agents it would start")
    parser.add_argument("--note", help="a line every agent gets in its dispatch")
    parser.add_argument("--rulings", help="a line the overseer's agent alone gets, such as who gives the rulings")
    parser.add_argument("--most", type=int, help="the most agents at work at once; by default no limit")
    parser.add_argument("--starts", type=int, default=STARTS,
                        help="the most starts of one agent for one task that still asks")
    parser.add_argument("--images", choices=["find", "later"],
                        help="for a new session of `build`: `later` builds the story with its placeholders")
    parser.add_argument("--alone", action="append", default=[], metavar="ROLE",
                        help="a role of which one agent works at a time, such as image-finder; may be given again")
    args = parser.parse_args()
    launcher, session, done, old = None, args.session, False, False
    # the server can stop for a moment, as when it restarts: the launcher waits, connects again and goes on with the
    # agents it started, which outlive the connection
    while not done:
        try:
            async with streamable_http_client(URL) as (read, write):
                async with ClientSession(read, write) as client:
                    await client.initialize()
                    # asked here, where a line can end the launcher: an error raised in a round would leave the
                    # two connections as a group of exceptions, and only in the first round with a FAILED task
                    old = TOOL not in {tool.name for tool in (await client.list_tools()).tools}
                    if not old:
                        call = lambda name, **values: client.call_tool(name, values)  # noqa: E731
                        if not session:
                            values = start_values(args.workflow, args.story, args.images)
                            started = json.loads(text(await call(
                                "start_session", workflow=args.workflow, values=values)))
                            session = started["session"]["session_id"]
                        if launcher is None:
                            print(f"session {session}", flush=True)
                            # the manifest Winslow wrote at the start: a running session keeps the value it started
                            # with, whatever `--images` says now
                            later = images_later(session)
                            if args.images and (args.images == "later") != later:
                                print(f"--images {args.images} is left out: the session finds its images "
                                      f"{'later' if later else 'now'}, as it was started", flush=True)
                            note = with_images(args.note, later)
                            launcher = Launcher(call, args.workflow, args.story, session, args.dry_run, note, args.most,
                                                args.alone, args.rulings, args.starts)
                        launcher.call = call
                        while await launcher.round() and not args.dry_run:
                            await asyncio.sleep(args.every)
                    done = True
        except Exception as err:  # a lost server shows as an exception group of httpx errors
            if not unreachable(err):
                raise
            print(f"the server at {URL} does not answer; trying again in {RETRY} s", flush=True)
            await asyncio.sleep(RETRY)
    if old:
        raise SystemExit(OLD)


RETRY = 10


def unreachable(err):
    """True when an error, or each error of a group, says the server could not be reached or dropped the line."""
    if isinstance(err, BaseExceptionGroup):
        return all(unreachable(e) for e in err.exceptions)
    names = {cls.__name__ for cls in type(err).__mro__}
    return bool(names & {"ConnectError", "RemoteProtocolError", "ReadError", "ConnectionError", "ClosedResourceError",
                         "McpError"})

if __name__ == "__main__":
    asyncio.run(main())
