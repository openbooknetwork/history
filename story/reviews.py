"""The reviews of the workflows. Winslow's Producer and Reviewer mixins set the statuses of a review task from its
reviewer's files, and each producer gives the fingerprint of its work. This module builds those fingerprints, the
context a reviewer's agent writes a round with, what changed since its last round, the check of a reviewer's own
change, and the reading of a reviewer's last round by a task that is not its producer. Each reviewer has its own
folder: REVIEWS_DIR, then the identity of the workflow, then the identity key of the reviewer.
"""

import hashlib
import json
import re
from pathlib import Path

from winslow import Producer, fingerprint
from winslow.conf import settings
from winslow.exceptions import ReviewCycleError
from winslow.review import ReviewFolder, ReviewState, producer_edges
from winslow.util import identity_digest

from . import changes, selfcheck
from .cleantext import clean_paths

# The producer whose reviewers are held to the check of their own change: the texts of a section.
TEXTS = "write-texts"
# What `changed` gives where it cannot list the change.
NOT_KNOWN = "not known, read in full"
# What a producer's entry says where its `changed` list does not fit the context of a signal.
TOO_LONG = "too long to list here, read in full"
SAME = "nothing changed"
# The stories built before the self-check, by folder name. Their rounds are not held by `unchecked`: no fixer of
# theirs was asked for a claim's id in `did`, and holding them would open a finished story's reviews again.
BEFORE_SELF_CHECK = changes.BEFORE_WALL
# The most lines `unchecked` gives for one file.
MOST_LINES = 20
# The answers of `changed` and of `unchecked`, kept while their files stand as they were read.
_CHANGED, _UNCHECKED = {}, {}


def digest(parts=(), paths=()):
    """A fingerprint of a producer's work: the canonical JSON of the parts it owns in a file it shares with other
    producers, then the content of the files and folders that are its own alone."""
    text = json.dumps(parts, sort_keys=True, ensure_ascii=False, default=str)
    # a glossary link is no part of the work: the text is read as it stood before a word of it was bound
    with clean_paths(paths) as read:
        files = fingerprint(*read) if paths else ""
    value = hashlib.sha256(f"{text}\n{files}".encode()).hexdigest()
    # the snapshot of this version, which a typed change of the work is checked against (see story.changes)
    changes.save(value, parts, paths)
    return value


def reviewed(reviewer):
    """The producers the reviewer reviews."""
    return [task for task in reviewer.dependent_tasks if isinstance(task, Producer) and reviewer.should_review(task)]


def review_context(reviewer, label, base=None, same=None):
    """What a reviewer's agent needs to write the next round: the folder to make, and for each producer, by
    `label(producer)`, the name of its file and the fingerprint to write in it, read now, when the review starts. The
    folder of the last round where there is one. `base(producer)` gives the version `changed` starts from for a
    producer the reviewer has no file of yet: a seat's first round (section_base). `same` is what `changed` says
    for a producer whose version is the one the reviewer starts from: with none the key is left out. A seat gives
    SAME, so its agent never reads a missing key as "nothing changed"."""
    folder = reviewer.review_folder
    count, fingerprints = folder.last_round, reviewer.get_fingerprints()

    producers = reviewed(reviewer)
    # what changed since the reviewer's last file of each producer, left out where nothing did
    def start(producer):
        return base(producer) if base and last_file(reviewer, producer) is None else None

    since = fitting({p.identity_key: changed(reviewer, p, start(p), fingerprints[p.identity_key]) for p in producers})

    def entry(producer):
        key = producer.identity_key
        return {"file": f"{key}.yaml", "fingerprint": fingerprints[key],
                **({"changed": since[key] or same} if since[key] or same else {})}

    return {
        "write": str(folder.round_path(count + 1)),
        # each file is named by the identity key of its producer
        "files": {label(p): entry(p) for p in producers},
        **({"review": str(folder.round_path(count))} if count else {}),
    }


def size(data):
    """The size of a part of a signal's context in bytes, as Winslow measures the whole
    (winslow.exceptions.signal_context)."""
    return len(json.dumps(data, ensure_ascii=False, default=str).encode("utf-8"))


def fitting(lists):
    """The `changed` lists of one reviewer's context, by producer, cut to fit a signal: Winslow refuses a context
    over SIGNAL_CONTEXT_SIZE_BYTES with an error of the task. Together they take at most half of it, which leaves
    the other half for the other keys of the context. The shortest lists are kept first, and each list that does
    not fit becomes TOO_LONG."""
    room = settings.SIGNAL_CONTEXT_SIZE_BYTES // 2 - sum(size(TOO_LONG) for found in lists.values() if found)
    kept = {}
    for key in sorted(lists, key=lambda key: size(lists[key])):
        found = lists[key]
        if isinstance(found, list) and found:
            room -= size(found)
            found = found if room >= 0 else TOO_LONG
        kept[key] = found
    return kept


