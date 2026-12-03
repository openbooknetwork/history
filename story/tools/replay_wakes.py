"""Replays the review files of a build to count the reviewer wakes of its typed changes. Run from the repo root:

    python -m story.tools.replay_wakes <workflow id>... [--reviews <dir>] [--snapshots <dir>] [--until <time>]

A workflow id is a folder of `.winslow/local/reviews`, such as `build-genpei-war-ff5b6496`. Each file of a round
whose `after` differs from its `fingerprint` is a recorded change of one producer. Its reviewers are the reviewers
with a file for that producer. For each change it counts the reviewers the change woke as it was written, and those
it would wake with the types `story.fingerprint --since` prints (`changes.recorded`):

- A refused change wakes every reviewer, its author included. Winslow refused an empty list, a type the producer
  does not declare, a change whose snapshot is missing or that holds a part of a type it does not name, and two
  changes of two authors from one fingerprint.
- An accepted change wakes each other reviewer whose `content_types` meet its types, or that has none.

A printed line is refused only for two authors. `--until` keeps only the files written before that time (ISO 8601,
local time), so a measure can be taken again on folders that have grown since. It reads only, so it may run beside
a live build.
"""

import importlib
import sys
from datetime import datetime
from pathlib import Path

import yaml

from story import changes
from story.disk import ROOT

REVIEWS = ROOT / ".winslow" / "local" / "reviews"


def content_types():
    """The content types of each reviewer of the build workflow, by task name: None for a reviewer woken by every
    change."""
    from winslow import Reviewer

    found = {}
    for file in sorted((ROOT / "workflows" / "build" / "tasks").glob("*/tasks.py")):
        module = importlib.import_module(f"workflows.build.tasks.{file.parent.name}.tasks")
        for value in vars(module).values():
            if isinstance(value, type) and issubclass(value, Reviewer) and value.__module__ == module.__name__:
                found[value.get_name()] = value.get_content_types()
    return found


def read_files(folder, until=None):
    """Each review file of the workflow's folder as (reviewer key, round, producer key, data), in order."""
    files = []
    for reviewer in sorted(p for p in folder.iterdir() if p.is_dir()):
        for round_folder in sorted(reviewer.glob("review-*")):
            number = round_folder.name.removeprefix("review-")
            if not number.isdigit():
                continue
            for file in sorted(round_folder.glob("*.yaml")):
                if until is None or file.stat().st_mtime < until:
                    files.append((reviewer.name, int(number), file.stem, yaml.safe_load(file.read_text()) or {}))
    return files


def replay(folder, types_of_reviewer, until=None):
    """The counts of one workflow's review folder."""
    files = read_files(folder, until)
    reviewers = {}
    for reviewer, _, producer, _ in files:
        reviewers.setdefault(producer, set()).add(reviewer)
    recorded = [(r, n, p, d) for r, n, p, d in files
                if "changes" in d and d.get("after") and str(d["after"]) != str(d["fingerprint"])]
    counts = {"recorded": 0, "refused": 0, "two authors": 0, "wakes now": 0, "wakes computed": 0}
    for author, _, producer, data in recorded:
        before, after, named = str(data["fingerprint"]), str(data["after"]), data["changes"]
        declared = set(changes.DECLARED[producer.rsplit("-", 1)[0]])
        kinds = changes.computed(before, after)
        two = len({r for r, _, p, d in recorded if p == producer and str(d["fingerprint"]) == before}) > 1
        # as Winslow read it: no edge for an empty or undeclared list, and the producer's answer as it was then
        allowed = set(named or []) | ({"wording"} if "fact" in (named or []) else set())
        accepted = (not two and isinstance(named, list) and named and set(named) <= declared and kinds is not None
                    and set(kinds) <= allowed)
        counts["recorded"] += 1
        counts["refused"] += not accepted
        counts["two authors"] += two
        counts["wakes now"] += wakes(reviewers[producer], author, named, accepted, types_of_reviewer)
        types = changes.recorded(None if kinds is None else set(kinds), declared)
        counts["wakes computed"] += wakes(reviewers[producer], author, types, not two, types_of_reviewer)
    return counts


def wakes(reviewers, author, types, accepted, types_of_reviewer):
    """The reviewers a change wakes: all of them where it is refused, else each other one whose content types meet
    its types, or that has none."""
    if not accepted:
        return len(reviewers)
    reviewed = (types_of_reviewer.get(r.rsplit("-", 1)[0]) for r in reviewers if r != author)
    return sum(1 for own in reviewed if own is None or bool(set(own) & set(types)))


def main(args):
    options = {"--reviews": str(REVIEWS), "--snapshots": str(changes.SNAPSHOTS), "--until": None}
    ids = []
    while args:
        word = args.pop(0)
        if word in options and args:
            options[word] = args.pop(0)
        elif word.startswith("--"):
            sys.exit(__doc__)
        else:
            ids.append(word)
    if not ids:
        sys.exit(__doc__)
    changes.SNAPSHOTS = Path(options["--snapshots"])
    until = datetime.fromisoformat(options["--until"]).timestamp() if options["--until"] else None
    types_of_reviewer = content_types()
    print("workflow | recorded | refused | two authors | wakes now | with computed types | fewer")
    for workflow in ids:
        c = replay(Path(options["--reviews"]) / workflow, types_of_reviewer, until)
        fewer = 1 - c["wakes computed"] / c["wakes now"] if c["wakes now"] else 0
        print(f"{workflow} | {c['recorded']} | {c['refused']} | {c['two authors']} | "
              f"{c['wakes now']} | {c['wakes computed']} | {fewer:.0%}")


if __name__ == "__main__":
    main(sys.argv[1:])
