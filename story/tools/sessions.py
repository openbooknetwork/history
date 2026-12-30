"""Reads the transcripts of the agents of a build, for the scripts that count what the agents did:
story.tools.asked and story.tools.after_edit. It reads only.

A transcript is a file `<session id>.jsonl` of Claude Code, in the folder of this project under
`~/.claude/projects/`. It is an agent's of a workflow where its first message is the launcher's dispatch, which
names the story, the Winslow session and the agent. The cost of a session is in the launcher's `costs.jsonl`
(`session_id`, `usd`) or in the result file of the agent (`session_id`, `total_cost_usd`), both in the agents
folder, `.winslow/local/agents`."""

import json
import re
from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path

from story.disk import ROOT


def folder(reviews=None):
    """The folder of the transcripts of the checkout that holds a workflow's reviews folder,
    `<checkout>/.winslow/local/reviews/<workflow>`, or of this one: the checkout's path, each sign a dash."""
    root = Path(reviews).resolve().parents[3] if reviews else ROOT
    return Path.home() / ".claude" / "projects" / re.sub(r"[^A-Za-z0-9]", "-", str(root))


def text_of(content):
    """The text of a message's content: a string, or the texts of its blocks."""
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        return "\n".join(text_of(b.get("text") or b.get("content") or "") if isinstance(b, dict) else str(b)
                         for b in content)
    return ""


@dataclass
class Session:
    """One agent's session: its id, the agent, story and Winslow session of its dispatch, and its events in order.
    An event is ("said", text) for the dispatch, ("result", text) for what a tool gave back, and
    (tool name, text) for a call of a tool: its command, or the path of its file. `times` has the time of each
    event, in seconds since 1970, or None where its line gives none."""

    id: str
    agent: str
    story: str
    winslow: str
    events: list = field(default_factory=list)
    times: list = field(default_factory=list)

    def add(self, event, time=None):
        self.events.append(event)
        self.times.append(time)

    @property
    def role(self):
        """The role of the agent: its name without its section and battle."""
        return re.sub(r"-[0-9]{3}(-.*)?$", "", self.agent)


def time_of(data):
    """The time a line of a transcript was written, in seconds since 1970, or None where it gives none."""
    try:
        return datetime.fromisoformat(str(data.get("timestamp")).replace("Z", "+00:00")).timestamp()
    except ValueError:
        return None


def read(transcripts, story=None):
    """The sessions of the agents of a workflow, of one story where it is given, in the order of their files."""
    sessions = []
    for file in sorted(Path(transcripts).glob("*.jsonl")):
        session, seen = None, set()
        with file.open(errors="replace") as lines:
            for line in lines:
                try:
                    data = json.loads(line)
                except ValueError:
                    continue
                message = data.get("message") or {} if isinstance(data, dict) else {}
                content = message.get("content") if isinstance(message, dict) else None
                if session is None:
                    if data.get("type") != "user":
                        continue
                    said = text_of(content)
                    head = {key: re.search(rf"{key}: ([\w-]+)", said[:600]) for key in
                            ("story", "winslow session", "agent name")}
                    if not all(head.values()) or (story and head["story"][1] != story):
                        break
                    session = Session(file.stem, head["agent name"][1], head["story"][1], head["winslow session"][1])
                    session.add(("said", said), time_of(data))
                    continue
                for block in content if isinstance(content, list) else []:
                    if not isinstance(block, dict):
                        continue
                    if block.get("type") == "tool_result":
                        session.add(("result", text_of(block.get("content"))), time_of(data))
                    elif block.get("type") == "tool_use" and block.get("id") not in seen:
                        seen.add(block.get("id"))
                        given = block.get("input") or {}
                        text = given.get("command") or given.get("file_path") or json.dumps(given)
                        session.add((str(block.get("name")), str(text)), time_of(data))
        if session:
            sessions.append(session)
    return sessions


def costs(agents):
    """The cost of each session in USD, by its id: from the launcher's costs file, else from the result files. A
    session with no known cost is not in it."""
    found = {}
    agents = Path(agents)
    for file in sorted(agents.glob("*.json")) if agents.is_dir() else []:
        try:
            data = json.loads(file.read_text())
        except (OSError, ValueError):
            continue
        if isinstance(data, dict) and data.get("session_id") and data.get("total_cost_usd") is not None:
            found[data["session_id"]] = data["total_cost_usd"]
    lines = (agents / "costs.jsonl").read_text().splitlines() if (agents / "costs.jsonl").is_file() else []
    for text in lines:
        try:
            line = json.loads(text)
        except ValueError:
            continue
        if isinstance(line, dict) and line.get("session_id") and line.get("usd") is not None:
            found[line["session_id"]] = line["usd"]
    return found


def options(args, doc, names):
    """The folder a counting script is given, and its options by name: it ends with the script's text where the
    arguments are not these."""
    import sys

    values, folders = dict.fromkeys(names), []
    args = list(args)
    while args:
        word = args.pop(0)
        if word in values and args:
            values[word] = args.pop(0)
        elif word.startswith("-"):
            sys.exit(doc)
        else:
            folders.append(word)
    if len(folders) != 1 or not Path(folders[0]).is_dir():
        sys.exit(doc)
    return Path(folders[0]), values


def story_of(workflow):
    """The story of a workflow's folder: `genpei-war` of `build-genpei-war-ff5b6496`."""
    return re.sub(r"^(build|plan|pre-plan|outline|collection|briefs)-", "", workflow).rsplit("-", 1)[0]


def task(key):
    """The task name of an identity key."""
    return key.rsplit("-", 1)[0]


def later_reads(files):
    """The files of the rounds that are reads after a reviewer's first of a producer, each as (reviewer, round,
    producer, data, the fingerprint of the file before it). `files` are those of replay_wakes.read_files. A file
    that copies the fingerprint of the file before it, with no failure and no fix, is no read. The first file of
    a reviewer for a producer is in it with None for the fingerprint before."""
    last, reads = {}, []
    for reviewer, number, producer, data in sorted(files, key=lambda f: (f[0], f[2], f[1])):
        before, fingerprint = last.get((reviewer, producer)), str(data.get("fingerprint"))
        last[(reviewer, producer)] = fingerprint
        if before is not None and fingerprint == before and not data.get("failures") and not data.get("fixed"):
            continue
        reads.append((reviewer, number, producer, data, before))
    return reads
