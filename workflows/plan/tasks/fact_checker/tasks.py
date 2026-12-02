"""The tasks of the fact-checker, one for each section: a fact-checker takes the one whose `section` is its own."""

from story.constraints import BriefAgreed, BriefSliced, SectionPlanned
from story.reviews import review_context
from winslow import Reviewer

from ...constraints import PageListAgreed
from ..base import SectionTask
from ..battle_coordinator.tasks import WriteBattlePlan
from ..section_coordinator.tasks import WritePlan


class CheckPlan(Reviewer, SectionTask):
    """The plan of one section and its battles' plans are checked against the sources. It is the reviewer of the
    review cycle of the section's plan: Winslow asks it for a round once every plan of the section is complete, and
    for a new one each time a plan changes."""

    groups = "fact-checker"
    agent_name = "fact-checker-{section}"
    max_reviews = 5
    dependencies = (WritePlan, WriteBattlePlan)
    checkability_constraints = (BriefAgreed, BriefSliced, PageListAgreed, SectionPlanned)

    def depends_on(self, task):
        return getattr(task, "section", None) == self.section

    def agent_context(self):
        # The file of each plan in a round is named by the identity key of the task that writes it.
        return {"instructions": self.instructions, **self.files(),
                **review_context(self, lambda p: getattr(p, "battle", "section"))}
