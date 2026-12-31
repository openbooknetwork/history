"""The form of `.plan/brief.yaml` of a story of the new form, and of a slice `brief/<number>.yaml`, which is one
`Section`:

    form: 2                        # the form of this file: a brief without it is of the old form
    max_pages: 50                  # the owner's limit for the story, phase pages counted
    sections:
      - number: "020"
        id: tannenberg-and-rawa
        years: 26 August – September 1914
        first: "1914-08-26"        # the `when` of its first page, in quotes
        last: "1914-09"            # the `when` of its last page: no section starts before the `last` of the one ahead
        pages: 7                   # phase pages counted
        battles:
          - id: tannenberg-1914    # the id every later file uses
            name: Tannenberg
            phases: true           # the battle gets `phase_pages` phase pages
            phase_pages: 3         # with `phases: true`, from 1 to 5; left out with `phases: false`
            phase_days: ["1914-08-26", "1914-08-28", "1914-08-29"]   # the `when` of each phase page

The time order of the sections (O9) is held here alone: story.brief.Brief.lacks does not ask for the two dates.
"""

from typing import ClassVar, Literal

from pydantic import Field, ValidationInfo, model_validator

from story.brief import earlier, moment
from story.forms.base import BattleId, Entries, Flag, Form, Number, Slug, Text, When, Whole, sink_of


class Battle(Form):
    entry: ClassVar[str] = "the battle `{}`"
    rule_of: ClassVar[dict] = {"id": "O4", "phase_pages": "O5", "phase_days": "O14"}

    id: BattleId  # O4
    name: Text
    phases: Flag
    phase_pages: Whole | None = Field(None, ge=1, le=5)  # O5
    phase_days: list[When] | None = None  # O14: who has to give them is a rule of story/rules/outline.py

    @model_validator(mode="after")
    def phase_pages_follow_phases(self, info: ValidationInfo):
        say = sink_of(info).say
        if self.phases and self.phase_pages is None:
            say("`phase_pages`, from 1 to 5, since it has `phases: true`", "O5")
        if not self.phases and self.phase_pages is not None:
            say("no `phase_pages`, since it has `phases: false`", "O5")
        if self.phase_days is None:
            return self
        if not self.phases:
            say("no `phase_days`, since it has `phases: false`", "O14")
        elif len(self.phase_days) != self.phase_pages:
            say(f"a day in `phase_days` for each of its {self.phase_pages} phase pages, and it has "
                f"{len(self.phase_days)}", "O14")
        days = [moment(day) for day in self.phase_days]
        if any(earlier(after, before) for before, after in zip(days, days[1:])):
            say("`phase_days` in the order of time", "O14")
        return self


class Section(Form):
    entry: ClassVar[str] = "the section {}"
    key: ClassVar[str] = "number"
    rule_of: ClassVar[dict] = {"number": "O1", "pages": "O7", "first": "O9", "last": "O9"}

    number: Number  # O1
    id: Slug
    years: Text
    first: When  # O9
    last: When
    pages: Whole = Field(ge=3)  # O7: three or more, phase pages counted
    battles: Entries[Battle]

    @property
    def phase_pages(self):
        return sum(battle.phase_pages or 0 for battle in self.battles)

    @model_validator(mode="after")
    def its_own_rules(self, info: ValidationInfo):
        say = sink_of(info).say
        if earlier(moment(self.last), moment(self.first)):  # O9
            say("a `last` that is not before its `first`", "O9")
        if self.pages - self.phase_pages > 8:  # O7
            say(f"eight pages at most beside its {self.phase_pages} phase pages, and `pages` is {self.pages}", "O7")
        return self


def shares_a_month(last, first):
    """True where the `last` of one section and the `first` of the next are of one month and one of them gives no
    day: the two page lists could then not both keep to the brief."""
    one, other = moment(last), moment(first)
    return len(one) >= 2 and len(other) >= 2 and one[:2] == other[:2] and (len(one) < 3 or len(other) < 3)


class Brief(Form):
    rule_of: ClassVar[dict] = {"form": "O13", "max_pages": "O8"}
    wants: ClassVar[dict] = {
        "form": "`form: 2`, the form of the brief of a new story",
        "max_pages": "`max_pages`, the owner's limit of pages for the story, phase pages counted",
    }

    form: Literal[2]  # O13
    max_pages: Whole = Field(ge=3)  # O8
    sections: Entries[Section]

    def section(self, number):
        return next((section for section in self.sections if section.number == number), None)

    @property
    def battles(self):
        """Every battle of the brief that stands, by id."""
        return {battle.id: battle for section in self.sections for battle in section.battles}

    @model_validator(mode="after")
    def across_its_sections(self, info: ValidationInfo):
        say = sink_of(info).say
        if not self.sections.count:
            say("the list `sections`, with an entry for each section", entry="")
        ahead = None  # the section before that stands: a fault breaks no chain (O9)
        for section in self.sections:
            name = f"the section {section.number}"
            if ahead and earlier(moment(section.first), moment(ahead.last)):
                say(f"a `first` that is not before the `last` of the section {ahead.number}", "O9", entry=name)
            elif ahead and shares_a_month(ahead.last, section.first):  # P5
                say(
                    f"the day in its `first` and in the `last` of the section {ahead.number}, which are of one month,",
                    "P5",
                    entry=name,
                )
            ahead = section
        ids = [battle.id for section in self.sections for battle in section.battles]
        for name in dict.fromkeys(ids):  # O4
            if ids.count(name) > 1:
                say(f"one battle only with the id `{name}`", "O4", entry="")
        total = sum(section.pages for section in self.sections)  # O8
        if self.sections.whole and total > self.max_pages:
            say(f"{self.max_pages} pages at most, its `max_pages`, and the sections have {total}", "O8", entry="")
        return self
