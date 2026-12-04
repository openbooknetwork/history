"""Replays the review files of a build to count the reads of a text that a reviewer's recorded fix asked for. Run
from the repo root:

    python -m story.tools.replay_wakes <reviews folder of the workflow>... [--snapshots <dir>] [--until <time>]
                                       [--plain | --types <file>]

A folder is one of `.winslow/local/reviews`, such as `.winslow/local/reviews/build-genpei-war-ff5b6496`, as the
other counts take it (story.tools.asked). `--snapshots` is the folder `snapshots` beside the reviews folder where
it is not given. With several folders it prints each, and their sum. The script reads the files of the text
producers, `write-texts`, and of the reviewers of the text. It asks Winslow's own functions:
`producer_edges` for the recorded changes of each producer, and `review_passed` for whether a reviewer must read.

A read is a round file after a reviewer's first for a producer. A file that copies the fingerprint of the file
before it, with no failure and no fix, is no read. Each read is joined to the recorded change whose `after` is the
version the file read: a read of another reviewer's fix, or of the reviewer's own. A read of the same version as
the last, and one that no recorded change made, are not joined. A fix round with no `after` records no change, so
it is not replayed.

For each joined read the script prints two counts. "the files" is what the round files give. "these types" asks
`review_passed` with the reviewer's folder as it stood before that round: the read is counted where the reviewer
had not passed the version. The reads of another reviewer's fix are also given by direction, from the compartment
of the fixer to the compartment of the reader.

The types to replay with are those the tasks of the build declare, with the wall: the six types of a text
(story.changes.DECLARED), the `content_types` of each reviewer, and its compartment (story.changes.COMPARTMENT).
Each recorded change is named anew: each type computed from its snapshots, with the compartment of its author. It
is refused only for two authors of one fingerprint, or for a missing snapshot. So the round files of a story built
before the wall, which name `fact` and `wording`, are replayed as the wall would have named them.

`--plain` replays with the types before the wall (story.changes.PLAIN), each change named and accepted as its file
has it. `--types <file>` gives other types: a YAML map from task name to its `content_types` and its `compartment`,
and from `write-texts` to the types the text producer declares.

The edges are those of all rounds, also for a read made before a later change. `--until` keeps only the files
written before that time (ISO 8601, local time). It reads only, so it may run beside a live build.
"""

import importlib
import sys
from collections import Counter
from dataclasses import dataclass, replace
from datetime import datetime
from pathlib import Path

import yaml
from winslow.review import ReviewFolder, producer_edges, review_passed

from story import changes
from story.disk import ROOT

REVIEWS = ROOT / ".winslow" / "local" / "reviews"
TEXTS = "write-texts"


def task(key):
    """The task name of an identity key."""
    return key.rsplit("-", 1)[0]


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


@dataclass(frozen=True)
class Types:
    """The types to replay with: what the text producer declares, the content types and the compartment of each
    reviewer of the text by task name, and whether each change is named anew (a file of types was given)."""

    declared: frozenset
    reviewers: dict
    compartment: dict
    renamed: bool = False

    @classmethod
    def today(cls):
        """The types the tasks declare, with the wall."""
        of_reviewer = content_types()
        return cls(frozenset(changes.DECLARED[TEXTS]), {name: of_reviewer.get(name) for name in changes.COMPARTMENT},
                   dict(changes.COMPARTMENT), renamed=True)

    @classmethod
    def plain(cls):
        """The types before the wall: the reader's are the ones it still has."""
        of_reviewer = {**content_types(), **{name: frozenset(types) for name, types in changes.PLAIN.items()}}
        return cls(frozenset(changes.PLAIN[TEXTS]), {name: of_reviewer.get(name) for name in changes.COMPARTMENT},
                   dict(changes.COMPARTMENT))

    @classmethod
    def read(cls, path):
        data = yaml.safe_load(Path(path).read_text()) or {}
        tasks = {name: entry for name, entry in data.items() if name != TEXTS and entry.get("compartment")}
        return cls(frozenset(data[TEXTS]["content_types"]),
                   {name: None if entry.get("content_types") is None else frozenset(entry["content_types"])
                    for name, entry in tasks.items()},
                   {name: entry["compartment"] for name, entry in tasks.items()}, renamed=True)

    def named(self, kinds, author):
        """The types a change of these computed kinds records when this task makes it: each kind with the task's
        compartment. Where nothing is computed or a name is not declared, the whole declared set (see
        changes.recorded)."""
        return frozenset(changes.recorded(set(kinds) if kinds else None, self.declared, self.compartment.get(author)))


@dataclass(frozen=True)
class Before(ReviewFolder):
    """A reviewer's folder as it stood before one of its rounds, and before a time: what Winslow read then."""

    before: int | None = None
    until: float | None = None

    def rounds(self):
        found = {}
        for number, entry in super().rounds().items():
            if self.before is not None and number >= self.before:
                continue
            kept = {key: file for key, file in entry.files.items()
                    if self.until is None or file.path.stat().st_mtime < self.until}
            if kept:
                found[number] = replace(entry, files=kept)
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


def known(types, before, after, declared):
    """The answer of a text producer before the wall (changes.accepts with no compartment), and a refusal where a
    snapshot is missing."""
    return changes.computed(before, after) is not None and changes.accepts(types, before, after, declared)


