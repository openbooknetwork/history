"""Measures the review rounds of a build that redo work: the rounds of the five text reviewers that only other
reviewers' fixes asked for, and the later rounds that found nothing. Run from the repo root:

    python -m story.tools.rework <workflow id>... [--reviews <dir>] [--snapshots <dir>] [--agents <dir>]
                                 [--until <time>] [-v]

A workflow id is a folder of `.winslow/local/reviews`, such as `build-genpei-war-ff5b6496`. `--snapshots` and
`--agents` are the folders `snapshots` and `agents` beside the reviews folder where they are not given. `--until`
keeps only the files written before that time (ISO 8601, local time). `-v` prints a line for each round. It reads
only, so it may run beside a live build.

A round is the folder a reviewer wrote, and its time is the time of its newest file. The five text reviewers are the
fact checker and the section reviewer of the texts, the editor, the reader and the story auditor. Each round after a
reviewer's first is put in one class, by what changed since the reviewer's last file of each producer:

- `fix-only`: only reviewers changed the work, with a typed change or with a fix they did not type.
- `producer rework`: a reviewer had open failures, so the producer changed the work.
- `own change`: only the reviewer's own change, refused or not typed, asked it again.
- `open failures`: the work is the same and the last file has failures.
- `other change`: a change that no review file explains, or a producer the reviewer had not reviewed.
- `no change`: nothing changed.

A round found nothing when it has no failure and no fix.

A round is priced only where its cost is known: the agent's session that ended next after it, within the hour, wrote
no other round, so the session's cost is the round's. A session that wrote several rounds, a check of the texts and
one of the images for one, has one cost for all of them, which no file splits: those rounds "share a session" and
are counted, not priced. So are the rounds with no session found. USD per round is over the priced rounds alone.

The launcher's file `costs.jsonl` in the agents folder is read first. Each of its lines is one agent's session, with
the rounds written in it and its cost. A round that a line names alone has the line's cost, or no price where the
line's cost is unknown. The rounds of a line that names several share that session. Only a round that no line names
is joined to a session by time, as above, and only to a result file that no such line names. A line counts where it
names its workflow, the folder of the reviews. With a costs file, the report also gives the workflow's sessions with
no round, those with several rounds and all of them, each with its count, the USD that is known and the count of
unknown costs, and the story's result files that no line names. An unknown cost is never counted as 0.
"""

import json
import re
import sys
from collections import Counter
from datetime import datetime
from pathlib import Path
from types import SimpleNamespace

import yaml
from winslow.review import Edge

from story import changes
from story.tools import replay_wakes

# The role of each reviewer whose sessions are priced, by its task name.
ROLES = {"review-texts": "section-reviewer", "check-texts": "fact-checker", "check-images": "fact-checker",
         "edit-story": "editor", "read-story": "reader", "audit-story": "story-auditor"}
# The tasks whose agent is one for each section.
SECTIONED = ("review-texts", "check-texts", "check-images")
# The five text reviewers, and the two of one section.
FOCUS = ("check-texts", "review-texts", "edit-story", "read-story", "audit-story")
SECTION_REVIEWERS = ("check-texts", "review-texts")
# The reviewers whose fix no later review checks, by task name.
UNCHECKED = ("audit-story", "read-story")
# The classes of a round, in the order the report lists them.
CLASSES = ("first", "fix-only", "producer rework", "own change", "open failures", "other change", "no change")
# The longest time from a round to the end of the session that wrote it, and the slack of a session's two ends.
SESSION, SLACK = 3600, 30
PAGE = re.compile(r"/pages/[^/]+/[^/]+/text/en\.md$")


def task(key):
    """The task name of an identity key."""
    return key.rsplit("-", 1)[0]


def story_of(workflow):
    """The story of a workflow id: `genpei-war` of `build-genpei-war-ff5b6496`."""
    return workflow.removeprefix("build-").rsplit("-", 1)[0]


def read_rounds(folder, until=None):
    """The rounds of the workflow's folder: {(reviewer key, number): {producer key: (data, time)}}."""
    rounds = {}
    for reviewer in sorted(p for p in folder.iterdir() if p.is_dir()):
        for round_folder in sorted(reviewer.glob("review-*")):
            number = round_folder.name.removeprefix("review-")
            for file in sorted(round_folder.glob("*.yaml")) if number.isdigit() else []:
                time = file.stat().st_mtime
                if until is None or time < until:
                    data = yaml.safe_load(file.read_text()) or {}
                    rounds.setdefault((reviewer.name, int(number)), {})[file.stem] = (data, time)
    return rounds


