"""The rules that more than one task of this workflow rests on. Each is read from the story's folder."""

from winslow import Constraint


class PageListsWritten(Constraint):
    def apply(self, task):
        sections = task.page_lists.incomplete
        self.reject_if(sections, f"{len(sections)} sections have no whole page list")
        return True
