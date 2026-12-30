"""Checks a story's English texts against its names file, content/<story>/.plan/names.md, ported from
scripts/names-check.mjs, now retired. From the root of the repository:

    python -m story.validators.names_check <story> [section number ...]

It reports two things: a capitalised word of a text that names.md does not write, and a name several people of
the People table share that a page uses without the words that tell which of them it means, in its text or on its
map. `names_check()` returns the problems; the command line prints them one a line, or `ok`, and ends with status
1 when there is one.

A row's "First named in" says where the sources first name it: the section of its claim, decided before any text
is written. It is no fault of a text or of a row that the texts first name it elsewhere, so the check reports
none. `first_named()` gives the editor the rows the texts name in an earlier section than that one, where the
page may lack the introduction.

It also checks the rules a story states for a script, in a page's text and in the notes of its markers, never in
a label, which is told apart by where it sits on the map:

- a name two rows of the Places table share, "Awa (Bōsō)" and "Awa (Shikoku)", on a page that writes none of the
  words in their brackets;
- a phrase of `checks` of `.plan/names.yaml` outside each longer form of its `within`, or on a page that writes
  none of the words of its `needs`;
- a work of `works` of names.yaml that a text does not write in italics.

The notes of a text, after its heading "### Notes", are not read: they name who gives a fact, and the giver needs
no row (agents/text.md, Notes).

It reads YAML with story/yamlread.py. story/validators/close_wording.py shares its patterns and readers.

A server's task checks ask for the same story from many threads at once, and each call read every text against
every form, whatever section it was asked for: 22 such calls took four minutes. So what a call reads from
names.md and from a text is kept for the life of the process, by the content it was read from (`Names`), and a
call reads the files' bytes again each time to find it: a check must see what an agent wrote a moment ago. What
depends on more than one file is never kept: the pages and their order, the words in lower case of all texts,
the sections asked for, names.yaml, the markers and the maps."""

import functools
import hashlib
import io
import json
import os
import re
import sys
from typing import NamedTuple

import regex

from ..cleantext import clean
from ..once import Once
from ..yamlread import load as load_yaml, read
from .common import story_dir

# Capitalised words that are no names.
NOT_NAMES = set("""
  January February March April May June July August September October November December
  Monday Tuesday Wednesday Thursday Friday Saturday Sunday
  BC AD BCE CE
  North South East West Northern Southern Eastern Western
  King Queen Great Lake Mount River Sea Gulf Cape Pass Gate Gates Battle War League Empire Temple
  The A An In On At By Of And But Or For He She It They His Her Their This That These Those
  God Gods Earth Sun Moon Meanwhile
""".split())

# Words of a "Who" cell that tell nobody apart.
SMALL = set("""with from when whom that this after before into over also then until about among their where
  which whose named always never there than them were been have made later first other some time""".split())

USAGE = "usage: python -m story.validators.names_check <story> [section number ...], from the repo root"


class Matcher:
    """`regex` gives up the GIL at every match of a `str`. A match of this module takes under a microsecond, so
    under threads that only costs: 16 threads fought for the GIL at each of 460,000 searches a call, and 100,000
    searches each took them 23 s where they take 0.9 s with `concurrent=False`. This holds only beside the kept
    readings of `Names`: a thread that kept the GIL through every match of a whole reading, on each call, would
    stall the server's event loop for half a second."""

    def __init__(self, pattern):
        compiled = regex.compile(pattern)
        for name in ("search", "match", "fullmatch", "sub", "split", "findall", "finditer"):
            setattr(self, name, functools.partial(getattr(compiled, name), concurrent=False))


WORD = Matcher(r"[\p{L}\p{M}]+(?:-[\p{L}\p{M}]+)*")
CAPITAL = Matcher(r"\p{Lu}")
NUMERAL = re.compile(r"[IVXLC]+")
STEM = re.compile(r"(?:ians?|ia|ans?|ites?|es|s|a|e|y|us)\Z")
HEADING = re.compile(r"(?:#+\s*|\*\*)([^*]*)")
SOURCES = re.compile(r"(sources|references|further reading)\b", re.I | re.A)
# the notes of a page name who gives a fact, who needs no row of names.md: agents/text.md, Notes
NOTES = re.compile(r"notes\s*\Z", re.I | re.A)
SKIPPED = re.compile(r"\s*(@|>)")
LINK = re.compile(r"!?\[([^\]]*)\]\([^)]*\)")
LIST_MARK = re.compile(r"^\s*(?:[-+]|[0-9]+\.)\s+", re.M)
SENTENCE_END = Matcher(r"(?<=[.!?][)’']*) (?=[^\p{Ll}])")
# An initial with its full stop, inside a name or at the end of a piece of a text: the "J." of "Thomas J. Green".
INITIAL = Matcher(r"(?<![\p{L}\p{M}])\p{Lu}\p{M}*\.(?= |\Z)")
ENDS_WITH_INITIAL = Matcher(r"(?<![\p{L}\p{M}])\p{Lu}\p{M}*\.\Z")
ONE_NAME = Matcher(r"\p{Lu}[\p{L}\p{M}-]*")
QUOTED = re.compile('“[^”]*”|"[^"]*"')
# A run of a line in italics, between two `*`, two `***` or two `_`: `**` is bold, `\*` is the mark of a note,
# and a `*` before a space opens a list item.
ITALICS = re.compile(r"(?<![\\*])(\*\*\*|\*)(?![\s*])(?:\\\*|[^*])+?(?<![\s\\*])\1(?!\*)"
                     r"|(?<![\\\w])_(?![\s_])[^_]+?(?<!\s)_(?![\w_])")


