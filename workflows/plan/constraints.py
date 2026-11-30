"""The rules that more than one task of this workflow rests on. Each is read from the story's folder."""

from winslow import Constraint

from story.reviews import round_passed

from story.claims import Claims, read_from
from .fullplan import section_plan_lacks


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
            if not round_passed(task, "review-claims", {"section": pages.number}, 1) or claims.lacks(ids):
                waiting.append(pages.number)
        self.reject_if(waiting, f"the claims of {len(waiting)} sections are not whole with a passed review")
        return True


class SectionPlanned(Constraint):
    """The plan of the task's section is whole, apart from its battles' phase pages."""

    def apply(self, task):
        _, ids = read_from(task.story, [pages.number for pages in task.page_lists.lists])
        lacks = section_plan_lacks(task.story, task.page_lists, Claims(task.story, task.section), task.section, ids)
        self.reject_if(lacks, f"the plan of the section {task.section} is not whole")
        return True
