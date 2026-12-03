"""The tasks of the map keeper. Each is one for the story."""

from story import changes
from story.constraints import BriefAgreed, BriefSliced
from story.claims import read_from
from story.disk import first, tally
from story.mapdesign import MapDesign
from story.markdown import files
from story.task import StoryTask
from story.zones import Zones
from winslow import Producer

from ..overseer.tasks import ExportPlan


class DrawZones(Producer, StoryTask):
    """Every zone of the map design stands, drawn by the story's zone generator or taken from another zone, and a
    second run of the generator changes no file. It is the producer of the review cycle of the zones."""

    groups = "map-keeper"
    agent_name = "map-keeper"
    content_types = changes.DECLARED["draw-zones"]
    dependencies = ExportPlan
    checkability_constraints = (BriefAgreed, BriefSliced)

    def can_check(self):
        lists = self.page_lists.lists
        said, ids = read_from(self.story, [pages.number for pages in lists])
        pages = {each.number: [page.get("id") for page in each.pages] for each in lists}
        self.block_if(MapDesign(self.story).lacks(ids, said, pages), "the map design is not whole")
        # zones-lib reads the claim ids from research.md, which export-plan writes: a dependency holds back only a run
        current = all(f.is_file() and f.read_text() == text for f, text in files(self.story, self.page_lists).items())
        self.block_if(not current, "research.md and names.md are not exported from the plan as it stands")
        return True

    def review_fingerprint(self):
        return Zones(self.story).fingerprint()

    def accepts_change(self, types, before, after):
        return changes.accepts(types, before, after, self.content_types)

    def agent_context(self):
        return {"instructions": self.instructions}

    def check(self):
        zones = Zones(self.story)
        # The generator runs only once the files stand, and once only for the same inputs: a run of node takes
        # minutes, and a review cycle task is checked in every run batch. The engine's own check waits for the
        # pages, which it refuses a story without.
        lacks = zones.lacks() or (zones.rerun() if zones.rerun_wanted() else [])
        if lacks:
            short = tally(lacks, (r" `[^`]*`|(?<=, not) .*$", ""))
            self.require_action(f"the zones lack: {short}", context={"lacks": first(lacks)})
        return True
