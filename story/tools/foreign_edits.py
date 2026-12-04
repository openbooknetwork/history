"""Counts the edits of a producer's work that another session made while a reviewer was fixing it, and how long
each fixing reviewer left the work alone before it wrote its round. For people to read after a build: it runs in
no build. Run from the repo root:

    python -m story.tools.foreign_edits <reviews folder of the workflow> [--transcripts <dir>] [--snapshots <dir>]

The folder is one of `.winslow/local/reviews`. `--transcripts` is the folder of the transcripts of the checkout
that holds the reviews folder, and `--snapshots` the folder `snapshots` beside the reviews folder, where they are
not given. It reads only. Times are printed in the time of this machine.

A recorded change is a round file with `after`. Its author is the session that Winslow asked for that round
(story.tools.asked) and that wrote it: the call that moves the round's folder into place, or with no such call
the first that names the folder it is written in, `.review-<n>.tmp`. The files of the producer are the files of
the snapshots of the round file's `fingerprint` and `after`. An edit is a call of Edit or Write on one of those
files, or a command that changes a file in place and names one of them outside the parts that only read
(`grep`, `cat`, `sed -n`): by its path, by the end of its path where no other file of the build ends the same
(`020-refugio/text/en.md`, behind a variable), by the rest of its path after a `cd`, or by a pattern of the
shell that holds its path.

The author's window runs from its first edit of a file of the producer, after the round it wrote before, to
the write of its round. For each window the script prints:

- each foreign edit: an edit of a file of the producer by another session, inside the window. Its kind is
  `producer` where that session's dispatch gives the producer among its task keys, and `task` for any other
  session.
- each `hand` change: a version of the producer's work first seen inside the window that differs from the
  version seen before it in a file that no transcript shows an edit of between the two sightings. A version is
  seen when a check first saves its snapshot, so the file did change between the two times printed; who changed
  it is not known. Here a command also shows an edit where it changes a file in place after a `cd` into a
  folder above the file and names the next folder on its path, as a script that builds its paths from page
  names does, and where it runs a generator of the pages, `node <story>/.plans/<name>.mjs`, for a page's file.
- the longest quiet stretch: the longest time between two of the author's own edits of the producer's files, or
  between its last edit and the write of its round.

Then the totals by the author's role, and the foreign edits by the role of the session that made them.

What it cannot know:

- An edit that names no file is not seen: a script that builds its paths, or a generator that writes the pages
  again. Such an edit of the author's is missing from its window, and one of another session is no foreign
  edit. It can turn up as a `hand` change, and so can the edit of a session whose transcript is not in the
  folder or is no dispatched agent's. `hand` says "no transcript shows it", not "a person did it".
- A command that names a file and changes another in place counts as an edit of both.
- A version is seen up to one round of the launcher's checks after its edit, and a version that was on disk
  before is not saved again. So a `hand` change whose first time lies before the window may have come before
  it, a change undone before the next check is not seen at all, and a change back to an earlier version is
  seen only through the next new version. The versions looked at are those the build's round files name and
  those first seen after the earliest of them, with the same files as the producer's.
- A recorded change with no author, no edit or no write in the transcripts has no window. They are counted in
  the first line and listed last."""

import fnmatch
import os
import re
import sys
import time
from collections import Counter
from pathlib import Path

from story import changes
from story.tools import after_edit, asked, replay_wakes, sessions

KEYS = re.compile(r"Your task keys: \[([^\]]*)\]")
IN_PLACE = re.compile(after_edit.IN_PLACE.pattern + r"|perl -\w*i")
PATTERN = re.compile(r"[^\s\"'`;|&()<>=,]*[*?][^\s\"'`;|&()<>=,]*")
GENERATOR = re.compile(r"\bnode\b[^;&|\n]*\.plans/[\w.-]+\.m?js")
READ = re.compile(r"\s*(cat|sed -n|head|tail|grep|rg|awk|less|ls|wc)\b")
CD = re.compile(r"\bcd\s+[\"']?(\S*content/[^\s\"';&|)]*)")


