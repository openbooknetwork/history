"""The tasks of the overseer: `!g overseer` selects them. Here the overseer rules on the claims that rest on
Wikipedia alone, and answers what a coordinator asks of the brief. A person gives the ruling, or the agent that
stands in for one, and `.plan/rulings.yaml` keeps it.
"""

from story.constraints import BriefAgreed, BriefSliced, stands, validated
from story.disk import first
from story.forms.files import old_form
from story.rules.plan import wikipedia_alone
from story.task import StoryTask
from story.tasks.asks import AnswerAsksTask
from story.tasks.declined import RuleDeclinedTask

from ...constraints import ClaimsReviewed, PageListAgreed, unruled_thin


class AgreeThinClaims(StoryTask):
    """Each claim the story turns on that Wikipedia alone gives has a ruling: the story tells it, tells it with its
    doubt, or leaves it out. It is asked once every section's claims are reviewed, so one sitting rules on them all."""

    groups = "overseer"
    agent_name = "overseer"
    dependencies = "review-claims"
    checkability_constraints = (BriefAgreed, BriefSliced, PageListAgreed, ClaimsReviewed, stands("brief"),
                                stands("claims"))
    success_constraints = validated("rulings")

    def check(self):
        claims = unruled_thin(self)
        if claims:
            # every claim that Wikipedia alone gives, marked `thin` or not, as a script found them
            alone = {} if old_form(self.story) else {"wikipedia_alone": first(wikipedia_alone(self.story))}
            self.require_action(
                f"{len(claims)} claims rest on wikipedia alone and have no ruling in .plan/rulings.yaml",
                context={"instructions": self.instructions, "claims": first(claims), **alone},
            )
        return True


class AnswerBriefAsks(AnswerAsksTask):
    """No ask of a coordinator on the brief waits for the overseer's answer. A battle plan with fewer phases than
    the brief gives it is answered by a ruling, so the task holds the rulings to their form too. The brief is not
    changed here."""

    groups = "overseer"
    agent_name = "overseer"
    role = "overseer"
    validations = ("plan", "battle-plan")
    success_constraints = validated("rulings")


class RuleDeclined(RuleDeclinedTask):
    """No failure that a producer of the plan declined waits for a ruling."""

    groups = "overseer"
    agent_name = "overseer"
    # every reviewer of the plan, by name: tests/test_workflows.py holds the list to the workflow
    dependencies = ("CheckDesign", "CheckPlan", "ReviewClaims")
