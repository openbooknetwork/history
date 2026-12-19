"""The form of a battle's card, `shared/battles/<battle id>/battle.yaml`, as far as the plan holds it: harita owns
the card's form, so a part this model does not name is let through."""

from typing import Annotated, ClassVar

from pydantic import BaseModel, ConfigDict, Field

from story.forms.base import Num, Slug, Text


class Card(BaseModel):
    model_config = ConfigDict(extra="allow", strict=True, frozen=True)
    rule_of: ClassVar[dict] = {"lnglat": "S6", "images": "S6"}

    name: Text
    date: Text
    result: Text
    lnglat: Annotated[list[Num], Field(min_length=2, max_length=2)]  # S6, its first half
    images: list[Slug] = []
