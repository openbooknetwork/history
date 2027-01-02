"""The form of `.plan/map-design.yaml`, the map design. story/mapdesign.py shows the file. New here is a zone's
`stands`, beside `years`, which stays as the text a reader sees:

    zones:
      - id: greece-1881
        family: greece
        years: 1881 to 1912
        stands:                      # one span or more
          - from: "1881"             # in the form of a `when`
            to: "1912"               # the last day it stands; left out where it stands to the story's end

Numbers and booleans are written bare here (`priority: 0`, `reconstruction: true`), which story.mapdesign reads as
the same text.
"""

import math
from typing import Annotated, ClassVar

from pydantic import ConfigDict, Field, ValidationInfo, model_validator

from story.brief import earlier, moment
from story.forms.base import (
    Box,
    ClaimId,
    Colour,
    Entries,
    Flag,
    Form,
    Num,
    Number,
    Slug,
    Text,
    When,
    Whole,
    formed,
    one_of,
    sink_of,
)

MOST_FIGURES = 4  # the engine's own limit
ALIKE = 30  # harita's DE_MIN: two fills nearer than this were hard to tell apart


def lab(colour):
    """A colour `#rrggbb` in CIELAB, as harita's palette.mjs computes it."""
    c = [int(colour[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c]
    xyz = [
        (0.4124 * c[0] + 0.3576 * c[1] + 0.1805 * c[2]) / 0.95047,
        0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2],
        (0.0193 * c[0] + 0.1192 * c[1] + 0.9505 * c[2]) / 1.08883,
    ]
    x, y, z = [t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116 for t in xyz]
    return 116 * y - 16, 500 * (x - y), 200 * (y - z)


def distance(one, other):
    """The distance of two colours, rounded as JavaScript rounds."""
    return math.floor(math.dist(lab(one), lab(other)) + 0.5)


class Span(Form):
    model_config = ConfigDict(populate_by_name=True)

    start: When = Field(alias="from")
    to: When | None = None


class Figure(Form):
    entry: ClassVar[str] = "the figure `{}` of the tally"

    id: Slug
    label: Text
    note: Text
    currency: Annotated[Text, formed(r"[A-Z]{3}", "as three capitals, such as USD")] | None = None
    digits: Annotated[Whole, Field(ge=1, le=6)] | None = None
    start: Slug | None = Field(default=None, alias="from")  # the page it starts on, the first when left out


class Tally(Form):
    """What the story counts: one thing, or `figures`, several with an id each, as the engine takes them."""

    label: Text | None = None
    note: Text | None = None
    figures: Entries[Figure] | None = None

    @model_validator(mode="after")
    def one_or_several(self, info: ValidationInfo):
        say = sink_of(info).say
        if self.figures is None:
            if not (self.label and self.note):
                say("`tally` with its `label` and its `note`, or with its `figures`,", entry="the map")
            return self
        if self.label or self.note:
            say("`tally` with `figures` alone, each with its own `label` and `note`,", entry="the map")
        if not 1 <= self.figures.count <= MOST_FIGURES:
            say(f"one to {MOST_FIGURES} `figures` in `tally`,", entry="the map")
        if len(set(self.figures.written)) != self.figures.count:
            say("an id of its own for each of the `figures` of `tally`,", entry="the map")
        return self


class Family(Form):
    entry: ClassVar[str] = "the family `{}`"

    id: Slug
    state: Text
    priority: Whole
    color: Colour
    color_dark: Colour
    pattern: one_of("hatch", "cross", "dots") | None = None
    opacity: Num | None = None
    aliases: list[Text] | None = None
    holds_land: Flag | None = None
    sections: list[Number]

    def alike(self, other):
        """The distance of the two families' colours where a page could not tell them apart, by harita's measure:
        the same pattern, none counted as one, and the smaller of the two distances under 30."""
        if self.pattern != other.pattern:
            return None
        least = min(distance(self.color, other.color), distance(self.color_dark, other.color_dark))
        return least if least < ALIKE else None


class Zone(Form):
    entry: ClassVar[str] = "the zone `{}`"
    rule_of: ClassVar[dict] = {"stands": "M1"}

    id: Slug
    family: Slug
    sections: list[Number]
    land: Text | None = None
    years: Text | None = None
    stands: list[Span] | None = None
    basis: Text | None = None
    claims: list[ClaimId] | None = None
    same_as: Slug | None = None
    reconstruction: Flag | None = None
    shared: Slug | None = None
    pages: dict[Number, list[Slug]] | None = None

    def on(self, section):
        """The pages of a section the zone stands on: None for all of them."""
        return (self.pages or {}).get(section)

    @model_validator(mode="after")
    def its_spans(self, info: ValidationInfo):  # M1
        say = sink_of(info).say
        if self.years is not None and not self.stands:
            say("`stands`, with a span or more, since it has `years`", "M1")
        spans = self.stands or []
        for span in spans:
            if span.to and earlier(moment(span.to), moment(span.start)):
                say(f"a `to` that is not before its `from`, {span.start},", "M1")
        for place, span in enumerate(spans):
            for other in spans[place + 1 :]:
                first, second = (span, other) if not earlier(moment(other.start), moment(span.start)) else (other, span)
                if first.to is None or earlier(moment(second.start), moment(first.to)):
                    say(
                        f"no two spans of `stands` that overlap, as those from {first.start} and from {second.start} "
                        "do,",
                        "M1",
                    )
        return self


class Design(Form):
    extent: Box
    land: list[Text]
    countries: list[Text]
    max_zoom: Whole | None = Field(None, ge=11, le=16)
    smoothing: Whole | None = None
    tally: Tally | None = None
    notes: Text | None = None
    families: Entries[Family]
    zones: Entries[Zone]
    read: dict[Number, Text]

    def zone(self, name):
        return next((zone for zone in self.zones if zone.id == name), None)

    def spans(self, zone):
        """The spans a zone stands for: its own, or those of the zone it is the same as."""
        same = self.zone(zone.same_as) if zone.same_as else None
        return zone.stands or (same.stands if same else None) or []

    @model_validator(mode="after")
    def families_are_told_apart(self, info: ValidationInfo):  # M3
        say, families, said = sink_of(info).say, {family.id: family for family in self.families}, set()
        zones = [zone for zone in self.zones if zone.family in families]
        for place, zone in enumerate(zones):
            for other in zones[place + 1 :]:
                pair = tuple(sorted((zone.family, other.family)))
                if pair[0] == pair[1] or pair in said:
                    continue
                shared = [
                    n
                    for n in zone.sections
                    if n in other.sections
                    and (zone.on(n) is None or other.on(n) is None or set(zone.on(n)) & set(other.on(n)))
                ]
                near = families[pair[0]].alike(families[pair[1]])
                if shared and near is not None:
                    said.add(pair)
                    say(
                        f"colours or a `pattern` that tell the families `{pair[0]}` and `{pair[1]}` apart, whose zones "
                        f"stand in the section {shared[0]}: their colours are {near} apart, under {ALIKE}, and both "
                        f"are {families[pair[0]].pattern or 'plain'}",
                        "M3",
                        entry="",
                    )
        return self
