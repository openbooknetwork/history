"""The claims of one section of a story, `.plan/research/<number>.yaml`: what the sources say that the section's
pages rest on, each claim with the words of a source that carry it.

    claims:
      - id: "040.3"                  # <section number>.<n>, kept for good
        type: Figure                 # Event, Person, Figure, Battle or Border
        says: "The French force that marched on Jargeau numbered about 1,200 lances."
        standing: single             # agreed, single, disputed or open, as agents/evidence.md has them
        pages: [jargeau]             # the pages of the section that rest on it, and no phase page
        quotes:
          - file: archive.org-download-chroniquesdeperc00cagn-djvu.txt.txt
            kind: primary            # wikipedia, scholarly, primary or institution
            quote: "we found ourselves to number about 1,200 lances"
        thin: "searched Monstrelet and Cagny"   # only on a claim the story turns on that wikipedia alone gives
    not_found:                       # a page whose `tells` no source read gives, with what was searched
      - page: the-voices
        says: "No source read gives the year of the first voice."

The file is read with every value as text. A quote is found in its file by its words alone: markup, case and
spacing are left out of the comparison, and a quote with … in it is found part by part, in order.
"""

import hashlib
import re
import unicodedata

from story.disk import read_text_yaml, tally
from story.reviews import digest
from story.rulings import Rulings

# The claims are only read: no reader of Claims changes a claim or its quotes, so the memo's own data is handed
# out with copy=False.
TYPES = ("Event", "Person", "Figure", "Battle", "Border")
STANDINGS = ("agreed", "single", "disputed", "open")
KINDS = ("wikipedia", "scholarly", "primary", "institution")
FOLDERS = (".wikipedia", ".references")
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


