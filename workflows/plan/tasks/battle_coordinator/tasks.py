"""The tasks of the battle-coordinator, one for each battle with phases: a coordinator takes the one whose
`battle` is its own."""

from story.constraints import BriefAgreed, BriefSliced, MarksHold, SectionPlanned, stands, validated
from story.disk import CONTENT, ROOT, first, tally
from story.pagelists import PageLists
from story.task import StoryTask
from winslow import Parameter, Producer

from story.battleplan import BattlePlan
from story.fullplan import section_list_lacks
from story.claims import read_from
from ...constraints import PageListAgreed
from story.mapdesign import MapDesign
from ..section_coordinator.tasks import WritePlan


class WriteBattlePlan(Producer, StoryTask):
    """The plan of one battle with phases is written: `battles/<battle id>.yaml` in its section's plan, its phase
    pages in the section's `pages.yaml`, and its card. It is a producer of the review cycle of its section's plan."""

    section = Parameter()
    battle = Parameter()
    groups = "battle-coordinator"
    agent_name = "battle-coordinator-{section}-{battle}"
    dependencies = WritePlan
    checkability_constraints = (BriefAgreed, BriefSliced, PageListAgreed, SectionPlanned, stands("brief"),
                                stands("rulings"), stands("names"), stands("map-design"), stands("plan"))
    success_constraints = (validated("battle-plan"), MarksHold)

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

    def review_fingerprint(self):
        return BattlePlan(self.story, self.page_lists.of(self.section), self.battle).fingerprint()

    def agent_context(self):
        return {
            "instructions": self.instructions,
            "section": self.section,
            "battle": self.battle,
            "folder": str(self.page_lists.of(self.section).folder.relative_to(ROOT)),
        }

    def check(self):
        pages = self.page_lists.of(self.section)
        _, ids = read_from(self.story, [each.number for each in self.page_lists.lists])
        design, _ = MapDesign(self.story).read()
        list_lacks = section_list_lacks(self.page_lists, self.section)
        design = design if isinstance(design, dict) else {}
        plan = BattlePlan(self.story, pages, self.battle)
        lacks = plan.lacks(list_lacks, ids, design) + plan.lead_lacks()
        if lacks:
            short = tally(lacks, (r" `[^`]*`|(?<=the id) [0-9.]+", ""))
            message = f"the plan of the battle {self.battle} lacks: {short}"
            self.require_action(message, context={"lacks": first(lacks)})
        return True
