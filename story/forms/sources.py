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
"""

import re
from typing import ClassVar

from pydantic import ConfigDict, Field, ValidationInfo, model_validator

from story.forms.base import BattleId, Entries, Flag, Form, Kind, Number, Slug, Text, sink_of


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


class SourceMap(Form):
    model_config = ConfigDict(populate_by_name=True)

    coverage: dict[Number, list[Kind]]
    read: dict[Number, list[Text]]
    battles: dict[BattleId, BattleSources]
    points: Entries[Point] = Field(alias="against-the-brief")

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
