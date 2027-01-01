"""The form of `battles/<battle id>.yaml`, the plan of one battle with phases, in the shape of
scripts/plan-schemas/battle.schema.json. New here are `ground.water`, true where the field rests on water and the
battle has a ground file, the claims of each figure of `card.sides` (story/forms/plan.py), `prelude`, and the
`formation` of a unit: the body whose losses a source would count, or `unknown`."""

import re
from typing import Annotated, ClassVar

from pydantic import Field, ValidationInfo, model_validator

from story.forms.base import Basis, BattleId, ClaimId, Entries, Flag, Form, Slug, Text, sink_of
from story.forms.plan import Side

# N4: a word of a formation, which is no part of a commander's name
FORMATION = re.compile(r"\b(?:Corps|Army|Armies|Division|Divisions|Group|Brigade|Brigades|Regiment|Battalion)\b")


def head(commander):
    """The part of a commander before its first comma or bracket: the name."""
    return re.split(r"[,(]", commander)[0]


def no_formation(commander, say):
    if FORMATION.search(head(commander)):
        say(
            f"the name of a person as the commander `{commander}`, with the formation after a comma or in brackets,",
            "N4",
        )


class Source(Form):
    file: Text
    gives: Text
    claims: list[ClaimId] | None = None


class Ground(Form):
    field: Text
    front: Text
    facing: Text | None = None
    basis: Basis | None = None
    water: Flag  # B3


class Unit(Form):
    entry: ClassVar[str] = "the unit `{}`"

    id: Slug
    type: Text
    strength: Text
    formation: Text | None = None
    commander: Text | None = None
    claim: ClaimId | None = None

    @model_validator(mode="after")
    def a_person_commands(self, info: ValidationInfo):  # N4
        if self.commander:
            no_formation(self.commander, sink_of(info).say)
        return self


class BattleSide(Form):
    entry: ClassVar[str] = "the side `{}`"
    key: ClassVar[str] = "name"

    name: Text
    family: Text
    units: Entries[Unit]


class Move(Form):
    entry: ClassVar[str] = "the move {}"
    key: ClassVar[str] = "no name"

    unit: Text
    does: Text
    basis: Basis
    why: Text | None = None
    claim: ClaimId | None = None

    @model_validator(mode="after")
    def names_what_it_rests_on(self, info: ValidationInfo):  # S1
        say = sink_of(info).say
        if self.basis == "sourced" and not self.claim:
            say(f"its `claim`, since its basis is `sourced`, for the unit `{self.unit}`,", "S1")
        if self.basis == "reconstruction" and not self.why:
            say(f"its `why`, since its basis is `reconstruction`, for the unit `{self.unit}`,", "S1")
        return self


class Phase(Form):
    entry: ClassVar[str] = "the phase `{}`"
    key: ClassVar[str] = "page"

    page: Slug
    title: Text
    opens: Text
    moves: Entries[Move]
    decides: Text

    @property
    def reconstructed(self):
        """How many of its moves are reconstructions."""
        return sum(move.basis == "reconstruction" for move in self.moves)


class CardPart(Form):
    sides: Entries[Side]
    outcome: Text
    site: Text | None = None

    @model_validator(mode="after")
    def people_command(self, info: ValidationInfo):  # N4
        for side in self.sides:
            for party in (side, *(side.forces or ())):
                for commander in party.commanders:
                    no_formation(commander, sink_of(info).say)
        return self


class BattlePlan(Form):
    rule_of: ClassVar[dict] = {"ground.water": "B3"}
    wants: ClassVar[dict] = {"ground.water": "`ground.water`, true where the field rests on water and false where not"}

    id: BattleId
    name: Text
    date: Text
    # what the days before the first phase hold, where it is no fighting: story/leadpage.py
    prelude: Text | None = None
    sources: Annotated[list[Source], Field(min_length=1)]
    ground: Ground
    sides: Entries[BattleSide]
    phases: Entries[Phase]
    card: CardPart

    @property
    def units(self):
        return [unit.id for side in self.sides for unit in side.units]

    @property
    def commanders(self):
        """Every commander text of the plan: of each unit, then of each side of the card and its forces."""
        said = [unit.commander for side in self.sides for unit in side.units if unit.commander]
        for side in self.card.sides:
            for party in (side, *(side.forces or ())):
                said += party.commanders
        return list(dict.fromkeys(said))

    @model_validator(mode="after")
    def its_units_and_phases(self, info: ValidationInfo):
        say, written = sink_of(info).say, [name for side in self.sides for name in side.units.written]
        for name in dict.fromkeys(written):  # B1
            if written.count(name) > 1:
                say(f"one unit only with the id `{name}`", "B1", entry="")
        for phase in self.phases:
            for move in phase.moves:
                if move.unit not in written:
                    say(
                        f"a unit of `sides` as the `unit` of a move, in place of `{move.unit}`,",
                        "B1",
                        entry=f"the phase `{phase.page}`",
                    )
        if not 1 <= self.phases.count <= 5:
            say(f"from one to five `phases`, and it has {self.phases.count}", entry="")
        return self
