"""The rules that more than one task of this workflow rests on. Each is read from the story's folder."""

from winslow import Constraint

from story.reviews import producer_key, round_passed

from story.claims import Claims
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
    """Every section's claims are whole, and their last review passed. The review is asked first, since it costs
    nothing and the claims check reads every source a claim quotes."""

    def apply(self, task):
        waiting = []
        for pages in task.page_lists.lists:
            claims, ids = Claims(task.story, pages.number), [p.get("id") for p in pages.pages if "phase_of" not in p]
            work = {producer_key("write-claims", {"section": pages.number}): claims.fingerprint()}
            if not round_passed(task, "review-claims", {"section": pages.number}, work) or claims.lacks(ids):
                waiting.append(pages.number)
        self.reject_if(waiting, f"the claims of {len(waiting)} sections are not whole with a passed review")
        return True


class ThinClaimsRuled(Constraint):
    """Each claim that rests on wikipedia alone and that the story turns on has a ruling."""

    def apply(self, task):
        waiting = unruled_thin(task)
        self.reject_if(waiting, f"{len(waiting)} claims that rest on wikipedia alone wait for a ruling")
        return True
