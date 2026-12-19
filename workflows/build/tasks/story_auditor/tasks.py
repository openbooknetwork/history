"""The task of the story auditor, who reads the finished story as its reader meets it, against the sources."""

from story.constraints import BriefAgreed, BriefSliced, Quiet, SelfChecked, TypesComputed
from story.reviews import review_context, reviewer_passed
from story.task import StoryTask, TypesByStory
from winslow import Reviewer

from ..battle_implementor.tasks import BuildBattle
from ..cartographer.tasks import DrawMaps
from ..editor.tasks import SECTION_REVIEWERS, EditStory
from ..image_finder.tasks import FindImages
from ..map_keeper.tasks import DrawZones
from ..reader.tasks import ReadStory, label as page_label
from ..section_writer.tasks import WriteTexts

# The producers whose work the story turns on, each reviewed by the auditor beside its own reviewers.
PRODUCERS = (DrawZones, DrawMaps, WriteTexts, BuildBattle, FindImages)


class AuditStory(TypesByStory, Reviewer, StoryTask):
    """The story is audited as a whole, once the editor and the reader passed it: its pages, maps, battles and images
    against the sources. It is one reviewer of every producer of the story, beside their own reviewers: a fault it
    fixes itself, and a fix it asks for goes back to the producer and through that producer's reviews again."""

    groups = "story-auditor"
    agent_name = "story-auditor"
    max_reviews = 4
    # `fact` and `geometry` are the maps', battles', zones' and images'. Of a text it reads a fact changed by the
    # section's reviewers or by the story's.
    content_types = ("fact", "geometry", "section-fact", "story-fact")
    dependencies = (*PRODUCERS, *SECTION_REVIEWERS, EditStory, ReadStory)
    checkability_constraints = (BriefAgreed, BriefSliced, Quiet)
    success_constraints = (TypesComputed, SelfChecked)

    def can_check(self):
        # A dependency holds back only a run: every review of the sections, the editor's and the reader's passed the
        # work as it stands. A producer's fix opens its reviews again, and the audit waits for them before it reads the
        # fix.
        waiting = [t for t in self.dependent_tasks
                   if isinstance(t, (*SECTION_REVIEWERS, EditStory, ReadStory)) and not reviewer_passed(t)]
        self.block_if(waiting, f"waits for {len(waiting)} reviews of the story to pass",
                      context={"tasks": [t.identity_key for t in waiting]})
        return True

    def agent_context(self):
        return {"instructions": self.instructions, **review_context(self, label)}


def label(producer):
    """The name of a producer's file in the context: what it makes, then its section and battle."""
    return "zones" if isinstance(producer, DrawZones) else page_label(producer)