class Claims:
    """The claims of one section. It holds no state: every answer is read from the story's folder."""

    def __init__(self, story, number):
        self.story, self.number = story, number
        self.file = story / ".plan" / "research" / f"{number}.yaml"

    def fingerprint(self):
        """The fingerprint of the researcher's work: the claims file."""
        return digest(paths=[self.file])

    @property
    def entries(self):
        """The claims as they parse, each a mapping: none where the file is missing or holds no such list."""
        data, _ = self.read() if self.file.is_file() else (None, None)
        claims = data.get("claims") if isinstance(data, dict) else None
        return [claim for claim in claims if isinstance(claim, dict)] if isinstance(claims, list) else []

    @property
    def said(self):
        """What stands for what the claims say: it changes when a claim comes, goes or says another thing, and not
        with a quote, a standing, the order of the claims or the spacing of the words."""
        claims = self.entries
        pairs = [(str(claim.get("id")), " ".join(str(claim.get("says") or "").split())) for claim in claims]
        return hashlib.sha256(repr(sorted(pairs)).encode()).hexdigest()

    @property
    def ids(self):
        """The ids of the claims."""
        return [claim.get("id") for claim in self.entries]

    @property
    def thin(self):
        """The claims marked `thin`, each with what the person who rules on it needs."""
        return [{"claim": claim.get("id"), "says": claim.get("says"), "searched": claim["thin"],
                 "pages": claim.get("pages")} for claim in self.entries if claim.get("thin")]

    def read(self):
        """The file as it parses, with every value as text, and what stops it from parsing."""
        return read_text_yaml(self.file, copy=False)

    def source(self, name):
        """The file of a source by its bare name, in the folder of the fetched articles or of the other sources."""
        if not (isinstance(name, str) and name and "/" not in name and "\\" not in name and name not in (".", "..")):
            return None
        return next((file for file in (self.story / folder / name for folder in FOLDERS) if file.is_file()), None)

    def quote_lacks(self, quote, texts):
        """What one quote lacks, or nothing."""
        name, words = quote.get("file"), quote.get("quote")
        file = self.source(name)
        if not file:
            return f"a fetched file, by its name alone, for the quote of `{name}`"
        if quote.get("kind") not in KINDS:
            return f"a `kind` of {', '.join(KINDS)} for the quote of `{name}`"
        if not (isinstance(words, str) and len(" ".join(parts(words)).split()) >= WORDS):
            return f"at least {WORDS} words of the source for the quote of `{name}`"
        if file not in texts:
            texts[file] = squash(file.read_text(errors="replace"))
        return None if holds(texts[file], words) else f"a quote that stands in `{name}`"

    def claim_lacks(self, claim, pages, texts):
        """What one claim lacks, each as the part of a line that follows the claim's id."""
        lacks = []
        if claim.get("type") not in TYPES:
            lacks.append(f"a `type` of {', '.join(TYPES)}")
        if not (isinstance(claim.get("says"), str) and claim["says"].strip()):
            lacks.append("what it `says`")
        if claim.get("standing") not in STANDINGS:
            lacks.append(f"a `standing` of {', '.join(STANDINGS)}")
        named = claim.get("pages")
        if not (isinstance(named, list) and named and all(page in pages for page in named)):
            lacks.append("`pages` that are pages of the section's list and no phase pages")
        quotes = claim.get("quotes")
        if not (isinstance(quotes, list) and quotes and all(isinstance(quote, dict) for quote in quotes)):
            return [*lacks, "`quotes`, each with its `file`, its `kind` and its `quote`"]
        lacks += [lack for lack in (self.quote_lacks(quote, texts) for quote in quotes) if lack]
        files = {quote.get("file") for quote in quotes if isinstance(quote.get("file"), str)}
        if claim.get("standing") in ("agreed", "disputed") and len(files) < 2:
            lacks.append(f"quotes of two files, as a claim that is {claim['standing']} has two accounts")
        return lacks + self.thin_lacks(claim, quotes)

    @staticmethod
    def thin_lacks(claim, quotes):
        """What the mark `thin` of a claim lacks: it says what was searched, and no better source carries the claim."""
        if "thin" not in claim:
            return []
        thin = claim["thin"]
        if not (isinstance(thin, str) and len(thin.split()) >= 2):
            return ["what was searched for a better source, under `thin`"]
        better = any(quote.get("kind") != "wikipedia" for quote in quotes)
        return ["no `thin`, as a source that is not wikipedia carries it,"] if better else []

    def lacks(self, pages):
        """What the claims lack, a line each: nothing where they are whole. `pages` are the ids of the section's
        pages that are no phase pages."""
        name = f"research/{self.number}.yaml"
        if not self.file.is_file():
            return [f"{name} is not written"]
        data, problem = self.read()
        if problem:
            return [f"{name} is no YAML, {problem}"]
        claims = data.get("claims") if isinstance(data, dict) else None
        if not (isinstance(claims, list) and claims):
            return [f"{name}: the list `claims`"]
        lacks, texts = [], {}
        for claim in claims:
            ident = claim.get("id") if isinstance(claim, dict) else None
            if not (isinstance(ident, str) and re.fullmatch(rf"{self.number}\.\d+", ident)):
                lacks.append(f"a mapping with an `id` of the form {self.number}.<n> for each entry of `claims`")
                continue
            lacks += [f"{lack} for the claim {ident}" for lack in self.claim_lacks(claim, pages, texts)]
        ids = [claim.get("id") for claim in claims if isinstance(claim, dict) and isinstance(claim.get("id"), str)]
        lacks += [f"one claim only with the id {ident}" for ident in dict.fromkeys(ids) if ids.count(ident) > 1]
        covered = {page for claim in claims if isinstance(claim, dict) for page in claim.get("pages") or []}
        missing = data.get("not_found") if isinstance(data.get("not_found"), list) else []
        for entry in missing:
            whole = isinstance(entry, dict) and entry.get("page") in pages and str(entry.get("says") or "").strip()
            if whole:
                covered.add(entry["page"])
            else:
                lacks.append("a `page` of the section and what it `says` for each entry of `not_found`")
        bare = [page for page in pages if page not in covered]
        return lacks + [f"a claim, or an entry of `not_found`, for the page `{page}`" for page in bare]


def read_from(story, numbers):
    """For each section, what stands for what its claims say now, and the ids of every claim of the story but those
    marked `thin` and ruled to be dropped: what a file decided from the claims records under `read`, and what a
    `claim` of it may name. A ruling holds for a claim only while it bears the mark."""
    sections = [Claims(story, number) for number in numbers]
    said = {claims.number: claims.said for claims in sections}
    dropped = Rulings(story).thin_ruled("drop") & {claim["claim"] for claims in sections for claim in claims.thin}
    return said, {ident for claims in sections for ident in claims.ids if isinstance(ident, str)} - dropped


def in_short(lacks):
    """What is lacking in a line: each kind of gap once, with how many claims, quotes or pages have it."""
    return tally(
        lacks,
        (r" for the claim \d{3}\.\d+| for the quote of `[^`]*`| in `[^`]*`| for the page `[^`]*`", ""),
        (r"(?<=with the id) \d{3}\.\d+|(?<=is no YAML),.*$", ""),
    )
