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

from story.disk import addresses

ADDRESS = re.compile(r"^https?://([a-z-]+)\.wikipedia\.org/wiki/([^?#]+)")
REDIRECT = re.compile(
    r"^#(?:REDIRECT|PŘESMĚRUJ|PŘESMĚROVÁNÍ|WEITERLEITUNG|PRZEKIERUJ|YÖNLENDİRME)\s*\[\[([^\]#|]+)",
    re.IGNORECASE,
)
NOTES = (
    (r"<!--[\s\S]*?-->", ""),
    (r"<ref[^>]*/>", ""),
    (r"<ref[^>]*>[\s\S]*?</ref>", ""),
    (r"\{\{(?:efn|sfn|sfnm|harvnb|refn)\b[^{}]*\}\}", ""),
    (r"\n{3,}", "\n\n"),
)
BLOCK = re.compile(
    r"</?(?:p|div|section|article|main|header|footer|nav|aside|ul|ol|li|dl|dt|dd|table|tr|h[1-6]|br|hr|blockquote"
    r"|figure|figcaption|pre|title)\b[^>]*>",
    re.IGNORECASE,
)
HIDDEN = re.compile(r"<(script|style|noscript|svg|template|nav|footer|form)\b[\s\S]*?</\1>", re.IGNORECASE)
BROWSER = "Mozilla/5.0 (compatible; history sources)"  # some sites refuse a client that names no browser
THIN = 400  # a page with less text than this is an error page or a login wall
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


def without_notes(text):
    for pattern, to in NOTES:
        text = re.sub(pattern, to, text, flags=re.IGNORECASE)
    return text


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
    """One list of a story's sources and its folder. It holds no state: every answer is read from the disk."""

    def __init__(self, story, name, least):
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
        article = ADDRESS.match(address)
        if article:
            title = re.sub(r'[/\\:*?"<>|]', "_", requests.utils.unquote(article[2]))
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
        file.write_text(f"{address}\n\n{text}\n")

    def fetch(self, log=print):
        """Fetches each address that has no file yet. Returns the addresses that failed."""
        self.folder.mkdir(parents=True, exist_ok=True)
        failed = []
        for address in self.missing:
            file = self.file(address)
            try:
                self.article(address, file) if ADDRESS.match(address) else self.other(address, file)
                log(f"fetched {file.name}")
            except Exception as error:
                failed.append(address)
                log(f"FAILED {address}: {error}")
            time.sleep(PAUSE)
        return failed
