"""The rules that more than one task of this workflow rests on. Each is read from the story's folder."""

from winslow import Constraint


class PageListsWritten(Constraint):
    def apply(self, task):
        sections = task.page_lists.incomplete
        context = {"sections": sections} if task.populate_missing_context else None
        self.reject_if(sections, f"{len(sections)} sections have no whole page list", context=context)
        return True