def read_edges(rounds, story=None):
    """The recorded changes of each producer, as Winslow reads them in this story (see replay_wakes): {producer
    key: [(Edge, time)]}. A change of a text is named by the compartment of its author, and plain in a story built
    before the wall (story.changes)."""
    recorded = [(reviewer, number, producer, data, time)
                for (reviewer, number), files in rounds.items() for producer, (data, time) in files.items()
                if "changes" in data and data.get("after") and str(data["after"]) != str(data["fingerprint"])]
    edges = {}
    for author, number, producer, data, time in recorded:
        before, after, named = str(data["fingerprint"]), str(data["after"]), data["changes"]
        declared = set(changes.declared(task(producer), story))
        compartment = changes.compartment(task(author), task(producer), story)
        two = len({r for r, _, p, d, _ in recorded if p == producer and str(d["fingerprint"]) == before}) > 1
        accepted = bool(not two and isinstance(named, list) and named and set(named) <= declared
                        and changes.computed(before, after) is not None
                        and changes.accepts(named, before, after, declared, compartment))
        types = frozenset(named) if isinstance(named, list) else frozenset()
        edges.setdefault(producer, []).append((Edge(author, number, types, before, after, accepted), time))
    return edges


def section_of(fingerprint):
    """The section of the work with this fingerprint, from the names of its snapshot."""
    for name in changes.load(fingerprint) or {}:
        found = re.search(r"/(?:pages|\.plan)/(\d{3})-", name)
        if found:
            return found.group(1)
    return None


def agents_of(rounds):
    """The agent name of each reviewer key: its role, and its section where the task has one."""
    names = {}
    for (reviewer, _), files in rounds.items():
        if task(reviewer) not in ROLES or (reviewer in names and "???" not in names[reviewer]):
            continue
        section = next((s for data, _ in files.values() if (s := section_of(str(data.get("fingerprint"))))), "???")
        names[reviewer] = ROLES[task(reviewer)] + (f"-{section}" if task(reviewer) in SECTIONED else "")
    return names


def read_sessions(agents, story, until=None, skip=()):
    """The finished sessions of the story's agents: {agent name: [(end, cost)]}, in order of their end. The cost is
    None where the result does not give it. The files named in `skip` are left out."""
    sessions = {}
    for file in sorted(agents.glob(f"{story}-*.json")) if agents.is_dir() else []:
        try:
            data = json.loads(file.read_text())
        except (OSError, ValueError):
            continue
        end = file.stat().st_mtime
        if isinstance(data, dict) and (until is None or end < until) and file.name not in skip:
            name = file.stem.removeprefix(f"{story}-").rsplit("-", 1)[0]
            sessions.setdefault(name, []).append((end + SLACK, data.get("total_cost_usd")))
    return {name: sorted(found, key=lambda one: one[0]) for name, found in sessions.items()}


def read_lines(agents, until=None):
    """The lines of the launcher's costs file, one for each agent's session that ended, or None where the agents
    folder has no such file."""
    file = Path(agents) / "costs.jsonl"
    if not file.is_file():
        return None
    lines = []
    for text in file.read_text().splitlines():
        try:
            line = json.loads(text)
            end = datetime.fromisoformat(str(line["time"])).timestamp()
        except (ValueError, KeyError, TypeError):
            continue
        if until is None or end < until:
            lines.append(line)
    return lines


def knows_rounds(line):
    """True for a line whose launcher knew the workflow's folder, and so the rounds of the session."""
    return bool(line.get("workflow")) and isinstance(line.get("rounds"), list)


def named_rounds(lines, workflow):
    """How the costs file prices the rounds of a workflow that its lines name: {round: (kind, cost)}. A round alone
    on its line has the line's cost, or is "none" where that cost is unknown. The rounds of a line with several are
    "shared"."""
    priced = {}
    for line in lines:
        named, usd = line["rounds"], line.get("usd")
        for name in named:
            found = re.fullmatch(rf"{re.escape(workflow)}/([^/]+)/review-(\d+)", str(name))
            if found:
                key = (found.group(1), int(found.group(2)))
                priced[key] = ("shared", None) if len(named) > 1 else ("none", None) if usd is None else ("alone", usd)
    return priced


def some_lines(lines):
    """The count of some lines of the costs file, the USD of those with a known cost, and the count of the others:
    an unknown cost is never added as 0."""
    known = [line["usd"] for line in lines if line.get("usd") is not None]
    return SimpleNamespace(count=len(lines), usd=sum(known), unknown=len(lines) - len(known))


