"""The rules that tasks of more than one workflow rest on."""

import functools

from winslow import Constraint, ConstraintType
from winslow.exceptions import ReviewCycleError
from winslow.review.state import ReviewState

from . import asks, changes, marks, reviews, rules
from .claims import Claims, read_from
from .disk import ROOT, first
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


# The seconds a producer's work stands as it is before a review of it starts.
QUIET = 300


class Quiet(Constraint):
    """Of a reviewer: each work it is asked to review has stood as it is for QUIET seconds. A reviewer that fixes
    a work changes it during its run and names the type of its change only in its round, at the end. In between
    the change has no type, and a change with no type asks every reviewer. So a review waits until the work is
    quiet, and by then the round is there and its type says who is asked. The wait only delays a review: a round
    that comes later still leaves the change untyped, as before. The age of a work is the age of its snapshot.
    The signal carries `quiet_in`, the seconds left, and the launcher does not end while a task waits so."""

    valid_types = ConstraintType.CHECKABILITY

    def apply(self, task):
        if not QUIET:
            return True
        try:
            asked = {review.producer for review in task.review_states() if review.state is ReviewState.REVIEW}
        except ReviewCycleError:
            return True
        for producer in reviews.reviewed(task):
            if producer.identity_key not in asked:
                continue
            age = changes.age(producer.review_fingerprint())
            if age is not None and 0 <= age < QUIET:
                left = int(QUIET - age) + 1
                self.reject(f"the work of {producer.get_name()} changed {int(age)} s ago: its review waits until "
                            f"it has stood for {QUIET // 60} minutes", context={"quiet_in": left})
        return True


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


class MarksHold(Constraint):
    """Of a producer that writes text a reader of the site sees: each mark of its English follows the rule
    (story.marks). It asks for action and never rejects: a rejection in a success list fails the task, and the
    launcher starts no agent for a failed task. It passes while a file is not written, which the task's own check
    says. A reviewer does not hold it: Winslow blocks a reviewer while its producer is not complete, so the reviewer
    would never be asked. Its own change is checked by `story.fingerprint --since`."""

    valid_types = ConstraintType.SUCCESS

    def apply(self, task):
        found = marks.work_faults(changes.load(task.review_fingerprint()) or {}, task.story.name)
        if found:
            task.require_action(
                f"{counted(len(found), 'mark')} of the texts {'breaks' if len(found) == 1 else 'break'} the rule",
                context={"marks": first(found), "rule": 'agents/text.md, "Marks". Where a script writes the file, '
                                                        "change the script"})
        return True


# The validations of story/rules, as constraints. A validation is one function, and the factory gives it two
# classes: `validated(name)` for the task that writes the file, and `stands(name)` for each task that reads it.
# Both ask the same function, so a file never passes for one and fails for the other. Each is locked to its list:
# a rejection in a success list fails a task, and the launcher starts no agent for a failed task; a call for
# action in a checkability list is an error of the task.

MANY = {"page-list": "the page lists", "claims": "the claims", "plan": "the plans", "battle-plan": "the battle plans",
        "overviews": "the lists of overviews", "events": "the lists of events", "draft": "the drafts",
        "brief-sources": "the lists of sources", "corrections": "the corrections"}
# What the files of a validation are counted in, by the parameter that tells them apart.
OF = {"battle": "battles", "part": "parts", "member": "stories"}
FEW = 5  # the lines a reader's signal carries of a file that does not stand


def counted(count, unit="fault"):
    return f"{count} {unit}" if count == 1 else f"{count} {unit}s"


def several(says):
    """True where a validation names its file as more than one thing: "the rulings", "the claims of the section 020"."""
    return says.split(" of ")[0].endswith("s")


def from_root(file):
    """A file as a context names it: from the root of the repository."""
    return str(file.relative_to(ROOT)) if file.is_relative_to(ROOT) else str(file)


def found_for(task, name):
    """What a validation finds for a task: for the task's own section or battle where it has one, else for each
    section, or each battle with phases, of the story."""
    per, section = rules.named(name).per, getattr(task, "section", None)
    if not set(per) - {key for key in per if getattr(task, key, None)}:
        return [rules.run(name, task.story, **{key: getattr(task, key) for key in per})]
    return rules.each(name, task.story, section)