def clock(at):
    """A time as this machine's clock shows it."""
    return time.strftime("%H:%M:%S", time.localtime(at))


def is_edit(event, story):
    """True for a call that changes a file of the story's content: Edit or Write on one, or a command with a
    change in place. Wider than after_edit's: a command that also names a round's folder counts, as one does
    that edits and then runs `story.fingerprint --round`."""
    name, text = event
    if name in ("Edit", "Write"):
        return after_edit.is_edit(event, story)
    return name == "Bash" and bool(IN_PLACE.search(text))


def changing(text):
    """A command without the parts that only read: `grep -n Fannin <file>` after a `;` names no file to change."""
    parts = re.split(r"(;|&&|\|\||\n)", text)
    return "".join(part for part in parts if IN_PLACE.search(part) or not READ.match(part))


def finder(file, known):
    """A pattern for the ways a call's text names the file: its path from `content/` on, or the end of that path
    from a folder on, where no other of the `known` files ends the same. So `020-refugio/text/en.md` names one
    text, after a `cd` or behind a variable, and `text/en.md` names none."""
    parts = file.split("/")
    ends = ["/".join(parts[at:]) for at in range(len(parts) - 1)]
    ends = [end for end in ends if sum(other == end or other.endswith("/" + end) for other in known) == 1]
    return re.compile(r"(?<![\w.-])(?:" + "|".join(map(re.escape, ends or [file])) + r")(?![\w-])")


def after_cd(text, file):
    """The rest of the file's path after each folder that the command changes into and that holds the file."""
    folders = [folder[folder.find("content/"):].rstrip("/") + "/" for folder in CD.findall(text)]
    return [file.removeprefix(folder) for folder in folders if file.startswith(folder)]


def bounded(name):
    """A pattern for a name that stands as a path of its own, not as the end of a longer one."""
    return rf"(?<![\w/.-]){re.escape(name)}(?![\w-])"


def names(text, file, finders):
    """True where a call's text names the file: as its finder has it, by a pattern of the shell that holds its
    path from `content/` on, or by the rest of its path after a `cd` into a folder that holds it."""
    if finders[file].search(text):
        return True
    if any(fnmatch.fnmatch(file, token[token.find("content/"):])
           for token in PATTERN.findall(text) if "content/" in token):
        return True
    return any(re.search(bounded(rest), text) for rest in after_cd(text, file))


def hints(text, file, finders):
    """True where a call's text names the file or may mean it: it runs a generator of the story's pages and the
    file is a page's, or after a `cd` into a folder that holds the file it names the next folder on the file's
    path, or holds a pattern of the shell for the rest of the path."""
    return names(text, file, finders) or bool(GENERATOR.search(text) and "/pages/" in file) or any(
        re.search(bounded(rest.split("/")[0]) + r"(?![/.])", text)
        or any(fnmatch.fnmatch(rest, token.removeprefix("./")) for token in PATTERN.findall(text))
        for rest in after_cd(text, file) if "/" in rest)


def edits(session, story, generators=False):
    """The edits of a session, each as (its place among the session's events, its time, the call's text); with
    `generators`, the commands that run a generator of the pages instead."""
    def wanted(event):
        return event[0] == "Bash" and bool(GENERATOR.search(event[1])) if generators else is_edit(event, story)

    return [(at, session.times[at], changing(event[1]) if event[0] == "Bash" else event[1])
            for at, event in enumerate(session.events)
            if event[0] not in ("said", "result") and session.times[at] is not None and wanted(event)]


def write_of(session, reviewer, number):
    """The place among the session's events of the call that writes the round, or None: the call that moves the
    round's folder into place, or with no such call the first that names the folder it is written in,
    `.review-<n>.tmp`, or the first that writes in the round's folder."""
    calls = [(at, event) for at, event in enumerate(session.events)
             if event[0] not in ("said", "result") and session.times[at] is not None and reviewer in event[1]
             and re.search(rf"\.?review-{number}(\.tmp)?\b", event[1])]
    for test in (after_edit.in_place, lambda event: f".review-{number}.tmp" in event[1], after_edit.is_round):
        found = [at for at, event in calls if test(event)]
        if found:
            return found[0]
    return None


