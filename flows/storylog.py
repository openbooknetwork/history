"""The log of a story's build, and the only door to it: what an agent adds, and the views made from it.

Run from the repo root:

    python3 flows/storylog.py why   <story> <section|story> --by <role> [<edit id> ... --severity <wrong|weak|taste> --kind <kind> --source <line> [--claim <id>] [--introduced <work>]]
    python3 flows/storylog.py why   <story> <section|story> --by <role> --from <file>     every reason of a run, in one call
    python3 flows/storylog.py ask   <story> <section|story> --by <role> --for <role|overseer|user> --what <text> [--file <path>] [--source <line>] [--severity <s>]
    python3 flows/storylog.py reply <story> <ask id> --by <role> <done|declined|agreed|again> [--why <text>]
    python3 flows/storylog.py asks  <story> <section|story> --for <role> [--json]
    python3 flows/storylog.py since <story> <section|story> --for <role> [--json]
    python3 flows/storylog.py line  <story> <section|story> --by <role>
    python3 flows/storylog.py open  <story> [section|story]                               what is still to do

The log is content/<story>/.plan/log/<section>.jsonl, and story.jsonl for what belongs to no one section: one
event a line, added at the end and never changed. A hook writes each change of a file as an `edit` event
(hooks/capture.mjs) and each run's end as an `end` event (hooks/agent-end.mjs). An agent adds only what no
program can see:

    why    the reason of edits it made: a fault is an edit and its why. With no edit id it prints the role's
           edits that still owe one, each with its id. One call may explain several edits.
    ask    work for somebody else. One for `overseer` or `user` waits for a ruling.
    reply  the owner's `done` or `declined` to an ask, and then the asker's `agreed` or `again`.

Nothing here is a state somebody keeps: what is open is read from the events in their order.

    asks   the open asks for a role
    since  what others changed in the kinds of file a checker has the last word on, after its last run ended
    line   a run's return: "ok 2 0" is the result, the open asks of and for the role in the section, and the
           asks that wait for a ruling
    open   what is still to do in a section, a line each, and status 1 while there is any:
             fix      an owner with open asks: its work, with the task fix
             recheck  a checker in whose files others changed something since its last run
             agree    an ask its owner answered, whose asker has no recheck: a manager replies
             rule     an ask that waits for a manager's or the user's ruling
             why      edits that still owe their reason

Two more verbs are for the hooks, which pass and take JSON: `append <story>` adds the events it is given on its
standard input, a line each with its `section`, and `run <story> <section|story> --by <role> [--agent <id>]`
prints what the hook that ends a run needs.

A story is on the log once its .plan/log folder exists. For a story without one the views print nothing open.
This file needs Python 3.9 and nothing else, so a hook starts it fast. The Winslow tasks of this folder import
it. scripts/pipeline.mjs holds which kinds of file each role makes and settles: it is read through node once,
and kept in .cache/pipeline.json until that script changes.
"""

import json
import os
import re
import secrets
import subprocess
import sys
import threading
from datetime import datetime, timezone
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
RULERS = ("overseer", "user", "section-lead", "research-coordinator", "battle-coordinator")
SEVERITIES = ("wrong", "weak", "taste")


# -- the table of scripts/pipeline.mjs -----------------------------------------

_TABLE = None
_TABLE_LOCK = threading.Lock()  # the tasks of a workflow read the table from threads of one process
_DUMP = (
    "import { PIPELINE, KINDS } from './scripts/pipeline.mjs';"
    "const roles = {};"
    "for (const [role, tasks] of Object.entries(PIPELINE)) roles[role] = {"
    " tasks: Object.keys(tasks),"
    " maker: Object.values(tasks).every(t => t.kind === 'maker'),"
    " makes: [...new Set(Object.values(tasks).flatMap(t => t.makes ?? []))],"
    " settles: [...new Set(Object.values(tasks).flatMap(t => t.settles ?? []))],"
    " checker: Object.values(tasks).some(t => t.settles?.length) };"
    "console.log(JSON.stringify({ kinds: Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [k, v.source])), roles }));"
)


def table():
    """Each kind of file as a test of its path, and each role with its tasks and the kinds of file it
    makes and settles."""
    global _TABLE
    with _TABLE_LOCK:
        if _TABLE is None:
            source, kept = REPO / "scripts" / "pipeline.mjs", REPO / ".cache" / "pipeline.json"
            if not kept.exists() or kept.stat().st_mtime < source.stat().st_mtime:
                made = subprocess.run(["node", "--input-type=module", "-e", _DUMP], cwd=REPO, capture_output=True, text=True, check=True).stdout
                kept.parent.mkdir(parents=True, exist_ok=True)
                part = kept.with_name(f"{kept.name}.{os.getpid()}.{threading.get_ident()}")
                part.write_text(made)
                part.replace(kept)
            _TABLE = json.loads(kept.read_text())
            _TABLE["kinds"] = {kind: re.compile(test) for kind, test in _TABLE["kinds"].items()}
    return _TABLE


