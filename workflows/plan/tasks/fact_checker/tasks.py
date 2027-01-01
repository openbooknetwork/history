"""The tasks of the fact-checker. `check-plan` is one for each section: a fact-checker takes the one whose `section`
is its own. `check-design` is one for the whole story."""

from story import rules
from story.claims import read_from
from story.constraints import BriefAgreed, BriefSliced, Quiet, SectionPlanned, stands
from story.disk import ROOT, first
from story.forms.files import DESIGNED_BEFORE_REVIEW
from story.mapdesign import MapDesign
from story.reviews import review_context
from story.task import StoryTask
from winslow import Reviewer

from ...constraints import ClaimsReviewed, PageListAgreed, ThinClaimsRuled
from ..base import SectionTask
from ..battle_coordinator.tasks import WriteBattlePlan
from ..map_architect.tasks import DesignMap
from ..researcher.tasks import WriteClaims
from ..section_coordinator.tasks import WritePlan


class CheckDesign(Reviewer, StoryTask):
    """The map design is held against the claims, zone by zone: who holds which land, and from which day. It is a
    reviewer of two review cycles, so that each fault has an owner who may change the file: a fault of a zone is a
    failure for the map architect, and a fault of the claims a zone needs is a failure for that section's
    researcher. One agent reads the whole story, since the stages of a family run on from section to section."""

    groups = "fact-checker"
    agent_name = "fact-checker"
    max_reviews = 5
    # `review-claims` by its name, for ClaimsReviewed: that rule asks the claims' own review alone, so the design
    # never waits on this task
    dependencies = (DesignMap, WriteClaims, "review-claims")
    checkability_constraints = (BriefAgreed, BriefSliced, Quiet, PageListAgreed, ClaimsReviewed, ThinClaimsRuled,
                                stands("brief"), stands("claims"), stands("map-design"))

    def is_eligible(self):
        # A new reviewer has no round: it would ask for a first review of every designed story, and hold its plans.
        return self.workflow_config.story not in DESIGNED_BEFORE_REVIEW

    def can_check(self):
        # no round is written on a design whose `read` is behind the claims: the architect changes it next
        said, ids = read_from(self.story, [pages.number for pages in self.page_lists.lists])
        pages = {each.number: [page.get("id") for page in each.pages] for each in self.page_lists.lists}
        self.block_if(MapDesign(self.story).lacks(ids, said, pages), "the map design is not whole")
        return True

    def agent_context(self):
        # The file of the design in a round is `design`; a section's claims file is named by its number.
        return {"instructions": self.instructions, "story": self.story.name,
                "design": str(MapDesign(self.story).file.relative_to(ROOT)),
                "claims": str((self.story / ".plan" / "research").relative_to(ROOT)),
                **review_context(self, lambda p: getattr(p, "section", "design"))}


class CheckPlan(Reviewer, SectionTask):
    """The plan of one section and its battles' plans are checked against the sources. It is the reviewer of the
    review cycle of the section's plan: Winslow asks it for a round once every plan of the section is complete, and
    for a new one each time a plan changes."""

    groups = "fact-checker"
    agent_name = "fact-checker-{section}"
    max_reviews = 5
    dependencies = (WritePlan, WriteBattlePlan)
    checkability_constraints = (BriefAgreed, BriefSliced, Quiet, PageListAgreed, SectionPlanned, stands("brief"),
                                stands("rulings"), stands("plan"), stands("battle-plan"))

    def depends_on(self, task):
        return getattr(task, "section", None) == self.section

    def agent_context(self):
        # The file of each plan in a round is named by the identity key of the task that writes it.
        # What the validations of the section's plans note and fail nothing for: a division that a battle with a card
        # alone leaves out, a commander near a form of the names, the reconstructed moves of a phase.
        notes = [note for name in ("plan", "battle-plan") for found in rules.each(name, self.story, self.section)
                 for note in found.notes]
        return {"instructions": self.instructions, **self.files(), **({"notes": first(notes)} if notes else {}),
                **review_context(self, lambda p: getattr(p, "battle", "section"))}
