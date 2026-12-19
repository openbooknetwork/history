"""The tasks of the battle auditor, one for each battle with phases: an auditor takes the one whose `battle` is its
own."""

from story.constraints import BriefAgreed, BriefSliced, Quiet, TypesComputed
from story.reviews import review_context
from winslow import Reviewer

from ..base import BattleTask
from ..battle_implementor.tasks import BuildBattle


class AuditBattle(Reviewer, BattleTask):
    """The phase pages of one battle are checked against its plan, its sources and the captures. It is the reviewer
    of the battle."""

    groups = "battle-auditor"
    agent_name = "battle-auditor-{section}-{battle}"
    # The words of a phase text are the implementor's: the auditor reads what the battle claims and where it stands.
    content_types = ("fact", "geometry", "layout")
    dependencies = BuildBattle
    checkability_constraints = (BriefAgreed, BriefSliced, Quiet)
    success_constraints = TypesComputed

    def agent_context(self):
        return {"instructions": self.instructions, **self.battle_context(), **review_context(self, lambda p: "battle")}
