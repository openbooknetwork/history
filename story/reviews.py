"""The reviews of the workflows. Winslow's Producer and Reviewer mixins set the statuses of a review task from its
reviewer's files, and each producer gives the fingerprint of its work. This module builds those fingerprints, the
context a reviewer's agent writes a round with, and the reading of a reviewer's last round by a task that is not
its producer. Each reviewer has its own folder: REVIEWS_DIR, then the identity of the workflow, then the identity key
of the reviewer.
"""

import hashlib
import json
from pathlib import Path

from winslow import Producer, fingerprint
from winslow.conf import settings
from winslow.exceptions import ReviewCycleError
from winslow.review import ReviewFolder
from winslow.util import identity_digest


def digest(parts=(), paths=()):
    """A fingerprint of a producer's work: the canonical JSON of the parts it owns in a file it shares with other
    producers, then the content of the files and folders that are its own alone."""
    text = json.dumps(parts, sort_keys=True, ensure_ascii=False, default=str)
    files = fingerprint(*paths) if paths else ""
    return hashlib.sha256(f"{text}\n{files}".encode()).hexdigest()


def reviewed(reviewer):
    """The producers the reviewer reviews."""
    return [task for task in reviewer.dependent_tasks if isinstance(task, Producer) and reviewer.should_review(task)]


def review_context(reviewer, label):
    """What a reviewer's agent needs to write the next round: the folder to make, and for each producer, by
    `label(producer)`, the name of its file and the fingerprint to write in it, read now, when the review starts. The
    folder of the last round where there is one."""
    folder = reviewer.review_folder
    count, fingerprints = folder.last_round, reviewer.get_fingerprints()
    return {
        "write": str(folder.round_path(count + 1)),
        # each file is named by the identity key of its producer
        "files": {label(p): {"file": f"{p.identity_key}.yaml", "fingerprint": fingerprints[p.identity_key]}
                  for p in reviewed(reviewer)},
        **({"review": str(folder.round_path(count))} if count else {}),
    }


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
    """True when the reviewer's last round passed each producer it reviews, as the work stands now. A dependency
    holds back only a task's run, so a task that waits on a review asks this in its gate."""
    return passed(reviewer.review_folder, {p.identity_key: p.review_fingerprint() for p in reviewed(reviewer)})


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
    return next(t for t in task.dependent_tasks if (t.get_name() == kind if isinstance(kind, str) else isinstance(t, kind)))
