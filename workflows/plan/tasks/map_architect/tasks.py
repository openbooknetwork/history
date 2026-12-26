"""The tasks of the map-architect: `!g map-architect` selects them.
"""

from story.constraints import BriefAgreed, BriefSliced, stands, validated
from story.disk import ROOT, first

from story.claims import read_from
from ...constraints import ClaimsReviewed, PageListAgreed, ThinClaimsRuled
from story.mapdesign import MapDesign, in_short
from story.names import Names
from ...storyfile import StoryFile
from story.task import StoryTask
from story.tasks.asks import AnswerAsksTask
from winslow import Producer


class DesignMap(Producer, StoryTask):
    """The map of the story is designed: `map-design.yaml` holds the box it shows, the families of colour and the
    zones each section's maps draw, read from every section's claims as they stand. A claim that comes, goes or
    says another thing asks for the design again. It is the producer of a review cycle: `check-design` holds each
    zone against the claims before a shape or a section plan is made from it, and the map architect puts its
    failures right."""

    groups = "map-architect"
    agent_name = "map-architect"
    dependencies = ("review-claims", "decide-names")
    checkability_constraints = (BriefAgreed, BriefSliced, PageListAgreed, ClaimsReviewed, ThinClaimsRuled,
                                stands("brief"), stands("claims"), stands("names"))
    success_constraints = validated("map-design")

    def can_check(self):
        said, ids = read_from(self.story, [pages.number for pages in self.page_lists.lists])
        self.block_if(Names(self.story).lacks(ids, said), "the names are not decided from the claims as they stand")
        return True

    def review_fingerprint(self):
        return MapDesign(self.story).fingerprint()

    def agent_context(self):
        # Winslow gives the failures of a review before the task's own check, so every signal names the files
        said, _ = read_from(self.story, [pages.number for pages in self.page_lists.lists])
        return {
            "instructions": self.instructions,
            "file": str(MapDesign(self.story).file.relative_to(ROOT)),
            "claims": str((self.story / ".plan" / "research").relative_to(ROOT)),
            "names": str(Names(self.story).file.relative_to(ROOT)),
            "read": said,
        }

    def check(self):
        design = MapDesign(self.story)
        said, ids = read_from(self.story, [pages.number for pages in self.page_lists.lists])
        pages = {each.number: [page.get("id") for page in each.pages] for each in self.page_lists.lists}
        lacks = design.lacks(ids, said, pages)
        if lacks:
            self.require_action(f"the map design lacks: {in_short(lacks)}", context={"lacks": first(lacks)})
        return True


class ApplyMap(StoryTask):
    """The map fields of `story.yaml` are those of the map design, which the map engine reads from there."""

    groups = "map-architect"
    agent_name = "map-architect"
    dependencies = ("review-claims", "design-map")
    checkability_constraints = (BriefAgreed, BriefSliced, PageListAgreed, ClaimsReviewed, ThinClaimsRuled,
                                stands("brief"), stands("map-design"))

    def can_check(self):
        said, ids = read_from(self.story, [pages.number for pages in self.page_lists.lists])
        pages = {each.number: [page.get("id") for page in each.pages] for each in self.page_lists.lists}
        self.block_if(MapDesign(self.story).lacks(ids, said, pages), "the map design is not whole")
        return True

    def run(self):
        StoryFile(self.story).write(MapDesign(self.story).story_fields())

    def check(self):
        return StoryFile(self.story).map_fields() == MapDesign(self.story).story_fields()


class AnswerDesignAsks(AnswerAsksTask):
    """No ask of a section coordinator on the map design waits for the map architect's answer: a zone and a page
    that do not fit, or a page with no tally."""

    groups = "map-architect"
    agent_name = "map-architect"
    role = "map-architect"
    validations = ("plan", "battle-plan")