def said_entries(v):
    """The values of a mapping, or the items of a list."""
    if isinstance(v, dict):
        return list(v.values())
    if isinstance(v, list):
        return list(v)
    return []


def strip(s):
    """A text without the white space around it."""
    return s.strip()


def words(s):
    """The words of a text: letters and marks, joined by hyphens."""
    return WORD.findall(s)


def capital(w):
    """Whether a word opens with a capital."""
    return bool(CAPITAL.match(w))


def numeral(w):
    """Whether a word is a Roman numeral."""
    return bool(NUMERAL.fullmatch(w))


def plain(s):
    """A name or sentence without commas and double quotes, and with one kind of apostrophe and of space."""
    return strip(re.sub(r"\s+", " ", re.sub('[,"“”]', " ", s.replace("’", "'"))))


def stem(w):
    """A word without the ending of a plural or an adjective: "Gedrosian" and "Gedrosia" share "Gedros"."""
    return STEM.sub("", w, count=1)


def finder(s):
    """A form standing as a word of its own. A form that opens with "the" also stands at the start of a sentence or
    a label, as "The"."""
    escaped = regex.escape(s)
    escaped = "[Tt]he " + escaped[len(regex.escape("the ")):] if s.startswith("the ") else escaped
    return Matcher(r"(?<![\p{L}\p{M}-])" + escaped + r"(?![\p{L}\p{M}]|-\p{L})")


def number(s):
    """The number a section's name or a "First named in" cell opens with, or None."""
    m = re.match("[0-9]+", s)
    return int(m[0]) if m else None


def kept_lines(md):
    """The lines of a text that are read, each with its number in the file: no heading, sources list, notes, @ line
    or block quote."""
    kept, sources = [], False
    for at, line in enumerate(md.split("\n"), 1):
        heading = HEADING.match(line)
        if heading:
            title = strip(heading[1])
            sources = bool(SOURCES.match(title) or (line.startswith("#") and NOTES.match(title)))
            if line.startswith("#") or sources:
                continue
        if sources or SKIPPED.match(line):
            continue
        kept.append((at, line))
    return kept


def initial(w, name):
    """Whether the word that opens a name is an initial, one letter with its full stop: the "J" of
    "J. W. E. Wallace". The "U" of "U Thant" is a word."""
    return bool(INITIAL.match(name)) and name.startswith(w + ".")


def uncut(pieces, whole):
    """The sentences of a paragraph, where a piece that ends with an initial is joined to the next piece when one
    of the names of `whole` runs over the cut: the full stop of "Thomas J. Green" ends no sentence. The name is
    looked for in all the pieces that follow, so each cut of "J. W. E. Wallace" is undone."""
    out = []
    for at, piece in enumerate(pieces):
        if out and ENDS_WITH_INITIAL.search(out[-1]):
            head = plain(out[-1])
            joined = f"{head} {plain(' '.join(pieces[at:]))}"
            if any(m.start() < len(head) < m.end() for rx in whole for m in rx.finditer(joined)):
                out[-1] = f"{out[-1]} {piece}"
                continue
        out.append(piece)
    return out


def sentences(md, whole=()):
    """A text as sentences, without its headings, sources list, @ lines, block quotes, quotations and markup.
    `whole` are the finders of the names that hold an initial: no sentence ends inside one of them."""
    out = []
    for para in re.split(r"\n\s*\n", "\n".join(line for _, line in kept_lines(md))):
        para = LINK.sub(lambda m: m[1], para)
        para = QUOTED.sub(" … ", para)
        para = re.sub(r"[*_`]", "", re.sub(r"\\\*", " ", para))
        para = strip(re.sub(r"\s+", " ", LIST_MARK.sub("", para)))
        out += uncut([s for s in SENTENCE_END.split(para) if s], whole)
    return out


