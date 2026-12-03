"""Starts the agents of a Winslow session, one for each agent name with a task that asks for work. It makes no
model call of its own: it reads the statuses from Winslow and starts each agent as a `claude -p` process of its
own, which ends when its work is done. Run from the root of the repository, with the Winslow server running:

    uv run winslow serve --endpoints mcp ws --port 8866
    uv run python launcher.py <workflow> <story> [--session <id>] [--every 20] [--dry-run]

Each round it checks every task of the session, runs the tasks Winslow does itself, and starts an agent for each
agent name that has a task in ACTION_REQUIRED and no agent at work. A role's tools and model are those of its file
in .claude/agents/. Each agent's result is in .winslow/local/agents/. The launcher ends when no task asks for work
and no agent is at work, and prints what is left. An agent whose tasks ask for the same thing after two runs is
started no more: a person looks at it.
"""

import argparse
import asyncio
import json
import re
import subprocess
import time
from collections import Counter
from pathlib import Path

from mcp import ClientSession
from mcp.client.streamable_http import streamable_http_client

URL = "http://127.0.0.1:8866/mcp"
ROLES = Path(".claude/agents")
LOGS = Path(".winslow/local/agents")
TRIES = 2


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


class Launcher:
    def __init__(self, call, story, session, dry, note):
        self.call, self.story, self.session, self.dry, self.note = call, story, session, dry, note
        self.tried = Counter()   # runs of an agent name while its tasks asked the same thing
        self.asked = {}          # what an agent name's tasks asked when its last run started
        self.agents = {}         # the process of each agent name at work, and the file of its result

    async def batch(self, tool, keys):
        """Submits a check or run batch and returns each task's outcome, by key."""
        ack = json.loads(text(await self.call(tool, session_id=self.session, keys=keys)))
        while True:
            answer = json.loads(text(await self.call("batch", session_id=self.session, batch_uuid=ack["batch_uuid"])))
            if answer["status"] == "FINISHED":
                return answer["tasks"]
            await asyncio.sleep(1)

    def start(self, name, task):
        """Starts the agent of a name as a process of its own, with the dispatch its tasks need."""
        role = (task.get("groups") or [name])[0]
        params = "".join(f"\n{key}: \"{value}\"" for key, value in (task.get("parameters") or {}).items())
        dispatch = f"story: {self.story}\nwinslow session: {self.session}\nagent name: {name}{params}"
        dispatch += "\n\nRead `agents/winslow.md` in full: it says how you find your tasks, what each one wants, and " \
                    "when you are done."
        dispatch += f"\n\n{self.note}" if self.note else ""
        if self.dry:
            print(f"would start {name} ({role}) with:\n  " + dispatch.replace("\n", "\n  "), flush=True)
            return
        LOGS.mkdir(parents=True, exist_ok=True)
        log = LOGS / f"{self.story}-{name}-{sum(self.tried.values())}.json"
        process = subprocess.Popen(command(role, dispatch), stdin=subprocess.DEVNULL, stdout=log.open("w"),
                                   stderr=subprocess.STDOUT)
        self.agents[name] = (process, log, time.monotonic())
        print(f"started {name} ({role})", flush=True)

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
        return any(f"{agent}\n" in line or f"{agent} " in line for line in self.running())

    def ended(self):
        """Forgets each agent whose process ended, and says what it cost."""
        for name, (process, log, began) in list(self.agents.items()):
            if process.poll() is None:
                continue
            del self.agents[name]
            try:
                result = json.loads(log.read_text())
                # the clock of the launcher: Claude's own duration_ms leaves out much of a long run
                said = f"{result.get('total_cost_usd', 0):.2f} usd, {round((time.monotonic() - began) / 60)} min"
            except ValueError:
                said = f"exit {process.returncode}, see {log}"
            print(f"ended {name}: {said}", flush=True)

    async def round(self):
        """One round. Returns False when nothing is left to do."""
        roster = [json.loads(part.text) for part in (await self.call("roster", session_id=self.session)).content]
        tasks = {t["key"]: t for t in roster}
        outcomes = await self.batch("check_tasks", list(tasks))
        failed = [key for key, o in outcomes.items() if o["status"] == "FAILED"]
        if failed and not self.dry:
            outcomes |= await self.batch("run_tasks", failed)
        self.ended()
        asking = {}
        for key, o in outcomes.items():
            name = tasks[key].get("agent_name")
            if o["status"] == "ACTION_REQUIRED" and name:
                # the context too: two rounds of failures can carry the same message
                said = json.dumps(o.get("signal_context"), sort_keys=True)
                asking.setdefault(name, []).append((key, o.get("signal_message"), said))
        for name, asks in asking.items():
            if name in self.agents or self.running_elsewhere(name):
                continue
            same = self.asked.get(name) == asks
            self.tried[name] = self.tried[name] + 1 if same else 1
            if self.tried[name] > TRIES:
                continue
            self.asked[name] = asks
            self.start(name, tasks[asks[0][0]])
        stuck = [name for name in asking if self.tried[name] > TRIES]
        # a run this round can open a gate the round checked before it, so a round with a run is never the last
        if not failed and not self.agents and not self.running() and set(asking) <= set(stuck):
            counts = Counter(o["status"] for o in outcomes.values())
            print("done:", dict(counts), flush=True)
            for name in stuck:
                print(f"{name} asks the same after {TRIES} sessions: {[ask[:2] for ask in asking[name]]}", flush=True)
            for key, o in outcomes.items():
                if o["status"] in ("BLOCKED", "ERROR"):
                    print(f"{o['status']} {key}: {o.get('signal_message')}", flush=True)
            return False
        return True


async def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("workflow")
    parser.add_argument("story")
    parser.add_argument("--session", help="the id of a running session; by default a new one starts")
    parser.add_argument("--every", type=int, default=20, help="seconds between two rounds")
    parser.add_argument("--dry-run", action="store_true", help="one round that says which agents it would start")
    parser.add_argument("--note", help="a line every agent gets in its dispatch, such as who gives the rulings")
    args = parser.parse_args()
    launcher, session, done = None, args.session, False
    # the server can stop for a moment, as when it restarts: the launcher waits, connects again and goes on with the
    # agents it started, which outlive the connection
    while not done:
        try:
            async with streamable_http_client(URL) as (read, write):
                async with ClientSession(read, write) as client:
                    await client.initialize()
                    call = lambda name, **values: client.call_tool(name, values)  # noqa: E731
                    if not session:
                        started = json.loads(text(await call("start_session", workflow=args.workflow,
                                                             values={"story": args.story})))
                        session = started["session"]["session_id"]
                    if launcher is None:
                        print(f"session {session}", flush=True)
                        launcher = Launcher(call, args.story, session, args.dry_run, args.note)
                    launcher.call = call
                    while await launcher.round() and not args.dry_run:
                        await asyncio.sleep(args.every)
                    done = True
        except Exception as err:  # a lost server shows as an exception group of httpx errors
            if not unreachable(err):
                raise
            print(f"the server at {URL} does not answer; trying again in {RETRY} s", flush=True)
            await asyncio.sleep(RETRY)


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
