"""The task of the reader, who reads the built story in order on a phone, as someone who does not know the history."""

from story.constraints import BriefAgreed, BriefSliced, Quiet, SelfChecked, TypesComputed
from story.reviews import review_context, reviewer_passed
from story.task import StoryTask
from winslow import Reviewer

from ..battle_implementor.tasks import BuildBattle
from ..cartographer.tasks import DrawMaps
from ..editor.tasks import SECTION_REVIEWERS, EditStory
from ..image_finder.tasks import FindImages
from ..section_writer.tasks import WriteTexts

# The producers of what the reader sees on a page: its text, its map, its battle's pages and its images.
PRODUCERS = (DrawMaps, WriteTexts, BuildBattle, FindImages)


class ReadStory(Reviewer, StoryTask):
    """The built story is read in order, once the editor passed it: whether it reads well as a story, page after
    page. It is one reviewer of every producer of a page, beside their own reviewers: a wording it fixes itself, and
    a fix it asks for goes back to the producer and through that producer's reviews again."""

    groups = "reader"
    agent_name = "reader"
    max_reviews = 4
    # A spoiler or a jump lies in the words as much as in the facts, so a change of either asks for a new read: of
    # a map, a battle or an image. It names no type of a text, so no reviewer's fix of a text asks it again.
    content_types = ("fact", "wording")
    dependencies = (*PRODUCERS, *SECTION_REVIEWERS, EditStory)
    checkability_constraints = (BriefAgreed, BriefSliced, Quiet)
    success_constraints = (TypesComputed, SelfChecked)

    def can_check(self):
        # The reader reads the story as its reviews of the sections and the editor's passed it. A producer's fix
        # opens its reviews again, and the read waits for them before it reads the fix.
        waiting = [t for t in self.dependent_tasks
                   if isinstance(t, (*SECTION_REVIEWERS, EditStory)) and not reviewer_passed(t)]
        self.block_if(waiting, f"waits for {len(waiting)} reviews of the story to pass",
                      context={"tasks": [t.identity_key for t in waiting]})
        return True

    def agent_context(self):
        return {"instructions": self.instructions, **review_context(self, label)}


def label(producer):
    """The name of a producer's file in the context: what it makes, then its section and battle."""
    kind = {DrawMaps: "maps", WriteTexts: "texts", BuildBattle: "battle", FindImages: "images"}[type(producer)]
    battle = f" {producer.battle}" if isinstance(producer, BuildBattle) else ""
    return f"{kind} {producer.section}{battle}"
