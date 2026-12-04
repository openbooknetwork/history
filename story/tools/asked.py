"""Joins each round of a build's reviewers to the producers Winslow asked it for, and to the cost of its session.
Run from the repo root:

    python -m story.tools.asked <reviews folder of the workflow> [--transcripts <dir>] [--agents <dir>]

The folder is one of `.winslow/local/reviews`, such as `.winslow/local/reviews/build-genpei-war-ff5b6496`.
`--agents` is the folder `agents` beside the reviews folder where it is not given, and `--transcripts` the
folder of the transcripts of the checkout that holds the reviews folder. It reads only.

A session was asked for a round where its dispatch or a tool's answer holds the context of the reviewer's signal:
`write`, the round's folder, and `tasks`, the producers Winslow asked the reviewer to review
(winslow.review.mixins, "the work is not reviewed as it stands"). A round's reads are its files that are no copy of
the file before them (see story.tools.replay_wakes). For each round on disk it prints the producers asked, the
reads, the reads of a producer that was not asked, and the session's cost. A session asked for several rounds has
one cost for all of them. A signal of an older Winslow named the round and no producers: the round is joined to
its session and its cost, with "no producers named". It ends with the sums by task."""

import re
import sys
from collections import Counter

from story.tools import replay_wakes, sessions

WRITE = re.compile(r'"write": "[^"]*?/([^/"]+)/([a-z-]+-[0-9a-f]{8})/review-(\d+)"')
TASKS = re.compile(r'"tasks": \[([^\]]*)\]')


def told(session):
    """The rounds a session was asked for: {(workflow, reviewer, round): the producers asked, or None where the
    context names none}. A reviewer is asked again as the work changes: every producer it was asked for counts."""
    found = {}
    for kind, text in session.events:
        if kind not in ("said", "result") or '"write' not in text.replace("\\", ""):
            continue
        text = text.replace('\\"', '"').replace("\\\\", "\\")
        writes = list(WRITE.finditer(text))
        for at, write in enumerate(writes):
            # the context of one signal: its own keys, `write` among them, then the signal's, such as `tasks`
            end = writes[at + 1].start() if at + 1 < len(writes) else len(text)
            tasks = TASKS.search(text, write.end(), end)
            key = (write[1], write[2], int(write[3]))
            asked = set(re.findall(r'"([^"]+)"', tasks[1])) if tasks else None
            found[key] = found.get(key) if asked is None else asked | (found.get(key) or set())
    return found


def joined(folder, transcripts, agents):
    """A row for each round of the workflow's folder: reviewer, round, the producers asked (None where no session
    was asked for it), the producers read, the session and its cost, and how many rounds share that session."""
    workflow = folder.name
    files = replay_wakes.read_files(folder)
    reads = {}
    for reviewer, number, producer, _, _ in sessions.later_reads(files):
        reads.setdefault((reviewer, number), set()).add(producer)
    asked = {}
    for session in sessions.read(transcripts, sessions.story_of(workflow)):
        for (name, reviewer, number), producers in told(session).items():
            if name == workflow:
                asked[(reviewer, number)] = (session.id, producers)
    costs, shared = sessions.costs(agents), Counter(session for session, _ in asked.values())
    rows = []
    for reviewer, number in sorted({(r, n) for r, n, _, _ in files}):
        session, producers = asked.get((reviewer, number), (None, None))
        rows.append({"reviewer": reviewer, "round": number, "asked": producers, "joined": session is not None,
                     "read": reads.get((reviewer, number), set()), "session": session,
                     "usd": costs.get(session), "shares": shared.get(session, 0)})
    return rows


def lines(rows):
    said = []
    sums = {}
    for row in rows:
        asked, read = row["asked"], row["read"]
        outside = sorted(read - asked) if asked is not None else []
        some = sums.setdefault(sessions.task(row["reviewer"]), Counter())
        some.update(rounds=1, joined=row["joined"], named=asked is not None, reads=len(read), outside=len(outside),
                    asked=len(asked or ()))
        cost = "no cost known" if row["usd"] is None else f"{row['usd']:.2f} USD" + (
            f", shared by {row['shares']} rounds" if row["shares"] > 1 else "")
        if not row["joined"]:
            where = f"read {len(read)}, asked in no transcript"
        elif asked is None:
            where = f"no producers named, read {len(read)}, session {row['session'][:8]}, {cost}"
        else:
            where = (f"asked {len(asked)}, read {len(read)}, {len(outside)} not asked"
                     + (f" ({', '.join(outside)})" if outside else "") + f", session {row['session'][:8]}, {cost}")
        said.append(f"{row['reviewer']} round {row['round']}: {where}")
    said += ["", "task | rounds | joined to a session | with producers named | producers asked | reads | "
                 "reads not asked"]
    said += [f"{name} | {c['rounds']} | {c['joined']} | {c['named']} | {c['asked']} | {c['reads']} | {c['outside']}"
             for name, c in sorted(sums.items())]
    return said


def main(args):
    folder, given = sessions.options(args, __doc__, ("--transcripts", "--agents"))
    rows = joined(folder, given["--transcripts"] or sessions.folder(folder),
                  given["--agents"] or folder.parent.parent / "agents")
    print("\n".join(lines(rows)))


if __name__ == "__main__":
    main(sys.argv[1:])
