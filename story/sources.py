"""The reading a story is written from, fetched to the story's folder.

Each `<name>.urls` file lists addresses, and their files go to `.<name>/` beside it. A Wikipedia article is
saved as `<Title>.wiki`, its wikitext, and `<Title>.infobox.txt`. A PDF is saved as it is, with its text in a
`.txt` beside it. Any other page is saved as its text, under a name made from its address.
"""

import html
import io
import re
import time
from email.utils import parsedate_to_datetime
from functools import cached_property, lru_cache

import requests
import yaml
from pypdf import PdfReader

from story.articles import ADDRESS, title_of, without_notes
from story.disk import ROOT, addresses

# Each wiki has its own word for a redirect, `#REDIRECT [[...]]`: one word after the mark, then the link.
REDIRECT = re.compile(r"^\s*[#＃][^\s\[\]#*:;]+\s*:?\s*\[\[:?([^\]#|]+)")
HOPS = 5  # the most redirects that are followed from one address
BLOCK = re.compile(
    r"</?(?:p|div|section|article|main|header|footer|nav|aside|ul|ol|li|dl|dt|dd|table|tr|h[1-6]|br|hr|blockquote"
    r"|figure|figcaption|pre|title)\b[^>]*>",
    re.IGNORECASE,
)
HIDDEN = re.compile(r"<(script|style|noscript|svg|template|nav|footer|form)\b[\s\S]*?</\1>", re.IGNORECASE)
ABOUT_A_BOOK = re.compile(r"https?://(?:www\.)?archive\.org/details/([^/?#]+)")
BROWSER = "Mozilla/5.0 (compatible; history sources)"  # some sites refuse a client that names no browser
THIN = 400  # a page with less text than this is an error page or a login wall, and an article a list of titles
GARBLED = 0.1  # the share of characters that could not be read from which a text is no text
CHARSET = re.compile(rb"<meta[^>]*charset\s*=\s*[\"']?\s*([A-Za-z0-9_:.-]+)", re.IGNORECASE)
# What a page means by the name of an older charset, as browsers read it.
MEANT = {"iso-8859-1": "cp1252", "latin-1": "cp1252", "latin1": "cp1252", "us-ascii": "cp1252", "ascii": "cp1252",
         "iso-8859-9": "cp1254", "gb2312": "gb18030", "gbk": "gb18030", "shift_jis": "cp932", "euc-kr": "cp949"}
TRIES, WAIT = 3, 60  # how often a busy site is asked, and the most seconds between two of them
# O16: the marks of a bot check, which a site sends in place of the page. The list grows with each one met. A mark
# counts on a short page alone, so that an article which names the word is not refused: the wall of joan-of-arc was
# some 550 characters (content/joan-of-arc/.plan/run/notes.md).
WALLS = ("Anubis",)
WALL = 2000


def bot_wall(text):
    """The mark of a bot check that a fetched text holds, or nothing where it is the page asked for."""
    return next((mark for mark in WALLS if mark.lower() in text.lower()), None) if len(text) < WALL else None
PAUSE = 0.3  # stays inside Wikipedia's rate limits


def pause_of(answer, tried):
    """The seconds a busy site asks to wait, by its `Retry-After` of seconds or a date, else a few that grow."""
    said = (answer.headers.get("Retry-After") or "").strip()
    if said.isdigit():
        return int(said)
    try:
        return max(parsedate_to_datetime(said).timestamp() - time.time(), 0)
    except (TypeError, ValueError):
        return 5 * 2**tried


def ask(address, **more):
    """The answer at an address. A site that is busy, 429 or 503, is asked again after the time it names, where that
    is no longer than WAIT."""
    for tried in range(TRIES):
        answer = requests.get(address, timeout=60, **more)
        if answer.status_code not in (429, 503) or tried == TRIES - 1:
            break
        pause = pause_of(answer, tried)
        if pause > WAIT:
            break
        time.sleep(pause)
    answer.raise_for_status()
    return answer


def wikitext(language, name, agent):
    for _ in range(HOPS):
        answer = ask(f"https://{language}.wikipedia.org/w/index.php", params={"title": name, "action": "raw"},
                     headers={"User-Agent": agent})
        answer.encoding = "utf-8"
        to = REDIRECT.match(answer.text)
        if not to:
            return answer.text
        name = to[1].strip().replace(" ", "_")
    raise ValueError(f"the article is a redirect that leads on more than {HOPS} times")


def decoded(content, header=""):
    """The text of a page's bytes. UTF-8 is tried first, since bytes that are whole UTF-8 are nothing else, whatever
    a server says; then the charset of the header, then that of the page's `<meta>`."""
    named = re.search(r"charset\s*=\s*[\"']?([^\s\"';,]+)", header or "", re.IGNORECASE)
    meta = CHARSET.search(content[:4096])
    said = [name.lower() for name in (named and named[1], meta and meta[1].decode("ascii", "replace")) if name]
    # the one kind that is whole UTF-8 and means something else: letters written as plain ASCII between marks
    first = [name for name in said if name.startswith("iso-2022") or name.startswith("utf-16")]
    for name in (*first, "utf-8-sig", *said):
        try:
            return content.decode(MEANT.get(name, name))
        except (UnicodeDecodeError, LookupError):
            continue
    for name in (*said, "utf-8-sig"):
        try:
            return content.decode(MEANT.get(name, name), errors="replace")
        except LookupError:
            continue
    return content.decode("utf-8-sig", errors="replace")


