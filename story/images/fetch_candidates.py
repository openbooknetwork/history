"""Searches Wikimedia Commons for each page's queries and downloads candidate photos for review. Ported from
scripts/fetch-candidates.mjs; run from the repository root, with the network:

    python -m story.images.fetch_candidates [story] [--limit 6] [--pages a,b] [--queries file] [--out name]

It reads scripts/image-queries.yaml or the --queries file and writes <story folder>/.candidates/<page>/ and
.candidates/index.yaml; --out writes into .candidates/<name>/ instead. --pages fetches those pages again, and a
page index.yaml holds already is skipped. A file the book already holds, by its Commons page or by its bytes, is
not kept: index.yaml lists it with held: <id>. Then it draws the candidates as sheets, as scripts/candidates-sheet.mjs
does, which the script runs and this module ports as `candidates_sheet()`.

All HTTP goes through requests, with the script's User-Agent, its pauses and its retries. index.yaml is written as
js-yaml 5 dumps it, and the folders of images are found as kitap's imageIndex and findImage find them, both ported
here. `fetch_candidates()` returns the index and the lines it printed; it raises Crash where node throws."""

import hashlib
import json
import os
import re
import sys
import time

import requests

from story.images.contact_sheet import Crash, draw_label, new_sheet, paste_thumb, thumbnail
from story.validators.common import story_dir
from story.validators.js_like import (JS_S, UNDEFINED, YamlError, entries, js_get, js_items, js_iter, js_number,
                                      js_string, js_to_number, js_trim, js_truthy, load_yaml, nullish, read_text)
from story.validators.plan_js import join, js_object, js_sort, readdir, say, u16len, u16slice, write_text
from story.validators.rules_lint import (BLOCK_CONTENT, ESCAPE, ESCAPES, FORBIDDEN_FIRST, NB_SINGLE_MULTI_LINE,
                                         NB_SINGLE_ONE_LINE, NS_PLAIN, NS_PLAIN_KEY, implicit_tag)

API = "https://commons.wikimedia.org/w/api.php"
BITMAP = re.compile(r"\.(?:jpe?g|png|tiff?)\Z", re.I)
# Wikimedia asks for a contact in the user agent and throttles unnamed clients harder
HEADERS = {"User-Agent": "OpenHistoryBook-image-fetch/0.3 (https://github.com/openbooknetwork/history)"}
SHEET_USAGE = "usage: node scripts/candidates-sheet.mjs <story> <the fetch's name>, from the repo root"
SW, SH, SLABEL, SCOLS, SPER = 210, 170, 22, 6, 24


class FetchError(Exception):
    """A request that failed for good: its message is the one the script's Error carries."""


# --- URLs as JavaScript reads and writes them --------------------------------------------------------------------

def encode_uri_component(text):
    """encodeURIComponent: every byte of the UTF-8 percent-encoded but letters, digits and -_.!~*'()."""
    return "".join(c if c.isascii() and (c.isalnum() or c in "-_.!~*'()") else
                   "".join(f"%{b:02X}" for b in c.encode("utf-8")) for c in text)


def decode_uri_component(text):
    """decodeURIComponent: each run of %XX read as UTF-8. Raises ValueError where JavaScript throws URIError."""
    def run(m):
        """One run of escapes, which must be whole UTF-8."""
        return bytes(int(h, 16) for h in re.findall(r"%(..)", m[0])).decode("utf-8")
    if re.search(r"%(?![0-9A-Fa-f]{2})", text):
        raise ValueError("URI malformed")
    return re.sub(r"(?:%[0-9A-Fa-f]{2})+", run, text)


def form_encode(params):
    """new URLSearchParams(params).toString(): letters, digits and *-._ kept, a space as +, the rest
    percent-encoded as UTF-8."""
    def one(text):
        """One name or value."""
        return "".join(c if c.isascii() and (c.isalnum() or c in "*-._") else "+" if c == " " else
                       "".join(f"%{b:02X}" for b in c.encode("utf-8")) for c in text)
    return "&".join(f"{one(k)}={one(v)}" for k, v in params.items())


