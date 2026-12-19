"""The tasks of the section-coordinator, one for each section: a coordinator takes the one whose `section` is
its own."""

from story.brief import section_parameters
from story.constraints import BriefAgreed, BriefSliced, stands, validated
from story.disk import ROOT, written
from story.task import StoryTask
from winslow import Parameter, Producer


class WritePageList(Producer, StoryTask):
    """The page list of one section is written: `pages.yaml` in the section's folder of the plan, from the
    section's slice of the brief as it stands. It is a producer of the editor's review cycle."""

    section = Parameter()
    groups = "section-coordinator"
    agent_name = "section-coordinator-{section}"
    checkability_constraints = (BriefAgreed, BriefSliced, stands("brief"), stands("rules"))
    success_constraints = validated("page-list")

    @classmethod
    def get_parameters(cls, workflow_config):
        return section_parameters(workflow_config)

    def review_fingerprint(self):
        return self.page_lists.of(self.section).fingerprint()

    def agent_context(self):
        return {
            "instructions": self.instructions,
            "section": self.section,
            "folder": str(self.page_lists.of(self.section).folder.relative_to(ROOT)),
            "brief": self.brief.slice_digest(self.section),
        }

    def can_check(self):
        self.block_if(not written(self.story / ".plan" / "rules.md"), ".plan/rules.md is not written")
        return True

    def check(self):
        lacks = self.page_lists.summary(self.section)
        if lacks:
            self.require_action(f"the page list of the section {self.section} lacks: {lacks}")
        return True
