"""The reading a story is written from, fetched to the story's folder.

Each `<name>.urls` file lists addresses, and their files go to `.<name>/` beside it. A Wikipedia article is
saved as `<Title>.wiki`, its wikitext, and `<Title>.infobox.txt`. A PDF is saved as it is, with its text in a
`.txt` beside it. Any other page is saved as its text, under a name made from its address.
"""

import html
import re
import time
from functools import cached_property

import requests
import yaml
from pypdf import PdfReader

from story.articles import ADDRESS, title_of, without_notes
from story.disk import addresses

REDIRECT = re.compile(
    r"^#(?:REDIRECT|PŘESMĚRUJ|PŘESMĚROVÁNÍ|WEITERLEITUNG|PRZEKIERUJ|YÖNLENDİRME)\s*\[\[([^\]#|]+)",
    re.IGNORECASE,
)
BLOCK = re.compile(
    r"</?(?:p|div|section|article|main|header|footer|nav|aside|ul|ol|li|dl|dt|dd|table|tr|h[1-6]|br|hr|blockquote"
    r"|figure|figcaption|pre|title)\b[^>]*>",
    re.IGNORECASE,
)
HIDDEN = re.compile(r"<(script|style|noscript|svg|template|nav|footer|form)\b[\s\S]*?</\1>", re.IGNORECASE)
BROWSER = "Mozilla/5.0 (compatible; history sources)"  # some sites refuse a client that names no browser
THIN = 400  # a page with less text than this is an error page or a login wall
# O16: the marks of a bot check, which a site sends in place of the page. The list grows with each one met. A mark
# counts on a short page alone, so that an article which names the word is not refused: the wall of joan-of-arc was
# some 550 characters (content/joan-of-arc/.plan/run/notes.md).
WALLS = ("Anubis",)
WALL = 2000


def bot_wall(text):
    """The mark of a bot check that a fetched text holds, or nothing where it is the page asked for."""
    return next((mark for mark in WALLS if mark.lower() in text.lower()), None) if len(text) < WALL else None
PAUSE = 0.3  # stays inside Wikipedia's rate limits


def wikitext(language, name, agent):
    answer = requests.get(
        f"https://{language}.wikipedia.org/w/index.php",
        params={"title": name, "action": "raw"},
        headers={"User-Agent": agent},
        timeout=60,
    )
    answer.raise_for_status()
    answer.encoding = "utf-8"
    to = REDIRECT.match(answer.text)
    return wikitext(language, to[1].strip().replace(" ", "_"), agent) if to else answer.text


def infobox(text):
    """The first {{Infobox ...}} template, found by counting braces."""
    start = re.search(r"\{\{\s*Infobox", text, re.IGNORECASE)
    if not start:
        return None
    depth, at = 0, start.start()
    while at < len(text) - 1:
        if text.startswith("{{", at):
            depth, at = depth + 1, at + 1
        elif text.startswith("}}", at):
            depth, at = depth - 1, at + 1
            if depth == 0:
                return text[start.start() : at + 1]
        at += 1
    return None


def page_text(page):
    """The text a reader sees on an HTML page, one line a block, without its menus, footer and forms."""
    page = HIDDEN.sub("", re.sub(r"<!--[\s\S]*?-->", "", page))
    page = html.unescape(re.sub(r"<[^>]+>", "", BLOCK.sub("\n", page)))
    lines = (re.sub(r"\s+", " ", line).strip() for line in page.split("\n"))
    return "\n".join(line for line in lines if line)


def pdf_text(file):
    """The text of a PDF, a page after a page. A scan without a text layer gives none."""
    return "\n\n".join(page.extract_text() or "" for page in PdfReader(file).pages).strip()


def slug(address):
    """A file name for an address: its host and path, with every other run of characters as one hyphen."""

    def clean(text):
        return re.sub(r"[^A-Za-z0-9.]+", "-", text).strip("-")

    url = requests.utils.urlparse(address)
    host = clean(re.sub(r"^www\.", "", url.hostname or ""))
    path = re.sub(r"\.(?:pdf|html?)$", "", url.path, flags=re.IGNORECASE)
    rest = clean(f"{path}?{url.query}" if url.query else path)
    return clean(f"{host}-{rest[-(100 - len(host)):]}")


def page(address):
    """The page at an address. An address that is gone, or that leads to the site's front page, is an error."""
    answer = requests.get(address, headers={"User-Agent": BROWSER}, timeout=60)
    answer.raise_for_status()
    if requests.utils.urlparse(answer.url).path in ("", "/") and requests.utils.urlparse(address).path not in ("", "/"):
        raise ValueError(f"the address leads to the front page {answer.url}")
    return answer.content