def kind_of(file):
    return next((kind for kind, test in table()["kinds"].items() if test.search(f"/{file}")), None)


def role_entry(role):
    return table()["roles"].get(role)


# -- the log --------------------------------------------------------------------


def story_dir(story, root="content"):
    """The folder of a story by its folder name, in group folders too. None for a name no story folder has."""
    base = Path(root)
    if not base.is_dir():
        return None
    for d in sorted(base.iterdir()):
        if not d.is_dir() or d.name.startswith(".") or (root == "content" and d.name == "shared"):
            continue
        if (d / "story.yaml").exists():
            if d.name == story:
                return d
            continue
        hit = story_dir(story, str(d))
        if hit:
            return hit
    return None


def log_dir(folder):
    return Path(folder) / ".plan" / "log"


def on_log(folder):
    return log_dir(folder).is_dir()


def append(folder, section, event):
    """Add one event to a section's log, and return it with its id and its time."""
    log_dir(folder).mkdir(parents=True, exist_ok=True)
    now = datetime.now(timezone.utc)
    at = now.strftime("%Y-%m-%dT%H:%M:%S.") + f"{now.microsecond // 1000:03d}Z"
    e = {"id": secrets.token_hex(3), "at": at, "section": section or "story", **event}
    with open(log_dir(folder) / f"{e['section']}.jsonl", "a", encoding="utf-8") as file:
        file.write(json.dumps(e, ensure_ascii=False, separators=(",", ":")) + "\n")
    return e


def events(folder):
    """Every event of a story, in the order of their time. A line that does not parse is left out."""
    if not on_log(folder):
        return []
    out = []
    for file in sorted(log_dir(folder).glob("*.jsonl")):
        for text in file.read_text(encoding="utf-8").split("\n"):
            if not text.strip():
                continue
            try:
                out.append(json.loads(text))
            except ValueError:
                pass  # a line cut short
    return sorted(out, key=lambda e: str(e.get("at")))


def edits(log):
    """The edits of a story, one for each change of a file: where two hooks saw the same change, the one that
    holds its old and new text is kept."""
    found = [e for e in log if e.get("type") == "edit"]
    key = lambda e: f"{e.get('file')}@{e.get('mtime')}"
    told = {key(e) for e in found if not e.get("whole") and e.get("mtime")}
    seen, out = set(), []
    for e in found:
        if not e.get("whole") or not e.get("mtime"):
            out.append(e)  # an Edit, with its text: each is a change of its own
        elif key(e) not in told and key(e) not in seen:
            seen.add(key(e))
            out.append(e)
    return out


def asks(log):
    """Each ask with where it stands: open, answered (done or declined, and not yet agreed to) or closed."""
    out = {}
    for e in log:
        if e.get("type") == "ask":
            out[e["id"]] = {**e, "state": "open", "replies": []}
        if e.get("type") == "reply" and e.get("ask") in out:
            ask = out[e["ask"]]
            ask["replies"].append(e)
            ask["state"] = "closed" if e.get("state") == "agreed" else "open" if e.get("state") == "again" else "answered"
    return list(out.values())


def in_section(e, section):
    return section == "story" or e.get("section") == section or e.get("section") == "story"


def owes(role, file):
    """A why is owed for an edit by a checker or a manager, and for a maker's edit to a file it does not make."""
    if role == "main":
        return False  # the main session is the user's or the overseer's own hand
    entry = role_entry(role)
    if not entry or not entry["maker"]:
        return True
    return kind_of(file) not in entry["makes"]


def unexplained(log, role, section, agent=None):
    """The role's edits that owe a why. With an agent's id, the edits of that one run: two agents of one role
    work side by side, a page each."""
    told = {i for e in log if e.get("type") == "why" for i in e.get("edits") or []}
    # a file its generator wrote owes none: the edit of the generator is the change, and carries the reason
    return [
        e for e in edits(log)
        if e.get("role") == role and (not agent or e.get("agent") == agent) and in_section(e, section)
        and e["id"] not in told and not e.get("generated") and owes(role, e.get("file"))
    ]


def open_asks(log, role, section):
    return [a for a in asks(log) if a.get("for") == role and a["state"] == "open" and in_section(a, section)]


