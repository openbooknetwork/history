"""The rules the tasks of a build share, each one fact read from the story's log."""

import storylog
from winslow import Constraint, ConstraintType

from roles import log, story_dir


class OnLog(Constraint):
    """The story is on the log: it has the folder .plan/log (agents/log.md)."""

    valid_types = ConstraintType.CHECKABILITY

    def apply(self, task):
        return storylog.on_log(story_dir(self.workflow_config))


class Ended(Constraint):
    """The log holds the end of the task's job."""

    valid_types = ConstraintType.SUCCESS

    def apply(self, task):
        return storylog.ended(log(self.workflow_config), self.workflow_config.section, task.role, task.job, task.battle, task.page)


class NotBlocked(Constraint):
    """The role's line for the section does not say blocked."""

    valid_types = ConstraintType.SUCCESS

    def apply(self, task):
        return not storylog.line(log(self.workflow_config), task.role, self.workflow_config.section).startswith("blocked")


class NoOpenAsks(Constraint):
    """The role has no open asks in the section."""

    valid_types = ConstraintType.SUCCESS

    def apply(self, task):
        return not storylog.to_fix(log(self.workflow_config), task.role, self.workflow_config.section)


class NothingToLookAt(Constraint):
    """Nobody changed a file the role has the last word on since its last run, and none of its asks is answered."""

    valid_types = ConstraintType.SUCCESS

    def apply(self, task):
        changed, answered = storylog.to_recheck(log(self.workflow_config), task.role, self.workflow_config.section)
        return not changed and not answered
