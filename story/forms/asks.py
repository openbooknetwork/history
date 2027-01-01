"""The form of an asks file, `.plan/asks/<validation>[-<section>[-<battle>]].yaml`: what the producer of a later
file asks the owner of an earlier one, where a line of its validation is a fault of that earlier file.

    asks:
      - line: "P3 masurian-lakes-1914"     # the key of the line, as the task's context gives it under `ask`
        to: overseer                       # overseer, names, map-architect, zone-planner or
                                           # section-coordinator: the role the context names
        file: brief.yaml                   # the earlier file
        entry: "the section 020"           # the entry of it that is wrong
        says: "The brief gives 020 no battle of the lakes, and two sources place it there."
        answer:                            # the owner writes this, and nobody else
          ruling: stands                   # stands, changed, outline or plan
          reason: "The story tells it in a line of the page `after`."
          brief: 3f9a1c...                 # with `outline` alone: the brief's digest, as the context gives it

`stands`: the earlier file is right, and the line is the asker's to put right. `changed`: the owner changed its
file. `outline`: the brief must change, which only the outline does; the asker waits while the brief is the one the
answer names under `brief`, and once the outline has changed it the line, where it still stands, is the asker's
again. `plan`, in `asks/held-places.yaml` alone: the plan must change, which no task of `build` does; the asker
waits for as long as the line stands. The answer is judged apart from the ask (story/asks.py): a fault in it is the
owner's, never the asker's.
"""

from typing import Any, ClassVar

from pydantic import ConfigDict, Field

from story.forms.base import Entries, Form, Text, one_of

ROLES = ("overseer", "names", "map-architect", "zone-planner", "section-coordinator")
RULINGS = ("stands", "changed", "outline", "plan")


class Answer(Form):
    ruling: one_of(*RULINGS)
    reason: Text
    brief: Text | None = None


class Ask(Form):
    model_config = ConfigDict(populate_by_name=True)

    entry: ClassVar[str] = "the ask on `{}`"
    key: ClassVar[str] = "line"

    line: Text
    to: one_of(*ROLES)
    file: Text
    about: Text = Field(alias="entry")
    says: Text
    answer: Any = None


class Asks(Form):
    asks: Entries[Ask] = Entries()
