"""The tasks of the fact checker, of the texts and of the images, one for each section: a fact checker takes the
ones whose `section` is its own. And its seat of the whole story, last in the build."""

from story import changes
from story.constraints import BriefAgreed, BriefSliced, Quiet, SelfChecked, TypesComputed
from story.disk import ROOT
from story.reviews import SAME, depended, review_context, reviewer_passed, section_base
from story.task import StoryTask, TypesByStory
from winslow import Reviewer

from ..base import SectionTask
from ...constraints import ImagesFound
from ..image_finder.tasks import FindImages
from ..section_writer.tasks import WriteTexts


class CheckTexts(TypesByStory, Reviewer, SectionTask):
    """The texts of one section are checked against the sources, with its cards alone and the dates of its pages.
    It is the first reviewer of the texts."""

    groups = "fact-checker"
    agent_name = "fact-checker-{section}"
    max_reviews = 12
    # A fact changed by the section's own two reviewers: a change of a later compartment does not ask it again.
    content_types = ("section-fact",)
    dependencies = WriteTexts
    checkability_constraints = (BriefAgreed, BriefSliced, Quiet)
    success_constraints = (TypesComputed, SelfChecked)

    def agent_context(self):
        return {"instructions": self.instructions, **self.pages_context(), **review_context(self, lambda p: "texts")}


class CheckImages(Reviewer, SectionTask):
    """The images of one section are checked: each caption against the Commons page the candidate came from, and
    each image against what the plan asks it to show. It is the reviewer of the images."""

    groups = "fact-checker"
    agent_name = "fact-checker-{section}"
    dependencies = FindImages
    eligibility_constraints = ImagesFound
    checkability_constraints = (BriefAgreed, BriefSliced, Quiet)
    success_constraints = TypesComputed

    def agent_context(self):
        return {"instructions": self.instructions, **self.pages_context(),
                "list": str(self.images.file.relative_to(ROOT)), **review_context(self, lambda p: "images")}


class ReviseFacts(TypesByStory, Reviewer, StoryTask):
    """The fact seat of the last compartment: every sentence of a text that the editor, the reader or the story
    auditor changed is set beside its source, once the story auditor passed. It is one reviewer of every section's
    texts, done by the fact checker's role. A fix of it asks the wording seat, and no earlier reviewer."""

    groups = "fact-checker"
    agent_name = "fact-checker"
    # The value of the same role's task of one section: the owner confirms it.
    max_reviews = 12
    content_types = ("section-fact", "story-fact", "revise-fact")
    # The story auditor by its name: its module reads this one.
    dependencies = (WriteTexts, "AuditStory")
    checkability_constraints = (BriefAgreed, BriefSliced, Quiet)
    success_constraints = (TypesComputed, SelfChecked)

    def is_eligible(self):
        # A story built before the wall is finished, and its texts keep their plain types: a new reviewer would ask
        # for a first round of every text, and open the story again.
        return self.workflow_config.story not in changes.BEFORE_WALL

    def can_check(self):
        # A dependency holds back only a run: the seat reads what the story's compartment left, so it waits for the
        # last of it. A fix of the auditor opens the audit again, and the seat waits for that too.
        self.block_if(not reviewer_passed(depended(self, "audit-story")), "waits for the story audit to pass")
        return True

    def agent_context(self):
        # in its first round a section's list starts from what the section's fact check last stood for
        return {"instructions": self.instructions,
                **review_context(self, lambda p: p.section, lambda p: section_base(self, "check-texts", p), SAME)}