def lines_summary(lines, workflow, agents, until=None):
    """What the report says of the costs file, or None where there is none: the workflow's sessions that wrote no
    round, those that wrote several, and all of them, each as a count, the USD known and the count of unknown
    costs; and the story's result files that no line names. A session is in one of the first two at most."""
    if lines is None:
        return None
    mine = [line for line in lines if knows_rounds(line) and line["workflow"] == workflow]
    logs = {line.get("log") for line in lines}
    files = [file for file in sorted(Path(agents).glob(f"{story_of(workflow)}-*.json"))
             if until is None or file.stat().st_mtime < until]
    return SimpleNamespace(no_round=some_lines([line for line in mine if not line["rounds"]]),
                           several=some_lines([line for line in mine if len(line["rounds"]) > 1]),
                           all=some_lines(mine), unnamed=sum(file.name not in logs for file in files))


def costs_of(rounds, times, names, sessions, named=None):
    """How each round of a priced role is priced: {round: ("alone", cost)} where its session wrote no other round,
    ("shared", None) where it wrote several, of any task of the agent, and ("none", None) with no session found
    or with a session of unknown cost. A round among `named`, the rounds the costs file names, is priced as that
    says. The others are joined by time to `sessions`, which holds no session that a line of the costs file names."""
    held = {}  # (agent name, the index of its session) -> the rounds written in it
    for key in rounds:
        if key in (named or {}):
            continue
        found = sessions.get(names.get(key[0]), [])
        # the first session that ended after the round, where it ended within the hour
        index = next((i for i, (end, _) in enumerate(found) if times[key] <= end), None)
        if index is not None and found[index][0] - times[key] < SESSION:
            held.setdefault((names[key[0]], index), []).append(key)
    priced = {key: ("shared", None) if len(keys) > 1 else
              ("none", None) if sessions[name][index][1] is None else ("alone", sessions[name][index][1])
              for (name, index), keys in held.items() for key in keys}
    priced |= named or {}
    return {key: priced.get(key, ("none", None)) for key in rounds if task(key[0]) in ROLES}


def state_of(data):
    """The fingerprint of the work after a round file."""
    return str(data.get("after") or data.get("fingerprint"))


def walk(edges, start, end):
    """The edges of a way from one fingerprint to the other, or None where there is none."""
    reached, todo = {start: []}, [start]
    while todo:
        at = todo.pop()
        for edge, _ in edges:
            if edge.before == at and edge.after not in reached:
                reached[edge.after] = [*reached[at], edge]
                todo.append(edge.after)
    return reached.get(end)


def last_before(rounds, reviewer, number, producer):
    """The number of the reviewer's last round before this one that has a file of the producer, or None."""
    return max((n for (r, n), files in rounds.items() if r == reviewer and n < number and producer in files),
               default=None)


def cause(rounds, edges, reviewer, number, producer):
    """Why the reviewer read the producer again in the round, with the rounds whose change asked it: one of
    `new producer`, `own refusal`, `open failures`, `reviewer fix`, `rework`, `untyped fix`, `own untyped fix` and
    `unexplained`, or None where nothing asked it."""
    data, time = rounds[(reviewer, number)][producer]
    last = last_before(rounds, reviewer, number, producer)
    if last is None:
        return "new producer", set()
    old, old_time = rounds[(reviewer, last)][producer]
    own = edges.get(producer, [])
    if state_of(old) == str(data.get("fingerprint")):
        if any(e.author == reviewer and e.round == last and not e.accepted for e, _ in own):
            return "own refusal", set()
        return ("open failures" if old.get("failures") else None), set()
    way = walk(own, state_of(old), str(data.get("fingerprint")))
    if way is not None and all(edge.author != reviewer for edge in way):
        return "reviewer fix", {(edge.author, edge.round) for edge in way}
    others = [(key, files[producer]) for key, files in rounds.items() if producer in files]
    open_failures = False
    for one in {r for (r, _), _ in others}:
        found = sorted((t, bool(d.get("failures"))) for (r, _), (d, t) in others if r == one)
        before = [failed for t, failed in found if t <= old_time]
        open_failures |= bool(before and before[-1]) or any(failed for t, failed in found if old_time < t < time)
    typed = {(e.author, e.round) for e, t in own if old_time < t < time and e.author != reviewer}
    untyped = {key for key, (d, t) in others
               if key[0] != reviewer and old_time < t < time and d.get("fixed") and not d.get("after")}
    if open_failures:
        return "rework", typed | untyped
    if typed or untyped:
        return "untyped fix", typed | untyped
    return ("own untyped fix" if old.get("fixed") and not old.get("after") else "unexplained"), set()


