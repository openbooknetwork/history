"""The form of `.plan/sources.yaml`, the source map for the tasks:

coverage:                  # the kinds of source each section rests on
  "020": [scholarly, wikipedia]
read:                      # for each section the fetched files that cover it
  "020": [Battle_of_Tannenberg.wiki, showalter-tannenberg.pdf]
battles:                   # one entry for each battle of the brief
  tannenberg-1914:
    files: [Battle_of_Tannenberg.wiki, showalter-tannenberg.pdf]
    positions: true        # true where one file gives the positions and movements of both sides
against-the-brief:         # each point where the sources differ from the brief, or []
  - id: 020-rawa
    section: "020"         # left out where the point is of the whole story
    says: Rawa is a battle the brief lacks.
dates:                     # for each section of the brief, what the sources give for its `first` and its `last`
  "020":
    first:
      battle: tannenberg-1914   # the battle the section's first page carries, by its id in the brief, or none
      opens: Tannenberg    # what the section's first page opens with, in the brief's words
      sources:             # each file that gives the day, or []
        - file: showalter-tannenberg.pdf
          when: "1914-08-26"   # as exact as the file, in the form of the brief's dates
          quote: "the battle opened on 26 August"
    last:
      battle: none
      opens: The retreat from the lakes
      sources: []

A source map written before `dates` has none, so the form lets the part be missing: story/rules/outline.py asks for
it (O27), except of the stories named in UNDATED (story/forms/files.py). The same holds for the `battle` of an end
(O30) and the stories named in ENDS_UNNAMED.
"""

import re
from typing import Annotated, ClassVar

from pydantic import ConfigDict, Field, ValidationInfo, model_validator

from story.forms.base import (
    SLUG,
    BattleId,
    Entries,
    Flag,
    Form,
    Kind,
    Number,
    Slug,
    Text,
    When,
    formed,
    sink_of,
)

NONE = "none"
# `none` is no battle id, so an end's `battle` cannot be a BattleId
Carried = Annotated[Text, formed(SLUG + rf"-\d{{1,4}}|{NONE}", "as a battle id of the brief, `<name>-<year>`, or none")]


class Point(Form):
    entry: ClassVar[str] = "the point `{}`"

    id: Slug
    section: Number | None = None
    says: Text

    @model_validator(mode="after")
    def id_opens_with_its_section(self, info: ValidationInfo):  # O21
        say = sink_of(info).say
        if self.section and not self.id.startswith(f"{self.section}-"):
            say(f"an `id` that opens with its section, `{self.section}-<words>`,", "O21")
        if not self.section and re.match(r"\d{3}-", self.id):
            say(f"its `section`, {self.id[:3]}, or an `id` of words alone for a point of the whole story,", "O21")
        return self


class BattleSources(Form):
    files: list[Text]
    positions: Flag


class Dated(Form):
    file: Text
    when: When
    quote: Text


class End(Form):
    battle: Carried | None = None  # O30
    opens: Text
    sources: list[Dated]


class SectionDates(Form):
    first: End
    last: End


class SourceMap(Form):
    model_config = ConfigDict(populate_by_name=True)
    rule_of: ClassVar[dict] = {"dates": "O27"}
    wants: ClassVar[dict] = {
        "dates": "`dates`, what the sources give for the `first` and the `last` of each section",
    }

    coverage: dict[Number, list[Kind]]
    read: dict[Number, list[Text]]
    battles: dict[BattleId, BattleSources]
    points: Entries[Point] = Field(alias="against-the-brief")
    dates: dict[Number, SectionDates] | None = None  # O27

    @property
    def ends(self):
        """Each end of `dates`: its section's number, `first` or `last`, and the end."""
        dates = self.dates or {}
        return [(number, key, getattr(entry, key)) for number, entry in dates.items() for key in ("first", "last")]

    @property
    def thin(self):
        """The sections that rest on Wikipedia alone, however the list is written (O20)."""
        return sorted(number for number, kinds in self.coverage.items() if set(kinds) == {"wikipedia"})

    @model_validator(mode="after")
    def a_kind_once(self, info: ValidationInfo):  # O20
        for number, kinds in self.coverage.items():
            if len(set(kinds)) < len(kinds):
                sink_of(info).say("each kind once under `coverage`", "O20", entry=f"the section {number}")
        return self
