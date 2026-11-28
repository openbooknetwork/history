"""The rules that tasks of more than one workflow rest on. Each is read from the story's folder, and none from
another task. A rule rejects with its reason, and the list that holds it gives the status. The reason is a count.
The context holds the things counted, for a task that sets `populate_missing_context`.
"""

from winslow import Constraint


class BriefWritten(Constraint):
    def apply(self, task):
        lacks = task.brief.summary()
        self.reject_if(lacks, f"the brief lacks: {lacks}")
        return True


class BriefAgreed(Constraint):
    def apply(self, task):
        self.reject_if(not task.rulings.agrees(task.brief.digest), "the brief as it stands is not agreed")
        return True


class BriefSliced(Constraint):
    """The slices of the brief are cut from the brief as it stands, by their hash. A task of one section, which has
    a `section`, rests on that section's slice alone. A task of the whole story rests on every slice."""

    def apply(self, task):
        section = getattr(task, "section", None)
        stale = task.brief.stale([section] if section else None)
        context = {"sections": stale, "instructions": task.instructions} if task.populate_missing_context else None
        self.reject_if(
            stale, f"{len(stale)} slices of the brief are not cut from the brief as it stands", context=context
        )
        return True