def lacking(found, task):
    """The context of a producer whose file has lines of its own: the lines under `lacks`; under `ask` the asks
    file and each line that may be asked, with its key and the role that answers; under `answers` each answered ask
    whose line still stands."""
    own, answered = found.own, {answer["line"] for answer in found.answers}
    may = {fault.key: fault for fault in reversed(own) if fault.key and fault.ask and fault.key not in answered}
    lines = [{"line": key, "to": fault.ask, "lacks": fault.line} for key, fault in reversed(may.items())]
    file = from_root(asks.file_of(task.story, found.name, **found.params))
    return {
        "lacks": first([fault.line for fault in own]),
        **({"ask": {"file": file, "lines": first(lines)}} if lines else {}),
        **({"answers": first(list(found.answers))} if found.answers else {}),
    }


def validation_lacks(task):
    """The lines of its own that the validations of a producer's task give, for a signal that another part of the
    task raises first: the failures of a review."""
    held = task.get_success_constraints() or ()
    held = held if isinstance(held, (tuple, list)) else (held,)
    lines = [fault.line for constraint in held if isinstance(constraint, type) and issubclass(constraint, Validated)
             for found in found_for(task, constraint.validation) for fault in found.own]
    return {"lacks": first(lines)} if lines else {}


class Validated(Constraint):
    """Of the task that writes a file: the file stands, by its validation. It passes while the file is not written,
    so that the task's own check says what is not there, and for a story of the old form. Where lines are the
    producer's own it asks for action, with the lines. Where every line left waits on an ask it blocks the task,
    and names the asks file. It never rejects, so it never fails a task. `validated(name)` makes the class."""

    valid_types = ConstraintType.SUCCESS
    validation = None

    def apply(self, task):
        (found,) = found_for(task, self.validation)
        instructions = {"instructions": task.instructions} if task.instructions else {}
        if found.own:
            task.require_action(f"{found.says} {'have' if several(found.says) else 'has'} {counted(len(found.own))}",
                                context={**instructions, **lacking(found, task)})
        if found.held:
            file = from_root(asks.file_of(task.story, found.name, **found.params))
            waits = [wait for wait in found.waits if wait.get("ruling") not in asks.RERUN]
            roles = ", ".join(dict.fromkeys(wait["to"] for wait in waits))
            wait = "wait" if several(found.says) else "waits"
            if waits:
                said = f"{wait} on {counted(len(waits), 'ask')} to {roles}"
            else:
                rulings = {one["ruling"] for one in found.waits}
                again, what = ("outline", "brief") if asks.OUTLINE in rulings else ("plan", "plan")
                said = f"{wait} for `{again}` to run again: the overseer answered that the {what} must change"
            task.block(f"{found.says} {said}, in {file}", context={"asks": file, "waits": first(list(found.waits))})
        return True


class Stands(Constraint):
    """Of a task that reads a file: the file stands, by its validation. A task of one section rests on its own
    section's file, a task of the whole story on every section's. It passes while the file is not written, where
    another rule of the task says so, and for a story of the old form. The reader's signal carries the first
    lines under `lacks`, so that whoever reads why the task waits sees the fault itself. `stands(name)` makes the
    class."""

    valid_types = ConstraintType.CHECKABILITY
    validation = None

    def apply(self, task):
        found = [each for each in found_for(task, self.validation) if each.faults]
        lines = [line for each in found for line in each.lines]
        if lines:
            per = rules.named(self.validation).per
            of = next((many for key, many in OF.items() if key in per), "sections")
            says = found[0].says if len(found) == 1 else f"{MANY[self.validation]} of {len(found)} {of}"
            # the lines are another agent's to clear: the first few say what the reader waits for
            context = {"lacks": first(lines, 40 if task.populate_missing_context else FEW)}
            does = "do" if len(found) > 1 or several(says) else "does"
            self.reject(f"{says} {does} not stand: {counted(len(lines))}", context=context)
        return True


def _made(base, name, ending):
    if name not in rules.VALIDATIONS and name not in rules.COLLECTION:
        raise KeyError(f"no validation of story.rules is named {name}")
    title = "".join(part.title() for part in name.split("-"))
    return type(f"{title}{ending}", (base,), {"validation": name, "__doc__": base.__doc__, "__module__": __name__})


@functools.cache
def validated(name):
    """The success constraint of the task that writes the file of a validation: `validated("page-list")`."""
    return _made(Validated, name, "Validated")


@functools.cache
def stands(name):
    """The checkability constraint of a task that reads the file of a validation: `stands("brief")`."""
    return _made(Stands, name, "Stands")