def last_end(log, role, section):
    """The time the role's last run in the section ended, or "" where none has."""
    ends = [e for e in log if e.get("type") == "end" and e.get("role") == role and in_section(e, section)]
    return str(ends[-1].get("at")) if ends else ""


def since(log, role, section):
    """What others changed in the kinds of file the role has the last word on, after the end of its last run."""
    settles = set((role_entry(role) or {}).get("settles", []))
    last = last_end(log, role, section)  # a run that ended has looked at its files
    whys = {i: w for w in log if w.get("type") == "why" for i in w.get("edits") or []}
    news = [e for e in edits(log) if e.get("role") != role and str(e.get("at")) > last and in_section(e, section) and kind_of(e.get("file")) in settles]
    # a file that commands changed and changed back holds what it held: its first `was` is its last `hash`
    back = set()
    for file in {e.get("file") for e in news}:
        of = [e for e in news if e.get("file") == file]
        if all(e.get("whole") and e.get("hash") for e in of) and of[0].get("was") and of[0]["was"] == of[-1]["hash"]:
            back.add(file)
    out = []
    for e in news:
        if e.get("file") in back:
            continue
        w = whys.get(e["id"])
        out.append({**e, "why": {"severity": w.get("severity"), "kind": w.get("kind"), "source": w.get("source")} if w else None})
    return out


def line(log, role, section):
    """A run's return: the result, the open asks of and for the role in the section, and those that wait for a ruling."""
    mine = [a for a in asks(log) if in_section(a, section) and a["state"] != "closed" and role in (a.get("by"), a.get("for"))]
    waiting = [a for a in mine if a.get("for") in RULERS]
    blocked = any(a.get("by") == role and a.get("kind") == "block" and a["state"] == "open" for a in mine)
    return f"{'blocked' if blocked else 'ok'} {len(mine) - len(waiting)} {len(waiting)}"


def ended(log, section, role, task, battle=None, pages=None):
    """Whether the log holds the end of this job: a role's task in a section, of one battle or one page where
    the job is one battle's or one page's."""
    return any(
        e.get("type") == "end" and e.get("section") == section and e.get("role") == role and e.get("task") == task
        and e.get("battle") == battle and e.get("pages") == pages
        for e in log
    )


def to_fix(log, role, section):
    """The role's open asks in the section: its work, with the task fix."""
    return [a for a in asks(log) if a.get("section") == section and a.get("for") == role and a["state"] == "open"]


def to_recheck(log, role, section):
    """What a checker has to look at again in the section, as (changes, asks): what others changed in its files
    since its last run, and the asks of its own that their owners answered."""
    changed = [] if section == "story" else [e for e in since(log, role, section) if e.get("section") in (section, "story")]
    answered = [a for a in asks(log) if a.get("section") == section and a.get("by") == role and a["state"] == "answered"]
    return changed, answered


def checkers():
    return [role for role, entry in table()["roles"].items() if entry["checker"]]


def open_work(log, section):
    """What is still to do in a section, as (verb, role, text): see `open` in the note that opens this file."""
    here = [a for a in asks(log) if a.get("section") == section]
    opened = [a for a in here if a["state"] == "open"]
    answered = [a for a in here if a["state"] == "answered"]
    rechecks = lambda role: "recheck" in (role_entry(role) or {}).get("tasks", [])
    out = []
    for role in dict.fromkeys(a.get("for") for a in opened if a.get("for") not in RULERS):
        ids = [a["id"] for a in to_fix(log, role, section)]
        out.append(("fix", role, f"{role}: {len(ids)} open, {' '.join(ids)}"))
    for a in opened:
        if a.get("for") in RULERS:
            out.append(("rule", a.get("for"), f"{a.get('for')}: {a['id']}, from {a.get('by')}: {str(a.get('what'))[:90]}"))
    for a in answered:
        if not rechecks(a.get("by")):
            last = a["replies"][-1]
            out.append(("agree", a.get("by"), f"{a['id']}, from {a.get('by')}, {last.get('state')} by {last.get('role')}: reply agreed or again"))
    for role in checkers():
        changed, mine = to_recheck(log, role, section)
        if changed or mine:
            out.append(("recheck", role, f"{role}: {len(changed)} changes by others in its files, {len(mine)} of its asks answered"))
    for role in dict.fromkeys(e.get("role") for e in log if e.get("type") == "edit" and e.get("section") == section):
        owed = [e for e in unexplained(log, role, section) if e.get("section") == section]
        if owed:
            out.append(("why", role, f"{role}: {len(owed)} edits owe a reason"))
    return out