def snapshot(fingerprint):
    """The files of a version's snapshot, by path, without its `part`; {} where no snapshot is kept."""
    found = changes.load(fingerprint)
    return {name: value for name, value in found.items() if name != "part"} if isinstance(found, dict) else {}


def seen(fingerprint):
    """The time a version was first seen: when its snapshot was saved. None with no snapshot."""
    try:
        return (Path(changes.SNAPSHOTS) / f"{fingerprint}.json").stat().st_mtime
    except OSError:
        return None


def saved(since):
    """The files each snapshot saved after `since` holds, by its fingerprint: the paths under `content/`."""
    folder, found = Path(changes.SNAPSHOTS), {}
    for entry in os.scandir(folder) if folder.is_dir() else []:
        if entry.name.endswith(".json") and entry.stat().st_mtime >= since:
            fingerprint = entry.name.removesuffix(".json")
            found[fingerprint] = {name for name in snapshot(fingerprint) if name.startswith("content/")}
    return found


def versions(files, named, later):
    """The versions of a producer's work with their times, in the order they were first seen: those the round
    files name, and each of the `later` snapshots that holds the same files."""
    found = {fingerprint for fingerprint in named if seen(fingerprint) is not None}
    found |= {fingerprint for fingerprint, held in later.items() if held == files}
    return sorted((seen(fingerprint), fingerprint) for fingerprint in found)


def windows(folder, transcripts):
    """Each recorded change of the workflow with its author's window, and those that have none. A window is a
    mapping: the producer, the reviewer and its round, the author's session, the window's two times, the times of
    the author's edits, the foreign edits and the `hand` changes."""
    workflow, story = folder.name, sessions.story_of(folder.name)
    finders = {}
    read = sessions.read(transcripts, story)
    edited = {session.id: edits(session, story) for session in read}
    shown = [edit for session in read for edit in (*edited[session.id], *edits(session, story, True))]
    told = {session.id: {key[1:] for key in asked.told(session) if key[0] == workflow} for session in read}
    rounds = [(r, n, p, data) for r, n, p, data in replay_wakes.read_files(folder)]
    named = {}
    for _, _, producer, data in rounds:
        named.setdefault(producer, set()).update(
            str(data[key]) for key in ("fingerprint", "after") if data.get(key))
    times = [seen(f) for some in named.values() for f in some if seen(f) is not None]
    later = saved(min(times)) if times else {}
    known = {file for held in later.values() for file in held}
    found, without = [], []
    for reviewer, number, producer, data in rounds:
        before, after = str(data.get("fingerprint")), str(data.get("after") or "")
        if not after or after == before:
            continue
        old, new = snapshot(before), snapshot(after)
        files = {name for name in (*old, *new) if name.startswith("content/")}
        for file in files - set(finders):
            finders[file] = finder(file, known | files)

        def of_producer(text):
            return [file for file in sorted(files) if names(text, file, finders)]

        where = f"{producer} | {reviewer} round {number}"
        authors = [(session, write_of(session, reviewer, number)) for session in read
                   if (reviewer, number) in told[session.id]]
        authors = [(session, end) for session, end in authors if end is not None]
        if not authors:
            without.append(f"{where}: no session that was asked for the round wrote it")
            continue
        session, end = authors[-1]
        # the round the session wrote before this one ends the window before
        floor = max((at for at, event in enumerate(session.events[:end]) if after_edit.in_place(event)), default=-1)
        own = [at_time for at, at_time, text in edited[session.id] if floor < at < end and of_producer(text)]
        if not own:
            without.append(f"{where}: no edit of the producer's files by its author, {session.role} "
                           f"{session.id[:8]}, before the round")
            continue
        start, stop = own[0], session.times[end]
        foreign = [(at_time, other, file) for other in read if other.id != session.id
                   for _, at_time, text in edited[other.id] if start <= at_time <= stop
                   for file in of_producer(text)]
        hand = []
        order = versions(files, named[producer], later)
        for (earlier, first), (at_time, second) in zip(order, order[1:]):
            if not start < at_time <= stop:
                continue
            first, second = snapshot(first), snapshot(second)
            for file in sorted(files):
                if first.get(file) != second.get(file) and not any(
                        earlier < when <= at_time and hints(text, file, finders) for _, when, text in shown):
                    hand.append((earlier, at_time, file))
        found.append({"producer": producer, "reviewer": reviewer, "round": number, "session": session,
                      "start": start, "stop": stop, "own": own, "foreign": sorted(foreign, key=lambda f: f[0]),
                      "hand": hand})
    return found, without


