"""Counts the reads of another reviewer's recorded fix of a text, by direction in the build. Run from the repo
root:

    python -m story.tools.direction <reviews folder of the workflow>

The folder is one of `.winslow/local/reviews`. It reads only, and only the round files: nothing is inferred.

The reviewers of a text, in the order of the build: the fact checker and the section reviewer of the section, the
editor, the reader, the story auditor, the fact seat and the wording seat. A read is a round file after a
reviewer's first for a producer that is no copy of the file before it. It is a read of another reviewer's fix
where its `fingerprint` is the `after` of a round file of another reviewer. It is `backward` where the reader
comes before the fixer in the build, such as a section reviewer that reads the editor's fix, and `forward`
otherwise. Each is counted by what the read found: a failure, a fix with no failure, or nothing. With the wall a
build has no backward read of a typed change."""

import sys
from collections import Counter

from story.tools import replay_wakes, sessions

ORDER = ("check-texts", "review-texts", "edit-story", "read-story", "audit-story", "revise-facts", "revise-wording")


def directions(folder):
    """The counts by (direction, what the read found), and by (the fixer's task, the reader's task)."""
    files = [(r, n, p, d) for r, n, p, d in replay_wakes.read_files(folder)
             if sessions.task(p) == "write-texts" and sessions.task(r) in ORDER]
    made = {(p, str(d["after"])): r for r, _, p, d in files if d.get("after")}
    found, pairs = Counter(), Counter()
    for reader, _, producer, data, before in sessions.later_reads(files):
        fingerprint = str(data.get("fingerprint"))
        fixer = made.get((producer, fingerprint))
        if before is None or fingerprint == before or fixer is None or fixer == reader:
            continue
        way = "backward" if ORDER.index(sessions.task(reader)) < ORDER.index(sessions.task(fixer)) else "forward"
        outcome = "failed" if data.get("failures") else "fixed" if data.get("fixed") else "nothing"
        found[(way, outcome)] += 1
        pairs[(sessions.task(fixer), sessions.task(reader))] += 1
    return found, pairs


def main(args):
    folder, _ = sessions.options(args, __doc__, ())
    found, pairs = directions(folder)
    print(f"{folder.name}: {sum(found.values())} reads of another reviewer's recorded fix of a text")
    print("direction | failed | fixed | nothing")
    for way in ("backward", "forward"):
        print(f"{way} | {found[(way, 'failed')]} | {found[(way, 'fixed')]} | {found[(way, 'nothing')]}")
    print("fix made by | read by | reads")
    for (fixer, reader), count in sorted(pairs.items(), key=lambda p: (ORDER.index(p[0][0]), ORDER.index(p[0][1]))):
        print(f"{fixer} | {reader} | {count}")


if __name__ == "__main__":
    main(sys.argv[1:])