# -- the command ----------------------------------------------------------------


def stop(message):
    print(message, file=sys.stderr)
    sys.exit(2)


def show(e):
    if e.get("whole"):
        return f"{e['id']}  {e.get('file')}  (the whole file)"
    flat = lambda s: re.sub(r"\s+", " ", str(s))[:100]
    return f"{e['id']}  {e.get('file')}\n      - {flat(e.get('old'))}\n      + {flat(e.get('new'))}"


def rows_of(file):
    """The list a file of reasons holds: JSON, or YAML where this Python has it."""
    text = Path(file).read_text(encoding="utf-8")
    try:
        return json.loads(text)
    except ValueError:
        try:
            import yaml
        except ImportError:
            stop(f"{file} does not read as JSON: write a JSON list of {{\"edits\": [ids], \"severity\", \"kind\", \"source\"}}")
        try:
            return yaml.safe_load(text)
        except yaml.YAMLError as problem:
            stop(f"{file} does not read as JSON or YAML: {str(problem).splitlines()[0]}")


def main(argv):
    args = list(argv)
    names = ("by", "for", "what", "file", "source", "severity", "kind", "claim", "introduced", "why", "from", "agent")
    o = {}
    for name in names:
        if f"--{name}" in args:
            i = args.index(f"--{name}")
            if i + 1 >= len(args):
                stop(f"--{name} takes a value")
            o[name] = args[i + 1]
            del args[i:i + 2]
    as_json = "--json" in args
    if as_json:
        args.remove("--json")
    usage = "usage: python3 flows/storylog.py why|ask|asks|since|line|open <story> <section|story> ..., or reply <story> <ask id> --by <role> <done|declined|agreed|again>: see the note that opens the file"
    verbs = ("why", "ask", "reply", "asks", "since", "line", "open", "append", "run")
    if len(args) < 2 or args[0] not in verbs:
        stop(usage)
    verb, story, rest = args[0], args[1], args[2:]
    folder = story_dir(story)
    if not folder:
        stop(f"no story folder is named {story}")

    if verb == "append":
        added = []
        for text in sys.stdin.read().split("\n"):
            if text.strip():
                event = json.loads(text)
                added.append(append(folder, event.pop("section", None), event))
        print(json.dumps(added))
        return 0

    log = events(folder)

    if verb == "open":
        only = rest[0] if rest else None
        if only and not re.fullmatch(r"\d{3}|story", only):
            stop(f"{only} is no section: give its three digits, or story")
        sections = [only] if only else sorted(f.stem for f in log_dir(folder).glob("*.jsonl")) if on_log(folder) else []
        out = [f"{sec}  {verb:<8} {text}" for sec in sections for verb, _, text in open_work(log, sec)]
        if not out:
            print(f"nothing: {only or story} is done, as far as the log says")
            return 0
        print("\n".join(out))
        return 1

    section = None if verb == "reply" else (rest.pop(0) if rest else None)
    if verb != "reply" and not re.fullmatch(r"\d{3}|story", section or ""):
        stop(f"give the section's three digits, or story: {usage}")

    if verb == "run":
        if not o.get("by"):
            stop("--by <role> says whose run it is")
        role, agent = o["by"], o.get("agent")
        mine = [a for a in asks(log) if a.get("by") == role and a["state"] != "closed" and (section == "story" or a.get("section") == section)]
        print(json.dumps({
            "line": line(log, role, section),
            "owed": len(unexplained(log, role, section, agent)),
            "faults": [a["id"] for a in mine if a.get("for") not in RULERS],
            "unresolved": [f"{a['id']}: {a.get('what')}" for a in mine if a.get("for") in RULERS],
            "changed_files": list(dict.fromkeys(e.get("file") for e in edits(log) if e.get("agent") == agent)),
        }))
        return 0

    if verb == "why":
        if not o.get("by"):
            stop("--by <role> says whose edits these are")
        by = o["by"]
        owed = unexplained(log, by, section)
        known = {e["id"] for e in edits(log)}
        extra = lambda r: {k: str(r[k]) for k in ("claim", "introduced") if r.get(k)}
        if o.get("from"):
            rows = rows_of(o["from"])
            if not isinstance(rows, list) or not rows:
                stop(f"{o['from']} holds no list: give a list of {{edits: [ids], severity, kind, source}}")
            problems = []
            for i, r in enumerate(rows):
                r = r if isinstance(r, dict) else {}
                ids, n = [str(x) for x in ([] + (r.get("edits") if isinstance(r.get("edits"), list) else [r["edits"]] if r.get("edits") else []))], f"entry {i + 1}"
                if not ids:
                    problems.append(f"{n}: no edits")
                problems += [f"{n}: no edit has the id {x}" for x in ids if x not in known]
                if r.get("severity") not in SEVERITIES:
                    problems.append(f"{n}: severity is wrong, weak or taste")
                if not r.get("kind") or not r.get("source"):
                    problems.append(f"{n}: kind and source are both needed")
            # nothing is written unless every entry is right, so a file is fixed and sent again as a whole
            if problems:
                listed = "\n".join(show(e) for e in owed) or "(none)"
                stop("nothing was written:\n" + "\n".join(problems) + f"\nyour edits that owe a why:\n{listed}")
            given = set()
            for r in rows:
                ids = [str(x) for x in (r["edits"] if isinstance(r["edits"], list) else [r["edits"]])]
                given.update(ids)
                append(folder, section, {"type": "why", "role": by, "edits": ids, "severity": r["severity"], "kind": str(r["kind"]), "source": str(r["source"]), **extra(r)})
            left = len([e for e in owed if e["id"] not in given])
            print(f"{len(rows)} reasons written for {len(given)} edits. {left} of {by}'s edits in {section} still owe a why.")
            return 0
        if not rest:
            print(f"{len(owed)} edits of {by} in {section} owe a why:\n" + "\n".join(show(e) for e in owed) if owed else f"no edit of {by} in {section} owes a why")
            return 0
        if o.get("severity") not in SEVERITIES:
            stop("--severity is wrong, weak or taste")
        if not o.get("kind") or not o.get("source"):
            stop("--kind and --source say what kind of fault it was and the line of the source it rests on")
        bad = [x for x in rest if x not in known]
        if bad:
            stop(f"no edit has the id {', '.join(bad)}: run the command with no id to list yours")
        e = append(folder, section, {"type": "why", "role": by, "edits": rest, "severity": o["severity"], "kind": o["kind"], "source": o["source"], **extra(o)})
        left = len([x for x in owed if x["id"] not in rest])
        print(f"{e['id']}: {len(rest)} edit{'s' if len(rest) > 1 else ''} explained. {left} still owe a why.")

    if verb == "ask":
        if not o.get("by") or not o.get("for") or not o.get("what"):
            stop("--by, --for and --what say who asks, whose work it is and what must change")
        more = {k: o[k] for k in ("file", "source", "severity", "kind") if o.get(k)}
        e = append(folder, section, {"type": "ask", "by": o["by"], "role": o["by"], "for": o["for"], "what": o["what"], **more})
        print(f"{e['id']}: asked of {o['for']}")

    if verb == "reply":
        if len(rest) < 2:
            stop("give the ask's id, and one of done, declined, agreed, again")
        ask_id, state = rest[0], rest[1]
        ask = next((a for a in asks(log) if a["id"] == ask_id), None)
        if not ask:
            stop(f"no ask has the id {ask_id}")
        if not o.get("by") or state not in ("done", "declined", "agreed", "again"):
            stop("--by <role> and one of done, declined, agreed, again")
        if state == "declined" and not o.get("why"):
            stop("a declined ask says why: --why <text>")
        e = append(folder, ask.get("section"), {"type": "reply", "ask": ask_id, "role": o["by"], "state": state, **({"why": o["why"]} if o.get("why") else {})})
        print(f"{e['id']}: {ask_id} is {state}")

    if verb == "asks":
        if not o.get("for"):
            stop("--for <role> says whose asks to print")
        found = open_asks(log, o["for"], section)
        if as_json:
            print(json.dumps(found))
        elif found:
            print("\n".join(f"{a['id']}  from {a.get('by')}{'  ' + a['file'] if a.get('file') else ''}\n      {a.get('what')}" + (f"\n      source: {a['source']}" if a.get("source") else "") for a in found))
        else:
            print(f"nothing is open for {o['for']} in {section}")

    if verb == "since":
        if not o.get("for"):
            stop("--for <role> says whose files to look at")
        found = since(log, o["for"], section)
        if as_json:
            print(json.dumps(found))
        elif found:
            said = lambda e: f": {e['why']['severity']}, {e['why']['kind']}, {e['why']['source']}" if e.get("why") else ", with no why yet"
            print("\n".join(f"{show(e)}\n      by {e.get('role')}{said(e)}" for e in found))
        else:
            print(f"nothing changed for {o['for']} in {section} since its last run")

    if verb == "line":
        if not o.get("by"):
            stop("--by <role> says whose return to print")
        print(line(log, o["by"], section))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
