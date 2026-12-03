"""Searches Wikimedia Commons for each page's queries and downloads candidate photos for review. Ported from
scripts/fetch-candidates.mjs; run from the repository root, with the network:

    python -m story.images.fetch_candidates [story] [--limit 6] [--pages a,b] [--queries file] [--out name]

It reads scripts/image-queries.yaml or the --queries file and writes <story folder>/.candidates/<page>/ and
.candidates/index.yaml; --out writes into .candidates/<name>/ instead. --pages fetches those pages again, and a
page index.yaml holds already is skipped. A file the book already holds, by its Commons page or by its bytes, is
not kept: index.yaml lists it with held: <id>. Then it draws the candidates as sheets with
`candidates_sheet()`.

All HTTP goes through requests, with pauses and retries. index.yaml is written with PyYAML, and the folders of
images are found as kitap's imageIndex and findImage find them. `fetch_candidates()` returns the index and the
lines it printed; it raises Crash where it cannot go on."""

import hashlib
import json
import os
import re
import sys
import time
import urllib.parse

import requests
import yaml

from story.images.contact_sheet import Crash, draw_label, new_sheet, paste_thumb, thumbnail
from story import yamlread
from story.validators.common import say, story_dir, write_text

API = "https://commons.wikimedia.org/w/api.php"
BITMAP = re.compile(r"\.(?:jpe?g|png|tiff?)\Z", re.I)
# Wikimedia asks for a contact in the user agent and throttles unnamed clients harder
HEADERS = {"User-Agent": "OpenHistoryBook-image-fetch/0.3 (https://github.com/openbooknetwork/history)"}
SHEET_USAGE = "usage: the sheets of a fetch: <story> <the fetch's name>, from the repo root"
SW, SH, SLABEL, SCOLS, SPER = 210, 170, 22, 6, 24


class FetchError(Exception):
    """A request that failed for good, with the status or the reason."""


def join(*parts):
    """The parts that are not empty joined as a path and normalised."""
    return os.path.normpath(os.path.join(*[p for p in parts if p] or ["."]))


def field(value, key):
    """value[key] of a mapping, None for a missing key or a value that is no mapping."""
    return value.get(key) if isinstance(value, dict) else None


def figure(x):
    """A number as a message or a query prints it: 12 for 12.0."""
    return str(int(x)) if isinstance(x, float) and x.is_integer() else str(x)


def same_source(url):
    """kitap's sameSource: a source as a page address, so File%3AA%20b.jpg over http and File:A_b.jpg over https
    are one source; the value itself where it is no URL."""
    parts = urllib.parse.urlsplit(url if isinstance(url, str) else str(url))
    if not parts.scheme or not parts.netloc:
        return url
    host = (parts.hostname or "") + (f":{parts.port}" if parts.port not in (None, 80, 443) else "")
    path = urllib.parse.unquote(parts.path or "/").replace(" ", "_")
    return host + path + (f"?{parts.query}" if parts.query else "")


# --- kitap's image index -----------------------------------------------------------------------------------------

IMAGE_FILE = re.compile(r"image\.\w+\Z", re.A)


def library_items(folder, is_item, skip=lambda d: False):
    """kitap's libraryItems: the items below a folder at any depth by folder name, each folder in sorted order.
    Raises Crash for one name in two groups, as kitap throws."""
    items = {}

    def walk(d):
        """One folder: its items, and its groups walked."""
        for name in sorted(os.listdir(d)):
            full = join(d, name)
            if name.startswith(".") or not os.path.isdir(full) or skip(full):
                continue
            if not is_item(full):
                walk(full)
                continue
            if name in items:
                raise Crash(f"{items[name]} and {full} have one name, rename one")
            items[name] = full
    if os.path.exists(folder):
        walk(folder)
    return items


def _is_image(d):
    """A folder that holds image.yaml or the image itself."""
    return any(IMAGE_FILE.match(f) for f in os.listdir(d))


def _read_meta(d):
    """An image folder's image.yaml, {} where it is missing or does not read."""
    try:
        meta = yamlread.load(yamlread.read(join(d, "image.yaml")))
    except (OSError, yamlread.YamlError):
        return {}
    return meta if isinstance(meta, dict) else {}