def plain_lines(md):
    """The lines of a text as `sentences()` cleans them, each with its number in the file. A quotation or a link
    that runs over several lines keeps their count."""
    def over(m, kept):
        return kept + "\n" * (m[0].count("\n") - kept.count("\n"))

    out, para = [], []
    for at, line in [*kept_lines(md), (0, "")]:
        if strip(line):
            para.append((at, line))
            continue
        text = LINK.sub(lambda m: over(m, m[1]), "\n".join(line for _, line in para))
        text = QUOTED.sub(lambda m: over(m, " … "), text)
        text = re.sub(r"[*_`]", "", re.sub(r"\\\*", " ", text))
        cleaned = [strip(re.sub(r"\s+", " ", LIST_MARK.sub("", line))) for line in text.split("\n")]
        out += [(at, line) for (at, _), line in zip(para, cleaned) if line]
        para = []
    return out


class Row:
    """A row of a table of names.md. Rows of the People table get `key`, `rest` and `telling` when grouped."""

    def __init__(self, table, name, forms, who, first, several, brackets=()):
        self.table, self.name, self.forms, self.who, self.first, self.several = table, name, forms, who, first, several
        self.key, self.rest, self.telling = None, [], set()
        self.brackets = list(brackets)   # what the Name cell says in brackets: "Awa (Shikoku)" gives "Shikoku"
        self.others = []                 # the forms of its "Other forms" cell, which a text does not write


class NamesFileError(Exception):
    """The story or its names file cannot be checked: status 2."""


def take_words(text, known, stems):
    """The one reading of the names for this check and for the rules of story/rules/plan.py: were there two, the
    plan could pass a name that the build then refuses."""
    for w in words(text):
        if capital(w):
            known.add(w)
            if len(stem(w)) > 3:
                stems.add(stem(w))


def unwritten(run, known, stems):
    """Shared with the rules of story/rules/plan.py, so that the plan refuses no name that this check takes."""
    def is_known(w):
        return (w in known or re.sub(r"n?s?\Z", "", w, count=1) in known
                or (len(stem(w)) > 3 and stem(w) in stems))

    return [w for w in run if len(w) > 1 and not numeral(w) and w not in NOT_NAMES and not is_known(w)]


def read_rows(names_file, known, stems):
    """The rows of names.md's tables; every capitalised word it writes goes into `known`, its stem into `stems`."""
    return rows_of(read(names_file), known, stems)


def rows_of(text, known, stems):
    rows, table, cols = [], None, None
    for line in text.split("\n"):
        take_words(line, known, stems)
        h = re.match(r"## (.+)", line)
        if h:
            table, cols = strip(h[1]), None
            continue
        if not table or table == "Rules" or not line.startswith("|"):
            continue
        cells = [strip(c) for c in line.split("|")[1:-1]]
        if cells and cells[0] == "Name":
            cols = cells
            continue
        if not cols or all(re.fullmatch(":?-+:?", c) for c in cells):
            continue

        def cell(name):
            at = next((i for i, c in enumerate(cols) if c.startswith(name)), None)
            return cells[at] if at is not None and at < len(cells) else ""

        name = strip(re.sub(r"\([^)]*\)", "", cell("Name")))
        parts = name.split(", ")
        # "Andromachus, Menedemus, Caranus" is three people, "Nicanor, the fleet commander" is one
        several = len(parts) > 1 and all(ONE_NAME.fullmatch(p) for p in parts)
        forms = [f for f in map(plain, parts if several else name.split(";")) if f]
        brackets = re.findall(r"\(([^)]*)\)", cell("Name"))
        rows.append(Row(table, plain(name), forms, cell("Who"), cell("First named in"), several, brackets))
        rows[-1].others = [f for f in map(plain, cell("Other forms").split(", ")) if f]
    return rows


