"""The tasks of the map keeper. Each is one for the story."""

from story import changes
from story.constraints import BriefAgreed, BriefSliced, MarksHold, validated
from story.claims import read_from
from story.disk import first, tally
from story.mapdesign import MapDesign
from story.markdown import files
from story.task import StoryTask
from story.stages import StageError, Stages
from story.zones import Zones
from winslow import Constraint, Producer, transient_property

from ...constraints import PagesInOrder, StagedByRule
from ..overseer.tasks import ExportPlan


class DrawZones(Producer, StoryTask):
    """Every zone of the map design stands, drawn by the story's zone generator or taken from another zone, and a
    second run of the generator changes no file. Once every section's maps are drawn, each place the plan gives a holder
    lies in that holder's land too. It is the producer of the review cycle of the zones."""

    groups = "map-keeper"
    agent_name = "map-keeper"
    content_types = changes.DECLARED["draw-zones"]
    dependencies = ExportPlan
    checkability_constraints = (BriefAgreed, BriefSliced, PagesInOrder)
    success_constraints = (MarksHold, validated("held-places"))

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
        # minutes, and a review cycle task is checked in every run batch. The engine's own check of the story waits
        # for the pages, which it refuses a story without, so its check of the zones alone is asked last: a zone
        # the build would stop on is found here, by the one who drew it, and not by the cartographers.
        lacks = (zones.lacks() or zones.opens_atlas() or (zones.rerun() if zones.rerun_wanted() else [])
                 or zones.loads())
        if lacks:
            short = tally(lacks, (r" `[^`]*`|(?<=, not) .*$", ""))
            self.require_action(f"the zones lack: {short}", context={"lacks": first(lacks)})
        return True


class NoZoneTwice(Constraint):
    """No zone of the story is a file and a shared outline at once: the map would read the file, and the outline the
    story shares with another would never show."""

    def apply(self, task):
        twice = Zones(task.story).twice()
        self.reject_if(twice, f"{len(twice)} zones are a file and a shared outline at once: {', '.join(twice[:5])}")
        return True


class ZonesShared(Constraint):
    """No zone of the story stands beside a like zone of another story: the audit of the zones reads them as the
    maps will show them, so it waits for share-zones, which is no producer of its review."""

    def apply(self, task):
        lacks = Zones(task.story).alike()
        self.reject_if(lacks, f"{len(lacks)} zones wait for share-zones")
        return True


class ShareZones(StoryTask):
    """No zone of the story stands beside a zone of another story that covers the same land: each such pair is one
    outline of the book, `content/shared/zones/`, or is kept apart in `apart.yaml`. Winslow settles the pairs itself
    from what the engine's report measures, and an agent is asked only where that fails. It comes after the zones
    are drawn and before their audit, so the auditor reads the zones as the maps will show them."""

    groups = "map-keeper"
    agent_name = "map-keeper"
    dependencies = DrawZones
    checkability_constraints = (BriefAgreed, BriefSliced)
    success_constraints = NoZoneTwice

    def can_check(self):
        self.block_if(Zones(self.story).lacks(), "the zones do not stand")
        return True

    def agent_context(self):
        return {"instructions": self.instructions}

    @transient_property
    def pairs(self):
        """The pairs that stand and what stopped the report, read once for a pass, so the task's checks agree, and
        again after a run, so the check reads the zones as the run left them. The run reads its own fresh report."""
        return Zones(self.story).standing_pairs()

    def run(self):
        Zones(self.story).settle()

    def check(self):
        zones = Zones(self.story)
        lacks = zones.alike(self.pairs)
        if not lacks:
            return True
        failed = zones.failed()
        if not failed:
            return False  # nothing was tried on the zones as they stand: Winslow runs the task
        self.require_action(f"{len(lacks)} zones are like zones of other stories, and sharing them failed",
                            context={"lacks": first(lacks), "failed": first(failed)})
        return True


class StageZones(StoryTask):
    """Each zone that loses land page by page has its stages: an entry of `shared/zones.yaml` for each cut, and
    `.plan/stages.yaml`, which says which page shows which. The engine cuts a zone once for the whole story, so
    without them a page shows the land a zone loses later as a hole. Winslow makes them itself, by rule, from the
    plan's zone lists and the outlines: an agent is asked only where an outline cannot be read. The same run
    first writes `.plan/zone-patches.yaml`, the zones the map design gives a page and its locked plan does not
    list, since a zone a page gains can move a stage (story/zonepatches.py). It comes after
    share-zones, which can turn a zone's file into an entry, and before any page is drawn. The stages are no part
    of the fingerprint of draw-zones, so a stage that changes opens no audit of the zones."""

    groups = "map-keeper"
    agent_name = "map-keeper"
    dependencies = ShareZones
    eligibility_constraints = StagedByRule
    checkability_constraints = (BriefAgreed, BriefSliced)

    def can_check(self):
        self.block_if(Zones(self.story).lacks(), "the zones do not stand")
        return True

    def agent_context(self):
        return {"instructions": self.instructions}

    @transient_property
    def problems(self):
        """What stops the rule on the story as it stands, read once for a pass: after a run the check reads again."""
        stages = Stages(self.story)
        try:
            stages.compute()
        except StageError as error:
            return error.lines
        return []

    def run(self):
        Stages(self.story).settle()

    def check(self):
        if not Stages(self.story).stale():
            # The stages are entries of zones.yaml, each with its zone's clip: they are held as the build reads
            # them before any page is drawn on them. A block and no ask: what does not load is a zone's file or
            # its generator, which draw-zones asks its agent for with the same lines.
            unread = Zones(self.story).loads()
            self.block_if(unread, f"the zones do not load as the build reads them: {'; '.join(unread[:2])}")
            return True
        if not self.problems:
            return False  # the stages are not those of the story as it stands: Winslow runs the task
        self.require_action(f"the stages wait for {len(self.problems)} zones the rule cannot read",
                            context={"lacks": first(self.problems)})
        return True
