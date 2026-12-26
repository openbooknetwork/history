"""The rules that more than one task of this workflow rests on. Each is read from the story's folder."""

from winslow import Constraint

from story.reviews import reviewer_passed

from story.claims import Claims
from story.forms.files import DESIGNED_BEFORE_REVIEW
from story.rulings import Rulings


def unruled_thin(task):
    """The claims of every section that are marked `thin` and have no ruling."""
    ruled = Rulings(task.story).thin_ruled()
    return [claim for pages in task.page_lists.lists for claim in Claims(task.story, pages.number).thin
            if claim["claim"] not in ruled]


class PageListAgreed(Constraint):
    """The page lists as they stand are the agreed ones, built from the slices of the brief as they are cut now. A
    task of one section rests on its own list, a task of the whole story on every list."""

    def apply(self, task):
        lists, section = task.page_lists, getattr(task, "section", None)
        self.reject_if(not lists.agreed(task.rulings), "the page lists as they stand are not agreed")
        own = [pages for pages in lists.lists if section in (None, pages.number)]
        stale = [pages.number for pages in own if pages.built_from != task.brief.slice_digest(pages.number)]
        self.reject_if(stale, f"{len(stale)} page lists are not built from the slice of the brief as it is now")
        return True


class ClaimsReviewed(Constraint):
    """Every section's claims are whole, and their review passed. Winslow's state of the review says so, asked of
    the task's own `review-claims` dependencies: a round file compared here by its fingerprint misses a review that
    stands through the reviewer's own change. So each task that holds this rule names `review-claims` in its
    dependencies, and a section with no such dependency waits. The review is asked first, since it costs nothing
    and the claims check reads every source a claim quotes."""

    def apply(self, task):
        reviewers = {t.section: t for t in task.dependent_tasks if t.get_name() == "review-claims"}
        waiting = []
        for pages in task.page_lists.lists:
            reviewer, ids = reviewers.get(pages.number), [p.get("id") for p in pages.pages if "phase_of" not in p]
            if reviewer is None or not reviewer_passed(reviewer) or Claims(task.story, pages.number).lacks(ids):
                waiting.append(pages.number)
        self.reject_if(waiting, f"the claims of {len(waiting)} sections are not whole with a passed review")
        return True


class ThinClaimsRuled(Constraint):
    """Each claim that rests on wikipedia alone and that the story turns on has a ruling."""

    def apply(self, task):
        waiting = unruled_thin(task)
        self.reject_if(waiting, f"{len(waiting)} claims that rest on wikipedia alone wait for a ruling")
        return True


class DesignReviewed(Constraint):
    """The map design as it stands passed its review against the claims, and so did the claims it was held
    against. Winslow's state of the review says so, asked of the task's own `check-design` dependency, as
    ClaimsReviewed asks `review-claims`: so each task that holds this rule names `check-design` in its dependencies,
    and holds the rule last, so that it speaks only where no earlier rule does. There is one design and nothing to
    count, so the reason is plain. It passes for a story of DESIGNED_BEFORE_REVIEW, which has no such review."""

    def apply(self, task):
        if task.story.name in DESIGNED_BEFORE_REVIEW:
            return True
        reviewer = next((t for t in task.dependent_tasks if t.get_name() == "check-design"), None)
        self.reject_if(reviewer is None or not reviewer_passed(reviewer), "the map design has no passed review")
        return True