def section_base(task, name, producer):
    """The version of a section's text that the section's own reviewer of that task name last stood for: what a
    seat of the whole story starts from in its first round. It is read from that reviewer's folder, by its name
    and the producer's section, as round_passed reads one: the `after` of its last file where the file records a
    change, else its `fingerprint`. NOT_KNOWN where it has no file."""
    key = f"{name}-{identity_digest(name, {'section': producer.section})}"
    folder = ReviewFolder(Path(settings.REVIEWS_DIR) / task.workflow_config.cache_namespace / key)
    try:
        file = folder.last_file(producer.identity_key)
    except ReviewCycleError:
        file = None
    if file is None:
        return NOT_KNOWN
    return file.after if file.records_change else file.fingerprint


def last_file(reviewer, producer):
    """The reviewer's file of the producer in its last round: None where it has none, or it cannot be read."""
    try:
        return reviewer.review_folder.last_file(producer.identity_key)
    except ReviewCycleError:
        return None


def changed(reviewer, producer, base=None, now=None):
    """What changed in a producer's work since the version the reviewer last read: an entry for each sentence of
    a text that differs, and for each line of another file, with its `page`, `old`, `new`, `by` and `did`. `base`
    is a fingerprint. With none it is the version the reviewer's last file stands for: its `after` where the
    file records a change, so the reviewer's own fix is not listed back to it, else its `fingerprint`. `now` is
    the producer's fingerprint now, where the caller has read it.

    A sentence that a reviewer's recorded change made or dropped has that reviewer and round under `by`, and the
    `fixed` entries of that round file for its page under `did`. Any other has `by: "by the writer or by hand"`.
    A line of a text that differs where no sentence does, such as the target of a link or an `@` line, is an entry
    too, as the file has it (selfcheck.raw_lines). It gives NOT_KNOWN where a snapshot is missing, or a file
    differs and nothing of it can be listed: a version that differs never gives an empty list. It gives [] where
    the reviewer has no file and no `base` is given, or the version is the same. A list can be longer than a
    signal's context holds: `review_context` cuts it (fitting)."""
    if base is None:
        file = last_file(reviewer, producer)
        if file is None:
            return []
        base = file.after if file.records_change else file.fingerprint
    if base == NOT_KNOWN:
        return NOT_KNOWN
    now = producer.review_fingerprint() if now is None else now
    if base == now:
        return []
    folders = [r.review_folder for r in producer.reviewers]
    # the answer stands while the round files of the producer do: a fixer writes its round after it edits, and
    # the tasks are checked between the two
    files = tuple((str(file), file.stat().st_mtime_ns) for folder in folders
                  for file in sorted(folder.path.glob(f"review-*/{producer.identity_key}.yaml")))
    key = (files, producer.identity_key, base, now)
    if key not in _CHANGED:
        _CHANGED[key] = _changed(producer, folders, base, now)
    return _CHANGED[key]


def _changed(producer, folders, base, now):
    differing = selfcheck.differing(base, now)
    if not differing:
        # a snapshot is missing, or the two versions differ in a file the snapshots do not hold
        return NOT_KNOWN
    # the recorded changes from the base on: Producer has no public method for its edges in Winslow 0.12
    edges = producer_edges(folders, producer.identity_key, producer.accepts_change, producer.get_content_types())
    made, at, walked = {}, {base}, set()
    while True:
        onward = [edge for edge in edges if edge.before in at and edge not in walked]
        if not onward:
            break
        for edge in sorted(onward, key=lambda e: (e.round, e.author)):
            walked.add(edge)
            at.add(edge.after)
            for name, (old, new) in (selfcheck.differing(edge.before, edge.after) or {}).items():
                for gone, come in selfcheck.listed(old, new, name):
                    made[(name, gone, come)] = made[(name, None, come)] = made[(name, gone, None)] = edge
    paths = {folder.path.name: folder for folder in folders}
    entries = []
    for name, (old, new) in differing.items():
        page = selfcheck.page_of(name)
        pairs = selfcheck.listed(old, new, name)
        if not pairs:
            return NOT_KNOWN    # the file differs, by its blank lines or its last one, and gives nothing to list
        for gone, come in pairs:
            edge = made.get((name, gone, come)) or (made.get((name, None, come)) if come is not None
                                                    else made.get((name, gone, None)))
            entry = {"page": page or name, "old": gone, "new": come, "by": "by the writer or by hand"}
            if edge is not None:
                file = paths[edge.author].round_path(edge.round) / f"{producer.identity_key}.yaml"
                entry["by"] = f"{edge.author}, round {edge.round}"
                entry["did"] = [fix.get("did") for fix in selfcheck.fixed_of(file)
                                if selfcheck.bare(fix.get("page")) == page]
            entries.append(entry)
    return entries


