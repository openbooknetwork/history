"""The forms of a collection's plan, the folder `collections/.plan/<collection>/`: `scope.yaml`, `events/<part>.yaml`,
`stories.yaml`, and of each story `draft.yaml` and `corrections.yaml`. Each model names its fields; a prompt of
`workflows/collection/` or `workflows/briefs/` shows its file whole. The rules across files are in
story/rules/collection.py."""

import calendar
from typing import Annotated, ClassVar

from pydantic import AfterValidator, Field, ValidationInfo, model_validator

from story.brief import earlier, moment
from story.forms.base import BattleId, Entries, Flag, Form, Number, Slug, Text, When, Whole, one_of, refuse, sink_of

KINDS = ("battle", "raid", "crime", "politics", "movement", "people")
# What a correction is about, and of those the ones that rest on a source. A `wish` is the owner's own, which
# story.tools.owner_change writes.
CORRECTIONS = ("date", "figure", "missing", "same-as", "owner", "phases", "positions", "outside", "wish")
SOURCED = ("date", "figure", "missing", "phases", "positions")


def real(value):
    """A date the calendar has: `When` holds the form alone."""
    _, *rest = moment(value)
    month = rest[0] if rest else 1
    # a leap year may be before the era, or be a year of the old calendar: February has 29 days here at most
    if not 1 <= month <= 12 or rest[1:] and not 1 <= rest[1] <= (29 if month == 2 else calendar.mdays[month]):
        raise refuse("as a day the calendar has, and it has {value}", value=value)
    return value


Day = Annotated[When, AfterValidator(real)]


class Part(Form):
    entry: ClassVar[str] = "the part `{}`"

    id: Slug
    covers: Text


class Scope(Form):
    title: Text
    first: Day
    last: Day
    angle: Text
    max_pages: Whole = Field(ge=3)
    parts: Entries[Part]
    rules: list[Text] = []

    @model_validator(mode="after")
    def its_own_rules(self, info: ValidationInfo):
        say = sink_of(info).say
        if earlier(moment(self.last), moment(self.first)):
            say("a `last` that is not before its `first`", entry="")
        if not self.parts.count:
            say("the list `parts`, with one entry or more", entry="")
        once(self.parts.written, say, "one part only with the id")
        return self


def once(ids, say, said):
    for name in dict.fromkeys(ids):
        if ids.count(name) > 1:
            say(f"{said} `{name}`", "E1", entry="")


class Proof(Form):
    gives: one_of("first", "last")
    when: Day
    file: Text
    quote: Text


class Figure(Form):
    what: Text
    value: Text
    file: Text
    quote: Text


class Event(Form):
    entry: ClassVar[str] = "the event `{}`"

    id: BattleId
    name: Text
    kind: one_of(*KINDS)
    place: Text
    first: Day
    last: Day
    says: Text
    positions: Flag | None = None
    proof: list[Proof]
    figures: list[Figure] = []
    disputed: Text | None = None

    @property
    def quotes(self):
        """Each file the event names, with its quote."""
        return [(one.file, one.quote) for one in (*self.proof, *self.figures)]

    @model_validator(mode="after")
    def its_own_rules(self, info: ValidationInfo):
        say = sink_of(info).say
        if earlier(moment(self.last), moment(self.first)):
            say("a `last` that is not before its `first`", "E2")
        for end in ("first", "last") if self.last != self.first else ("first",):
            told = getattr(self, end)
            if not any(one.gives == end and one.when == told for one in self.proof):
                say(f"a `proof` that gives `{end}` with `when: \"{told}\"`", "E3")
        if (self.kind == "battle") != (self.positions is not None):
            say("`positions` for a battle, and for a battle alone", "S3")
        return self


class Events(Form):
    events: Entries[Event]

    @model_validator(mode="after")
    def each_once(self, info: ValidationInfo):
        once(self.events.written, sink_of(info).say, "one event only with the id")
        return self


class Owned(Form):
    entry: ClassVar[str] = "the owned event `{}`"
    key: ClassVar[str] = "event"

    event: BattleId
    told: one_of("phases", "page", "line") = Field(alias="as")
    phase_pages: Whole | None = Field(None, ge=1, le=5)
    pages: Whole | None = Field(None, ge=1)

    @property
    def count(self):
        """The pages the event takes: a battle with phases has its own page before them."""
        return {"phases": 1 + (self.phase_pages or 0), "page": self.pages or 1, "line": 0}[self.told]

    @model_validator(mode="after")
    def its_own_rules(self, info: ValidationInfo):
        say = sink_of(info).say
        if (self.told == "phases") != (self.phase_pages is not None):
            say("`phase_pages`, from 1 to 5, with `as: phases` and with that alone", "S3")
        if self.pages is not None and self.told != "page":
            say("`pages` with `as: page` alone", "S3")
        return self