SPECIAL = {"http": "80", "https": "443", "ws": "80", "wss": "443", "ftp": "21", "file": None}


def _percent(text, keep):
    """The characters of a URL part that the WHATWG URL standard encodes: controls, non-ASCII and those of a set."""
    return "".join("".join(f"%{b:02X}" for b in c.encode("utf-8", "surrogatepass"))
                   if ord(c) <= 0x20 or ord(c) >= 0x7F or c in keep else c for c in text)


def url_parts(text):
    """new URL(text): its host (with a port that is not the scheme's own), its pathname and its search, for the
    absolute URLs of image folders and of Commons. Raises ValueError where the URL constructor throws."""
    text = re.sub("[\t\n\r]", "", text.strip("".join(map(chr, range(0x21)))))
    m = re.match(r"([A-Za-z][A-Za-z0-9+.\-]*):", text)
    if not m:
        raise ValueError("Invalid URL")
    scheme, rest = m[1].lower(), text[m.end():]
    special = scheme in SPECIAL
    rest, _, _ = rest.partition("#")
    rest, mark, query = rest.partition("?")
    search = "?" + _percent(query, "\"#<>'" if special else "\"#<>") if mark and query else ""
    slashes = "/\\" if special else "/"
    host = ""
    if special or rest.startswith("//"):
        rest = rest.lstrip(slashes) if special else rest[2:]
        end = min([i for i in (rest.find(c) for c in slashes) if i >= 0] + [len(rest)])
        authority, rest = rest[:end].rpartition("@")[2], rest[end:]
        hostname, port = (authority, "") if authority.endswith("]") else authority.rpartition(":")[::2] \
            if ":" in authority else (authority, "")
        if port and (not port.isdigit() or int(port) > 65535):
            raise ValueError("Invalid URL")
        if special:
            hostname = decode_uri_component(hostname).lower()
            if (not hostname and scheme != "file") or re.search(r"[ #%/:<>?@\[\\\]^|]", hostname.strip("[]")):
                raise ValueError("Invalid URL")
        host = hostname + (f":{int(port)}" if port and str(int(port)) != SPECIAL.get(scheme) else "")
    if not special and not host and not rest.startswith("/"):
        return host, _percent(rest, ""), search
    segments = re.split("[/\\\\]" if special else "/", rest)[1:] if rest else []
    path = []
    for i, seg in enumerate(segments):
        last = i == len(segments) - 1
        if seg.lower() in ("..", ".%2e", "%2e.", "%2e%2e"):
            if path:
                path.pop()
            if last:
                path.append("")
        elif seg.lower() in (".", "%2e"):
            if last:
                path.append("")
        else:
            path.append(_percent(seg, "\"#<>?`{}"))
    return host, "/" + "/".join(path), search


def same_source(url):
    """kitap's sameSource: a source as a page address, so File%3AA%20b.jpg over http and File:A_b.jpg over https
    are one source; the value itself where it is no URL."""
    try:
        host, pathname, search = url_parts(js_string(url))
        return host + decode_uri_component(pathname).replace(" ", "_") + search
    except (ValueError, UnicodeDecodeError):
        return url


def extname(p):
    """path.extname: the last dot and what follows it in the last part, '' where that part starts with its only dot
    or is '..'."""
    base = p.rstrip("/").rpartition("/")[2]
    dot = base.rfind(".")
    return "" if dot <= 0 or base == ".." else base[dot:]


# --- kitap's image index -----------------------------------------------------------------------------------------

IMAGE_FILE = re.compile(r"image\.\w+\Z", re.A)


def library_items(folder, is_item, skip=lambda d: False):
    """kitap's libraryItems: the items below a folder at any depth by folder name, each folder in UTF-16 order.
    Raises Crash for one name in two groups, as kitap throws."""
    items = {}

    def walk(d):
        """One folder: its items, and its groups walked."""
        for name in js_sort(os.listdir(d)):
            full = join(d, name)
            if name.startswith(".") or not os.path.isdir(full) or skip(full):
                continue
            if not is_item(full):
                walk(full)
                continue
            if name in items:
                raise Crash(f"Error: {items[name]} and {full} have one name, rename one")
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
        meta = load_yaml(read_text(join(d, "image.yaml")))
    except (OSError, YamlError):
        return {}
    return {} if nullish(meta) else meta


