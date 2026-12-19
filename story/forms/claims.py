"""The form of `.plan/research/<number>.yaml`, the claims of one section. story/claims.py shows the file."""

from typing import ClassVar

from pydantic import ValidationInfo, model_validator

from story.forms.base import ClaimId, Entries, Form, Kind, Slug, Text, one_of, sink_of


class Quote(Form):
    file: Text
    kind: Kind
    quote: Text


class Claim(Form):
    entry: ClassVar[str] = "the claim {}"

    id: ClaimId
    type: one_of("Event", "Person", "Figure", "Battle", "Border")
    says: Text
    standing: one_of("agreed", "single", "disputed", "open")
    pages: list[Slug]
    quotes: list[Quote]
    thin: Text | None = None

    @property
    def section(self):
        return self.id[:3]

    @property
    def wikipedia_alone(self):
        """True where every quote of the claim is of the kind `wikipedia`."""
        return bool(self.quotes) and all(quote.kind == "wikipedia" for quote in self.quotes)

    @model_validator(mode="after")
    def a_thin_figure_says_so(self, info: ValidationInfo):  # L2
        if self.type == "Figure" and self.wikipedia_alone and self.thin is None:
            sink_of(info).say(
                "`thin`, what was searched for a better source, as a Figure that Wikipedia alone gives,", "L2"
            )
        return self


class NotFound(Form):
    entry: ClassVar[str] = "the page `{}` of `not_found`"
    key: ClassVar[str] = "page"

    page: Slug
    says: Text


class Claims(Form):
    claims: Entries[Claim]
    not_found: Entries[NotFound] = Entries()
