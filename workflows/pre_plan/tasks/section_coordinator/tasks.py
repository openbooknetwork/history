"""The tasks of the section-coordinator, one for each section: a coordinator takes the one whose `section` is
its own."""

from story.brief import section_parameters
from story.constraints import BriefAgreed, BriefSliced
from story.disk import ROOT, written
from story.reviews import ask_for_failures, block_at_limit
from story.task import StoryTask
from winslow import Parameter, ReviewCycle, ReviewRole


class WritePageList(ReviewCycle, StoryTask):
    """The page list of one section is written: `pages.yaml` in the section's folder of the plan, from the
    section's slice of the brief as it stands. It is a producer of the editor's review cycle."""

    section = Parameter()
    groups = "section-coordinator"
    review_role = ReviewRole.PRODUCER
    review_path = "page-lists"
    checkability_constraints = (BriefAgreed, BriefSliced)

    @classmethod
    def get_parameters(cls, workflow_config):
        return section_parameters(workflow_config)

    def can_check(self):
        self.block_if(not written(self.story / ".plan" / "rules.md"), ".plan/rules.md is not written")
        block_at_limit(self, f"the page list of the section {self.section}")
        return True

    def check(self):
        pages = self.page_lists.of(self.section)
        context = {
            "instructions": self.instructions,
            "section": self.section,
            "folder": str(pages.folder.relative_to(ROOT)),
            "brief": self.brief.slice_digest(self.section),
        }
        lacks = self.page_lists.summary(self.section)
        if lacks:
            self.require_action(f"the page list of the section {self.section} lacks: {lacks}", context=context)
        ask_for_failures(self, f"the page list of the section {self.section}", context)
        return True
