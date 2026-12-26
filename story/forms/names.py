"""The form of `.plan/names.yaml`, the names of a story. story/names.py shows the file."""

from typing import ClassVar

from pydantic import Field, ValidationInfo, model_validator

from story.forms.base import ClaimId, Entries, Form, Number, Text, sink_of
from story.names import forms_of


class TimedForm(Form):
    name: Text
    years: Text


class Name(Form):
    key: ClassVar[str] = "name"

    name: Text
    claim: ClaimId | None = None
    section: Number | None = None
    also: list[Text] | None = None
    other_forms: list[Text] | None = None
    forms: list[TimedForm] | None = None

    @property
    def written(self):
        """The forms a text may write for the entry, as story.names reads them."""
        return forms_of(
            {
                "name": self.name,
                "also": list(self.also or ()),
                "forms": [{"name": form.name} for form in self.forms or ()],
            }
        )


class Person(Name):
    entry: ClassVar[str] = "`{}` of `people`"

    who: Text


class Place(Name):
    entry: ClassVar[str] = "`{}` of `places`"

    today: Text
    years: Text


class State(Name):
    entry: ClassVar[str] = "`{}` of `states`"

    years: Text
    adjective: Text | None = None


class Work(Form):
    entry: ClassVar[str] = "`{}` of `works`"
    key: ClassVar[str] = "name"

    name: Text
    claim: ClaimId | None = None


class Check(Form):
    entry: ClassVar[str] = "`{}` of `checks`"
    key: ClassVar[str] = "phrase"

    phrase: Text
    within: list[Text] | None = None
    needs: list[Text] | None = None
    say: Text


class Names(Form):
    people: Entries[Person]
    places: Entries[Place]
    states: Entries[State]
    rules: list[Text]
    works: Entries[Work] = Entries()
    checks: Entries[Check] = Entries()
    # The words with a capital that a claim says and no text writes outside its notes. Only N9 reads it: it is
    # kept out of names.md, so `build` still refuses such a word in a text.
    no_names: list[Text] = Field(default_factory=list)
    read: dict[Number, Text]

    @property
    def lists(self):
        return {"people": self.people, "places": self.places, "states": self.states}

    @property
    def entries(self):
        return [entry for entries in self.lists.values() for entry in entries]

    @model_validator(mode="after")
    def one_name_one_entry(self, info: ValidationInfo):  # N1
        say = sink_of(info).say
        told_apart = {check.phrase for check in self.checks if check.needs}
        for kind, entries in self.lists.items():
            names = {entry.name: entry for entry in entries}
            for entry in entries:
                for form in [*(entry.also or ()), *(entry.other_forms or ())]:
                    if form in names and names[form] is not entry:
                        say(
                            f"no form `{form}`, which is the `name` of another entry of `{kind}`,",
                            "N1",
                            entry=f"`{entry.name}` of `{kind}`",
                        )
            bare = {}
            for entry in entries:
                for form in dict.fromkeys(form for form in entry.written if f"the {form}" not in entry.written):
                    bare.setdefault(form, []).append(entry.name)
            for form, sharing in bare.items():
                if len(sharing) > 1 and form not in told_apart and form not in names:
                    say(
                        f"a check with `needs` for the phrase `{form}`, which {' and '.join(sharing)} share,",
                        "N1",
                        entry=f"`{sharing[1]}` of `{kind}`",
                    )
        return self
