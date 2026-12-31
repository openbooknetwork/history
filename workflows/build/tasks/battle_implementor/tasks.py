"""The tasks of the battle implementor, one for each battle with phases: an implementor takes the one whose
`battle` is its own."""

from story import changes
from story.constraints import BriefAgreed, BriefSliced, MarksHold
from story.disk import first, tally
from winslow import Producer

from ...constraints import PagesInOrder, ZonesStaged
from ..base import BattleTask
from ..cartographer.tasks import DrawMaps


class BuildBattle(Producer, BattleTask):
    """The phase pages of one battle are built by its generator from the battle's plan, with their texts, and the
    book's checks pass on them. Its reviewer is the battle auditor."""

    groups = "battle-implementor"
    agent_name = "battle-implementor-{section}-{battle}"
    content_types = changes.DECLARED["build-battle"]
    dependencies = DrawMaps
    # a phase page lists zones of its battle's page, which shows a zone that loses land as its stage
    checkability_constraints = (BriefAgreed, BriefSliced, PagesInOrder, ZonesStaged)
    success_constraints = MarksHold

    def can_check(self):
        # The phase pages take their numbers after the battle's page, so the section's maps stand first. A
        # dependency holds back only a run: the gate waits for them.
        self.block_if(self.maps.lacks(), f"the maps of the section {self.section} do not stand")
        self.block_if(not self.battle_pages.plan_whole(), f"the battle {self.battle} has no whole plan")
        return True

    def review_fingerprint(self):
        return self.battle_pages.fingerprint()

    def accepts_change(self, types, before, after):
        return changes.accepts(types, before, after, self.content_types)

    def agent_context(self):
        return {"instructions": self.instructions, **self.battle_context()}

    def check(self):
        # The checks run the generator, so they wait until every page stands.
        lacks = self.battle_pages.lacks() or self.battle_pages.check_lacks()
        if lacks:
            short = tally(lacks, (r"^the phase page `[^`]*`: ", ""),
                          (r"^(harita check|names-check|rules-lint|units-check): .*$", r"\1"),
                          (r"(?<=unit) `[^`]*`|(?<=generator) `[^`]*`|(?<=folder) `[^`]*`|(?<=, not):? .*$", ""))
            message = f"the battle {self.battle} lacks: {short}"
            self.require_action(message, context={"lacks": first(lacks)})
        return True