def image_index(root="."):
    """kitap's imageIndex: every image folder of the content, content/shared/images first, then each story's, with
    its id, folder, original on this machine and the source and sha256 of its image.yaml."""
    content, index = join(root, "content"), []

    def folders(folder, story):
        """The image folders of one library."""
        for image_id, d in library_items(folder, _is_image).items():
            meta = _read_meta(d)
            files = [f for f in readdir(d) if IMAGE_FILE.match(f) and f != "image.yaml"]
            name = js_get(meta, "file")
            f = name if isinstance(name, str) and name in files else files[0] if files else None
            file = join(d, f) if f else None
            index.append({"id": image_id, "story": story, "dir": d, "file": file,
                          "source": None if nullish(js_get(meta, "source")) else js_get(meta, "source"),
                          "sha256": None if nullish(js_get(meta, "sha256")) else js_get(meta, "sha256")})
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
        hit = next((i for i in index if js_truthy(i["source"]) and same_source(i["source"]) == want), None)
        if hit:
            return hit
    if file:
        digest = sha256(file)
        for i in index:
            # a folder without a sha256 hashes its original, which only happens before kitap rehash
            if (i["sha256"] if i["sha256"] is not None else sha256(i["file"]) if i["file"] else None) == digest:
                return i
    return None


# --- index.yaml as js-yaml 5 dumps it, at a line width of 120 -----------------------------------------------------

WIDTH = 120
INVISIBLE = re.compile("[\t\x7f-\xa0  ﻿￾￿]")


def _units(text):
    """A string as its UTF-16 code units, each one character, so that JavaScript's lengths and indexes hold."""
    if text.isascii():
        return text
    data = text.encode("utf-16-le", "surrogatepass")
    return "".join(chr(int.from_bytes(data[i:i + 2], "little")) for i in range(0, len(data), 2))


def _from_units(units):
    """A string of UTF-16 code units joined back into characters, a lone surrogate kept."""
    return units if units.isascii() else units.encode("utf-16-le", "surrogatepass").decode("utf-16-le", "surrogatepass")


def _fold_line(line, width):
    """js-yaml's foldLine: a line broken at spaces so that each piece is at most width long where it can be."""
    if line == "" or line[0] in " \t":
        return line
    start = curr = 0
    result = ""
    for m in re.finditer(r" [^ \t]", line):
        nxt = m.start()
        if nxt - start > width:
            end = curr if curr > start else nxt
            result += "\n" + line[start:end]
            start = end + 1
        curr = nxt
    result += "\n"
    if len(line) - start > width and curr > start:
        result += line[start:curr] + "\n" + line[curr + 1:]
    else:
        result += line[start:]
    return result[1:]


def _fold(text, width):
    """js-yaml's foldBlockScalar, over UTF-16 code units."""
    first = text.find("\n")
    first = len(text) if first < 0 else first
    result = _fold_line(text[:first], width)
    prev_more = text[:1] in ("\n", " ", "\t") and text != ""
    for prefix, line in re.findall(r"(\n+)([^\n]*)", text[first:]):
        more = line != "" and line[0] in " \t"
        result += prefix + ("\n" if not prev_more and not more and line != "" else "") + _fold_line(line, width)
        prev_more = more
    return result


def _block_header(value, parent, content):
    """js-yaml's blockHeader: the indent indicator where the text starts with a space, and the chomping."""
    indicator = str(content - parent) if re.match(r"\n* ", value) else ""
    clip = value.endswith("\n")
    return indicator + ("+" if clip and (value[-2:-1] == "\n" or value == "\n") else "" if clip else "-") + "\n"


def _indent(text, spaces):
    """js-yaml's indentString, which leaves empty lines unindented, without its ending newline."""
    lines = re.findall(r"[^\n]*\n|[^\n]+$", text)
    out = "".join(" " * spaces + line if line not in ("", "\n") else line for line in lines)
    return out[:-1] if out.endswith("\n") else out