def wrong_changes(reviewer):
    """The files of the reviewer's last round whose `changes` and `after` are not the lines of their change, each by
    its path with the two lines to write, or the removal of them where the work did not change. A file with one of
    the two takes the producer's work now as its `after`. Winslow wakes every reviewer for a change named wrong."""
    wrong = {}
    for producer in reviewed(reviewer):
        try:
            file = reviewer.review_folder.last_file(producer.identity_key)
        except ReviewCycleError:
            continue
        if file is None or (file.changes is None and file.after is None):
            continue
        after = file.after if file.after is not None else producer.review_fingerprint()
        named = set(map(str, file.changes)) if isinstance(file.changes, list) else None
        declared = producer.get_content_types()
        if not declared and file.changes is None:
            # a producer with no types has no type to name: `after` alone is its reviewer's whole line
            named = set()
        if after == file.fingerprint:
            if named != set() or file.after is None:
                wrong[str(file.path)] = "remove the lines `after` and `changes`: the work did not change"
            continue
        kinds = changes.computed(file.fingerprint, after)
        types = changes.recorded(None if kinds is None else set(kinds), declared, compartment_of(reviewer, producer))
        if named != types or file.after is None:
            wrong[str(file.path)] = f'after: "{after}"\nchanges: [{", ".join(sorted(types))}]'
    return wrong


def compartment_of(reviewer, producer):
    """The compartment the reviewer names its change of the producer's work with: None for any work but a text."""
    if producer.get_name() != TEXTS:
        return None
    return changes.compartment(reviewer.get_name(), TEXTS, producer.story.name)


def author_of(producer, before, after):
    """The reviewer that recorded the change of the producer's work from one fingerprint to the other: the task
    name of the one reviewer whose folder holds a round file with that `fingerprint` and that `after`. None where
    no reviewer does, or two do. Winslow gives a producer the types and the two fingerprints of a change, and not
    its author."""
    authors = set()
    for reviewer in producer.reviewers:
        try:
            files = reviewer.review_folder.files(producer.identity_key)
        except ReviewCycleError:
            continue
        if any(file.fingerprint == before and file.after == after for file in files):
            authors.add(reviewer.get_name())
    return authors.pop() if len(authors) == 1 else None


def unchecked(reviewer):
    """The files of the reviewer's last round that hold a change of a text the reviewer did not check, each by its
    path with the lines that say what. It looks only at the last file of each producer of the texts, and in it
    only at the `.md` files of the two snapshots: a battle, a map, a zone or an image is never held. Three cases:

    - The file has `fixed` entries and no `after`, and Winslow's state of the reviewer for that producer is
      `review`: the command was not run. A work that others' typed changes carried on is no proof of a change.
    - The file has `after`, and the change of a text computes `fact` (story.changes), and no `fixed` entry of that
      page gives a claim id of the section, or a file of the story's sources with a line that file has.
    - The file has `after`, the work stands at `after`, and the names check or the linter reports on a changed text.
      The writer's own check asks the same first (story.texts), so this fires only where that check is silent.

    A round with no snapshot of the version it read is not held: no run of the command brings a snapshot back, and
    the other reviewers read that work in full (changed). Nor is a round of a story of BEFORE_SELF_CHECK."""
    found, states = {}, None
    for producer in reviewed(reviewer):
        if producer.get_name() != TEXTS or producer.story.name in BEFORE_SELF_CHECK:
            continue
        file = last_file(reviewer, producer)
        if file is None:
            continue
        try:
            stat = file.path.stat()
        except OSError:
            continue
        fixed = selfcheck.fixed_of(file.path)
        if file.after is None:
            if fixed:
                states = _states(reviewer) if states is None else states
                if states.get(producer.identity_key) is ReviewState.REVIEW:
                    found[str(file.path)] = ["the file lists fixes and has no `after`: run the command of "
                                             "\"Naming your change\" in agents/build-fixes.md and copy its lines"]
            continue
        now = producer.review_fingerprint()
        # the answer stands while the round file and the work do: the agent puts a `did` right in the file
        key = (str(file.path), stat.st_mtime_ns, stat.st_size, file.fingerprint, file.after, now)
        if key not in _UNCHECKED:
            _UNCHECKED[key] = _unchecked(producer, file, fixed, now)
        if _UNCHECKED[key]:
            found[str(file.path)] = _UNCHECKED[key]
    return found


def _states(reviewer):
    """Winslow's state of the reviewer for each producer, by the producer's key: none where a round cannot be read."""
    try:
        return {review.producer: review.state for review in reviewer.review_states()}
    except ReviewCycleError:
        return {}


