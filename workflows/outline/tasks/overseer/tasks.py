"""The tasks of the overseer: `!g overseer` selects them. They are the brief, and the points where the outline
waits for a ruling. A person gives it, or the agent that stands in for one, and `.plan/rulings.yaml` keeps it with
its reason.

A task without `run` asks for the action until the ruling is on the disk. `slice-brief` has a `run`: the overseer
only starts it. How to do the work of a task is in the markdown file of this folder that has the task's name.
"""

from story.constraints import BriefAgreed, BriefSliced, BriefWritten
from story.disk import written

from ...constraints import SourceMapWritten
from ..base import OutlineTask
from ..research_coordinator.tasks import WriteSourceMap


class WriteBrief(OutlineTask):
    """The brief is written: `.plan/brief.md` says what the story is and what each section tells, and
    `.plan/brief.yaml` lists the sections with what each is sized for. The two agree."""

    groups = "overseer"

    def check(self):
        lacks = self.brief.summary()
        if lacks:
            self.require_action(f"the brief lacks: {lacks}", context={"instructions": self.instructions})
        return True


class AgreeCoverage(OutlineTask):
    """Each section that rests on Wikipedia alone has a ruling that lets it go on."""

    groups = "overseer"
    dependencies = WriteSourceMap
    checkability_constraints = SourceMapWritten

    def check(self):
        sections = self.rulings.unruled(self.source_map.thin)
        if sections:
            self.require_action(
                f"{len(sections)} sections rest on wikipedia alone and have no ruling in .plan/rulings.yaml",
                context={"sections": sections, "instructions": self.instructions},
            )
        return True


class SettleBrief(OutlineTask):
    """Each point where the sources differ from the brief has a ruling: the brief changes, or it stays."""

    groups = "overseer"
    dependencies = WriteSourceMap
    checkability_constraints = SourceMapWritten

    def check(self):
        points = {point.get("id"): point for point in self.source_map.points}
        unsettled = self.rulings.unsettled(list(points))
        if unsettled:
            self.require_action(
                f"{len(unsettled)} points against the brief have no ruling in .plan/rulings.yaml",
                context={"points": [points[point] for point in unsettled], "instructions": self.instructions},
            )
        return True


class AgreeBrief(OutlineTask):
    """The brief as it stands is agreed. A change of the brief afterwards asks for the agreement again."""

    groups = "overseer"
    dependencies = (AgreeCoverage, SettleBrief)
    checkability_constraints = (BriefWritten, SourceMapWritten)

    def can_check(self):
        sections = self.rulings.unruled(self.source_map.thin)
        points = self.rulings.unsettled([point.get("id") for point in self.source_map.points])
        self.block_if(
            sections or points, f"{len(sections)} sections and {len(points)} points wait for a ruling before the brief"
        )
        return True

    def check(self):
        brief = self.brief.digest
        if not self.rulings.agrees(brief):
            self.require_action(
                "the brief as it stands is not agreed in .plan/rulings.yaml",
                context={"brief": brief, "instructions": self.instructions},
            )
        return True


class WriteRules(OutlineTask):
    """The standing rules of the story are written in `.plan/rules.md`."""

    groups = "overseer"
    dependencies = AgreeBrief
    checkability_constraints = BriefAgreed

    def check(self):
        if not written(self.story / ".plan" / "rules.md"):
            self.require_action(".plan/rules.md is not written", context={"instructions": self.instructions})
        return True


class SliceBrief(OutlineTask):
    """The agreed brief is cut into a slice for each section, in `.plan/brief/`. A change of the brief makes the
    slices stale, and the task fails until they are cut again."""

    groups = "overseer"
    dependencies = AgreeBrief
    success_constraints = BriefSliced
    runnability_constraints = BriefAgreed
    populate_missing_context = True

    def run(self):
        self.brief.write()