def _scalar(value, level, is_key):
    """A string as js-yaml 5 writes it at a level of a block, by its default style rules."""
    parent, content, first = 2 * (level - 1) if level else -1, 2 * max(1, level), 2 * level
    plain = True
    if value != "":
        if not (NS_PLAIN_KEY if is_key else NS_PLAIN).match(value):
            plain = False
        elif first == 0 and FORBIDDEN_FIRST.match(value):
            plain = False
    if implicit_tag(value) != "str" or value == "=":
        plain = False
    single = bool((NB_SINGLE_ONE_LINE if is_key else NB_SINGLE_MULTI_LINE).match(value))
    single = single and not re.search(r"[ \t]\n|\n[ \t]", value)
    block = bool(BLOCK_CONTENT.match(value)) and content - parent >= 1
    block = block and not (content - parent > 9 and re.match(r"\n* ", value))
    style = "plain"
    if INVISIBLE.search(value) or re.fullmatch(f"{JS_S}+", value):
        style = "double"
    available = max(min(WIDTH, 40), WIDTH - content)
    if style == "plain" and not is_key:
        units = _units(value)
        if not block:
            style = "double" if "\n" in value else style
        elif any(len(line) > available and line[:1] != " " and re.search(r" [^ \t]", line)
                 for line in units.split("\n")):
            style = "folded"
        elif "\n" in value:
            style = "literal"
    if style == "plain" and not plain:
        style = "single" if single else "double"
    if style not in ("double", "plain" if plain else "", "single" if single else "",
                     *(("literal", "folded") if block else ())):
        style = "double"
    if style == "plain":
        return _flow_breaks(value, content)
    if style == "single":
        return "'" + _flow_breaks(value, content).replace("'", "''") + "'"
    if style == "literal":
        return "|" + _block_header(value, parent, content) + _indent(value, content)
    if style == "folded":
        return ">" + _block_header(value, parent, content) + _indent(_from_units(_fold(_units(value), available)),
                                                                     content)
    return '"' + ESCAPE.sub(lambda m: ESCAPES.get(m[0]) or (f"\\x{ord(m[0]):02X}" if ord(m[0]) <= 255 else
                                                         f"\\u{ord(m[0]):04X}"), value) + '"'


def _flow_breaks(value, indent):
    """js-yaml's encodeFlowBreaks: each run of line breaks doubled, and the next line indented."""
    first = value.find("\n")
    if first < 0:
        return value
    out = value[:first]
    for breaks, line in re.findall(r"(\n+)([^\n]*)", value[first:]):
        out += "\n" * (len(breaks) + 1) + " " * indent + line
    return out


def _value(v, level, is_key=False):
    """A scalar of any type as js-yaml writes it."""
    if v is None:
        return "null"
    if v is True or v is False:
        return js_string(v)
    if isinstance(v, (int, float)):
        if v != v:
            return ".nan"
        if v in (float("inf"), float("-inf")):
            return ".inf" if v > 0 else "-.inf"
        if v == 0 and str(v).startswith("-"):
            return "-0.0"
        # a number in exponent form is a float to js-yaml, which gives its mantissa a point
        text = js_number(v)
        return text.replace("e", ".e", 1) if re.match(r"[-+]?[0-9]+e", text) else text
    return _scalar(v, level, is_key)


def _write(v, level, compact):
    """js-yaml's writeNode for the plain data of an index, a value of undefined left out as JavaScript does."""
    if isinstance(v, dict):
        v = js_object((k, x) for k, x in v.items() if x is not UNDEFINED)
    elif isinstance(v, list):
        v = [None if x is UNDEFINED else x for x in v]
    if isinstance(v, list) and v:
        out = ""
        for item in v:
            text = _write(item, level + 1, True)
            if not compact or out:
                out += "\n" + "  " * level
            out += ("-" if text == "" or text[0] == "\n" else "- ") + text
        return out
    if isinstance(v, dict) and v:
        out = ""
        for k, x in v.items():
            pair = "\n" + "  " * level if not compact or out else ""
            key_text = _value(k, level + 1, True)
            explicit = "\n" in k or len(key_text) > 1024
            pair += ("? " if explicit else "") + key_text + ("\n" + "  " * level if explicit else "")
            text = _write(x, level + 1, explicit)
            out += pair + (":" if text == "" or text[0] == "\n" else ": ") + text
        return out
    if isinstance(v, (list, dict)):
        return "[]" if isinstance(v, list) else "{}"
    return _value(v, level)


