"""The task of the owner of an earlier file, who answers what the producers of later files ask of it."""

from story import asks
from story.brief import Brief
from story.disk import first
from story.task import StoryTask


class AnswerAsksTask(StoryTask):
    """No ask to this role waits for an answer. The producer of a later file asks where a line of its validation
    is a fault of an earlier file (story/asks.py); the owner of that file changes it, or answers that it stands.
    The task that inherits this names the role, the validations whose asks it answers, its agent and its group.
    A task of one section, which has a `section`, answers the asks of that section's files alone. The overseer's
    context has the brief's digest under `brief`, which an answer `outline` names. For a story of the old form no
    validation gives a line, so the task passes."""

    class Meta:
        abstract = True

    role = None
    validations = ()

    def check(self):
        waiting = asks.open_to(self.story, self.role, self.validations, getattr(self, "section", None))
        if waiting:
            brief = {"brief": Brief(self.story).digest} if self.role == "overseer" else {}
            self.require_action(
                f"{len(waiting)} asks wait for an answer",
                context={"instructions": self.instructions, "asks": first(waiting), **brief},
            )
        return True