def _unchecked(producer, file, fixed, now):
    differing = selfcheck.differing(file.fingerprint, file.after)
    if differing is None:
        return []
    texts = {name: pair for name, pair in differing.items() if name.endswith(".md")}
    lines = []
    for name, (old, new) in texts.items():
        page = selfcheck.page_of(name)
        if ("fact", name) in changes.types_of({name: old}, {name: new}) and not _grounded(producer, fixed, page):
            lines.append(f"{name}: a date, a figure or a name changed. Write what it rests on in the `did` of a "
                         f"`fixed` entry of the page `{page}`, in one of these forms: the id of a claim of the "
                         f"section, as in \"050.3\"; or a file of the story's sources or the section's claims "
                         f"file, by its name, with a line it has, as in \"heike.md, line 12\" or \"heike.md:12\"")
    if now == file.after and texts:
        lines += selfcheck.reports(producer.story.name, producer.section, texts)
    more = len(lines) - MOST_LINES
    return lines if more <= 0 else [*lines[:MOST_LINES], f"and {more} more lines"]


def _grounded(producer, fixed, page):
    """True when a `fixed` entry of the page names what its change rests on: the id of a claim of the producer's
    section, or a file with a line that file has, as `<file>, line <number>` or `<file>:<number>`. The file is one
    of the story's sources, or the claims file of the section, by its name."""
    from .claims import Claims   # story.claims reads `digest` from this module

    claims = Claims(producer.story, producer.section)
    ids = {str(id_) for id_ in claims.ids if id_ is not None}

    def lines_of(name):
        name = name.rsplit("/", 1)[-1]
        file = claims.file if name == claims.file.name else claims.source(name)
        return len(file.read_text(errors="replace").splitlines()) if file and file.is_file() else 0

    for entry in fixed:
        if selfcheck.bare(entry.get("page")) != page:
            continue
        said = " ".join(str(value) for key, value in entry.items() if key != "page")
        tokens = [token.rstrip(".:") for token in re.findall(r"[^\s\"'`,;()\[\]]+", said)]
        if ids & set(tokens):
            return True
        # the file and the line joined, `heike.md:12`
        joined = [re.fullmatch(r"(.+):([0-9]+)(?:-[0-9]+)?", token) for token in tokens]
        if any(found and 1 <= int(found[2]) <= lines_of(found[1]) for found in joined):
            return True
        numbers = [int(n) for n in re.findall(r"\blines? ([0-9]+)", said)]
        if any(1 <= n <= lines_of(token) for token in tokens for n in numbers):
            return True
    return False


def producer_reviews(producer):
    """The last file of each reviewer of the producer, by the reviewer's key: where it sets `actioned` to leave its
    work as it is."""
    files = {}
    for reviewer in producer.reviewers:
        try:
            last = reviewer.review_folder.last_file(producer.identity_key)
        except ReviewCycleError:
            continue
        if last is not None:
            files[reviewer.identity_key] = str(last.path)
    return files


def passed(folder, fingerprints):
    """True when the last round in the folder has a file for each producer key of `fingerprints`, with that
    fingerprint and no failure. A round that cannot be read is no passed round."""
    try:
        number = folder.last_round
        files = [folder.file(key, number) for key in fingerprints] if number else []
    except ReviewCycleError:
        return False
    return bool(files) and all(f is not None and f.fingerprint == fingerprints[key] and not f.failures
                               for f, key in zip(files, fingerprints))


def reviewer_passed(reviewer):
    """True when the reviewer passed each producer it reviews, as the work stands now: by its last round, or by a
    typed change since that does not wake it (Winslow's state). A dependency holds back only a task's run, so a task
    that waits on a review asks this in its gate. A round that cannot be read is no passed round. A reviewer whose
    last round names a change wrong, or holds a change it did not check, has not passed: its success constraints
    hold it (story.constraints), and a gate cannot ask a constraint."""
    try:
        states = reviewer.review_states()
    except ReviewCycleError:
        return False
    if not (states and all(review.state is ReviewState.PASSED for review in states)):
        return False
    return not wrong_changes(reviewer) and not unchecked(reviewer)


def round_passed(task, reviewer, parameters, fingerprints):
    """The same for a reviewer the task does not depend on, by its name and parameters: `fingerprints` gives each
    producer's key and the fingerprint of its work now."""
    key = f"{reviewer}-{identity_digest(reviewer, parameters)}"
    return passed(ReviewFolder(Path(settings.REVIEWS_DIR) / task.workflow_config.cache_namespace / key), fingerprints)


def producer_key(name, parameters):
    """The identity key of a producer, by its name and parameters."""
    return f"{name}-{identity_digest(name, parameters)}"


def depended(task, kind):
    """The task's dependency of that class, or of that task name: the one instance its depends_on keeps."""
    return next(t for t in task.dependent_tasks
                if (t.get_name() == kind if isinstance(kind, str) else isinstance(t, kind)))