def dump(value):
    """yaml.dump(value, {lineWidth: 120}) of js-yaml 5."""
    return _write(value, 0, True) + "\n"


# --- the candidate sheets of scripts/candidates-sheet.mjs ----------------------------------------------------------

def _esc(text):
    """The script's esc: <, & and > as entities."""
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def candidates_sheet(story, name):
    """The candidates of a fetch as sheets of numbered thumbnails, 24 a sheet, written beside its index.yaml:
    (status, stdout, stderr) as the script's command gives them, and the sheets' layout."""
    folder = story_dir(story) if story else None
    if not folder or not name:
        return 2, "", SHEET_USAGE + "\n", []
    root = join(str(folder), ".candidates", name)
    if not os.path.exists(root):
        return 2, "", f"{root} is missing: node scripts/fetch-candidates.mjs writes it\n", []
    try:
        index = load_yaml(read_text(join(root, "index.yaml")))
    except (OSError, YamlError):
        index = {}
    index = {} if nullish(index) else index
    lines, layouts = [], []
    for page in js_sort([n for n, is_dir in entries(root) if is_dir]):
        files = js_sort([f for f in readdir(join(root, page)) if re.match(r"[0-9]+-", f)])
        listed = js_get(index, page)
        meta = {}
        for c in listed if isinstance(listed, list) else []:
            if nullish(c):
                raise Crash(f"TypeError: Cannot read properties of {js_string(c)} (reading 'file')")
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
                lic = js_get(m, "license")
                lic = "" if nullish(lic) else js_string(lic)
                text = f"{u16slice(f, 0, 2)}  {lic}{'' if thumb else '  (no picture)'}"
                text = u16slice(text, 0, 32) if u16len(text) > 32 else text
                draw_label(sheet, left, top + SH, SW, _esc(text), (0x11, 0x11, 0x11), 15, (255, 255, 255, 255))
                layout.append({"file": f, "label": text, "picture": thumb is not None})
            out = join(root, f"{page}-sheet-{s + 1}.png")
            sheet.save(out, "PNG")
            layouts.append({"file": out, "tiles": layout})
            lines.append(f"  {out}  ({len(part)} candidates, {u16slice(part[0], 0, 2)} to {u16slice(part[-1], 0, 2)})")
    text = (f"{len(lines)} sheets. Read them together, in one turn, then open at full size only a candidate you would "
            f"choose:\n" + "\n".join(lines) + f"\nEach candidate's author, date, licence and description are in "
            f"{join(root, 'index.yaml')}.\n")
    return 0, text, "", layouts


def sheet_command(args):
    """`node scripts/candidates-sheet.mjs <args>` as the script spawns it: its status, stdout and stderr, a crash
    as the line naming its error."""
    try:
        status, out, err, _ = candidates_sheet(*(list(args) + [None, None])[:2])
    except Crash as e:
        return 1, "", f"{e}\n"
    return status, out, err


# --- the fetch ---------------------------------------------------------------------------------------------------

class _Fetch:
    """One run of the script: its options, the log of what it prints, and its requests."""

    def __init__(self, log, pause):
        self.log, self.pause = log, pause
        self.session = requests.Session()

    def get(self, url):
        """The answer to a GET, waiting as Commons asks on a 429 or a 5xx, or doubling from two seconds, up to six
        tries. A dropped connection is retried as a 5xx. Raises FetchError as the script's get throws."""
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
                wait = js_to_number(after) * 1000 if after is not None else 0
                wait = wait if wait == wait and wait != 0 else 2000 * 2 ** attempt
                self.log(f"  {status}, waiting {js_number(wait / 1000)}s")
                self.pause(max(wait, 0) / 1000)
                continue
            raise FetchError(f"{status} for {url}")
        raise AssertionError("the loop returns or raises")

    def api(self, params, base=API):
        """A call of a MediaWiki API, its JSON with objects in JavaScript's key order."""
        try:
            res = self.get(base + "?" + form_encode({"format": "json", **params}))
        except FetchError as e:
            raise Crash(f"{'TypeError' if str(e) == 'fetch failed' else 'Error'}: {e}") from None
        return json.loads(res.content.decode("utf-8", "replace"), object_pairs_hook=js_object)