def group_people(rows):
    """The names the bare word of which several people share, or one person whose row tells him apart, each to
    its rows. A row whose "Who" says the bare name is its own takes that name as a form."""
    groups = {}
    for row in rows:
        if row.table != "People" or row.several or " and " in row.name:
            continue
        key, *rest = words(row.name) or [""]
        # "the Bastard of Orléans" and "the Gesta" share no name: a word in lower case is no name to share. Nor is
        # an initial: "J. W. E. Wallace" and "J. M. Porro Gutiérrez" share no "J", and the "J" of "Thomas J. Green"
        # means neither. Nor is a word such as a month: "August Kork" would have every date in August asked who it is
        if not capital(key) or key in NOT_NAMES or initial(key, row.name):
            continue
        row.key = key
        row.rest = [w.lower() for w in rest if len(w) > 3 and not numeral(w)]
        who = re.split(r"always with|to keep (?:him|her|them) apart|a different (?:man|woman)", row.who)[0]
        row.telling = [w for w in words(who) if len(w) > 3 and w.lower() not in SMALL]
        groups.setdefault(key, []).append(row)
    # a person's name in a "Who" tells nobody apart: "commander of Alexander's fleet" would pass any page
    for rows_ in groups.values():
        for row in rows_:
            row.telling = set(row.rest) | {w.lower() for w in row.telling if w not in groups}
    shared = {}
    for key, rows_ in groups.items():
        if any(r.name == key for r in rows_):
            continue
        owner = next((r for r in rows_ if f'"{key}" alone' in r.who), None)
        if owner:
            owner.forms.append(key)
            continue
        if len(rows_) > 1 or rows_[0].rest:
            shared[key] = rows_
    return shared


def group_places(rows):
    """The names two rows or more of the Places table share, where brackets tell each apart, each to its rows,
    to the words of the brackets, in lower case, and to the longer forms of names.md that hold the name and
    mean another row: "Awa" to "bōsō" and "shikoku", and to "Awa no Mimbu Shigeyoshi". A name whose brackets
    give no word of more than three letters is left out: no page could tell its places apart."""
    groups = {}
    for row in rows:
        if row.table == "Places":
            groups.setdefault(row.name, []).append(row)
    shared = {}
    for name, rows_ in groups.items():
        if name and len(rows_) > 1 and all(r.brackets for r in rows_):
            telling = {w.lower() for r in rows_ for b in r.brackets for w in words(b) if len(w) > 3}
            longer = {f for r in rows for f in [*r.forms, *r.others] if f != name and finder(name).search(f)}
            if telling:
                shared[name] = (rows_, telling, [finder(f) for f in sorted(longer, key=lambda f: -len(f))])
    return shared


def texts_of(v):
    """A list's items where each is a text with more than white space, else None."""
    whole = isinstance(v, list) and v and all(isinstance(x, str) and strip(x) for x in v)
    return [strip(x) for x in v] if whole else None


def stated(story):
    """The `checks` and the `works` of a story's names.yaml: each check as (phrase, "within" or "needs", its
    forms, what to say), and each work's name. An entry of another shape is left out: story/names.py refuses it
    when the names are decided. Both are empty for a story with no names.yaml."""
    file = os.path.join(story, ".plan/names.yaml")
    data = load_or_empty(file) if os.path.exists(file) else {}
    checks, works = [], []
    for entry in said_entries(get(data, "checks")) if isinstance(get(data, "checks"), list) else []:
        phrase, say = get(entry, "phrase"), get(entry, "say")
        kinds = [kind for kind in ("within", "needs") if texts_of(get(entry, kind))]
        if isinstance(phrase, str) and strip(phrase) and isinstance(say, str) and len(kinds) == 1:
            checks.append((strip(phrase), kinds[0], texts_of(entry[kinds[0]]), strip(say)))
    for entry in said_entries(get(data, "works")) if isinstance(get(data, "works"), list) else []:
        name = get(entry, "name")
        if isinstance(name, str) and strip(name):
            works.append(strip(name))
    return checks, works


def marker_notes(story):
    """The note of every marker of a story that has one, by the marker's id as text, with the file it stands in;
    the first file that has an id gives its note, as in `map_words()`."""
    out = {}
    for f in files_named(story, lambda n, _: n == "markers.yaml"):
        for id_, m in mapping_items(load_or_empty(f)):
            out.setdefault(str(id_), (f, strip(said(get(m, "note")))))
    return {id_: found for id_, found in out.items() if found[1]}


def page_texts(pages_dir):
    """The texts of a story's pages, text/en.md, in its page order. Raises FileNotFoundError without pages/."""
    found = []

    def walk(folder):
        dirs = sorted((e.name for e in os.scandir(folder) if e.is_dir(follow_symlinks=False)),
                      key=lambda n: (n.casefold(), n))
        for name in dirs:
            full = os.path.join(folder, name)
            if os.path.exists(os.path.join(full, "page.yaml")):
                if os.path.exists(os.path.join(full, "text/en.md")):
                    found.append(os.path.join(full, "text/en.md"))
            else:
                walk(full)

    walk(pages_dir)
    return found


def files_named(folder, test):
    """Every file under a folder that passes test(name, path), outside dot folders, in readdirSync's order."""
    found = []
    entries = sorted(os.scandir(folder), key=lambda e: e.name) if os.path.exists(folder) else []
    for e in entries:
        full = os.path.join(folder, e.name)
        if e.is_dir(follow_symlinks=False):
            if not e.name.startswith("."):
                found += files_named(full, test)
        elif test(e.name, full):
            found.append(full)
    return found


