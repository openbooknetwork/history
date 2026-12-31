"""The tasks of the overseer: `!g overseer` selects them. Here the overseer agrees the page lists, and answers
what a section coordinator asks of the brief. A person gives the ruling, or the agent that stands in for one, and
`.plan/rulings.yaml` keeps it.
"""

from story.constraints import BriefAgreed, BriefSliced, stands, validated
from story.reviews import depended, reviewer_passed
from story.tasks.asks import AnswerAsksTask
from story.tasks.declined import RuleDeclinedTask

from ...constraints import PageListsWritten
from story.task import StoryTask
from ..editor.tasks import ReviewPageLists


class AgreePageLists(StoryTask):
    """The page lists as they stand are agreed. A change of a list afterwards asks for the agreement again."""

    groups = "overseer"
    agent_name = "overseer"
    dependencies = ReviewPageLists
    checkability_constraints = (BriefAgreed, BriefSliced, PageListsWritten, stands("brief"), stands("page-list"))
    success_constraints = validated("rulings")

    def can_check(self):
        passed = reviewer_passed(depended(self, ReviewPageLists))
        self.block_if(not passed, "the last review of the page lists has not passed")
        self.block_if(self.page_lists.across(), "faults from one section to another remain")
        return True

    def check(self):
        value = self.page_lists.digest
        if not self.page_lists.agreed(self.rulings):
            counts = [
                {
                    "section": pages.number,
                    "pages": len(pages.pages),
                    "phase-pages": sum(battle.get("phase_pages") or 0 for battle in pages.phased),
                    "expected": pages.expected,
                }
                for pages in self.page_lists.lists
            ]
            self.require_action(
                "the page lists as they stand are not agreed in .plan/rulings.yaml",
                context={"instructions": self.instructions, "page-lists": value, "counts": counts},
            )
        return True


class AnswerBriefAsks(AnswerAsksTask):
    """No ask of a section coordinator on the brief waits for the overseer's answer. The brief is not changed here:
    the overseer answers that it stands, or that the outline must run again."""

    groups = "overseer"
    agent_name = "overseer"
    role = "overseer"
    validations = ("page-list",)


class RuleDeclined(RuleDeclinedTask):
    """No failure that a section coordinator declined waits for a ruling."""

    groups = "overseer"
    agent_name = "overseer"
    # every reviewer of the pre-plan, by name: tests/test_workflows.py holds the list to the workflow
    dependencies = ("ReviewPageLists",)
