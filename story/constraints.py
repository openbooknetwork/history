"""The rules that tasks of more than one workflow rest on."""

from winslow import Constraint

from .claims import Claims, read_from
from .fullplan import section_plan_lacks
from .reviews import wrong_changes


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
    """The slices of the brief are cut from the brief as it stands. A task of one section, which has
    a `section`, rests on that section's slice alone. A task of the whole story rests on every slice."""

    def apply(self, task):
        section = getattr(task, "section", None)
        stale = task.brief.stale([section] if section else None)
        context = {"sections": stale, "instructions": task.instructions} if task.populate_missing_context else None
        self.reject_if(
            stale, f"{len(stale)} slices of the brief are not cut from the brief as it stands", context=context
        )
        return True


class SectionPlanned(Constraint):
    """The plan of the task's section is whole, apart from its battles' phase pages."""

    def apply(self, task):
        _, ids = read_from(task.story, [pages.number for pages in task.page_lists.lists])
        lacks = section_plan_lacks(task.story, task.page_lists, Claims(task.story, task.section), task.section, ids)
        self.reject_if(lacks, f"the plan of the section {task.section} is not whole")
        return True


class TypesComputed(Constraint):
    """Each change in the reviewer's last round names the types `story.fingerprint --since` computes for it, so no
    change named wrong wakes every reviewer. The context gives each wrong file with the line it should hold."""

    def apply(self, task):
        wrong = wrong_changes(task)
        if wrong:
            task.require_action(f"{len(wrong)} files of the last round name the wrong types of their change",
                                context={"retype": wrong})
        return True
