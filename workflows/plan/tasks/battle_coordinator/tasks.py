"""The tasks of the battle-coordinator, one for each battle with phases: a coordinator takes the one whose
`battle` is its own."""

from story.constraints import BriefAgreed, BriefSliced
from story.disk import CONTENT, ROOT, first, tally
from story.pagelists import PageLists
from story.reviews import ask_for_failures, block_at_limit
from story.task import StoryTask
from winslow import Parameter, ReviewRole

from ...battleplan import BattlePlan
from ...fullplan import section_list_lacks
from ...claims import read_from
from ...constraints import PageListAgreed, SectionPlanned
from ...mapdesign import MapDesign
from ..base import PlanReviews
from ..section_coordinator.tasks import WritePlan


class WriteBattlePlan(PlanReviews, StoryTask):
    """The plan of one battle with phases is written: `battles/<battle id>.yaml` in its section's plan, its phase
    pages in the section's `pages.yaml`, and its card. It is a producer of the review cycle of its section's plan."""

    section = Parameter()
    battle = Parameter()
    groups = "battle-coordinator"
    review_role = ReviewRole.PRODUCER
    dependencies = WritePlan
    checkability_constraints = (BriefAgreed, BriefSliced, PageListAgreed, SectionPlanned)

    @classmethod
    def get_parameters(cls, workflow_config):
        """One instance for each battle a page list gives phases."""
        lists = PageLists(CONTENT / workflow_config.story).lists
        return [
            {"section": pages.number, "battle": battle["id"]}
            for pages in lists
            for battle in pages.battles
            if battle.get("phases") in (True, "true")
        ]

    def depends_on(self, task):
        return getattr(task, "section", None) == self.section

    def can_check(self):
        block_at_limit(self, f"the plan of the battle {self.battle}")
        return True

    def check(self):
        pages = self.page_lists.of(self.section)
        context = {
            "instructions": self.instructions,
            "section": self.section,
            "battle": self.battle,
            "folder": str(pages.folder.relative_to(ROOT)),
        }
        _, ids = read_from(self.story, [each.number for each in self.page_lists.lists])
        design, _ = MapDesign(self.story).read()
        list_lacks = section_list_lacks(self.page_lists, self.section)
        design = design if isinstance(design, dict) else {}
        lacks = BattlePlan(self.story, pages, self.battle).lacks(list_lacks, ids, design)
        if lacks:
            short = tally(lacks, (r" `[^`]*`|(?<=the id) [0-9.]+", ""))
            message = f"the plan of the battle {self.battle} lacks: {short}"
            self.require_action(message, context={**context, "lacks": first(lacks)})
        ask_for_failures(self, f"the plan of the battle {self.battle}", context)
        return True
