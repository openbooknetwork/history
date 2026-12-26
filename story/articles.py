"""The articles of a story's `wikipedia.urls` as their review reads them: for each line its note, and what the
fetched article says it is about, the dates and places of its infobox and its opening paragraph.

A fetch follows a redirect and saves the target's text under the listed title, so a wrong title can hold another
subject's article and still be fetched. Nothing in the file says so. The source reviewer holds each article against
its line's note (the task `review-articles`), and reads this module's text in place of the articles themselves, which
are some hundred times longer.

The tool that writes the reviewer's file, the fingerprint of the producer and the validation of the answers all read
through `Articles`, so the three cannot disagree on what the list holds. The name of an article's file is made here
too, and the fetch of `workflows/outline/sources.py` asks this module for it.
"""

import html
import re
from pathlib import Path
from urllib.parse import unquote

from story.forms import prose
from story.forms.articles import NOT_SAME, Answers
from story.forms.base import read

ADDRESS = re.compile(r"^https?://([a-z-]+)\.wikipedia\.org/wiki/([^?#]+)")
NOTES = (
    (r"<!--[\s\S]*?-->", ""),
    (r"<ref[^>]*/>", ""),
    (r"<ref[^>]*>[\s\S]*?</ref>", ""),
    (r"\{\{(?:efn|sfn|sfnm|harvnb|refn)\b[^{}]*\}\}", ""),
    (r"\n{3,}", "\n\n"),
)
# The lines of an infobox that say when and where its subject was, and what it is a part of: what parts two
# articles of one kind, such as two raids on one town.
FACTS = ("date", "place", "location", "conflict", "partof", "name", "dates", "birth_date", "death_date")
VALUE, OPENING = 160, 600
SHORT = 60  # a line of the lead no longer than this is a caption or a remnant of markup, and no paragraph
NOT_FETCHED, NO_OPENING = "(not fetched)", "(no opening)"
ANSWERS = "articles.yaml"
FILE_LINK = re.compile(r"\[\[(?:File|Image):[^\[\]]*\]\]", re.IGNORECASE)
LINK = re.compile(r"\[\[(?:[^\[\]|]*\|)?([^\[\]|]*)\]\]")
# An argument with a name, `df=y`, sets how a template shows and is no word of the sentence.
NAMED = re.compile(r"\s*[^=|{}\[\]<>]{1,40}=")
# What a line of a table, a list or an indent starts with, an image left with its bars, and a setting of the page.
MARKUP = ("|", "{", "}", "!", "*", "#", ":", ";", "[[", "__")


def title_of(address):
    """The name an article's files have, without their ending, or None for an address that is no article. A file
    has no language in its name, so the articles of two wikis under one title share their files."""
    article = ADDRESS.match(address)
    return re.sub(r'[/\\:*?"<>|]', "_", unquote(article[2])) if article else None


def without_notes(text):
    for pattern, to in NOTES:
        text = re.sub(pattern, to, text, flags=re.IGNORECASE)
    return text


def without_links(text):
    """A wikitext with each link as the words a reader sees, and no image. An image's caption can hold links, so
    the two are taken turn by turn until nothing changes."""
    while True:
        new = LINK.sub(r"\1", FILE_LINK.sub("", text))
        if new == text:
            return text
        text = new


def pieces(text):
    """A wikitext cut at its outermost templates: ("text", words) and ("template", what stands inside the braces),
    in order. A template that is not closed is text."""
    found, depth, start, at = [], 0, 0, 0
    while at < len(text):
        if text.startswith("{{", at):
            if depth == 0:
                found.append(("text", text[start:at]))
                start = at + 2
            depth, at = depth + 1, at + 2
        elif text.startswith("}}", at) and depth:
            depth, at = depth - 1, at + 2
            if depth == 0:
                found.append(("template", text[start : at - 2]))
                start = at
        else:
            at += 1
    if depth:
        start -= 2
    return [*found, ("text", text[start:])]


def arguments(inside):
    """What stands inside a template's braces, cut at its own bars: its name first."""
    found, depth, start, at = [], 0, 0, 0
    while at < len(inside):
        if inside.startswith("{{", at):
            depth, at = depth + 1, at + 2
        elif inside.startswith("}}", at):
            depth, at = max(depth - 1, 0), at + 2
        else:
            if inside[at] == "|" and depth == 0:
                found.append(inside[start:at])
                start = at + 1
            at += 1
    return [*found, inside[start:]]


def said(inside):
    """The words a template leaves in a sentence: its arguments without their names, in order. A date, a ship or a
    foreign word is written as a template, `{{SMS|Emden|1908|6}}`, and a text without them has a hole where the
    subject stood. Which argument a template shows is each template's own rule, so every one is kept."""
    kept = [inline(argument) for argument in arguments(inside)[1:] if not NAMED.match(argument)]
    return " ".join(part for part in kept if part.strip())


def inline(text):
    """A wikitext with each template as the words it leaves."""
    # a template with no words, such as a dash, leaves a space, so the words on its two sides stay apart
    return "".join(words if kind == "text" else said(words) or " " for kind, words in pieces(text))


def tidy(text):
    """A wikitext line without its tags and its marks of bold and italic, on one line."""
    text = html.unescape(re.sub(r"<[^>]+>", " ", text)).replace("\xa0", " ")
    return re.sub(r"\s+", " ", re.sub(r"'{2,}", "", text)).strip()


def cut(text, most):
    return text if len(text) <= most else f"{text[:most]} [cut]"


