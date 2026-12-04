"""The rules that tasks of more than one workflow rest on."""

from winslow import Constraint

from .claims import Claims, read_from
from .fullplan import section_plan_lacks
from .reviews import unchecked, wrong_changes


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


# How a round file is put right: Winslow parses a round again only when the stamp of the round's folder changes
# (winslow.review.files, the index of a folder), and a file written in place leaves the stamp as it was.
MOVE_IN = ("write each file anew beside the old one and `mv` it over the old one, inside the round's folder: a file "
           "changed in place is not read again")


class TypesComputed(Constraint):
    """Each change in the reviewer's last round names the types `story.fingerprint --since` computes for it, so no
    change named wrong wakes every reviewer. The context gives each wrong file with the line it should hold."""

    def apply(self, task):
        wrong = wrong_changes(task)
        if wrong:
            task.require_action(f"{len(wrong)} files of the last round name the wrong types of their change; "
                                f"{MOVE_IN}", context={"retype": wrong})
        return True


class SelfChecked(Constraint):
    """Each change of a text in the reviewer's last round is checked by the reviewer itself: the round file holds
    the lines of `story.fingerprint --since`, and each changed date, figure or name has its claim or its source in
    `fixed`. The context gives each file with what it lacks (story.reviews.unchecked)."""

    def apply(self, task):
        found = unchecked(task)
        if found:
            task.require_action(f"{len(found)} files of the last round hold an unchecked change; {MOVE_IN}",
                                context={"unchecked": found})
        return True