class Sources:
    """One list of a story's sources and its folder. Every answer is read from the disk. The one thing it keeps is
    `failed`: each address its own last fetch could not get, with the reason, so that the task which fetched says
    which address it is and does not fetch it again in every round (`refused`)."""

    def __init__(self, story, name, least):
        self.failed = {}
        self.name = f"{name}.urls"
        self.urls = story / self.name
        self.folder = story / f".{name}"
        self.site = story.parents[1] / "site.yaml"
        self.least = least  # a story that lists fewer is not surveyed yet

    @property
    def addresses(self):
        """The addresses of the list."""
        return addresses(self.urls)

    def file(self, address):
        """The file an address is saved as, there or not: `.wiki` for an article, else `.pdf` or `.txt`."""
        title = title_of(address)
        if title:
            return self.folder / f"{title}.wiki"
        base = self.folder / slug(address)
        pdf = base.with_name(f"{base.name}.pdf")
        return pdf if pdf.is_file() else base.with_name(f"{base.name}.txt")

    @property
    def files(self):
        """The names of the files an agent reads, one an address: a PDF is read from the `.txt` beside it."""
        files = (self.file(address) for address in self.addresses)
        return [file.with_suffix(".txt").name if file.suffix == ".pdf" else file.name for file in files]

    @property
    def missing(self):
        """The addresses that have no file in the folder."""
        return [address for address in self.addresses if not self.file(address).is_file()]

    @property
    def left_over(self):
        """The names of the article files in the folder that no line of the list names. A title taken off the
        list leaves its files behind, and every reader of the folder takes a file there for a fetched source."""
        ends = (".wiki", ".infobox.txt")
        named = {self.file(address).name.removesuffix(".wiki") for address in self.addresses}
        found = sorted(child.name for child in self.folder.iterdir() if child.is_file()) if self.folder.is_dir() else []
        return [name for name in found
                if any(name.endswith(end) and name.removesuffix(end) not in named for end in ends)]

    def clear(self, log):
        """Takes away each left-over article file."""
        for name in self.left_over:
            (self.folder / name).unlink(missing_ok=True)
            log(f"removed {name}, which no line of {self.name} names")

    def by_hand(self, address):
        """The time a page of an address was saved from a browser, as the `.html` beside its file, or nothing."""
        file = self.file(address).with_suffix(".html")
        return file.stat().st_mtime_ns if file.is_file() else None

    @property
    def refused(self):
        """The addresses with no file that a fetch of this object tried and could not get, each with the reason. An
        address whose page was saved by hand since then is not among them: the next fetch reads that page."""
        kept = {address: self.failed.get(address) for address in self.missing}
        return {address: one[0] for address, one in kept.items() if one and one[1] == self.by_hand(address)}

    @cached_property
    def agent(self):
        """Wikimedia asks for a contact in the user agent: the book's title and its repository, from site.yaml."""
        site = (yaml.safe_load(self.site.read_text()) or {}) if self.site.is_file() else {}
        title = site.get("title")
        title = next(iter(title.values())) if isinstance(title, dict) else title
        return f"{title or 'history'} sources ({site.get('repository') or site.get('url') or ''})"

    def article(self, address, file):
        article = ADDRESS.match(address)
        text = wikitext(article[1], requests.utils.unquote(article[2]), self.agent)
        box = infobox(text)
        file.write_text(text)
        file.with_suffix(".infobox.txt").write_text(f"{address}\n\n{without_notes(box) if box else '(no infobox)'}\n")

    def other(self, address, file):
        """A PDF or a page. A page saved from a browser as `.html` beside it is read like a fetched one."""
        by_hand = file.with_suffix(".html")
        content = by_hand.read_bytes() if by_hand.is_file() else page(address)
        if content[:5] == b"%PDF-":
            pdf = file.with_suffix(".pdf")
            pdf.write_bytes(content)
            file.write_text(f"{address}\n\n{pdf_text(pdf)}\n")
            return
        raw = content.decode("utf-8-sig", errors="replace")
        text = page_text(raw) if re.search(r"<html|<body|<!doctype html", raw, re.IGNORECASE) else raw.strip()
        if len(text) < THIN:
            raise ValueError(f"the page gave {len(text)} characters of text")
        if bot_wall(text):
            raise ValueError(f"the page is a bot check, by its mark `{bot_wall(text)}`, and not the page asked for")
        file.write_text(f"{address}\n\n{text}\n")

    def fetch(self, log):
        """Fetches each address that has no file yet."""
        self.folder.mkdir(parents=True, exist_ok=True)
        for address in self.missing:
            file = self.file(address)
            try:
                self.article(address, file) if ADDRESS.match(address) else self.other(address, file)
                self.failed.pop(address, None)
                log(f"fetched {file.name}")
            except Exception as error:
                self.failed[address] = (str(error), self.by_hand(address))
                log(f"FAILED {address}: {error}")
            time.sleep(PAUSE)