class Story(Form):
    entry: ClassVar[str] = "the story `{}`"

    id: Slug
    title: Text
    years: Text
    about: Text
    owns: Entries[Owned]
    mentions: list[BattleId] = []

    @property
    def pages(self):
        return sum(owned.count for owned in self.owns)

    @property
    def phase_pages(self):
        return sum(owned.phase_pages or 0 for owned in self.owns)


class LeftOut(Form):
    entry: ClassVar[str] = "the event `{}` that is left out"
    key: ClassVar[str] = "event"

    event: BattleId
    reason: Text


class Stories(Form):
    stories: Entries[Story]
    left_out: Entries[LeftOut] = Entries()

    @model_validator(mode="after")
    def each_once(self, info: ValidationInfo):
        say = sink_of(info).say
        if not self.stories.count:
            say("the list `stories`, with one entry or more", entry="")
        once(self.stories.written, say, "one story only with the id")
        return self

    def story(self, name):
        return next((story for story in self.stories if story.id == name), None)


class DayProof(Form):
    when: Day
    file: Text
    quote: Text


class Phase(Form):
    first: Day
    last: Day
    tells: Text


class DraftPage(Form):
    entry: ClassVar[str] = "the page that opens with `{}`"
    key: ClassVar[str] = "opens"

    opens: BattleId
    when: Day
    proof: DayProof | None = None
    instead: Text | None = None
    tells: Text
    events: list[BattleId] = Field(min_length=1)
    mentions: list[BattleId] = []
    battle: BattleId | None = None
    phases: list[Phase] | None = Field(None, min_length=1, max_length=5)

    @model_validator(mode="after")
    def its_own_rules(self, info: ValidationInfo):
        say = sink_of(info).say
        if self.opens not in self.events:
            say("its `opens` among its `events`", "D3")
        if self.battle and self.battle not in self.events:
            say("its `battle` among its `events`", "D5")
        if self.phases and not self.battle:
            say("the `battle` its `phases` are of", "D5")
        if self.proof and self.proof.when != self.when:
            say(f"a `proof` with `when: \"{self.when}\"`, the page's own day", "D6")
        ahead = None
        for number, phase in enumerate(self.phases or (), 1):
            if earlier(moment(phase.last), moment(phase.first)):
                say(f"a `last` that is not before the `first` of its phase {number}", "D5")
            if ahead and earlier(moment(phase.first), moment(ahead.last)):
                say(f"a phase {number} that does not start before phase {number - 1} ends", "D5")
            ahead = phase
        return self


class DraftSection(Form):
    entry: ClassVar[str] = "the section {}"
    key: ClassVar[str] = "number"

    number: Number
    id: Slug
    years: Text
    pages: Entries[DraftPage]


class Draft(Form):
    events: Text
    opening: Text
    sections: Entries[DraftSection]
    notes: list[Text] = []
    drawing: list[Text] = []

    @property
    def whole(self):
        """True where every section and every page stands in form."""
        return self.sections.whole and all(section.pages.whole for section in self.sections)


class Correction(Form):
    entry: ClassVar[str] = "the correction of `{}`"
    key: ClassVar[str] = "event"

    kind: one_of(*CORRECTIONS)
    event: BattleId | None = None
    says: Text
    file: Text | None = None
    quote: Text | None = None
    # the planner's: its own task asks for them, so a lack of one is no fault of the writer's file
    answer: Text | None = None
    reason: Text | None = None

    @property
    def answered(self):
        return self.answer in ("changed", "stands") and bool(self.reason)

    @model_validator(mode="after")
    def its_own_rules(self, info: ValidationInfo):
        say = sink_of(info).say
        if self.answered:
            return self  # a record: what it lacks is nothing to anyone now
        if self.event is None and self.kind not in ("missing", "wish"):
            say("the `event` it is about", "C1")
        if self.kind in SOURCED and not (self.file and self.quote):
            say(f"the `file` and the `quote` that show it, with `kind: {self.kind}`", "C1")
        return self


class Corrections(Form):
    corrections: Entries[Correction]
