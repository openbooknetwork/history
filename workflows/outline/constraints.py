"""The rules that more than one task of the outline rests on, and no other workflow. Each is read from the story's
folder, and none from another task. A rule only one task has is in that task's own `can_check` or `check`.

A rule rejects with its reason, and the list that holds it gives the status: blocked as a gate, failed as a
success rule. The reason is a count. The context holds the things counted, for a task that sets
`populate_missing_context`: the one that acts on them, and not each task the rule blocks.
"""

from winslow import Constraint


class ArticlesListed(Constraint):
    def apply(self, task):
        found, least = len(task.wikipedia.addresses), task.wikipedia.least
        self.reject_if(found < least, f"wikipedia.urls lists {found} articles and needs at least {least}")
        return True


class ArticlesFetched(Constraint):
    def apply(self, task):
        missing = task.wikipedia.missing
        context = {"missing": missing, "instructions": task.instructions} if task.populate_missing_context else None
        self.reject_if(missing, f"{len(missing)} articles of wikipedia.urls are not in .wikipedia/", context=context)
        return True


class ReferencesListed(Constraint):
    def apply(self, task):
        found, least = len(task.references.addresses), task.references.least
        self.reject_if(found < least, f"references.urls lists {found} sources and needs at least {least}")
        return True


class ReferencesFetched(Constraint):
    def apply(self, task):
        missing = task.references.missing
        context = {"missing": missing, "instructions": task.instructions} if task.populate_missing_context else None
        self.reject_if(missing, f"{len(missing)} sources of references.urls are not in .references/", context=context)
        return True


class SourceMapWritten(Constraint):
    def apply(self, task):
        lacks = task.source_map.summary(task.brief.sections, task.wikipedia.files + task.references.files)
        self.reject_if(lacks, f"the source map lacks: {lacks}")
        return True
