"""What the tasks of one section share."""

from story.brief import section_parameters
from story.disk import ROOT
from story.battles import BattlePages
from story.imagelist import SectionImages
from story.maps import SectionMaps
from story.pagelists import PageLists
from story.rulings import Rulings
from story.disk import CONTENT
from story.texts import SectionTexts
from story.task import StoryTask
from winslow import Parameter


class SectionTask(StoryTask):
    """A task of one section: one instance for each section that has a slice of the brief."""

    class Meta:
        abstract = True

    section = Parameter()

    @classmethod
    def get_parameters(cls, workflow_config):
        return section_parameters(workflow_config)

    def depends_on(self, task):
        # a task of the whole story is depended on by every section, a task of a section by its own section alone
        return getattr(task, "section", self.section) == self.section

    @property
    def page_list(self):
        """The section's page list."""
        return self.page_lists.of(self.section)

    @property
    def maps(self):
        """The section's maps."""
        return SectionMaps(self.story, self.page_list)

    @property
    def texts(self):
        """The section's texts."""
        return SectionTexts(self.story, self.page_list)

    @property
    def images(self):
        """The section's images."""
        return SectionImages(self.story, self.page_list)

    def pages_context(self):
        """The folders of the section a signal names in its context, each from the repository's root."""
        return {"section": self.section, "plan": str(self.page_list.folder.relative_to(ROOT)),
                "pages": str(self.maps.folder.relative_to(ROOT))}


class BattleTask(SectionTask):
    """A task of one battle with phases: one instance for each battle a page list gives phases, but a battle
    that a ruling `no-phases` leaves a card alone, which has no plan and no phase page to build."""

    class Meta:
        abstract = True

    battle = Parameter()

    @classmethod
    def get_parameters(cls, workflow_config):
        lists, ruled = PageLists(CONTENT / workflow_config.story).lists, Rulings(CONTENT / workflow_config.story)
        return [{"section": pages.number, "battle": battle["id"]} for pages in lists for battle in pages.battles
                if battle.get("phases") in (True, "true") and not ruled.no_phases(battle["id"])]

    def depends_on(self, task):
        # a task of the story or of the battle's section, and of a battle only this battle's
        return super().depends_on(task) and getattr(task, "battle", self.battle) == self.battle

    @property
    def battle_pages(self):
        """The battle's phase pages."""
        return BattlePages(self.story, self.page_list, self.battle)

    def battle_context(self):
        """What a signal of the battle names in its context, each folder from the repository's root."""
        return {**self.pages_context(), "battle": self.battle,
                "battle_plan": str(self.battle_pages.plan_file.relative_to(ROOT)),
                "phase_pages": self.battle_pages.pages()}
