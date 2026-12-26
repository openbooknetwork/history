"""The failures of a review that a producer declined: it left its work as it is, answered with a `reply` and set
`actioned`. Winslow then waits for a person, and in a run with no person nothing moves. The task `rule-declined`
(story.tasks.declined) asks the overseer for a ruling on each, and the tool story.tools.rule_declined writes it into
the review file. This module finds those files and reads the rulings in them.

A ruling is kept in the failure itself, since the review file is what Winslow reads: `ruling: uphold` on a failure
that stands, or `waits: plan` or `waits: person` on one that nobody can rule on yet, each with its `reason`. A
dropped failure leaves `failures` for the list `ruled` of the same file.
"""

import os
import time
from dataclasses import dataclass

from winslow import Reviewer
from winslow.model import ReviewPair
from winslow.review import ReviewState, review_states

from .reviews import reviewed

# The characters of a failure's `says` and `reply` that a signal carries: a signal holds 32 KB, and the overseer
# reads the file itself, by its path.
SHOWN = 200
# The most failures one signal lists, over all files.
MOST = 40
# What a wait names: the plan must change in its own workflow first, or a person must decide.
WAITS = {"plan": "the plan", "person": "a person"}
# The keys the tool writes into a failure. Every other key is the reviewer's or the producer's.
RULED = ("ruling", "waits", "reason")


def short(value):
    """A text cut to SHOWN characters. Any other value as it is."""
    return value[:SHOWN] if isinstance(value, str) else value


def ruled(failure):
    """True for a failure that carries a ruling of the overseer, a wait among them."""
    return "ruling" in failure or "waits" in failure


@dataclass(frozen=True)
class Declined:
    """One pair of a producer and a reviewer that waits for a ruling, as Winslow read it."""

    pair: ReviewPair

    @property
    def unread(self):
        """Why Winslow could not read the pair, or None. Such a pair is never "nothing declined"."""
        return self.pair.error

    @property
    def failures(self):
        return () if self.unread else self.pair.failures

    @property
    def open(self):
        """The failures with no ruling: the overseer's to rule on."""
        return [failure for failure in self.failures if not ruled(failure)]

    @property
    def waiting(self):
        """The failures a ruling left to wait."""
        return [failure for failure in self.failures if "waits" in failure]

    @property
    def again(self):
        """The failures of a file whose every failure was upheld, and whose producer declined them a second time. A
        second ruling by the overseer would start a loop, so these are a person's."""
        return [] if self.open or self.waiting else list(self.failures)

    @property
    def age(self):
        """The seconds since the file was last written, or None where it cannot be asked."""
        try:
            return time.time() - os.stat(self.pair.path).st_mtime
        except (OSError, TypeError):
            return None

    def entry(self, room=MOST):
        """The pair as a signal's context gives it: who, the file, and at most `room` failures. Each failure has
        its index in the file, which the tool takes, the keys the reviewer gave it, and the start of `says` and
        `reply`."""
        pair, failures = self.pair, self.failures
        listed = [{"index": at, **{key: short(value) for key, value in failure.items()}}
                  for at, failure in enumerate(failures[:room])]
        more = [f"and {len(failures) - room} more"] if len(failures) > room else []
        return {"reviewer": pair.reviewer, "producer": pair.producer, "file": pair.path, "used": pair.used,
                "limit": pair.limit, "failures": listed + more}


def declined(task):
    """Each pair of the workflow whose producer declined failures that stand, and each pair Winslow could not read.
    `task` depends on the reviewers of its workflow: a task has no other way to reach them. A pair at its limit is
    left out: it is a person's, as point 6 of `agents/making.md` says."""
    reviewers = [dep for dep in task.dependent_tasks if isinstance(dep, Reviewer)]
    producers = list(dict.fromkeys(producer for reviewer in reviewers for producer in reviewed(reviewer)))
    # the value: Winslow gives a pair's state as text, and an enum member would match no pair
    pairs = review_states(producers, states={ReviewState.DECLINED.value})
    return [Declined(pair) for pair in pairs if pair.error or pair.actioned]


def listed(found):
    """The context entries of the pairs, with at most MOST failures over all of them."""
    room, entries = MOST, []
    for at, one in enumerate(found):
        if room <= 0:
            entries.append(f"and {len(found) - at} more files")
            break
        entries.append(one.entry(room))
        room -= len(one.failures)
    return entries
