"""The form of `.plan/articles.yaml`, the source reviewer's answers: for each line of `wikipedia.urls`, whether its
article is about what the line's note says.

    read: "3f9c..."                 # the first line of the file the reviewer read, copied
    articles:
      - title: "Battle_of_Coronel"
        about: "A naval battle off the coast of Chile on 1 November 1914."
        answer: same
      - title: "Battle_of_Gibeon"
        about: "Joshua 10, a chapter of the Book of Joshua."
        answer: not-same
        why: "The line names a fight of 1915 in South West Africa. The article is a chapter of the Bible."

story/rules/outline.py holds `read` to the list as it stands (O32) and the entries to its lines (O33).
"""

from typing import ClassVar

from pydantic import ValidationInfo, model_validator

from story.forms.base import Entries, Form, Text, one_of, sink_of

SAME, NOT_SAME = "same", "not-same"


class Answer(Form):
    entry: ClassVar[str] = "the article `{}`"
    key: ClassVar[str] = "title"

    title: Text
    about: Text
    answer: one_of(SAME, NOT_SAME)
    why: Text | None = None

    @model_validator(mode="after")
    def why_goes_with_not_same(self, info: ValidationInfo):
        # `why` becomes what the round's failure says to the producer, so a `not-same` without it asks for nothing
        say = sink_of(info).say
        if self.answer == NOT_SAME and self.why is None:
            say(f"`why`, since its answer is {NOT_SAME},")
        if self.answer == SAME and self.why is not None:
            say(f"no `why`, since its answer is {SAME},")
        return self


class Answers(Form):
    read: Text
    articles: Entries[Answer]
