"""How a quote is found in its source. It is apart from story/claims.py, which imports Winslow through
story.reviews: the rules of story/rules/ find a quote the same way, and import no Winslow."""

import re
import unicodedata
from functools import lru_cache

WORDS = 4  # a quote of fewer words says nothing a reader can hold against its source
UNSPACED = re.compile(r"[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]")  # Chinese and Japanese
MARKUP = (
    (r"<ref[^>]*/>|<ref[^>]*>[\s\S]*?</ref>|<!--[\s\S]*?-->", ""),
    (r"\[\[(?:[^\]|]*\|)?([^\]]*)\]\]", r"\1"),
    (r"\{\{(?:[^{}|]*\|)*([^{}|]*)\}\}", r"\1"),
    (r"'{2,}", ""),
    (r"[‘’]", "'"),
    (r"[“”]", '"'),
    (r"\s+", " "),
)
# Two or three letters that a print draws as one sign.
LIGATURES = {"\ufb00": "ff", "\ufb01": "fi", "\ufb02": "fl", "\ufb03": "ffi", "\ufb04": "ffl", "\ufb05": "st",
             "\ufb06": "st"}
LIGATURE = re.compile("[\ufb00-\ufb06]")
# The hyphens of a print, with the space that a line's end left after one. The soft one, \u00ad, shows there alone.
HYPHEN = "[-\u00ad\u2010\u2011\u00ac]"
JOINED = re.compile(rf"(?<=[^\W\d_]){HYPHEN} ?(?=[^\W\d_])")
LINE_END = re.compile(rf"(?<=\w){HYPHEN} (?=\w)")


def letters(text):
    """A text with each ligature as its letters."""
    return LIGATURE.sub(lambda sign: LIGATURES[sign[0]], text)


@lru_cache(maxsize=1024)
def squash(text):
    """A text as its words alone: no markup, one space between words, lower case. It is kept: a list of a collection
    has hundreds of quotes from one long file."""
    text = letters(unicodedata.normalize("NFC", text))
    for pattern, to in MARKUP:
        text = re.sub(pattern, to, text, flags=re.IGNORECASE)
    return text.strip().lower()


def parts(quote):
    """The parts of a quote, squashed: one, or as many as its … divide it into."""
    return [part for part in (part.strip() for part in re.split(r"…|\.\.\.", squash(quote))) if part]


def length(quote):
    """The words of a quote. Chinese and Japanese put no space between words: two of their characters count as one."""
    text = " ".join(parts(quote))
    return len(UNSPACED.sub("", text).split()) + len(UNSPACED.findall(text)) // 2


@lru_cache(maxsize=1024)
def broken(piece):
    """A pattern for a squashed piece of a quote as a print may break it: a hyphen may stand or be left out between
    two letters, and a line may end after any hyphen. So `campaigns` finds `cam- paigns`, and `non-aggression` finds
    `non- aggression`. A hyphen beside a figure must stand in both."""
    out, last = [], ""
    for sign in LINE_END.sub("-", JOINED.sub("", piece)):
        if last.isalpha() and sign.isalpha():
            out.append(f"(?:{HYPHEN} ?)?")
        out.append(f"{HYPHEN} ?" if re.match(HYPHEN, sign) else re.escape(sign))
        last = sign
    return re.compile("".join(out))


def as_it_is(body, piece, start, end):
    at = body.find(piece, start, end)
    return None if at < 0 else (at, at + len(piece))


def as_broken(body, piece, start, end):
    found = broken(piece).search(body, start, end)
    return found and found.span()


def places(body, pieces, within=None):
    """Where a squashed text holds the squashed pieces of a quote, a (start, end) each: in order, and each at most
    `within` characters after the one before it, where that is given. The words as they stand come first: only where
    they are nowhere is the text read as a print breaks it."""
    if not pieces:
        return
    for find in (as_it_is, as_broken):
        none, at = True, 0
        while first := find(body, pieces[0], at, len(body)):
            last = first
            for piece in pieces[1:]:
                last = find(body, piece, last[1], len(body) if within is None else last[1] + within + len(piece))
                if last is None:
                    break
            else:
                none = False
                yield first[0], last[1]
            if last is None and within is None:
                break  # a later first piece leaves the others less room
            at = first[1]
        if not none:
            return


def stand(body, pieces):
    """True when a squashed text holds the squashed pieces in order."""
    return not pieces or any(True for _ in places(body, pieces))


def holds(body, quote):
    """True when a squashed text holds the quote: its parts in order, each after the one before."""
    return stand(body, parts(quote))