def edges_of(folder, producer, types, until=None):
    """The edges of one producer, from Winslow's `producer_edges` over the folders of its reviewers. A file may
    name its change with the plain types or with the wall's: both are read. Where the changes are named anew, each
    edge gets the names of Types.named."""
    plain = changes.PLAIN[TEXTS]
    folders = [Before(path, until=until) for path in sorted(p for p in folder.iterdir() if p.is_dir())]
    accepts = (lambda t, b, a: True) if types.renamed else (lambda t, b, a: known(t, b, a, plain))
    edges = producer_edges(folders, producer, accepts, {*plain, *changes.DECLARED[TEXTS], *types.declared})
    if not types.renamed:
        return edges
    authors = {before: {e.author for e in edges if e.before == before} for before in {e.before for e in edges}}
    renamed = []
    for edge in edges:
        kinds = changes.computed(edge.before, edge.after)
        renamed.append(replace(edge, types=types.named(kinds, task(edge.author)),
                               accepted=kinds is not None and len(authors[edge.before]) == 1))
    return tuple(renamed)


def replay(folder, types=None, until=None):
    """The counts of one workflow's review folder: `counts` by name, and `directions`, the reads of another
    reviewer's fix by (compartment of the fixer, compartment of the reader). Each count of reads is a pair: what
    the files give, and what is still read with these types."""
    types = types or Types.today()
    files = [(r, n, p, d) for r, n, p, d in read_files(folder, until)
             if task(p) == TEXTS and task(r) in types.compartment]
    edges = {producer: edges_of(folder, producer, types, until) for producer in sorted({p for _, _, p, _ in files})}
    fixes = [d for _, _, _, d in files if d.get("fixed")]
    counts = Counter({"recorded": sum(map(len, edges.values())),
                      "refused": sum(not e.accepted for found in edges.values() for e in found),
                      "fix rounds": len(fixes), "fix rounds with after": sum(bool(d.get("after")) for d in fixes)})
    reads, directions = {"another": [0, 0], "own": [0, 0]}, {}
    last = {}
    for reviewer, number, producer, data in sorted(files, key=lambda f: (f[0], f[2], f[1])):
        before, fingerprint = last.get((reviewer, producer)), str(data.get("fingerprint"))
        last[(reviewer, producer)] = fingerprint
        if before is None or (fingerprint == before and not data.get("failures") and not data.get("fixed")):
            continue
        counts["later reads"] += 1
        made = [e for e in edges[producer] if e.after == fingerprint]
        if fingerprint == before or not made:
            continue
        # a version two recorded changes made is joined to the reviewer's own where it has one
        edge = next((e for e in made if e.author == reviewer), made[-1])
        still = not review_passed(Before(folder / reviewer, before=number, until=until), producer, fingerprint,
                                  edges[producer], types.reviewers[task(reviewer)])
        pairs = [reads["own"]] if edge.author == reviewer else [reads["another"], directions.setdefault(
            (types.compartment[task(edge.author)], types.compartment[task(reviewer)]), [0, 0])]
        for pair in pairs:
            pair[0] += 1
            pair[1] += still
    return {"counts": dict(counts), "reads": reads, "directions": directions}


def lines(name, result):
    """The printed lines of one result."""
    c, reads = result["counts"], result["reads"]
    said = [f"{name}: {c['recorded']} recorded changes of a text, {c['refused']} refused; "
            f"{c['fix rounds']} fix rounds, {c['fix rounds with after']} with `after`; "
            f"{c.get('later reads', 0)} later reads",
            f"  reads of another reviewer's fix: the files {reads['another'][0]}, these types {reads['another'][1]}",
            f"  reads of the reviewer's own fix: the files {reads['own'][0]}, these types {reads['own'][1]}"]
    said += [f"  a fix of {author} read by {reader}: the files {files}, these types {still}"
             for (author, reader), (files, still) in sorted(result["directions"].items())]
    return said


def total(results):
    """The sum of the results of several workflows."""
    counts, reads, directions = Counter(), {"another": [0, 0], "own": [0, 0]}, {}
    for result in results:
        counts.update(result["counts"])
        for key, pair in [*result["reads"].items(), *result["directions"].items()]:
            held = reads[key] if key in reads else directions.setdefault(key, [0, 0])
            held[0], held[1] = held[0] + pair[0], held[1] + pair[1]
    return {"counts": dict(counts), "reads": reads, "directions": directions}


def main(args):
    options = {"--snapshots": None, "--until": None, "--types": None}
    folders, plain = [], False
    while args:
        word = args.pop(0)
        if word == "--plain":
            plain = True
        elif word in options and args:
            options[word] = args.pop(0)
        elif word.startswith("--"):
            sys.exit(__doc__)
        else:
            folders.append(Path(word))
    if not folders or not all(folder.is_dir() for folder in folders) or (plain and options["--types"]):
        sys.exit(__doc__)
    try:
        until = datetime.fromisoformat(options["--until"]).timestamp() if options["--until"] else None
        types = Types.read(options["--types"]) if options["--types"] else Types.plain() if plain else Types.today()
    except (OSError, ValueError, yaml.YAMLError, AttributeError, TypeError):
        sys.exit(__doc__)
    results = []
    for folder in folders:
        changes.SNAPSHOTS = Path(options["--snapshots"] or folder.parent.parent / "snapshots")
        results.append(replay(folder, types, until))
    print(f"the types: {options['--types'] or ('those before the wall' if plain else 'those the tasks declare')}")
    for folder, result in zip(folders, results):
        print("\n".join(lines(folder.name, result)))
    if len(folders) > 1:
        print("\n".join(lines("all", total(results))))


if __name__ == "__main__":
    main(sys.argv[1:])
