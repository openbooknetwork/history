"""The review cycles of the workflows: the gates a producer and a reviewer of Winslow's review cycle share, and
the reading of a cycle's last round by a task outside it. The folder is Winslow's: REVIEWS_DIR, then the identity
of the workflow, then the review path of the cycle.
"""

from pathlib import Path

from winslow.conf import settings
from winslow.exceptions import ReviewCycleError
from winslow.review import read_review, round_folder, round_numbers


def ended(task, what):
    return f"{task.get_max_reviews()} reviews of {what}, and the last has failures: a person resolves them"


def block_at_limit(task, what):
    """For a producer's gate: blocked while its last review cannot be read, or has failures at the limit."""
    try:
        failures = task.get_failures()
        at_limit = task.get_current_review_count() >= task.get_max_reviews()
    except ReviewCycleError as error:
        task.block(f"the last review of {what} cannot be read: {error}")
    task.block_if(failures and at_limit, ended(task, what), context={"failures": failures})


def ask_for_failures(task, what, context):
    """For a producer's check: the action its failures in the last round ask for."""
    failures = task.get_failures()
    if failures:
        review = task.last_review()
        task.require_action(
            f"review {review.number} of {what} has {len(failures)} failures",
            context={**context, "failures": failures, "review": str(review.path)},
        )


def block_while_pending(task, what):
    """For a reviewer's gate: blocked while a producer has failures to put right. A round that cannot be read is
    for the reviewer's check to ask about."""
    try:
        pending = task.pending_failures()
        at_limit = task.get_current_review_count() >= task.get_max_reviews()
    except ReviewCycleError:
        return
    waits = f"waits for {len(pending)} producers of {what} to put their failures right"
    counts = {key: len(failures) for key, failures in pending.items()}
    task.block_if(pending, ended(task, what) if at_limit else waits, context={"pending": counts})


def round_passed(task, path, producers):
    """True when the last round of the cycle has a file for each of its `producers`, and no failure in any. A round
    that cannot be read is no passed round."""
    folder = Path(settings.REVIEWS_DIR) / task.workflow_config.cache_namespace / path
    try:
        number = max(round_numbers(folder), default=0)
        if not number:
            return False
        reviews = [read_review(file, number) for file in sorted(round_folder(folder, number).glob("*.yaml"))]
    except ReviewCycleError:
        return False
    return len(reviews) >= producers and not any(review.failures for review in reviews)
