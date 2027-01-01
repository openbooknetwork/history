"""The tasks of the editor, who reads the whole story in order, as the reader does."""

from story.constraints import BriefAgreed, BriefSliced, Quiet, SelfChecked, TypesComputed, stands
from story.reviews import review_context, reviewer_passed
from story.task import StoryTask, TypesByStory
from story.validators.names_check import NamesFileError, first_named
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


class EditStory(TypesByStory, Reviewer, StoryTask):
    """The story is read across its sections, once every section's texts, battles and images passed their reviews
    and the images are placed. It is a reviewer of every section's texts and battles, beside their own reviewers: a
    fix it asks for goes through their reviews again."""

    groups = "editor"
    agent_name = "editor"
    max_reviews = 8
    # `fact` is a battle's. Of a text it reads a fact changed by the section's reviewers or by the story's.
    content_types = ("fact", "section-fact", "story-fact")
    dependencies = (WriteTexts, BuildBattle, *SECTION_REVIEWERS, PlaceImages)
    # named here too: the editor waits for passed audits, and a passed audit does not wait for draw-zones
    checkability_constraints = (BriefAgreed, BriefSliced, Quiet, stands("held-places"))
    success_constraints = (TypesComputed, SelfChecked)

    def can_check(self):
        waiting = [t for t in self.dependent_tasks if isinstance(t, SECTION_REVIEWERS) and not reviewer_passed(t)]
        self.block_if(waiting, f"waits for {len(waiting)} reviews of the sections to pass",
                      context={"tasks": [t.identity_key for t in waiting]})
        # placed: each placeholder that stands has an entry in the story's image index. A build that finds its
        # images later places none, and its placeholders stand.
        placed = self.workflow_config.images == "later" or not standing(self.story, self.page_lists)
        self.block_if(not placed, "the images are not placed")
        return True

    def agent_context(self):
        # A name the texts name in an earlier section than its row's may stand there with no introduction: the
        # editor's question, which no writer could settle alone.
        try:
            first = first_named(self.story.name)
        except (NamesFileError, FileNotFoundError) as error:
            first = [str(error)]
        label = lambda p: f"{p.section} {p.battle}" if isinstance(p, BuildBattle) else p.section  # noqa: E731
        return {"instructions": self.instructions, "first_named": first, **review_context(self, label)}
