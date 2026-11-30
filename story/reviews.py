"""The reviews of the workflows: the gates and checks that Winslow's producers and reviewers share, and the reading of
a reviewer's last round by a task that is neither. Each reviewer has its own folder: REVIEWS_DIR, then the identity
of the workflow, then the identity key of the reviewer.
"""

from pathlib import Path

from winslow.conf import settings
from winslow.exceptions import ReviewCycleError
from winslow.review import ReviewFolder
from winslow.util import identity_digest


def ended(what):
    return f"the reviews of {what} reached their limit with failures left: a person resolves them"


def block_at_limit(task, what):
    """For a producer's gate: blocked while a review of it cannot be read, or has failures at its reviewer's
    limit."""
    try:
        at_limit = task.failures_at_limit()
    except ReviewCycleError as error:
        task.block(f"a review of {what} cannot be read: {error}")
    task.block_if(at_limit, ended(what), context={"failures": at_limit})


def ask_for_failures(task, what, context):
    """For a producer's check: the action its failures ask for, by reviewer, with the file of each to set actioned."""
    failures = task.review_failures()
    if failures:
        files = {r.identity_key: str(r.pending_file(task).path) for r in task.reviewers if r.pending_file(task)}
        count = sum(len(each) for each in failures.values())
        task.require_action(
            f"the reviews of {what} have {count} failures",
            context={**context, "failures": failures, "reviews": files},
        )


def block_while_pending(task, what):
    """For a reviewer's gate: blocked while a producer has failures to put right, for it or for another reviewer.
    A round that cannot be read is for the reviewer's check to ask about."""
    try:
        pending, at_limit, elsewhere = task.pending_failures(), task.limit_reached(), task.pending_elsewhere()
    except ReviewCycleError:
        return
    counts = {key: len(failures) for key, failures in pending.items()}
    waits = f"waits for {len(pending)} producers of {what} to put their failures right"
    task.block_if(pending, ended(what) if at_limit else waits, context={"pending": counts})
    task.block_if(elsewhere, f"waits for another reviewer of {what}", context={"tasks": elsewhere})


def review_context(task, label):
    """What a reviewer's agent needs to write the next round: the folder to make, the file of each producer by
    `label(producer)`, the `seen` count to write in each file, and the folder of the last round where there is
    one."""
    folder, count = task.review_folder, task.get_current_review_count()
    seen = task.actioned_counts()
    return {
        "write": str(folder.round_path(count + 1)),
        # each file is named by the identity key of its producer
        "files": {label(p): {"file": f"{p.identity_key}.yaml", "seen": seen[p.identity_key]}
                  for p in task.reviewed_tasks},
        **({"review": str(folder.round_path(count))} if count else {}),
    }


def ask_for_review(task, what, context):
    """For a reviewer's check: the action a new round asks for, or a last round that cannot be read."""
    try:
        wanted = task.review_is_wanted()
    except ReviewCycleError as error:
        task.require_action(f"the last review of {what} cannot be read: {error}", context=context)
    if wanted:
        task.require_action(f"review {task.get_current_review_count() + 1} of {what} is wanted", context=context)


def reviewer_passed(reviewer):
    """True when the reviewer's last round passed its producers as their work stands: it has a round, no producer is
    pending with any reviewer, and no new round is wanted. A round that cannot be read is no passed round. A
    dependency holds back only a task's run, so a task with no run that waits on a review asks this in its gate."""
    try:
        return bool(reviewer.get_current_review_count()) and not reviewer.pending_failures() and not (
            reviewer.pending_elsewhere() or reviewer.review_is_wanted())
    except ReviewCycleError:
        return False


def depended(task, kind):
    """The task's dependency of that class: the one instance its depends_on keeps."""
    return next(t for t in task.dependent_tasks if isinstance(t, kind))


def round_passed(task, reviewer, parameters, producers):
    """True when the last round of the reviewer, the task of that name and parameters, has a file for each of its
    `producers` and no failure in any. A round that cannot be read is no passed round."""
    key = f"{reviewer}-{identity_digest(reviewer, parameters)}"
    folder = ReviewFolder(Path(settings.REVIEWS_DIR) / task.workflow_config.cache_namespace / key)
    try:
        number = folder.last_round
        reviews = [folder.file(path.stem, number) for path in sorted(folder.round_path(number).glob("*.yaml"))]
    except ReviewCycleError:
        return False
    return bool(number) and len(reviews) >= producers and not any(review.failures for review in reviews)