def strip(value):
    """The script's strip: tags removed, white space made one space, trimmed."""
    text = re.sub(r"<[^>]+>", "", "" if nullish(value) else js_string(value))
    return js_trim(re.sub(f"{JS_S}+", " ", text))


def article_api(article):
    """The API and the title of an article: a Wikipedia URL, or an English Wikipedia title."""
    if not isinstance(article, str):
        raise Crash("TypeError: a.match is not a function")
    m = re.match(r"https?://([a-z-]+)\.wikipedia\.org/wiki/([^?#]+)", article)
    if not m:
        return "https://en.wikipedia.org/w/api.php", article
    try:
        return f"https://{m[1]}.wikipedia.org/w/api.php", decode_uri_component(m[2]).replace("_", " ")
    except (ValueError, UnicodeDecodeError):
        raise Crash("URIError: URI malformed") from None


def _pages(answer):
    """Object.values(r.query?.pages ?? {})."""
    pages = js_get(js_get(answer, "query"), "pages")
    return [v for _, v in js_items({} if nullish(pages) else pages)]


def _arg(argv, name):
    """The value after an option, None where the option is not given, UNDEFINED where it ends the line."""
    if name not in argv:
        return None
    i = argv.index(name)
    return argv[i + 1] if i + 1 < len(argv) else UNDEFINED


def _slice_end(limit):
    """hits.slice(0, limit): the end a number gives, truncated as JavaScript truncates it."""
    if limit == float("inf"):
        return None
    return int(limit) if limit != float("-inf") else 0


