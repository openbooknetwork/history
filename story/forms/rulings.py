"""The form of `.plan/rulings.yaml`: what the overseer ruled, each ruling with its reason.

    coverage:
      - { section: "060", reason: The trial record is the source here. }
    against-the-brief:
      - { point: 010-bauge, ruling: change-brief, reason: ... }      # or keep-brief
    thin-claims:
      - { claim: "060.4", ruling: doubt, reason: ... }               # tell, doubt or drop
    battles:
      - { battle: krbava-field-1493, ruling: keep-phases, reason: ... }
      - { battle: lys-1918, ruling: fewer-phases, pages: 1, reason: ... }
      - { battle: rawa-1914, ruling: no-phases, reason: ... }        # a card alone: no plan and no phase page
    brief: { agreed: 3f9a1c... }
    page-lists: { agreed: 7c1e02... }

An entry that does not count, for a missing reason or a ruling not of its list, is a fault here (O25), where
story.rulings passes it over.
"""

from typing import ClassVar

from pydantic import ConfigDict, Field, ValidationInfo, model_validator

from story.forms.base import BattleId, ClaimId, Entries, Form, Number, Slug, Text, Whole, one_of, sink_of

RULES = {"ruling": "O25", "reason": "O25", "pages": "O25"}


class CoverageRuling(Form):
    entry: ClassVar[str] = "the section {} of `coverage`"
    key: ClassVar[str] = "section"
    rule_of: ClassVar[dict] = RULES

    section: Number
    reason: Text


class PointRuling(Form):
    entry: ClassVar[str] = "the point `{}`"
    key: ClassVar[str] = "point"
    rule_of: ClassVar[dict] = RULES

    point: Slug
    ruling: one_of("change-brief", "keep-brief")
    reason: Text


class ClaimRuling(Form):
    entry: ClassVar[str] = "the claim {}"
    key: ClassVar[str] = "claim"
    rule_of: ClassVar[dict] = RULES

    claim: ClaimId
    ruling: one_of("tell", "doubt", "drop")
    reason: Text


class BattleRuling(Form):
    entry: ClassVar[str] = "the battle `{}`"
    key: ClassVar[str] = "battle"
    rule_of: ClassVar[dict] = RULES

    battle: BattleId
    ruling: one_of("keep-phases", "fewer-phases", "no-phases")
    pages: Whole | None = Field(None, ge=1, le=4)
    reason: Text

    @model_validator(mode="after")
    def pages_follow_the_ruling(self, info: ValidationInfo):
        say = sink_of(info).say
        if self.ruling == "fewer-phases" and self.pages is None:
            say("`pages`, the phase pages it keeps, from 1 to 4, since it is ruled `fewer-phases`,", "O25")
        if self.ruling in ("keep-phases", "no-phases") and self.pages is not None:
            say(f"no `pages`, since it is ruled `{self.ruling}`,", "O25")
        return self


class Agreed(Form):
    agreed: Text


class Rulings(Form):
    model_config = ConfigDict(populate_by_name=True)

    coverage: Entries[CoverageRuling] = Entries()
    points: Entries[PointRuling] = Field(Entries(), alias="against-the-brief")
    thin: Entries[ClaimRuling] = Field(Entries(), alias="thin-claims")
    battles: Entries[BattleRuling] = Entries()
    brief: Agreed | None = None
    page_lists: Agreed | None = Field(None, alias="page-lists")

    def of_claims(self):
        """The ruling of each thin claim, by the claim's id."""
        return {entry.claim: entry.ruling for entry in self.thin}

    def of_battle(self, battle, ruling):
        """The ruling of this kind for a battle, or nothing."""
        return next((entry for entry in self.battles if entry.battle == battle and entry.ruling == ruling), None)