def class_of(causes):
    """The class of a round after the first, from the causes of its files."""
    fixes = "reviewer fix" in causes or "untyped fix" in causes
    if "rework" in causes:
        return "producer rework"
    if "unexplained" in causes or "new producer" in causes:
        return "other change"
    if fixes:
        return "fix-only"
    if "own untyped fix" in causes or "own refusal" in causes:
        return "own change"
    return "open failures" if "open failures" in causes else "no change"


def page_count(rounds):
    """The pages of the build: the page texts in the snapshot of each producer's work after its newest review file.
    An older snapshot may name a page that was renamed or dropped since."""
    newest = {}
    for files in rounds.values():
        for producer, (data, time) in files.items():
            if producer not in newest or time > newest[producer][0]:
                newest[producer] = (time, state_of(data))
    return len({name for _, fingerprint in newest.values() for name in changes.load(fingerprint) or {}
                if PAGE.search(name)})


def measure(workflow, reviews, agents, until=None):
    """The rounds of the five text reviewers of one build, each with its class, its session, its cost where it is
    alone in its session, and its findings; the pages of the build and the cost of all its sessions."""
    rounds = read_rounds(Path(reviews) / workflow, until)
    edges, names = read_edges(rounds, story_of(workflow)), agents_of(rounds)
    sessions = read_sessions(Path(agents), story_of(workflow), until)
    lines = read_lines(agents, until)
    known = [line for line in lines or [] if knows_rounds(line)]
    # a session whose line names its rounds, of this workflow or another, wrote no other round
    unnamed = read_sessions(Path(agents), story_of(workflow), until, skip={line.get("log") for line in known})
    times = {key: max(time for _, time in files.values()) for key, files in rounds.items()}
    named = named_rounds([line for line in known if line["workflow"] == workflow], workflow)
    priced = costs_of(rounds, times, names, unnamed, named)
    found = []
    for key in sorted((k for k in rounds if task(k[0]) in FOCUS), key=times.get):
        reviewer, number = key
        files = [data for data, _ in rounds[key].values()]
        first = not any(r == reviewer and n < number for r, n in rounds)
        answers = [] if first else [cause(rounds, edges, reviewer, number, p) for p in rounds[key]]
        found.append(SimpleNamespace(
            reviewer=reviewer, number=number, task=task(reviewer), agent=names[reviewer], time=times[key],
            kind="first" if first else class_of({c for c, _ in answers}),
            wakers={waker for _, wakers in answers for waker in wakers},
            failures=sum(len(d.get("failures") or []) for d in files),
            failed=any(d.get("failures") for d in files),
            fixed=any(d.get("fixed") or (d.get("after") and str(d["after"]) != str(d["fingerprint"])) for d in files),
            session=priced[key][0], cost=priced[key][1]))
    return SimpleNamespace(workflow=workflow, story=story_of(workflow), rounds=found, pages=page_count(rounds),
                           spend=sum(c or 0 for found in sessions.values() for _, c in found),
                           lines=lines_summary(lines, workflow, agents, until))


def summary(rounds):
    """The count of some rounds, how they are priced, and what they found. `usd` is of the rounds alone in their
    session."""
    return SimpleNamespace(count=len(rounds), alone=sum(r.session == "alone" for r in rounds),
                           shared=sum(r.session == "shared" for r in rounds),
                           unmatched=sum(r.session == "none" for r in rounds),
                           usd=sum(r.cost for r in rounds if r.session == "alone"),
                           nothing=sum(not r.failed and not r.fixed for r in rounds),
                           failed=sum(r.failed for r in rounds), failures=sum(r.failures for r in rounds),
                           fixed=sum(r.fixed and not r.failed for r in rounds))


def figures(build):
    """The numbers of one build that the report prints, each a summary of some of its rounds."""
    fix_only = [r for r in build.rounds if r.kind == "fix-only"]
    section = [r for r in fix_only if r.task in SECTION_REVIEWERS]
    return SimpleNamespace(
        all=summary(build.rounds), fix_only=summary(fix_only),
        by_class={kind: summary([r for r in build.rounds if r.kind == kind]) for kind in CLASSES},
        nothing=summary([r for r in build.rounds if r.kind != "first" and not r.failed and not r.fixed]),
        by_task={name: summary([r for r in fix_only if r.task == name]) for name in FOCUS},
        unchecked=summary([r for r in section if any(task(w) in UNCHECKED for w, _ in r.wakers)]),
        wakers=Counter((task(w), r.task) for r in fix_only for w, _ in r.wakers))


