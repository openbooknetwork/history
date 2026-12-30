"""What the tools of a collection read of its reviews, with no session open: the last round of a reviewer for one
producer, found by the names Winslow gives its folders."""

from pathlib import Path

from winslow.conf import settings
from winslow.review import ReviewFolder

from story.fingerprint import of_collection
from story.reviews import producer_key
from story.tools import sessions

# `max_reviews` of every reviewer of `collection` and `briefs`. A list is read again for each change a neighbour asks
# for, and one work at its limit stops the whole collection.
LIMIT = 10


def folder(collection, workflow, reviewer, parameters=None):
    """The review folder of a reviewer in a workflow of the collection, or None where it has none here."""
    root = Path(settings.REVIEWS_DIR)
    for found in sorted(root.glob(f"{workflow}-*")) if root.is_dir() else ():
        one = found / producer_key(reviewer, parameters or {})
        if sessions.story_of(found.name) == collection and one.is_dir():
            return ReviewFolder(one)
    return None


def last(collection, workflow, reviewer, producer, parameters=None, of=None):
    """The last file of the reviewer for the producer, or None. `parameters` are the producer's, `of` the
    reviewer's."""
    found = folder(collection, workflow, reviewer, of)
    return found.last_file(producer_key(producer, parameters or {})) if found else None


def stands_for(file):
    return file.after if file.records_change else file.fingerprint


def passed(file, *work):
    """True where the file passes the work as it is now: `work` are the arguments of story.fingerprint."""
    return file is not None and not file.failures and stands_for(file) == of_collection(work)