def fetch_candidates(argv, log=lambda line: say("out", line), pause=time.sleep):
    """The script's run for its command line arguments: logs each line it prints, writes the candidates and
    index.yaml, draws the sheets. Returns {index_file, index, status}; status 2 with the message logged to stderr
    where the story has no queries. Raises Crash where node throws."""
    story = argv[0] if argv and argv[0] and not argv[0].startswith("--") else "ataturk-turkish-republic"
    limit = js_to_number(_arg(argv, "--limit")) if isinstance(_arg(argv, "--limit"), str) else 0
    limit = limit if limit == limit and limit != 0 else 6
    pages_arg = _arg(argv, "--pages")
    only = pages_arg.split(",") if isinstance(pages_arg, str) else None
    queries_file = _arg(argv, "--queries")
    queries_file = queries_file if isinstance(queries_file, str) else "scripts/image-queries.yaml"
    try:
        text = read_text(queries_file)
    except FileNotFoundError:
        raise Crash(f"Error: ENOENT: no such file or directory, open '{queries_file}'") from None
    try:
        all_queries = load_yaml(text)
    except YamlError as e:
        raise Crash(e.line) from None
    if nullish(all_queries):
        raise Crash(f"TypeError: Cannot read properties of {js_string(all_queries)} (reading '{story}')")
    queries = js_get(all_queries, story)
    if not js_truthy(queries):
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
            index = load_yaml(read_text(index_file))
        except YamlError as e:
            raise Crash(e.line) from None
        index = {} if nullish(index) else index

    def save():
        """index.yaml as it stands."""
        write_text(index_file, dump(index))
    # every image folder of the book, to skip what a story or content/shared/images/ holds already
    held = image_index(".")
    seen = set()
    for value in index.values():
        for c in value if isinstance(value, list) else [value]:
            if c is None:
                raise Crash("TypeError: Cannot read properties of null (reading 'title')")
            seen.add("File:" + js_string(js_get(c, "title")))
    for page, spec in js_items(queries):
        if only is not None and page not in only:
            continue
        if only is not None and js_truthy(index.get(page, UNDEFINED)):
            for c in js_iter(index[page]):
                seen.discard("File:" + js_string(js_get(c, "title")))
            del index[page]
            _remove(join(out_dir, page))
        if js_truthy(index.get(page, UNDEFINED)):
            log(f"{page}: done earlier, skipping")
            continue
        if nullish(spec):
            raise Crash(f"TypeError: Cannot read properties of {js_string(spec)} (reading 'queries')")
        listed = isinstance(spec, list)

        def field(name):
            """spec.<name> ?? [] of a page that is no list."""
            v = UNDEFINED if listed else js_get(spec, name)
            return [] if nullish(v) else v
        terms, files, articles = (spec if listed else field("queries")), field("files"), field("articles")
        if not isinstance(files, list):
            raise Crash("TypeError: files.map is not a function or its return value is not iterable")
        titles = []
        for f in files:
            if not isinstance(f, str):
                raise Crash("TypeError: f.startsWith is not a function")
            titles.append(f if f.startswith("File:") else "File:" + f)
        # Every bitmap an article uses. Files local to Wikipedia, usually non-free, have no Commons record and drop
        # out below.
        for a in js_iter(articles):
            base, title = article_api(a)
            r = run.api({"action": "query", "prop": "images", "titles": js_string(title), "imlimit": "max",
                         "redirects": "1"}, base)
            pages = _pages(r)
            if not pages or any(isinstance(p, dict) and "missing" in p for p in pages):
                log(f'  no article "{title}"')
            for p in pages:
                images = js_get(p, "images")
                for im in js_iter([] if nullish(images) else images):
                    t = js_get(im, "title")
                    if BITMAP.search(js_string(t)):
                        titles.append(t)
            pause(1)
        for q in js_iter(terms):
            r = run.api({"action": "query", "list": "search", "srsearch": f"{js_string(q)} filetype:bitmap",
                         "srnamespace": "6", "srlimit": js_number(limit * 2)})
            search = js_get(js_get(r, "query"), "search")
            hits = [js_get(h, "title") for h in ([] if nullish(search) else search)]
            hits = [t for t in hits if BITMAP.search(js_string(t)) and t not in seen and t not in titles]
            titles += hits[:_slice_end(limit)]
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
            ii = js_get(js_get(p, "imageinfo"), "0")
            if not js_truthy(ii):
                continue
            meta = js_get(ii, "extmetadata")
            meta = {} if nullish(meta) else meta
            lic = strip(js_get(js_get(meta, "LicenseShortName"), "value"))
            # The extension comes from the downloaded thumbnail, so a long title cut to 80 characters keeps one
            url = js_get(ii, "thumburl")
            url = js_get(ii, "url") if nullish(url) else url
            try:
                ext = extname(url_parts(js_string(url))[1]).lower()
            except ValueError:
                raise Crash("TypeError: Invalid URL") from None
            title = p["title"]
            name = re.sub(r"[^\w.-]+", "_", re.sub(r"\.\w+\Z", "", re.sub(r"^File:", "", title), flags=re.A),
                          flags=re.A)[:80]
            commons_page = f"https://commons.wikimedia.org/wiki/{encode_uri_component(title)}"
            entry = {"title": re.sub(r"^File:", "", title), "page": commons_page, "url": url,
                     "author": strip(js_get(js_get(meta, "Artist"), "value")), "license": lic,
                     "date": strip(js_get(js_get(meta, "DateTimeOriginal"), "value")),
                     "description": u16slice(strip(js_get(js_get(meta, "ImageDescription"), "value")), 0, 300),
                     "width": js_get(ii, "width"), "height": js_get(ii, "height")}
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
                img = run.get(js_string(url))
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
    log(js_trim(sheet_out + sheet_err))
    return {"status": 0, "index_file": index_file, "index": index}


def _remove(path):
    """fs.rmSync(path, {recursive: true, force: true})."""
    if os.path.isdir(path) and not os.path.islink(path):
        for name in os.listdir(path):
            _remove(os.path.join(path, name))
        os.rmdir(path)
    elif os.path.lexists(path):
        os.remove(path)


def main(argv):
    """The command line: the script's output, status 2 for a story with no queries, 1 where node throws."""
    try:
        return fetch_candidates(argv)["status"]
    except Crash as e:
        say("err", str(e))
        return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