def opening(wikitext):
    """The first paragraph of an article, before its first heading: its lines up to a blank one, as a reader sees
    them joined. A line that holds templates alone is no part of a paragraph: an infobox, a note above the article,
    a setting of the page. Nor is a line of a table or a list."""
    lead = without_links(without_notes(wikitext.split("\n==")[0]))
    lines, has_words = [""], [False]
    for kind, words in pieces(lead):
        if kind == "template":
            lines[-1] += said(words) or " "
            continue
        first, *rest = words.split("\n")
        lines[-1] += first
        has_words[-1] = has_words[-1] or bool(first.strip())
        for line in rest:
            lines.append(line)
            has_words.append(bool(line.strip()))
    paragraphs = [""]
    for line, words in zip(lines, has_words):
        line = tidy(line)
        if words and line and not line.startswith(MARKUP):
            paragraphs[-1] = f"{paragraphs[-1]} {line}".strip()
        else:
            paragraphs.append("")
    return next((cut(paragraph, OPENING) for paragraph in paragraphs if len(paragraph) > SHORT), NO_OPENING)


def facts(infobox):
    """The lines of FACTS of an article's infobox, as `<name>: <value>`, in the order of the infobox."""
    templates = [words for kind, words in pieces(without_links(without_notes(infobox))) if kind == "template"]
    found = {}
    for argument in arguments(templates[0])[1:] if templates else ():
        name, mark, value = argument.partition("=")
        name, value = name.strip().lower(), tidy(inline(value))
        if mark and name in FACTS and value and name not in found:
            found[name] = cut(value, VALUE)
    return [f"{name}: {value}" for name, value in found.items()]


def on_disk(file):
    # the bytes decoded as `Files.text` decodes them: the tool and the validation must make one fingerprint of a file
    try:
        return file.read_bytes().decode(errors="replace") if file.is_file() else None
    except OSError:
        return None


class Articles:
    """The list of one story's articles. `read` gives the text of a file, or None where it is not there: a
    validation gives the reader of its `Files`, so that a changed article is seen (workflows/AGENTS.md)."""

    def __init__(self, story, read=on_disk):
        self.story, self.read = Path(story), read
        self.folder = self.story / ".wikipedia"
        self.answers = self.story / ".plan" / ANSWERS

    @property
    def lines(self):
        """Each line of the list that names an article: its title and its note."""
        found = prose.url_lines(self.read(self.story / "wikipedia.urls") or "")
        return [(title_of(address), note) for _, address, note, _ in found if address and title_of(address)]

    @property
    def titles(self):
        return [title for title, _ in self.lines]

    def entry(self, title, note):
        wikitext, infobox = (self.read(self.folder / f"{title}{end}") for end in (".wiki", ".infobox.txt"))
        try:
            return {"title": title, "note": note, "infobox": facts(infobox or ""),
                    "opens": NOT_FETCHED if wikitext is None else opening(wikitext)}
        except RecursionError:  # templates nested deeper than any article has them
            return {"title": title, "note": note, "infobox": [], "opens": NO_OPENING}

    @property
    def entries(self):
        return [self.entry(title, note) for title, note in self.lines]

    def fingerprint(self):
        """The fingerprint of the list as its review reads it: a changed address, note, infobox line or opening
        changes it, and an edit deep in an article, a heading of the list or a line moved does not, so none of
        those asks for a new review. Winslow asks for it at every check, so it never raises."""
        from story.reviews import digest  # here, since story.reviews loads Winslow and the rules read titles alone

        return digest(parts=sorted(self.entries, key=lambda entry: (entry["title"], entry["note"])))

    def text(self):
        """What the reviewer reads: the fingerprint, then each article of the list with what it says. The answers
        have one entry a title (O33), so two lines of one title, as two wikis' articles are, make one block with
        the note of each."""
        blocks = {}
        for entry in self.entries:
            blocks.setdefault(entry["title"], []).append(entry)
        out = [f'read: "{self.fingerprint()}"', ""]
        for title, (first, *more) in blocks.items():
            out += [f"## {title}", *(f"line: {entry['note']}" for entry in (first, *more)),
                    *(f"infobox {line}" for line in first["infobox"]), f"opens: {first['opens']}", ""]
        return "\n".join(out)

    def given(self):
        """The answers as they stand: their `read` and the title of each `not-same` with its entry. None where
        they are not written or do not stand by their validation (O32, O33)."""
        from story import rules  # story.rules loads this module for the rules of the answers

        found = rules.run("article-review", self.story)
        form = None if found.unwritten or found.faults else read(Answers, self.answers).value
        if form is None:
            return None
        return form.read, {entry.title: entry for entry in form.articles if entry.answer == NOT_SAME}

    def failures(self):
        """The failures of the round the answers make, one for each `not-same`, or None where no answers stand."""
        given = self.given()
        if given is None:
            return None
        return [{"title": title, "about": entry.about, "says": entry.why} for title, entry in given[1].items()]

    def agrees(self, file):
        """True where a round's file of `find-articles` is the round of the answers as they stand: its fingerprint
        is their `read`, and it has one failure for each `not-same` and no other. Winslow's state of a review is
        read from the round alone, so a round written by hand passes with no answer behind it, or with a
        `not-same` among them: the gate of the list's readers and the reviewer's own check both ask this."""
        given = self.given()
        if given is None or file is None:
            return False
        named = [failure.get("title") for failure in file.failures]
        return file.fingerprint == given[0] and sorted(map(str, named)) == sorted(given[1])
