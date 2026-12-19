"""The rules that more than one task of the outline rests on, and no other workflow."""

from winslow import Constraint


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
