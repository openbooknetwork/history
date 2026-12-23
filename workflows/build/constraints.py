"""The rules that two or more tasks of the build share."""

from winslow import Constraint, ConstraintType

from story import rules
from story.disk import first


class ImagesFound(Constraint):
    """The build finds its images: the option `images` is `find`. With `later` the story is built with its
    placeholders, so a task of the images, of their index or of the main page does not belong to the run. A task
    names this rule among its `eligibility_constraints` and is then skipped."""

    def apply(self, task):
        self.reject_if(task.workflow_config.images == "later", "the images of this build are found later")
        return True


class NoLandBare(Constraint):
    """Of the task that draws a section's pages: no page of the section's plan leaves a zone's land bare, by M7 of
    the validation `plan`. In `plan` the rule read the rough shapes; once the zones are drawn it reads the
    drawings, and a page can get a line it did not have. No task of the build may change a plan, and a page drawn
    from a plan with such a line is drawn twice: so the pages wait, and the overseer runs `plan` again."""

    valid_types = ConstraintType.CHECKABILITY

    def apply(self, task):
        found = rules.run("plan", task.story, section=task.section)
        lines = [fault.line for fault in found.faults if fault.rule == "M7"]
        self.reject_if(
            lines,
            f"the plan of the section {task.section} leaves land bare, by the zones as they are drawn: "
            f"{len(lines)} line{'' if len(lines) == 1 else 's'}; `plan` runs again, then `build`",
            context={"lacks": first(lines)},
        )
        return True