HEAD = "Rounds | Alone | USD of those | USD each | Shared | No session"
FOUND = "Nothing | Fixed | Failed"


def pricing(s):
    """The cells of a table row that say how some rounds are priced."""
    usd_each = f"{s.usd / s.alone:.2f}" if s.alone else "-"
    return f"{s.count} | {s.alone} | {s.usd:.2f} | {usd_each} | {s.shared} | {s.unmatched}"


def row(name, s, found=True):
    """A table row of the report: some rounds, how they are priced, and what they found."""
    return f"| {name} | {pricing(s)} |" + (f" {s.nothing} | {s.fixed} | {s.failed} |" if found else "")


def report(build, verbose=False):
    """The report of one build, as lines of text."""
    f = figures(build)
    lines = []
    for r in build.rounds if verbose else []:
        found = "failures" if r.failed else "fixed" if r.fixed else "nothing"
        cost = {"alone": f"{r.cost or 0:.2f} USD", "shared": "shares a session", "none": "no session"}[r.session]
        lines.append(f"{datetime.fromtimestamp(r.time):%d %H:%M} {r.agent} round {r.number}: {r.kind}, {found}, "
                     f"{cost}")
    lines += [
        f"{build.story} ({build.workflow}), {build.pages} pages",
        "",
        f"{f.all.count} rounds of the five text reviewers. All sessions of the story cost {build.spend:.2f} USD.",
        "Alone: the rounds alone in their session, the only ones priced, with their USD and the USD of each.",
        "Shared: the rounds that share a session with another round. No session: none was found. Neither is priced.",
        "Nothing, Fixed, Failed: the rounds that found nothing, that fixed with no failure, and that raised failures.",
        "",
        f"| Class of round | {HEAD} |",
        "|---|---|---|---|---|---|---|",
        *(row(kind, f.by_class[kind], found=False) for kind in CLASSES),
        row("all classes", f.all, found=False),
        row("re-rounds (after a reviewer's first) that found nothing", f.nothing, found=False),
        "",
        f"| Fix-only rounds | {HEAD} | {FOUND} |",
        "|---|---|---|---|---|---|---|---|---|---|",
        *(row(name, s) for name, s in [*f.by_task.items(), ("all five", f.fix_only)]),
        "",
        f"- Fix-only rounds per page: {f.fix_only.count / build.pages:.2f}." if build.pages
        else "- Fix-only rounds per page: no page found.",
        f"- Failures raised in fix-only rounds: {f.fix_only.failures}, in {f.fix_only.failed} rounds.",
        f"- Fix-only rounds of the two section reviewers woken by the story auditor or the reader: "
        f"{f.unchecked.count}.",
    ]
    lines.append("- Whose fixes woke whom in fix-only rounds, with the rounds woken:")
    for author in sorted({author for author, _ in f.wakers}):
        woke = ", ".join(f"{woken} {count}" for (a, woken), count in sorted(f.wakers.items()) if a == author)
        lines.append(f"  - {author}: {woke}")
    if build.lines:
        c = build.lines

        def said(some):
            return f"{some.count}, {some.usd:.2f} USD known, {some.unknown} of unknown cost"

        lines += [
            ("- The sessions of this workflow in the costs file. One with no round and one with several price no "
             "round:"),
            f"  - with no round: {said(c.no_round)}.",
            f"  - with several rounds, which share one cost: {said(c.several)}.",
            f"  - all, those with one round too: {said(c.all)}.",
            f"- Result files of the story that no line of the costs file names: {c.unnamed}.",
        ]
    return lines


def main(args):
    options = {"--reviews": str(replay_wakes.REVIEWS), "--snapshots": None, "--agents": None, "--until": None}
    ids, verbose = [], False
    while args:
        word = args.pop(0)
        if word in options and args:
            options[word] = args.pop(0)
        elif word == "-v":
            verbose = True
        elif word.startswith("-"):
            sys.exit(__doc__)
        else:
            ids.append(word)
    if not ids:
        sys.exit(__doc__)
    reviews = Path(options["--reviews"])
    changes.SNAPSHOTS = Path(options["--snapshots"] or reviews.parent / "snapshots")
    agents = Path(options["--agents"] or reviews.parent / "agents")
    until = datetime.fromisoformat(options["--until"]).timestamp() if options["--until"] else None
    for number, workflow in enumerate(ids):
        print("\n" * bool(number) + "\n".join(report(measure(workflow, reviews, agents, until), verbose)))


if __name__ == "__main__":
    main(sys.argv[1:])
