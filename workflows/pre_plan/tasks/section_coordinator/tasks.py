"""The tasks of the section-coordinator: `!g section-coordinator` selects them, one for each section. A
coordinator takes the one whose `section` is its own.

How to do the work of a task is in the markdown file of this folder that has the task's name.
"""

from story.brief import Brief
from story.constraints import BriefAgreed, BriefSliced
from story.disk import CONTENT, ROOT, written
from winslow import Parameter

from ..base import PrePlanTask


class WritePageList(PrePlanTask):
    """The page list of one section is written: `pages.yaml` in the section's folder of the plan, from the
    section's slice of the brief as it stands."""

    section = Parameter()
    groups = "section-coordinator"
    checkability_constraints = (BriefAgreed, BriefSliced)

    @classmethod
    def get_parameters(cls, workflow_config):
        """One instance for each section that has a slice of the brief."""
        return [{"section": str(entry["number"])} for entry in Brief(CONTENT / workflow_config.story).cut]

    def can_check(self):
        self.block_if(not written(self.story / ".plan" / "rules.md"), ".plan/rules.md is not written")
        return True

    def check(self):
        lacks = self.page_lists.summary(self.section)
        if lacks:
            pages = self.page_lists.of(self.section)
            self.require_action(
                f"the page list of the section {self.section} lacks: {lacks}",
                context={
                    "instructions": self.instructions,
                    "section": self.section,
                    "folder": str(pages.folder.relative_to(ROOT)) if pages else None,
                    "brief": self.brief.slice_digest(self.section),
                    "faults": self.faults.open(self.section),
                },
            )
        return True