def kind(other, producer):
    """`producer` for a session whose dispatch gives the producer among its task keys, else `task`."""
    keys = KEYS.search(other.events[0][1]) if other.events and other.events[0][0] == "said" else None
    return "producer" if keys and producer in re.findall(r'"([^"]+)"', keys[1]) else "task"


def stretch(window):
    """The longest quiet stretch of a window, in seconds: between two of the author's edits, or between the last
    one and the write of the round."""
    marks = [*window["own"], window["stop"]]
    return max(later - earlier for earlier, later in zip(marks, marks[1:]))


def lines(folder, found, without):
    said = [f"{folder.name}: {len(found) + len(without)} recorded changes, {len(found)} with a window"]
    by_role, by_other = {}, Counter()
    said += ["", "foreign edits inside a window:",
             "producer | reviewer and round | author | window | kind | by | at | file"]
    for window in found:
        session = window["session"]
        head = (f"{window['producer']} | {window['reviewer']} round {window['round']} | {session.role} "
                f"{session.id[:8]} | {clock(window['start'])} to {clock(window['stop'])}")
        role = by_role.setdefault(session.role, Counter())
        role["windows"] += 1
        role["longest"] = max(role["longest"], stretch(window))
        for at, other, file in window["foreign"]:
            what = kind(other, window["producer"])
            role[what] += 1
            by_other[(other.role, what)] += 1
            said.append(f"{head} | {what} | {other.role} {other.id[:8]} | {clock(at)} | {file}")
        for earlier, at, file in window["hand"]:
            role["hand"] += 1
            by_other[("no transcript", "hand")] += 1
            said.append(f"{head} | hand | no transcript | between {clock(earlier)} and {clock(at)} | {file}")
    said += ["", "the longest quiet stretch of each window:",
             "producer | reviewer and round | author | window | own edits | longest quiet stretch, minutes"]
    for window in found:
        session = window["session"]
        said.append(f"{window['producer']} | {window['reviewer']} round {window['round']} | {session.role} "
                    f"{session.id[:8]} | {clock(window['start'])} to {clock(window['stop'])} | "
                    f"{len(window['own'])} | {stretch(window) / 60:.1f}")
    said += ["", "author's role | windows | producer | task | hand | longest quiet stretch, minutes"]
    said += [f"{name} | {role['windows']} | {role['producer']} | {role['task']} | {role['hand']} | "
             f"{role['longest'] / 60:.1f}" for name, role in sorted(by_role.items())]
    said += ["", "foreign edits by | kind | count"]
    said += [f"{name} | {what} | {count}" for (name, what), count in sorted(by_other.items())]
    if without:
        said += ["", "recorded changes with no window:", *without]
    return said


def main(args):
    folder, given = sessions.options(args, __doc__, ("--transcripts", "--snapshots"))
    changes.SNAPSHOTS = Path(given["--snapshots"] or folder.parent.parent / "snapshots")
    found, without = windows(folder, given["--transcripts"] or sessions.folder(folder))
    print("\n".join(lines(folder, found, without)))


if __name__ == "__main__":
    main(sys.argv[1:])
