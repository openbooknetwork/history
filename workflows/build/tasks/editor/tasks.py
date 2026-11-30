"""The tasks of the editor, who reads the whole story in order, as the reader does."""

from story.constraints import BriefAgreed, BriefSliced
from story.reviews import ask_for_review, block_while_pending, review_context, reviewer_passed
from story.task import StoryTask
from story.validators.names_check import NamesFileError, names_check
from winslow import Reviewer

from story.imagelist import standing

from ..battle_auditor.tasks import AuditBattle
from ..battle_implementor.tasks import BuildBattle
from ..fact_checker.tasks import CheckImages, CheckTexts
from ..map_auditor.tasks import AuditMaps, AuditZones
from ..overseer.tasks import PlaceImages
from ..section_reviewer.tasks import ReviewTexts
from ..section_writer.tasks import WriteTexts

# The reviewers of the sections, whose passed rounds the editor waits for. They are plain dependencies of the editor.
SECTION_REVIEWERS = (AuditZones, AuditMaps, CheckTexts, ReviewTexts, AuditBattle, CheckImages)


class EditStory(Reviewer, StoryTask):
    """The story is read across its sections, once every section's texts, battles and images passed their reviews
    and the images are placed. It is a reviewer of every section's texts and battles, beside their own reviewers: a
    fix it asks for goes through their reviews again."""

    groups = "editor"
    agent_name = "editor"
    dependencies = (WriteTexts, BuildBattle, *SECTION_REVIEWERS, PlaceImages)
    checkability_constraints = (BriefAgreed, BriefSliced)

    def reviews(self, task):
        return isinstance(task, (WriteTexts, BuildBattle))

    def can_check(self):
        # its own failures first: while a writer acts on them, the sections' reviewers show them as pending elsewhere
        block_while_pending(self, "the story")
        waiting = [t for t in self.dependent_tasks if isinstance(t, SECTION_REVIEWERS) and not reviewer_passed(t)]
        self.block_if(waiting, f"waits for {len(waiting)} reviews of the sections to pass",
                      context={"tasks": [t.identity_key for t in waiting]})
        # placed, by the placeholders that stand: generated-check is the place-images task's, which runs generators
        self.block_if(standing(self.story, self.page_lists), "the images are not placed")
        return True

    def check(self):
        # Where a name is first named turns on every section's texts: the editor's question, which no writer could
        # settle alone.
        try:
            first = [line for line in names_check(self.story.name) if " is first named in " in line]
        except (NamesFileError, FileNotFoundError) as error:
            first = [str(error)]
        label = lambda p: f"{p.section} {p.battle}" if isinstance(p, BuildBattle) else p.section  # noqa: E731
        context = {"instructions": self.instructions, "first_named": first, **review_context(self, label)}
        ask_for_review(self, "the story", context)
        return True
