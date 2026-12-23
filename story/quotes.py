"""How a quote is found in its source. It is apart from story/claims.py, which imports Winslow through
story.reviews: the rules of story/rules/ find a quote the same way, and import no Winslow."""

import re
import unicodedata

WORDS = 4  # a quote of fewer words says nothing a reader can hold against its source
MARKUP = (
    (r"<ref[^>]*/>|<ref[^>]*>[\s\S]*?</ref>|<!--[\s\S]*?-->", ""),
    (r"\[\[(?:[^\]|]*\|)?([^\]]*)\]\]", r"\1"),
    (r"\{\{(?:[^{}|]*\|)*([^{}|]*)\}\}", r"\1"),
    (r"'{2,}", ""),
    (r"[‘’]", "'"),
    (r"[“”]", '"'),
    (r"\s+", " "),
)


def squash(text):
    """A text as its words alone: no markup, one space between words, lower case."""
    text = unicodedata.normalize("NFC", text)
    for pattern, to in MARKUP:
        text = re.sub(pattern, to, text, flags=re.IGNORECASE)
    return text.strip().lower()


def parts(quote):
    """The parts of a quote, squashed: one, or as many as its … divide it into."""
    return [part for part in (part.strip() for part in re.split(r"…|\.\.\.", squash(quote))) if part]


def holds(body, quote):
    """True when a squashed text holds the quote: its parts in order, each after the one before."""
    at = 0
    for part in parts(quote):
        found = body.find(part, at)
        if found < 0:
            return False
        at = found + len(part)
    return True
