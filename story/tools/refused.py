"""Lists each recorded change of a build that its producer refuses, with its file. Run from the repo root:

    python -m story.tools.refused <reviews folder of the workflow> [--snapshots <dir>]

The folder is one of `.winslow/local/reviews`. `--snapshots` is the folder `snapshots` beside the reviews folder
where it is not given. It reads only.

A recorded change is a round file whose `after` differs from its `fingerprint`. The script asks
`story.changes.accepts` for each, with the types the producer declares in that story and the compartment of the
reviewer that wrote the file. A change is refused where it names no type or a type the producer does not declare,
where two reviewers changed the work from one fingerprint, where a snapshot is missing, or where it does not name
what it records. A refused change asks every reviewer again. The first line gives the count of all, and of the
changes of a text apart. Each line after it gives the file, why, and the line `story.fingerprint --since` prints
for the change."""

import sys
from pathlib import Path

from story import changes
from story.tools import replay_wakes, sessions


TEXTS = "write-texts"


def refusals(folder):
    """The count of recorded changes, and a row for each refused one: its file from the reviews folder, why, and
    the types the tool computes for it."""
    story = sessions.story_of(folder.name)
    recorded = [(r, n, p, d) for r, n, p, d in replay_wakes.read_files(folder)
                if d.get("after") and str(d["after"]) != str(d.get("fingerprint"))
                and sessions.task(p) in changes.DECLARED]
    rows = []
    for author, number, producer, data in recorded:
        before, after, named = str(data["fingerprint"]), str(data["after"]), data.get("changes")
        declared = changes.declared(sessions.task(producer), story)
        compartment = changes.compartment(sessions.task(author), sessions.task(producer), story)
        kinds = changes.computed(before, after)
        two = {r for r, _, p, d in recorded if p == producer and str(d["fingerprint"]) == before} - {author}
        why = None
        if not (isinstance(named, list) and named and all(isinstance(name, str) for name in named)):
            why = "it names no type"
        elif set(named) - set(declared):
            why = f"the producer does not declare {sorted(set(named) - set(declared))}"
        elif two:
            why = f"{', '.join(sorted(two))} changed the same version"
        elif kinds is None:
            why = "a snapshot is missing"
        elif not changes.accepts(named, before, after, declared, compartment):
            why = "it does not name what it records"
        if why:
            types = sorted(changes.recorded(None if kinds is None else set(kinds), declared, compartment))
            rows.append({"file": f"{author}/review-{number}/{producer}.yaml", "why": why, "named": named,
                         "computed": types, "text": sessions.task(producer) == TEXTS})
    return len(recorded), rows


def of_texts(folder):
    """The count of the recorded changes of a text."""
    return sum(1 for _, _, p, d in replay_wakes.read_files(folder) if sessions.task(p) == TEXTS
               and d.get("after") and str(d["after"]) != str(d.get("fingerprint")))


def main(args):
    folder, given = sessions.options(args, __doc__, ("--snapshots",))
    changes.SNAPSHOTS = Path(given["--snapshots"] or folder.parent.parent / "snapshots")
    count, rows = refusals(folder)
    print(f"{folder.name}: {count} recorded changes, {len(rows)} refused; of a text {of_texts(folder)}, "
          f"{sum(row['text'] for row in rows)} refused")
    for row in rows:
        print(f"{row['file']}: {row['why']}; it names {row['named']}, the tool prints {row['computed']}")


if __name__ == "__main__":
    main(sys.argv[1:])