def load_or_empty(path):
    """A YAML file, or {} where it is empty or does not parse."""
    try:
        doc = load_yaml(read(path))
    except Exception:
        return {}
    return {} if doc is None else doc


def mapping_items(v):
    """The pairs of a mapping, or a list's items by their index as text."""
    if isinstance(v, dict):
        return list(v.items())
    if isinstance(v, list):
        return [(str(i), x) for i, x in enumerate(v)]
    return []


def get(v, key):
    """A mapping's value for key, None for anything that is no mapping."""
    return v.get(key) if isinstance(v, dict) else None


def said(v):
    """The English of a label, note or name, which is text or a mapping by language."""
    if isinstance(v, str):
        return v
    if isinstance(v, (dict, list)):
        values = said_entries(v)
        x = get(v, "en")
        if x is None:
            x = values[0] if values else None
        return "" if x is None else str(x)
    return ""


def map_words(story):
    """The words of every marker, route and zone of a story, by "marker <id>", "route <id>" or "zone <id>", each
    with the file it stands in; the first file that has an id gives its words."""
    out = {}
    for f in files_named(story, lambda n, _: n == "markers.yaml"):
        for id_, m in mapping_items(load_or_empty(f)):
            out.setdefault(f"marker {id_}", (f, f"{said(get(m, 'label'))}. {said(get(m, 'note'))}"))
    for f in files_named(story, lambda n, _: n == "zones.yaml"):
        for id_, z in mapping_items(load_or_empty(f)):
            if get(z, "name") and f"zone {id_}" not in out:
                out[f"zone {id_}"] = (f, said(z["name"]))
    drawings = files_named(
        story, lambda n, full: n.endswith(".geojson") and re.search(r"[\\/](routes|zones)[\\/]", full))
    for f in drawings:
        kind = "route" if re.search(r"[\\/]routes[\\/]", f) else "zone"
        id_ = os.path.basename(f)[: -len(".geojson")]
        if f"{kind} {id_}" in out:
            continue
        try:
            doc = json.loads(read(f))
        except Exception:
            continue
        if doc is None:
            continue
        features = get(doc, "features")
        first = features[0] if isinstance(features, list) and features else None
        name = get(get(doc if first is None else first, "properties"), "name")
        if name:
            out[f"{kind} {id_}"] = (f, said(name))
    return out


def decoded(data):
    """A reading's key is the hash of a file's bytes, so its text must come from those very bytes, not from a
    second read of a file that may have changed between the two. The decoder is the one `yamlread.read` opens
    a file with, so a byte that is no UTF-8 and a line end read as they did."""
    return io.TextIOWrapper(io.BytesIO(data), encoding="utf-8", errors="replace", newline="").read()


def file_bytes(path):
    with open(path, "rb") as f:
        return f.read()


class Sentence(NamedTuple):
    """Which of `keep` and `skip` counts depends on the words in lower case of all the story's texts, which a
    sentence does not know: so it holds both and each call chooses."""
    text: str
    first: str | None
    keep: tuple
    skip: tuple
    hits: tuple
    found: tuple


class Text(NamedTuple):
    clean: str
    sentences: tuple
    small: frozenset
    lines: tuple


