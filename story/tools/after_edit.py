"""Counts what the reviewers of a build did between their last edit of a producer's file and the write of their
round, by role. Run from the repo root:

    python -m story.tools.after_edit <reviews folder of the workflow> [--transcripts <dir>] [--snapshots <dir>]

The folder is one of `.winslow/local/reviews`. `--transcripts` is the folder of the transcripts of the checkout
that holds the reviews folder, and `--snapshots` the folder `snapshots` beside the reviews folder, where they are
not given. It reads only.

It reads every session that Winslow asked for a round of the workflow, and that changed a file of the story's
content and then wrote a round. An edit is a call of Edit or Write on a file under `content/<story>/`, its reports
apart, or a command that changes one in place. The write of the round is the first call after the first edit
that moves a round's folder into place (`mv .review-<n>.tmp review-<n>`, as agents/reviews.md says), or with no
such call the first that writes in a round's folder. Between the last edit before that write and the write, it
counts for each role:

- `command`: the session ran `story.fingerprint` with `--since`, which names the change and checks it.
- `read again`: the session read each text file it had edited, by its path or by a pattern of the shell that
  holds it. Only a session that edited a text is counted.
- `earlier did`: the session read a round file of an earlier round, where the earlier `did` lines are.

And from the round files of the rounds those sessions were asked for:

- `grounded`: of the recorded changes that the tool computes as `fact`, those whose `fixed` names a claim id
  (`050.3`) or a file and a line (`heike.md, line 12` or `heike.md:12`) in a `did`.

A session that is the same agent's next one, after its context ran out, is a session of its own."""

import fnmatch
import re
import sys
from collections import Counter
from pathlib import Path

from story import changes
from story.tools import asked, replay_wakes, sessions

IN_PLACE = re.compile(r"sed -i|perl -pi|\.replace\(|write_text|open\([^)]*['\"]w['\"]|>\s*\S*en\.md")
READS = re.compile(r"\b(cat|sed -n|head|tail|grep|awk|rg|less)\b")
ROUND = re.compile(r"\.?review-\d+(\.tmp)?\b")
TEXT = re.compile(r"pages/[^\s\"'`]*?/text/en\.md")
CLAIM = re.compile(r"\b\d{3}\.\d+\b")
LINE = re.compile(r"[\w.-]+\.(md|yaml|txt|json)(, line |:)\d+")


def is_edit(event, story):
    """True for a call that changes a file of the story's content: no report and no round file."""
    name, text = event
    if ".plan/reports" in text or ".winslow" in text or ROUND.search(text):
        return False
    if name in ("Edit", "Write"):
        return f"content/{story}/" in text
    return name == "Bash" and bool(IN_PLACE.search(text)) and (f"content/{story}/" in text or "en.md" in text)


def is_round(event):
    """True for a call that writes in a round's folder. The command that names the change is none: it reads the
    folder it is given with `--round`."""
    name, text = event
    if name in ("Write", "Edit"):
        return bool(ROUND.search(text))
    parts = [part for part in re.split(r"[;\n]|&&", text) if "story.fingerprint" not in part]
    return name == "Bash" and any(re.search(r"(>|\bmv\b|\bcp\b|\bmkdir\b|\btee\b|write_text|open\().*review-\d+",
                                            part, re.S) for part in parts)


def in_place(event):
    """True for a command that moves a written round into place."""
    return event[0] == "Bash" and bool(re.search(r"\bmv\b[^;&|\n]*\.review-\d+\.tmp", event[1]))


def window(session, story):
    """The calls between the session's last edit and the write of its round, and the text files edited up to
    then, or None for a session with no edit before a round."""
    calls = [event for event in session.events if event[0] not in ("said", "result")]
    edits = [at for at, event in enumerate(calls) if is_edit(event, story)]
    writes = [at for at, event in enumerate(calls) if edits and at > edits[0] and is_round(event)]
    if not writes:
        return None
    end = next((at for at in writes if in_place(calls[at])), writes[0])
    last = max(at for at in edits if at < end)
    edited = {found for _, text in calls[edits[0]:last + 1] for found in TEXT.findall(text) if "*" not in found}
    return calls[last + 1:end], edited


def reads(calls, file):
    """True where one of the calls reads the file: it names its path, or a pattern of the shell that holds it."""
    def names(text):
        return any(fnmatch.fnmatch(file, "*" + token[max(token.find("pages/"), 0):].lstrip("./"))
                   for token in re.findall(r"[^\s\"'`;|&()]*text/en\.md", text))

    return any((name == "Read" and text.endswith(file)) or (
        name == "Bash" and READS.search(text) and not IN_PLACE.search(text) and names(text)) for name, text in calls)


def measured(session, story):
    """What one session did after its last edit, or None for a session with no edit before a round."""
    found = window(session, story)
    if found is None:
        return None
    calls, edited = found
    said = " || ".join(text for _, text in calls)
    return {"command": "story.fingerprint" in said and "--since" in said,
            "read again": all(reads(calls, file) for file in edited) if edited else None,
            "earlier did": any(re.search(r"/review-\d+/|review-\*", text) and (name == "Read" or READS.search(text))
                               for name, text in calls)}


def grounded(data):
    """True where a `did` of the file's `fixed` names a claim id or a file and a line."""
    said = " ".join(str(entry.get("did", "")) for entry in data.get("fixed") or [] if isinstance(entry, dict))
    return bool(CLAIM.search(said) or LINE.search(said))


def counted(folder, transcripts):
    """By role: the sessions that edited and then wrote a round, the count of each thing they did, and the
    recorded changes computed `fact` with the grounded ones."""
    workflow, story = folder.name, sessions.story_of(folder.name)
    files = {(r, n): {} for r, n, _, _ in replay_wakes.read_files(folder)}
    for reviewer, number, producer, data in replay_wakes.read_files(folder):
        files[(reviewer, number)][producer] = data
    roles = {}
    for session in sessions.read(transcripts, story):
        rounds = [key for key in asked.told(session) if key[0] == workflow]
        found = measured(session, story) if rounds else None
        if found is None:
            continue
        role = roles.setdefault(session.role, Counter())
        role["sessions"] += 1
        role["command"] += found["command"]
        role["earlier did"] += found["earlier did"]
        if found["read again"] is not None:
            role["edited a text"] += 1
            role["read again"] += found["read again"]
        for _, reviewer, number in rounds:
            for data in files.get((reviewer, number), {}).values():
                before, after = str(data.get("fingerprint")), str(data.get("after") or "")
                if after and after != before and "fact" in (changes.computed(before, after) or ()):
                    role["fact changes"] += 1
                    role["grounded"] += grounded(data)
    return roles


def main(args):
    folder, given = sessions.options(args, __doc__, ("--transcripts", "--snapshots"))
    changes.SNAPSHOTS = Path(given["--snapshots"] or folder.parent.parent / "snapshots")
    roles = counted(folder, given["--transcripts"] or sessions.folder(folder))
    print(f"{folder.name}: {sum(role['sessions'] for role in roles.values())} sessions edited and then wrote a round")
    print("role | sessions | command | edited a text | read again | earlier did | fact changes | grounded")
    for name, role in sorted(roles.items()):
        print(" | ".join(str(value) for value in (
            name, role["sessions"], role["command"], role["edited a text"], role["read again"], role["earlier did"],
            role["fact changes"], role["grounded"])))


if __name__ == "__main__":
    main(sys.argv[1:])