def image_index(root="."):
    """kitap's imageIndex: every image folder of the content, content/shared/images first, then each story's, with
    its id, folder, original on this machine and the source and sha256 of its image.yaml."""
    content, index = join(root, "content"), []

    def folders(folder, story):
        """The image folders of one library."""
        for image_id, d in library_items(folder, _is_image).items():
            meta = _read_meta(d)
            files = [f for f in sorted(os.listdir(d)) if IMAGE_FILE.match(f) and f != "image.yaml"]
            name = meta.get("file")
            f = name if isinstance(name, str) and name in files else files[0] if files else None
            file = join(d, f) if f else None
            index.append({"id": image_id, "story": story, "dir": d, "file": file,
                          "source": meta.get("source"), "sha256": meta.get("sha256")})
    folders(join(content, "shared", "images"), None)
    stories = library_items(content, lambda d: os.path.exists(join(d, "story.yaml")),
                            lambda d: d == join(content, "shared"))
    for story, d in stories.items():
        folders(join(d, "shared", "images"), story)
    return index


def sha256(file):
    """The sha256 of a file's bytes, in hex."""
    with open(file, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def find_image(index, source=None, file=None):
    """kitap's findImage: the image folder that holds a source, else the one whose original has a file's bytes, by
    the sha256 of its image.yaml or of its original. None where there is none."""
    if source:
        want = same_source(source)
        hit = next((i for i in index if i["source"] and same_source(i["source"]) == want), None)
        if hit:
            return hit
    if file:
        digest = sha256(file)
        for i in index:
            # a folder without a sha256 hashes its original, which only happens before kitap rehash
            if (i["sha256"] if i["sha256"] is not None else sha256(i["file"]) if i["file"] else None) == digest:
                return i
    return None


# --- index.yaml -----------------------------------------------------------------------------------------------

def dump(value):
    """A YAML text of the index, its lines folded at 120 characters."""
    return yaml.safe_dump(value, allow_unicode=True, sort_keys=False, width=120)


# --- the candidate sheets of scripts/candidates-sheet.mjs ----------------------------------------------------------

def _esc(text):
    """A text with <, & and > as entities."""
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def candidates_sheet(story, name):
    """The candidates of a fetch as sheets of numbered thumbnails, 24 a sheet, written beside its index.yaml:
    (status, stdout, stderr) of the command, and the sheets' layout."""
    folder = story_dir(story) if story else None
    if not folder or not name:
        return 2, "", SHEET_USAGE + "\n", []
    root = join(str(folder), ".candidates", name)
    if not os.path.exists(root):
        return 2, "", f"{root} is missing: uv run python -m story.images.fetch_candidates writes it\n", []
    try:
        index = yamlread.load(yamlread.read(join(root, "index.yaml")))
    except (OSError, yamlread.YamlError):
        index = {}
    index = {} if index is None else index
    lines, layouts = [], []
    pages = [n for n in os.listdir(root) if os.path.isdir(join(root, n)) and not os.path.islink(join(root, n))]
    for page in sorted(pages):
        files = sorted(f for f in os.listdir(join(root, page)) if re.match(r"[0-9]+-", f))
        listed = field(index, page)
        meta = {}
        for c in listed if isinstance(listed, list) else []:
            if c is None:
                raise Crash(f"{join(root, 'index.yaml')}: the page {page} lists null for a candidate")
            meta[c.get("file") if isinstance(c, dict) else None] = c
        for s in range((len(files) + SPER - 1) // SPER):
            part = files[s * SPER:(s + 1) * SPER]
            sheet = new_sheet(SCOLS, (len(part) + SCOLS - 1) // SCOLS, SW, SH + SLABEL)
            layout = []
            for i, f in enumerate(part):
                left, top = (i % SCOLS) * SW, (i // SCOLS) * (SH + SLABEL)
                m = meta.get(f)
                thumb = thumbnail(join(root, page, f), SW - 8, SH - 8)
                if thumb:
                    paste_thumb(sheet, thumb, left + 4, top + 4)
                lic = field(m, "license")
                lic = "" if lic is None else str(lic)
                text = f"{f[:2]}  {lic}{'' if thumb else '  (no picture)'}"[:32]
                draw_label(sheet, left, top + SH, SW, _esc(text), (0x11, 0x11, 0x11), 15, (255, 255, 255, 255))
                layout.append({"file": f, "label": text, "picture": thumb is not None})
            out = join(root, f"{page}-sheet-{s + 1}.png")
            sheet.save(out, "PNG")
            layouts.append({"file": out, "tiles": layout})
            lines.append(f"  {out}  ({len(part)} candidates, {part[0][:2]} to {part[-1][:2]})")
    text = (f"{len(lines)} sheets. Read them together, in one turn, then open at full size only a candidate you would "
            f"choose:\n" + "\n".join(lines) + f"\nEach candidate's author, date, licence and description are in "
            f"{join(root, 'index.yaml')}.\n")
    return 0, text, "", layouts


def sheet_command(args):
    """The sheets of a fetch, as the retired candidates-sheet script made them: its status, stdout and stderr, a crash
    as the line naming its error."""
    try:
        status, out, err, _ = candidates_sheet(*(list(args) + [None, None])[:2])
    except Crash as e:
        return 1, "", f"{e}\n"
    return status, out, err


# --- the fetch ---------------------------------------------------------------------------------------------------

class _Fetch:
    """One run: its options, the log of what it prints, and its requests."""

    def __init__(self, log, pause):
        self.log, self.pause = log, pause
        self.session = requests.Session()

    def get(self, url):
        """The answer to a GET, waiting as Commons asks on a 429 or a 5xx, or doubling from two seconds, up to six
        tries. A dropped connection is retried as a 5xx. Raises FetchError where it gives up."""
        for attempt in range(7):
            try:
                res = self.session.get(url, headers=HEADERS, timeout=(60, 600))
                status, after = res.status_code, res.headers.get("retry-after")
            except requests.RequestException:
                if attempt >= 6:
                    raise FetchError("fetch failed") from None
                res, status, after = None, 599, None
            if res is not None and 200 <= status <= 299:
                return res
            if (status == 429 or status >= 500) and attempt < 6:
                try:
                    wait = float(after) * 1000
                except (TypeError, ValueError):
                    wait = 0
                wait = wait or 2000 * 2 ** attempt
                self.log(f"  {status}, waiting {figure(wait / 1000)}s")
                self.pause(max(wait, 0) / 1000)
                continue
            raise FetchError(f"{status} for {url}")
        raise AssertionError("the loop returns or raises")

    def api(self, params, base=API):
        """A call of a MediaWiki API, its JSON."""
        try:
            res = self.get(base + "?" + urllib.parse.urlencode({"format": "json", **params}))
        except FetchError as e:
            raise Crash(f"no answer: {e}") from None
        return json.loads(res.content.decode("utf-8", "replace"))


def strip(value):
    """A text with its tags removed, white space made one space, trimmed."""
    text = re.sub(r"<[^>]+>", "", "" if value is None else value if isinstance(value, str) else str(value))
    return re.sub(r"\s+", " ", text).strip()


def article_api(article):
    """The API and the title of an article: a Wikipedia URL, or an English Wikipedia title."""
    if not isinstance(article, str):
        raise Crash(f"an article is no text: {article!r}")
    m = re.match(r"https?://([a-z-]+)\.wikipedia\.org/wiki/([^?#]+)", article)
    if not m:
        return "https://en.wikipedia.org/w/api.php", article
    return f"https://{m[1]}.wikipedia.org/w/api.php", urllib.parse.unquote(m[2]).replace("_", " ")


def _pages(answer):
    """The pages of an answer, in the order the API gave them."""
    pages = field(field(answer, "query"), "pages")
    return list(pages.values()) if isinstance(pages, dict) else []


def _arg(argv, name):
    """The value after an option, None where the option is not given or ends the line."""
    if name not in argv:
        return None
    i = argv.index(name)
    return argv[i + 1] if i + 1 < len(argv) else None


def _first(hits, limit):
    """The first hits, as many as the limit says."""
    return hits[:limit]


def _each(value, what):
    """The items of a list, none for nothing; anything else is a fault of the queries file."""
    if value is None:
        return []
    if isinstance(value, list):
        return value
    raise Crash(f"{what} is no list: {value!r}")


def fetch_candidates(argv, log=lambda line: say("out", line), pause=time.sleep):
    """A run for its command line arguments: logs each line it prints, writes the candidates and
    index.yaml, draws the sheets. Returns {index_file, index, status}; status 2 with the message logged to stderr
    where the story has no queries. Raises Crash where it cannot go on."""
    story = argv[0] if argv and argv[0] and not argv[0].startswith("--") else "ataturk-turkish-republic"
    limit = _arg(argv, "--limit")
    if limit is not None and not limit.strip().isdigit():
        raise Crash("--limit takes a whole number")
    limit = 6 if limit is None else int(limit)
    pages_arg = _arg(argv, "--pages")
    only = pages_arg.split(",") if isinstance(pages_arg, str) else None
    queries_file = _arg(argv, "--queries")
    queries_file = queries_file if isinstance(queries_file, str) else "scripts/image-queries.yaml"
    try:
        text = yamlread.read(queries_file)
    except FileNotFoundError:
        raise Crash(f"no file {queries_file}") from None
    try:
        all_queries = yamlread.load(text)
    except yamlread.YamlError as e:
        raise Crash(f"{queries_file}: {e.line}") from None
    if all_queries is None:
        raise Crash(f"{queries_file} holds nothing")
    queries = field(all_queries, story)
    if not queries:
        say("err", f'no queries for story "{story}" in {queries_file}')
        return {"status": 2}
    out = _arg(argv, "--out")
    folder = story_dir(story)
    out_dir = join(str(folder) if folder else join("content", story), ".candidates",
                   out if isinstance(out, str) else "")
    os.makedirs(out_dir, exist_ok=True)
    run = _Fetch(log, pause)

    # resume: pages already in index.yaml are kept and skipped
    index_file = join(out_dir, "index.yaml")
    index = {}
    if os.path.exists(index_file):
        try:
            index = yamlread.load(yamlread.read(index_file))
        except yamlread.YamlError as e:
            raise Crash(f"{index_file}: {e.line}") from None
        index = {} if index is None else index

    def save():
        """index.yaml as it stands."""
        write_text(index_file, dump(index))
    # every image folder of the book, to skip what a story or content/shared/images/ holds already
    held = image_index(".")
    seen = set()
    for value in index.values():
        for c in value if isinstance(value, list) else [value]:
            if c is None:
                raise Crash(f"{index_file}: a page lists null for a candidate")
            seen.add(f"File:{field(c, 'title')}")
    pages = queries.items() if isinstance(queries, dict) else enumerate(_each(queries, f"the queries of {story}"))
    for page, spec in pages:
        page = str(page)
        if only is not None and page not in only:
            continue
        if only is not None and index.get(page):
            for c in _each(index[page], f"{index_file}: {page}"):
                seen.discard(f"File:{field(c, 'title')}")
            del index[page]
            _remove(join(out_dir, page))
        if index.get(page):
            log(f"{page}: done earlier, skipping")
            continue
        if spec is None:
            raise Crash(f"{queries_file}: the page {page} of {story} has no queries")
        listed = isinstance(spec, list)
        terms = spec if listed else _each(field(spec, "queries"), f"{queries_file}: the queries of {page}")
        files = [] if listed else _each(field(spec, "files"), f"{queries_file}: the files of {page}")
        articles = [] if listed else _each(field(spec, "articles"), f"{queries_file}: the articles of {page}")
        titles = []
        for f in files:
            if not isinstance(f, str):
                raise Crash(f"{queries_file}: a file of {page} is no text: {f!r}")
            titles.append(f if f.startswith("File:") else "File:" + f)
        # Every bitmap an article uses. Files local to Wikipedia, usually non-free, have no Commons record and drop
        # out below.
        for a in articles:
            base, title = article_api(a)
            r = run.api({"action": "query", "prop": "images", "titles": title, "imlimit": "max",
                         "redirects": "1"}, base)
            pages = _pages(r)
            if not pages or any(isinstance(p, dict) and "missing" in p for p in pages):
                log(f'  no article "{title}"')
            for p in pages:
                images = field(p, "images")
                for im in images if isinstance(images, list) else []:
                    t = field(im, "title")
                    if isinstance(t, str) and BITMAP.search(t):
                        titles.append(t)
            pause(1)
        for q in terms:
            r = run.api({"action": "query", "list": "search", "srsearch": f"{q} filetype:bitmap",
                         "srnamespace": "6", "srlimit": str(limit * 2)})
            search = field(field(r, "query"), "search")
            hits = [field(h, "title") for h in (search if isinstance(search, list) else [])]
            hits = [t for t in hits if isinstance(t, str) and BITMAP.search(t) and t not in seen and t not in titles]
            titles += _first(hits, limit)
            pause(1)
        picked = [t for t in dict.fromkeys(titles) if t not in seen]
        if not picked:
            log(f"{page}: nothing found")
            continue
        info_pages = []
        for i in range(0, len(picked), 50):  # the API takes at most 50 titles per call
            # a standard thumbnail step: Wikimedia throttles other widths
            info = run.api({"action": "query", "prop": "imageinfo", "titles": "|".join(picked[i:i + 50]),
                            "iiprop": "url|extmetadata|size", "iiurlwidth": "1280"})
            info_pages += _pages(info)
        page_dir = join(out_dir, page)
        os.makedirs(page_dir, exist_ok=True)
        index[page] = []
        n = 0
        for p in info_pages:
            infos = field(p, "imageinfo")
            ii = infos[0] if isinstance(infos, list) and infos else None
            if not isinstance(ii, dict):
                continue
            meta = ii.get("extmetadata")
            meta = meta if isinstance(meta, dict) else {}
            lic = strip(field(meta.get("LicenseShortName"), "value"))
            # The extension comes from the downloaded thumbnail, so a long title cut to 80 characters keeps one
            url = ii.get("thumburl")
            url = ii.get("url") if url is None else url
            parts = urllib.parse.urlsplit(url if isinstance(url, str) else str(url))
            if not parts.scheme or not parts.netloc:
                raise Crash(f"{p['title']}: no URL to download, {url!r}")
            ext = os.path.splitext(parts.path)[1].lower()
            title = p["title"]
            name = re.sub(r"[^\w.-]+", "_", re.sub(r"\.\w+\Z", "", re.sub(r"^File:", "", title), flags=re.A),
                          flags=re.A)[:80]
            commons_page = f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(title, safe='')}"
            entry = {"title": re.sub(r"^File:", "", title), "page": commons_page, "url": url,
                     "author": strip(field(meta.get("Artist"), "value")), "license": lic,
                     "date": strip(field(meta.get("DateTimeOriginal"), "value")),
                     "description": strip(field(meta.get("ImageDescription"), "value"))[:300]}
            # a size the answer leaves out is left out of the index
            entry.update({k: ii[k] for k in ("width", "height") if k in ii})
            seen.add(title)
            # the same Commons page in an image folder: nothing to download
            known = find_image(held, source=commons_page)
            if known:
                index[page].append({"file": None, "held": known["id"], **entry})
                log(f"  held already: {known['id']}")
                continue
            n += 1
            file_name = f"{n:02d}-{name}{ext}"
            file = join(page_dir, file_name)
            try:
                img = run.get(url)
                with open(file, "wb") as f:
                    f.write(img.content)
            except (FetchError, OSError) as e:
                log(f"  skip {title}: {e}")
                continue
            # the same bytes in an image folder that names no source: the download goes
            same = find_image(held, file=file)
            if same:
                os.remove(file)
                index[page].append({"file": None, "held": same["id"], **entry})
                log(f"  held already: {same['id']}")
                continue
            index[page].append({"file": file_name, **entry})
            pause(0.8)
        log(f"{page}: {len(index[page])} candidates")
        save()
    log(f"wrote {index_file}")
    # the sheets an image finder reads in place of each candidate
    _, sheet_out, sheet_err = sheet_command(argv[:1] + [os.path.basename(os.path.dirname(index_file))])
    log((sheet_out + sheet_err).strip())
    return {"status": 0, "index_file": index_file, "index": index}


def _remove(path):
    """Removes a file or a folder with all it holds, nothing where it is missing."""
    if os.path.isdir(path) and not os.path.islink(path):
        for name in os.listdir(path):
            _remove(os.path.join(path, name))
        os.rmdir(path)
    elif os.path.lexists(path):
        os.remove(path)


def main(argv):
    """The command line: the output, status 2 for a story with no queries, 1 where the run stops."""
    try:
        return fetch_candidates(argv)["status"]
    except Crash as e:
        say("err", str(e))
        return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