class Names:
    """What a call reads from names.md, and what it reads from each text against it, kept for the next call.

    Nothing here is read from anything but the bytes of names.md, the bytes of a text and the constants of this
    module: so equal bytes give an equal reading wherever they stand, and it holds no path and no section. The table of the texts belongs to one reading of the names, since the names decide where a
    sentence ends and what it names: a changed names.md gives a new reading with an empty table.
    Nothing kept is changed once built, as calls in other threads read it at the same time.

    A test that changes a constant of the module calls `clear()`."""

    def __init__(self, names_file, data):
        known, stems = set(), set()
        rows = rows_of(decoded(data), known, stems)
        if not rows:
            raise NamesFileError(f"{names_file}: no table rows found")
        shared = group_people(rows)
        # every form of every row, the longest first, so "Perdiccas III" is taken before "Perdiccas"
        forms = {}
        for row in rows:
            for f in row.forms:
                forms.setdefault(f, []).append(row)
        places = group_places(rows)
        for row in rows:
            row.forms, row.rest, row.telling = tuple(row.forms), tuple(row.rest), frozenset(row.telling)
            row.brackets, row.others = tuple(row.brackets), tuple(row.others)
        self.rows, self.known, self.stems = tuple(rows), frozenset(known), frozenset(stems)
        self.shared = {key: tuple(rows_) for key, rows_ in shared.items()}
        self.ordered = tuple((tuple(forms[f]), finder(f)) for f in sorted(forms, key=lambda f: -len(f)))
        # no sentence ends at the initial of a name of names.md: "Thomas J. Green" is read whole
        self.whole = tuple(finder(f) for f in forms if INITIAL.search(f))
        self.keys = {key: finder(key) for key in shared}
        self.places = {key: (tuple(rows_), frozenset(telling), tuple(longer), finder(key))
                       for key, (rows_, telling, longer) in places.items()}
        self.texts = Once()

    def text(self, data):
        raw = clean(decoded(data))
        told = tuple(self.read_sentence(s) for s in sentences(raw, self.whole))
        small = frozenset(w for s in told for w in words(s.text) if not capital(w))
        return Text(raw, told, small, tuple(plain_lines(raw)))

    def read_sentence(self, sentence):
        tokens = list(WORD.finditer(sentence))

        def unknown(i):
            out = []
            while i < len(tokens):
                if not capital(tokens[i][0]):
                    i += 1
                    continue
                j = i
                while j + 1 < len(tokens) and capital(tokens[j + 1][0]) and re.fullmatch(
                        "(?:[’']s)? ", sentence[tokens[j].end():tokens[j + 1].start()]):
                    j += 1
                news = unwritten([t[0] for t in tokens[i:j + 1]], self.known, self.stems)
                if news:
                    out.append(" ".join(news))
                i = j + 1
            return tuple(out)

        first = tokens[0][0] if tokens and capital(tokens[0][0]) else None
        keep = unknown(0)
        rest = plain(sentence)
        lower = {w.lower() for w in words(sentence)}
        hits, found = [], []
        for rows_, rx in self.ordered:
            if rx.search(rest):
                rest = rx.sub(" · ", rest)
                hits += rows_
        for key, rows_ in self.shared.items():
            if self.keys[key].search(rest):
                fits = tuple(r for r in rows_ if r.rest and all(w in lower for w in r.rest))
                found.append((key, fits, any(w in lower for r in rows_ for w in r.telling)))
        return Sentence(sentence, first, keep, unknown(1) if first else keep, tuple(hits), tuple(found))


READINGS = Once()


def clear():
    READINGS.keep(lambda key: False)


def reading(story, names_file, data, kind=None):
    """The kept `Names` of these bytes for a story's folder. Raises NamesFileError where the text has no row.

    The folder is in the key so that two roots which hold a story of one id, two worktrees of one server, do
    not drop each other's reading on every call. `kind` is None for names.md, the build's reading, and names the
    reader of any other text: the plan reads the names as names.yaml would export them now, which is not names.md
    where that file is the older of the two. Were the two readings one kind, a process that runs both checks
    would drop and build each again on every call, with its table of texts.

    Only the call that built a reading trims the table, so a call that found all it asked for costs no other
    call a reading. One reading of each kind is kept for a story's folder: that bounds the table with no count
    and no age. A reading that is dropped while another call holds it stays good for that call, as it is the
    reading of the bytes that call saw."""
    digest = hashlib.sha256(data).digest()
    folder = os.path.abspath(story)
    key, new_names = (folder, digest) if kind is None else (folder, kind, digest), []

    def read_names():
        names = Names(names_file, data)
        new_names.append(names)
        return names

    names = READINGS.get(key, read_names)
    if new_names:
        READINGS.keep(lambda k: k[:-1] != key[:-1] or k == key)
    return names


def opens_plainly(word, common):
    """The word that opens a sentence has a capital whatever it is. It is taken for a name only when nothing
    around it writes it in lower case: `common` are those words."""
    return word.lower() in common or re.sub("-.*", "", word.lower(), count=1) in common or bool(
        re.search(r"(?:ing|ed|ly)\Z", word))


def unnamed(sentence, common):
    """The runs of one read sentence that the names do not write: the one answer for a text of the build and for
    a field of the plan. `common` is None for a reader that counts the first word whatever it is."""
    plainly = common is not None and sentence.first and opens_plainly(sentence.first, common)
    return sentence.skip if plainly else sentence.keep


def unnamed_in(names, pieces, common=frozenset(), prose=True):
    """[(key, run, opens)] for each run of capitalised words of a piece that the names do not write. `pieces` is
    [(key, text)], and `opens` says that the run starts at the first word of its sentence, where a common word has
    a capital too.

    A plan's field is read here as scan() reads a page's text, by the same functions, so that the plan refuses
    what the build would refuse and no more. The words in lower case that excuse a first word are `common` and
    those of the pieces themselves, as scan() pools the texts of a story.

    With prose=False each piece is an item of a list. An item is no sentence: its first word counts, a quoted
    word in it counts, and a full stop does not cut it ("Thomas J. Green")."""
    if not prose:
        return [(key, run, False) for key, text in pieces for run in names.read_sentence(clean(text)).keep]
    read = [(key, names.text(text.encode())) for key, text in pieces]
    pool = set(common).union(*(text.small for _, text in read))
    out = []
    for key, text in read:
        for sentence in text.sentences:
            for at, run in enumerate(runs := unnamed(sentence, pool)):
                # the first run of `keep` is the one that can hold the first word, and holds it where the names
                # do not write it
                opens = runs is sentence.keep and at == 0 and run.split(" ")[0] == sentence.first
                out.append((key, run, opens))
    return out


