"""The tasks of the battle auditor, one for each battle with phases: an auditor takes the one whose `battle` is its
own."""

from story.constraints import BriefAgreed, BriefSliced
from story.reviews import review_context
from winslow import Reviewer

from ..base import BattleTask
from ..battle_implementor.tasks import BuildBattle


class AuditBattle(Reviewer, BattleTask):
    """The phase pages of one battle are checked against its plan, its sources and the captures. It is the reviewer
    of the battle."""

    groups = "battle-auditor"
    agent_name = "battle-auditor-{section}-{battle}"
    dependencies = BuildBattle
    checkability_constraints = (BriefAgreed, BriefSliced)

    def agent_context(self):
        return {"instructions": self.instructions, **self.battle_context(), **review_context(self, lambda p: "battle")}
