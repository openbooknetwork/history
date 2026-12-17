"""The tasks of the overseer: `!g overseer` selects them. Here the overseer rules on the claims that rest on
Wikipedia alone. A person gives the ruling, or the agent that stands in for one, and `.plan/rulings.yaml` keeps it.
"""

from story.constraints import BriefAgreed, BriefSliced
from story.disk import first
from story.task import StoryTask

from ...constraints import ClaimsReviewed, PageListAgreed, unruled_thin


class AgreeThinClaims(StoryTask):
    """Each claim the story turns on that Wikipedia alone gives has a ruling: the story tells it, tells it with its
    doubt, or leaves it out. It is asked once every section's claims are reviewed, so one sitting rules on them all."""

    groups = "overseer"
    agent_name = "overseer"
    dependencies = "review-claims"
    checkability_constraints = (BriefAgreed, BriefSliced, PageListAgreed, ClaimsReviewed)

    def check(self):
        claims = unruled_thin(self)
        if claims:
            self.require_action(
                f"{len(claims)} claims rest on wikipedia alone and have no ruling in .plan/rulings.yaml",
                context={"instructions": self.instructions, "claims": first(claims)},
            )
        return True