def readable(text):
    """The text, or an error where much of it could not be read: its charset or its font is not known."""
    lost = text.count("\ufffd")
    if lost > GARBLED * len(text):
        raise ValueError(f"the text cannot be read: {lost} of its {len(text)} characters are lost")
    return text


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
    """The text of a PDF, a page after a page. `file` is its path or an open file. A scan without a text layer gives
    none."""
    return "\n\n".join(page.extract_text() or "" for page in PdfReader(file).pages).strip()


@lru_cache(maxsize=8192)
def slug(address):
    """A file name for an address: its host and path, with every other run of characters as one hyphen."""

    def clean(text):
        return re.sub(r"[^A-Za-z0-9.]+", "-", text).strip("-")

    url = requests.utils.urlparse(address)
    host = clean(re.sub(r"^www\.", "", url.hostname or ""))
    path = re.sub(r"\.(?:pdf|html?)$", "", url.path, flags=re.IGNORECASE)
    rest = clean(f"{path}?{url.query}" if url.query else path)
    return clean(f"{host}-{rest[-(100 - len(host)):]}")


@lru_cache(maxsize=8192)
def names_of(address):
    """The names an address can have in its folder, as a proof names them: the article and its infobox, or the
    text of a page or a PDF."""
    title = title_of(address)
    return (f"{title}.wiki", f"{title}.infobox.txt") if title else (f"{slug(address)}.txt",)


def book_text(item):
    """The addresses of the whole texts of an item of archive.org."""
    try:
        files = ask(f"https://archive.org/metadata/{item}/files", headers={"User-Agent": BROWSER}).json()["result"]
        names = [one["name"] for one in files if one["name"].endswith("_djvu.txt")]
    except (requests.RequestException, ValueError, KeyError, TypeError):
        return f"https://archive.org/download/{item}/<name>_djvu.txt"
    found = [f"https://archive.org/download/{item}/{requests.utils.quote(name)}" for name in names]
    return " or ".join(found) or "none, since the item has no text"


def page(address):
    """The page at an address, as its bytes and its content type. An address that is gone, or that leads to the
    site's front page or to a page about a book in place of the book, is an error."""
    answer = ask(address, headers={"User-Agent": BROWSER})
    about = ABOUT_A_BOOK.match(answer.url)
    if about:
        raise ValueError(f"the page is about the book and does not hold its text, which is at {book_text(about[1])}")
    if requests.utils.urlparse(answer.url).path in ("", "/") and requests.utils.urlparse(address).path not in ("", "/"):
        raise ValueError(f"the address leads to the front page {answer.url}")
    return answer.content, answer.headers.get("Content-Type", "")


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

    @classmethod
    def at(cls, urls, folder, least):
        """A list and a folder that lie elsewhere than in a story's own folder, such as those of a collection."""
        one = cls(ROOT / "content" / "none", urls.stem, least)
        one.name, one.urls, one.folder, one.site = str(urls.relative_to(ROOT)), urls, folder, ROOT / "site.yaml"
        return one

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
        if len(text) < THIN:
            raise ValueError(f"the article gave {len(text)} characters: it only lists other titles, or is a stub")
        box = infobox(text)
        file.write_text(text)
        file.with_suffix(".infobox.txt").write_text(f"{address}\n\n{without_notes(box) if box else '(no infobox)'}\n")

    def other(self, address, file):
        """A PDF or a page. A page saved from a browser as `.html` beside it is read like a fetched one."""
        by_hand = file.with_suffix(".html")
        content, kind = (by_hand.read_bytes(), "") if by_hand.is_file() else page(address)
        if content[:5] == b"%PDF-":
            text = readable(pdf_text(io.BytesIO(content)))
            file.with_suffix(".pdf").write_bytes(content)
            file.write_text(f"{address}\n\n{text}\n")
            return
        raw = decoded(content, kind)
        text = page_text(raw) if re.search(r"<html|<body|<!doctype html", raw, re.IGNORECASE) else raw.strip()
        readable(text)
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


def refused(task, sources, what):
    """Blocks the task that fetched where every address left without a file is one its own fetch could not get: a
    task that fails is run again in every round of the launcher, and a page that is gone or behind a bot check is
    there no sooner. The message names each address and why, and the launcher prints it as it ends. An address
    not tried yet, or a page saved by hand since, fails the task as before, so the next run fetches it."""
    missing, failed = sources.missing, sources.refused
    if missing and set(missing) <= set(failed):
        said = "; ".join(f"{address}: {failed[address]}" for address in missing)
        what = what if len(missing) == 1 else what + "s"
        task.block(
            f"{len(missing)} {what} of {sources.name} could not be fetched: {said}",
            context={"missing": missing, "failed": failed, "instructions": task.instructions},
        )
