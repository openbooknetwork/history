"""The tasks of the section reviewer, one for each section: a reviewer takes the one whose `section` is its own.
And its seat of the whole story, last in the build."""

from story import changes
from story.constraints import BriefAgreed, BriefSliced, Quiet, SelfChecked, TypesComputed
from story.reviews import SAME, depended, review_context, reviewer_passed, section_base
from story.task import StoryTask, TypesByStory
from winslow import Reviewer

from ..base import SectionTask
from ..fact_checker.tasks import CheckTexts, ReviseFacts
from ..section_writer.tasks import WriteTexts


class ReviewTexts(TypesByStory, Reviewer, SectionTask):
    """The texts of one section are read as the reader reads them. It is the second reviewer of the texts: it
    reviews them once the fact check passed the texts as they stand: a change by anyone asks the fact checker again
    first."""

    groups = "section-reviewer"
    agent_name = "section-reviewer-{section}"
    # It reviews the producer. The fact checker, a reviewer and no producer, is a plain dependency, which holds back
    # only a run: the gate waits for it.
    max_reviews = 12
    content_types = ("section-fact", "section-wording")
    dependencies = (WriteTexts, CheckTexts)
    checkability_constraints = (BriefAgreed, BriefSliced, Quiet)
    success_constraints = (TypesComputed, SelfChecked)

    def can_check(self):
        passed = reviewer_passed(depended(self, CheckTexts))
        self.block_if(not passed, f"waits for the fact check of the texts of the section {self.section} to pass")
        return True

    def agent_context(self):
        return {"instructions": self.instructions, **self.pages_context(), **review_context(self, lambda p: "texts")}


class ReviseWording(TypesByStory, Reviewer, StoryTask):
    """The wording seat of the last compartment: every sentence of a text that the editor, the reader, the story
    auditor or the fact seat changed is read as the section reviewer reads one, once the story auditor and the fact
    seat passed. It is one reviewer of every section's texts, done by the section reviewer's role, and the last
    reader of the build. A change of words alone by it is read by nobody after it."""

    groups = "section-reviewer"
    agent_name = "section-reviewer"
    # The value of the same role's task of one section: the owner confirms it.
    max_reviews = 12
    content_types = changes.TEXT_TYPES
    # The story auditor by its name: its module reads this one.
    dependencies = (WriteTexts, ReviseFacts, "AuditStory")
    checkability_constraints = (BriefAgreed, BriefSliced, Quiet)
    success_constraints = (TypesComputed, SelfChecked)

    def is_eligible(self):
        # A story built before the wall is finished, and its texts keep their plain types: a new reviewer would ask
        # for a first round of every text, and open the story again.
        return self.workflow_config.story not in changes.BEFORE_WALL

    def can_check(self):
        # The two seats run in order, the fact seat first, as the two reviewers of a section do: two fixes of two
        # authors from one version are both refused, and a refused change asks everyone.
        self.block_if(not reviewer_passed(depended(self, "audit-story")), "waits for the story audit to pass")
        self.block_if(not reviewer_passed(depended(self, ReviseFacts)), "waits for the fact seat to pass")
        return True

    def agent_context(self):
        # in its first round a section's list starts from what the section's review last stood for
        return {"instructions": self.instructions,
                **review_context(self, lambda p: p.section, lambda p: section_base(self, "review-texts", p), SAME)}
