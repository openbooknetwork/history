"""The forms of the three files a section's plan adds to its page list: `map.yaml`, `text.yaml` and `battles.yaml`,
in the shapes of scripts/plan-schemas/. New here are a marker's `note`, the claims of a figure, and the
formations whose losses a figure holds or lacks:

    # map.yaml
    markers:
      tannenberg:
        name: Tannenberg
        what: The village the battle is named after.
        note: The Eighth Army's name for the battle.     # left out where the marker has no note
        basis: sourced

    # battles.yaml, and `card.sides` of a battle plan
    sides:
      - name: Germany
        strength: About 150,000 (Showalter)
        strength_claims: ["020.14"]
        casualties: About 12,000 (Showalter) or 20,000 (Wikipedia)
        casualties_claims: ["020.31", "020.32"]
        casualties_cover: [German Eighth Army]     # the formations whose losses the figure holds whole
        casualties_missing:                        # each other formation that fought, with the reason
          German Landwehr: The files read give its losses for the whole month alone.
"""

from typing import Annotated, Any, ClassVar

from pydantic import AfterValidator, Field, RootModel, ValidationInfo, model_validator

from story.forms.base import (
    SLUG,
    Basis,
    BattleId,
    Box,
    ClaimId,
    Entries,
    Flag,
    Form,
    Keyed,
    Slug,
    Text,
    Whole,
    formed,
    refuse,
    sink_of,
)


def a_figure(value):
    """A figure in a mapping of figures is a number or a range, and no mapping again."""
    if isinstance(value, dict):
        raise refuse("as a number, or as a range [low, high]")
    return True


def a_tally(value):
    """The engine's own form of a page's `tally`: `build` holds the page to the plan's value as it stands, so a form
    that the engine refuses, such as a range in words, would leave the section's maps with no way to pass. Where the
    design counts several figures, the page gives each by its id."""
    if isinstance(value, dict):
        return {name: a_tally(count) for name, count in value.items() if a_figure(count)}
    counts = value if isinstance(value, list) and len(value) == 2 else [value]
    whole = all(isinstance(n, (int, float)) and not isinstance(n, bool) and n >= 0 for n in counts)
    if not whole or counts != sorted(counts):
        raise refuse("as a number, or as a range [low, high]")
    return value


# The file of the zones that `build` adds to pages, in `.plan/`: story/zonepatches.py writes and reads it.
ZONE_PATCHES = "zone-patches.yaml"
# A page's zone list, in the plan's `map.yaml` and in the patch file: one type, so both give the same lines.
ZoneIds = list[Slug]
On = Annotated[Text, formed(rf"(?:marker|route|card) {SLUG}", "as `marker <id>`, `route <id>` or `card <battle id>`")]


def why_of_a_reconstruction(entry, info):
    """S1: an entry with the basis `reconstruction` says why."""
    if entry.basis == "reconstruction" and not entry.why:
        sink_of(info).say("its `why`, since its basis is `reconstruction`,", "S1")


class Route(Form):
    entry: ClassVar[str] = "the route `{}`"

    id: Slug
    family: Text
    stations: Annotated[list[Text], Field(min_length=2)]
    passage: Text
    basis: Basis
    why: Text | None = None

    @model_validator(mode="after")
    def says_why(self, info: ValidationInfo):
        why_of_a_reconstruction(self, info)
        return self


class Marker(Form):
    entry: ClassVar[str] = "the marker `{}`"

    name: Text
    what: Text | None = None
    note: Text | None = None
    basis: Basis
    why: Text | None = None
    rank: Whole | None = None
    holder: Slug | None = None  # optional here: H1 of story/rules/plan.py asks for it, and an older plan has none

    @model_validator(mode="after")
    def says_why(self, info: ValidationInfo):
        why_of_a_reconstruction(self, info)
        return self


class MapPage(Form):
    entry: ClassVar[str] = "the page `{}`"

    bbox: Box
    zones: ZoneIds | None = None
    routes: Entries[Route] | None = None
    markers: Keyed[Marker] | None = None
    tally: Annotated[Any, AfterValidator(a_tally)] = None
    bare: dict[Text, Text] | None = None
    unmarked: dict[Text, Text] | None = None

    @model_validator(mode="after")
    def box_in_its_order(self, info: ValidationInfo):  # M4, its first half
        west, south, east, north = self.bbox
        if not (west < east and south < north):
            sink_of(info).say("a `bbox` as west, south, east, north, west of east and south of north,", "M4")
        return self


class PlanMap(RootModel[Keyed[MapPage]]):
    @property
    def pages(self):
        return self.root


class PatchPage(Form):
    entry: ClassVar[str] = "the page `{}`"

    zones: Annotated[ZoneIds, Field(min_length=1)]


class ZonePatches(RootModel[Keyed[PatchPage]]):
    """A `map.yaml` that holds `zones` alone, by page id."""

    def of(self, page):
        entry = self.root.get(page)
        return tuple(entry.zones) if entry else ()


class LeftOut(Form):
    event: Text
    why: Text


class Frame(Form):
    years: Text
    opens: Text
    hands_on: Text
    introduces: list[Text] | None = None
    left_out: list[LeftOut] | None = None


class File(Form):
    file: Text
    read: Text | None = None


class Dispute(Form):
    claim: ClaimId
    how: Text


class Image(Form):
    entry: ClassVar[str] = "the image `{}`"
    key: ClassVar[str] = "name"
    rule_of: ClassVar[dict] = {"on": "S3"}

    name: Slug
    shows: Text
    on: On | None = None  # S3, its first half


class TextPage(Form):
    entry: ClassVar[str] = "the page `{}`"

    account: Text
    files: Annotated[list[File], Field(min_length=1)]
    passages: list[Text] | None = None
    disputes: list[Dispute] | None = None
    sources: list[Text] | None = None
    images: Entries[Image] | None = None


class PlanText(Form):
    section: Frame
    pages: Keyed[TextPage]

    @property
    def images(self):
        """(page id, image) for each image that stands."""
        return [(name, image) for name, page in self.pages.items() for image in page.images or ()]


class Force(Form):
    entry: ClassVar[str] = "the force `{}`"
    key: ClassVar[str] = "name"

    name: Text
    family: Text
    commanders: list[Text]
    strength: Text | None = None
    strength_claims: list[ClaimId] | None = None
    casualties: Text | None = None
    casualties_claims: list[ClaimId] | None = None
    casualties_cover: Annotated[list[Text], Field(min_length=1)] | None = None
    casualties_missing: Annotated[dict[Text, Text], Field(min_length=1)] | None = None


class Side(Force):
    entry: ClassVar[str] = "the side `{}`"

    forces: Entries[Force] | None = None

    @model_validator(mode="after")
    def family_of_its_first_force(self, info: ValidationInfo):  # S5
        forces = self.forces
        if forces is not None and forces.whole and len(forces) and self.family != forces[0].family:
            sink_of(info).say(f"the `family` of its first force, {forces[0].family},", "S5")
        return self


class PlanBattle(Form):
    entry: ClassVar[str] = "the battle `{}`"

    id: BattleId
    page: Slug
    phases: Flag
    name: Text | None = None
    date: Text | None = None
    site: Text | None = None
    sides: Entries[Side] | None = None
    outcome: Text | None = None


class Battles(RootModel[Entries[PlanBattle]]):
    @property
    def battles(self):
        return self.root.standing

    def of(self, name):
        return next((battle for battle in self.battles if battle.id == name), None)
