"""The tasks of the battle auditor, one for each battle with phases: an auditor takes the one whose `battle` is its
own."""

from story.constraints import BriefAgreed, BriefSliced
from story.reviews import ask_for_review, block_while_pending, review_context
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

    def can_check(self):
        # The producer is never COMPLETED while it acts on a round: the pages themselves hold the auditor back.
        # It runs no generator: the implementor's check records a second run that changed nothing.
        pages = self.battle_pages
        self.block_if(pages.lacks() or pages.rerun_wanted() or pages.check_lacks(),
                      f"the battle {self.battle} is not built, or does not pass the checks")
        block_while_pending(self, f"the battle {self.battle}")
        return True

    def check(self):
        context = {"instructions": self.instructions, **self.battle_context(),
                   **review_context(self, lambda p: "battle")}
        ask_for_review(self, f"the battle {self.battle}", context)
        return True