def lower_words(names, texts):
    """The words in lower case of some texts, as a pool for the first word of a sentence: read as `Names.text`
    reads a page's text, without the names of each sentence, which a pool does not need."""
    return {w for text in texts for s in sentences(clean(text), names.whole) for w in words(s) if not capital(w)}


def names_check(name, sections=()):
    """The problems of a story's texts against its names.md, sorted, one a line; [] for none.
    `sections` are the section numbers as given on the command line, such as "030" or "30". Raises
    NamesFileError where it cannot check (status 2), and FileNotFoundError for a story with no pages/."""
    return sorted(scan(name, sections)[0])


def first_named(name):
    """The rows the texts of a story name in an earlier section than the section of their row, a line each, sorted:
    the editor's to read, since such a page may name a person or a place with no introduction. A row the texts
    name in its own section or later gives no line. Raises as `names_check` does."""
    lines = []
    for row, section, file in scan(name)[1]:
        said_ = number(row.first)
        if said_ is not None and number(section) < said_:
            lines.append(f'"{row.name}" is named in {section}, in {file}, before the section of its row, '
                         f"{row.first}: see that this page introduces it")
    return sorted(lines)


def scan(name, sections=()):
    """The problems of a story's texts against its names.md, and each row the texts name with the section and the
    file that first name it."""
    story = story_dir(name) if name else None
    if not story:
        raise NamesFileError(USAGE)
    story = str(story)
    names_file = os.path.join(story, ".plan/names.md")
    if not os.path.exists(names_file):
        raise NamesFileError(f"{names_file}: no such file")
    wanted_sections = {number(s) for s in sections}

    names = reading(story, names_file, file_bytes(names_file))
    rows, shared, ordered = names.rows, names.shared, names.ordered

    pages_dir = os.path.join(story, "pages")
    pages = page_texts(pages_dir)

    def section_of(file):
        return os.path.relpath(file, pages_dir).split(os.sep)[0]

    def wanted(file):
        return not wanted_sections or number(section_of(file)) in wanted_sections

    new_texts, held = [], set()

    def read_text(file):
        data = file_bytes(file)
        digest = hashlib.sha256(data).digest()

        def build():
            text = names.text(data)
            new_texts.append(digest)
            return text

        held.add(digest)
        return names.texts.get(digest, build)

    # The texts of the pages as they are now are kept below the reading of the names: that bounds their table.
    texts = [(file, read_text(file)) for file in pages]
    if new_texts:
        names.texts.keep(lambda digest: digest in held)

    # the word that opens a sentence is taken for a name only when no text of the story writes it in lower case
    common = set().union(*(text.small for _, text in texts))

    problems, first_page, unknown = [], {}, {}
    for file, text in texts:
        told, flagged = set(), set()   # shared names this page has pinned to a row, and those it has failed

        def hit(row):
            first_page.setdefault(row, file)
            if row.key in shared:
                told.add(row.key)

        for sentence in text.sentences:
            # names with no row
            for news in unnamed(sentence, common):
                files = unknown.setdefault(news, [])
                if file not in files:
                    files.append(file)

            # the rows this sentence names
            for row in sentence.hits:
                hit(row)
            for key, fits, tells in sentence.found:
                for row in fits:
                    hit(row)
                if fits or key in told or key in flagged:
                    continue
                if tells:
                    told.add(key)
                    continue
                flagged.add(key)
                if wanted(file):
                    problems.append(f'{file}: "{key}" stands without the words that tell who it is; names.md has '
                                    + ", ".join(f'"{r.name}"' for r in shared[key]))

    # The words on each page's map stand alone in a legend or under an icon, so each must tell who a shared name
    # means by itself, though the page's text does. Only that is checked of them, not names with no row.
    def untold(text):
        rest, lower = plain(text), {w.lower() for w in words(text)}
        for _, rx in ordered:
            if rx.search(rest):
                rest = rx.sub(" · ", rest)
        return [(key, rows_) for key, rows_ in shared.items() if names.keys[key].search(rest) and not (
            any(r.rest and all(w in lower for w in r.rest) for r in rows_)
            or any(w in lower for r in rows_ for w in r.telling))]

    on_map, seen = map_words(story), set()
    for file in sorted(files_named(pages_dir, lambda n, _: n == "page.yaml")):
        if not wanted(file):
            continue
        page = load_or_empty(file)
        items = []
        for kind in ("marker", "route", "zone"):
            ids = get(page, kind + "s")
            items += [f"{kind} {i}" for i in ids if isinstance(i, (str, int, float))] if isinstance(ids, list) else []
        for item in items:
            if item not in on_map or item in seen:
                continue
            seen.add(item)
            where, text = on_map[item]
            reads = strip(re.sub(r"\. \Z", "", text, count=1))
            for key, rows_ in untold(text):
                problems.append(f'{where}: the {item} reads "{reads}", where "{key}" stands without the words that '
                                'tell who it is; names.md has ' + ", ".join(f'"{r.name}"' for r in rows_))

    # The rules the story states for a script. Each reads a line of a text or the note of a marker, and asks the
    # whole page for the words that tell: the page's text, and for a note the note too.
    places = names.places
    checks, works = stated(story)
    checks = [(phrase, finder(phrase), kind, [finder(f) for f in forms_], say) for phrase, kind, forms_, say in checks]
    works = [(work, finder(work)) for work in works]

    def breaks(text, page):
        """What a line or a note breaks, each as (the phrase, what to say of it)."""
        found = []
        for key, (rows_, telling, longer, rx) in places.items():
            rest = text
            for form in longer:
                rest = form.sub(" · ", rest)
            if rx.search(rest) and not telling & {w.lower() for w in words(page)}:
                found.append((key, "the page does not say which place it is; names.md has "
                              + ", ".join(f'"{r.name} ({r.brackets[0]})"' for r in rows_)))
        for phrase, rx, kind, forms_, say in checks:
            rest = text
            for form in forms_ if kind == "within" else []:
                rest = form.sub(" · ", rest)
            if rx.search(rest) and not (kind == "needs" and any(f.search(page) for f in forms_)):
                found.append((phrase, say))
        return found

    page_text = {}
    for file, text in texts:
        page_text[os.path.dirname(os.path.dirname(file))] = page = " ".join(line for _, line in text.lines)
        if not wanted(file):
            continue
        for at, line in text.lines:
            problems += [f'{file}: "{phrase}" (line {at}): {say}' for phrase, say in breaks(line, page)]
        for at, line in kept_lines(text.clean) if works else []:
            italics = [m.span() for m in ITALICS.finditer(line)]
            for work, rx in works:
                bare = [m for m in rx.finditer(line)
                        if not any(a < m.start() and m.end() < b for a, b in italics)]
                if bare:
                    problems.append(f'{file}: "{work}" (line {at}): a work is written in italics, *{work}*; '
                                    'a \\* is no italics')

    # A line opens with the page's folder, so the checks of its maps and of its battle keep it, though the
    # marker stands in shared/markers.yaml. A marker of several pages is read on each.
    notes = marker_notes(story)
    for file in sorted(files_named(pages_dir, lambda n, _: n == "page.yaml")) if places or checks else []:
        ids = get(load_or_empty(file), "markers")
        for id_ in [str(i) for i in ids if isinstance(i, (str, int, float))] if wanted(file) and isinstance(
                ids, list) else []:
            if id_ not in notes:
                continue
            where, note = notes[id_]
            page = f"{page_text.get(os.path.dirname(file), '')} {plain(note)}"
            problems += [f'{os.path.dirname(file)}/: the note of the marker {id_}, in {where}, reads "{note}", '
                         f'where "{phrase}": {say}' for phrase, say in breaks(plain(note), page)]

    for name_, files in unknown.items():
        at = [f for f in files if wanted(f)]
        if at:
            more = f" (and on {len(at) - 1} more page{'s' if len(at) > 2 else ''})" if len(at) > 1 else ""
            problems.append(f'{at[0]}: "{name_}" has no row in names.md{more}')
    return problems, [(row, section_of(first_page[row]), first_page[row]) for row in rows if row in first_page]


def write(stream, text):
    """Writes a line in UTF-8, whatever the locale."""
    stream.buffer.write((text + "\n").encode("utf-8"))
    stream.flush()


def main(argv):
    """The command line: prints the problems or `ok` and returns the exit status."""
    name, *only = argv or [""]
    try:
        problems = names_check(name, only)
    except NamesFileError as e:
        write(sys.stderr, str(e))
        return 2
    except FileNotFoundError as e:
        write(sys.stderr, f"{e.filename}: no such folder")
        return 1
    write(sys.stdout, "\n".join(problems) if problems else "ok")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
