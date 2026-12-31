"""The rules that two or more tasks of the build share."""

from winslow import Constraint, ConstraintType

from story import rules
from story.disk import first
from story.pageorder import ListOrder
from story.stages import Stages


class ImagesFound(Constraint):
    """The build finds its images: the option `images` is `find`. With `later` the story is built with its
    placeholders, so a task of the images, of their index or of the main page does not belong to the run. A task
    names this rule among its `eligibility_constraints` and is then skipped."""

    def apply(self, task):
        self.reject_if(task.workflow_config.images == "later", "the images of this build are found later")
        return True


class PagesInOrder(Constraint):
    """Of each task that starts the work on pages: the pages of the plan, phase pages counted, are in an order the
    engine takes. It refuses the whole story for one page that steps back, once every map is drawn. A dependency
    holds back only a run, so each of these tasks names the rule itself. No task of the build may change a plan: the
    overseer runs `plan` again."""

    valid_types = ConstraintType.CHECKABILITY

    def apply(self, task):
        order = ListOrder([(pages.number, pages.pages) for pages in task.page_lists.lists])
        lines = [f"the section {step.section}: {order.line(step, ahead)}" for step, ahead in order.back()]
        self.reject_if(
            lines,
            f"{len(lines)} page{'' if len(lines) == 1 else 's'} of the plan start before the page ahead; `plan` runs "
            "again, then `build`",
            context={"lacks": first(lines)},
        )
        return True


class NoLandBare(Constraint):
    """Of the task that draws a section's pages: no page of the section's plan leaves a zone's land bare, by M7 of
    the validation `plan`. In `plan` the rule read the rough shapes; once the zones are drawn it reads the
    drawings, and a page can get a line it did not have. A zone the map design gives the page is added by
    `stage-zones`, so each line left here is one no rule can answer: a zone the design does not give the page, or
    one with a rough shape alone. No task of the build may change a plan, and a page drawn from a plan with such
    a line is drawn twice: so the pages wait, and the overseer runs `plan` again."""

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


class StagedByRule(Constraint):
    """The story's stages are made by rule: it is none of the stories built before the rule, whose stages their
    map keeper made by hand and their plans name. The task of the stages names this among its
    `eligibility_constraints` and is skipped for such a story."""

    def apply(self, task):
        self.reject_if(not Stages(task.story).ruled, "the stages of this story were made before the rule")
        return True


class ZonesStaged(Constraint):
    """Of a task that writes a page's zones: the stages stand as the plan and the outlines give them. The engine
    cuts a zone once for the whole story, so a page shows a zone that loses land as the stage of its own cut, and
    `.plan/stages.yaml` says which. A page drawn before the record stands lists the wrong id and is drawn twice.
    It holds the zones added by rule too: `.plan/zone-patches.yaml` is what the plan, the design and the drawings
    give as they stand, so a page lists no added zone the rule has since dropped. It passes for a story built
    before the rule, which has no record."""

    valid_types = ConstraintType.CHECKABILITY

    def apply(self, task):
        self.reject_if(Stages(task.story).stale(), "the stages wait for stage-zones")
        return True
