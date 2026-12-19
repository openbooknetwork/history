"""The form of a section's `pages.yaml`, the page list:

    - id: tannenberg
      title: "Tannenberg"
      date: "26–30 August 1914"
      when: "1914-08-26"
      until: "1914-08-30"          # the last day the page tells; left out where it tells one day or one moment
      tells: The Eighth Army turns south and surrounds Samsonov's Second Army.
      markers: [tannenberg, allenstein]
      battles: [{ id: tannenberg-1914, phases: true }]

The plan adds `rests_on` to a page, and the phase pages with their `phase_of`.
"""

from typing import ClassVar

from pydantic import RootModel, ValidationInfo, model_validator

from story.brief import earlier, moment
from story.forms.base import BattleId, ClaimId, Entries, Flag, Form, Slug, Text, When, sink_of


class PageBattle(Form):
    entry: ClassVar[str] = "the battle `{}`"

    id: BattleId
    phases: Flag


class Page(Form):
    entry: ClassVar[str] = "the page `{}`"
    rule_of: ClassVar[dict] = {"until": "P4"}

    id: Slug
    title: Text
    date: Text
    when: When
    until: When | None = None
    tells: Text
    markers: list[Slug]
    battles: Entries[PageBattle]
    phase_of: BattleId | None = None
    rests_on: list[ClaimId] | None = None

    @property
    def end(self):
        """The last day the page tells: its `until`, or its `when`."""
        return self.until or self.when

    @model_validator(mode="after")
    def until_follows_when(self, info: ValidationInfo):
        if self.until and earlier(moment(self.until), moment(self.when)):  # P4
            sink_of(info).say("an `until` that is not before its `when`", "P4")
        return self


class PageList(RootModel[Entries[Page]]):
    @property
    def pages(self):
        return self.root.standing

    @property
    def own(self):
        """The pages that are no phase pages."""
        return [page for page in self.pages if page.phase_of is None]

    @property
    def battles(self):
        """The battles of the pages that stand, by id."""
        return {battle.id: battle for page in self.pages for battle in page.battles}

    def page_of(self, battle):
        """The page that names a battle."""
        return next((page for page in self.pages if any(one.id == battle for one in page.battles)), None)
