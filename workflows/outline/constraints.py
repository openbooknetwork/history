"""The rules that more than one task of the outline rests on, and no other workflow."""

from winslow import Constraint

from story.articles import Articles
from story.forms.files import articles_reviewed
from story.reviews import last_file, reviewed, reviewer_passed


class ArticlesListed(Constraint):
    def apply(self, task):
        found, least = len(task.wikipedia.addresses), task.wikipedia.least
        self.reject_if(found < least, f"wikipedia.urls lists {found} articles and needs at least {least}")
        return True


def refused(task, sources, what):
    """Blocks the task that fetched where every address left without a file is one its own fetch could not get: a
    task that fails is run again in every round of the launcher, and a page that is gone or behind a bot check is
    there no sooner. The message names each address and why, and the launcher prints it as it ends. An address
    not tried yet, or a page saved by hand since, fails the task as before, so the next run fetches it."""
    missing, failed = sources.missing, sources.refused
    if missing and set(missing) <= set(failed):
        said = "; ".join(f"{address}: {failed[address]}" for address in missing)
        what = what if len(missing) == 1 else what + "s"
        task.block(
            f"{len(missing)} {what} of {sources.name} could not be fetched: {said}",
            context={"missing": missing, "failed": failed, "instructions": task.instructions},
        )


class ArticlesFetched(Constraint):
    def apply(self, task):
        refused(task, task.wikipedia, "article")
        missing = task.wikipedia.missing
        context = {"missing": missing, "instructions": task.instructions} if task.populate_missing_context else None
        self.reject_if(missing, f"{len(missing)} articles of wikipedia.urls are not in .wikipedia/", context=context)
        # a story with no review of its list keeps the files it has: nobody is there to answer for one
        left = task.wikipedia.left_over if articles_reviewed(task.story) else []
        context = {"left_over": left, "instructions": task.instructions} if task.populate_missing_context else None
        self.reject_if(left, f"{len(left)} files of .wikipedia/ are of no line of wikipedia.urls", context=context)
        return True


def round_agrees(reviewer):
    """True where the last round of `review-articles` is the round of the answers as they stand
    (story.articles.Articles.agrees). The reviewer's own check and the gate of the list's readers ask here."""
    return all(Articles(reviewer.story).agrees(last_file(reviewer, producer)) for producer in reviewed(reviewer))


class ArticlesReviewed(Constraint):
    """The list of articles as it stands passed its review: Winslow's state of the review says so, asked of the
    task's own `review-articles` dependency, and the round is the one the answers make. So each task that holds
    this rule names `review-articles` in its dependencies, and holds the rule last, so that it speaks only where no
    earlier rule does. It passes for a story of LISTED_BEFORE_REVIEW, which has no such review."""

    def apply(self, task):
        if not articles_reviewed(task.story):
            return True
        reviewer = next((t for t in task.dependent_tasks if t.get_name() == "review-articles"), None)
        passed = reviewer is not None and reviewer_passed(reviewer) and round_agrees(reviewer)
        self.reject_if(not passed, "the list of articles has no passed review")
        return True


class ReferencesListed(Constraint):
    def apply(self, task):
        found, least = len(task.references.addresses), task.references.least
        self.reject_if(found < least, f"references.urls lists {found} sources and needs at least {least}")
        return True


class ReferencesFetched(Constraint):
    def apply(self, task):
        refused(task, task.references, "source")
        missing = task.references.missing
        context = {"missing": missing, "instructions": task.instructions} if task.populate_missing_context else None
        self.reject_if(missing, f"{len(missing)} sources of references.urls are not in .references/", context=context)
        return True


class SourceMapWritten(Constraint):
    def apply(self, task):
        lacks = task.source_map.summary(task.brief.sections, task.wikipedia.files + task.references.files)
        self.reject_if(lacks, f"the source map lacks: {lacks}")
        return True
