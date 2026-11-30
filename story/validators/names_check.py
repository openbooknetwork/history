"""Checks a story's English texts against its names file, content/<story>/.plan/names.md, ported from
scripts/names-check.mjs and giving its answer byte for byte. From the root of the repository:

    python -m story.validators.names_check <story> [section number ...]

It reports three things: a capitalised word of a text that names.md does not write, a row first named in another
section than its "First named in" gives, and a name several people of the People table share that a page uses
without the words that tell which of them it means, in its text or on its map. `names_check()` returns the
problems; the command line prints them one a line, or `ok`, and ends with status 1 when there is one.

The JavaScript the script runs on is matched where Python differs: its whitespace, `trim`, string lengths in
UTF-16 units, `Number()` of an argument, `localeCompare` and the default sort, and js-yaml 5, which reads YAML 1.2's
core schema. Those helpers are here, and scripts/close-wording.mjs's port uses them too."""

import json
import math
import os
import re
import sys

import regex
import yaml

from .common import story_dir

# Capitalised words that are no names, as the script has them.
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

USAGE = "usage: node scripts/names-check.mjs <story> [section number ...], from the repo root"

# JavaScript's \s and what its trim() strips, which differ from Python's: \ufeff is in, \x1c-\x1f and \x85 are out.
JS_WS = "\t\n\v\f\r \u00a0\u1680" + "".join(map(chr, range(0x2000, 0x200B))) + "\u2028\u2029\u202f\u205f\u3000\ufeff"
S = f"[{JS_WS}]"
# what JavaScript's `.` does not match
LINE_END = "\n\r\u2028\u2029"

WORD = regex.compile(r"[\p{L}\p{M}]+(?:-[\p{L}\p{M}]+)*")
CAPITAL = regex.compile(r"\p{Lu}")
NUMERAL = re.compile(r"[IVXLC]+")
STEM = re.compile(r"(?:ians?|ia|ans?|ites?|es|s|a|e|y|us)\Z")
HEADING = re.compile(rf"(?:#+{S}*|\*\*)([^*]*)")
SOURCES = re.compile(r"(sources|references|further reading)\b", re.I | re.A)
SKIPPED = re.compile(rf"{S}*(@|>)")
LINK = re.compile(r"!?\[([^\]]*)\]\([^)]*\)")
LIST_MARK = re.compile(rf"(?<![^{LINE_END}]){S}*(?:[-+]|[0-9]+\.){S}+")
SENTENCE_END = regex.compile(r"(?<=[.!?][)’']*) (?=[^\p{Ll}])")


def js_len(s):
    """A string's `length` in JavaScript, in UTF-16 units: a letter beyond the BMP counts two."""
    return len(s.encode("utf-16-le")) // 2


def js_trim(s):
    """JavaScript's `trim()`."""
    return s.strip(JS_WS)


def js_sort_key(s):
    """The default sort of JavaScript, by UTF-16 units, as a key."""
    return s.encode("utf-16-be")


def js_number(s):
    """`Number(s)` of a string in JavaScript: NaN where it is no number."""
    t = js_trim(s)
    if not t:
        return 0.0
    for prefix, base in (("0x", 16), ("0o", 8), ("0b", 2)):
        if t[:2].lower() == prefix and re.fullmatch("[0-9a-fA-F]+", t[2:]):
            try:
                return float(int(t[2:], base))
            except ValueError:
                return math.nan
    if re.fullmatch(r"[+-]?Infinity", t):
        return -math.inf if t[0] == "-" else math.inf
    if re.fullmatch(r"[+-]?(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:[eE][+-]?[0-9]+)?", t):
        return float(t)
    return math.nan


def js_number_text(x):
    """A number as JavaScript's `String()` writes it: `3` for 3.0, `1e-7`, `1e+21`."""
    if math.isnan(x):
        return "NaN"
    if math.isinf(x):
        return "-Infinity" if x < 0 else "Infinity"
    if x == 0:
        return "0"
    sign, x = ("-" if x < 0 else ""), abs(x)
    # Python's repr is the same shortest round trip, in another notation: its digits and where the point stands
    mantissa, _, exp = repr(x).partition("e")
    whole, _, frac = mantissa.partition(".")
    digits = (whole + frac).lstrip("0")
    n = len(whole) + int(exp or 0) - (len(whole + frac) - len(digits))
    digits = digits.rstrip("0")
    k = len(digits)
    if k <= n <= 21:
        out = digits + "0" * (n - k)
    elif 0 < n <= 21:
        out = digits[:n] + "." + digits[n:]
    elif -6 < n <= 0:
        out = "0." + "0" * -n + digits
    else:
        out = digits[0] + ("." + digits[1:] if k > 1 else "") + f"e{'+' if n - 1 >= 0 else '-'}{abs(n - 1)}"
    return sign + out


def js_string(v):
    """`String(v)` in JavaScript of a value js-yaml or JSON.parse gives."""
    if isinstance(v, str):
        return v
    if isinstance(v, bool):
        return "true" if v else "false"
    if v is None:
        return "null"
    if isinstance(v, int):
        return str(v) if abs(v) < 2**53 else js_number_text(float(v))
    if isinstance(v, float):
        return js_number_text(v)
    if isinstance(v, list):
        return ",".join("" if x is None else js_string(x) for x in v)
    return "[object Object]"


def js_truthy(v):
    """Whether JavaScript takes a value for true: an empty list or object is true there."""
    if isinstance(v, (list, dict)):
        return True
    if isinstance(v, float) and math.isnan(v):
        return False
    return bool(v)


def js_entries(v):
    """`Object.entries(v)`: keys as text, the integer-like ones first in ascending order, as JavaScript keeps
    an object's keys."""
    if isinstance(v, dict):
        pairs = [(js_string(k), x) for k, x in v.items()]
        index = [re.fullmatch(r"0|[1-9][0-9]*", k) is not None and int(k) < 2**32 - 1 for k, _ in pairs]
        return (sorted((p for p, i in zip(pairs, index) if i), key=lambda p: int(p[0]))
                + [p for p, i in zip(pairs, index) if not i])
    if isinstance(v, list):
        return [(str(i), x) for i, x in enumerate(v)]
    if isinstance(v, str):
        return [(str(i), c) for i, c in enumerate(v)]
    return []


def js_get(v, key):
    """`v?.[key]`: a mapping's value, None for anything else, as an absent property is undefined."""
    return v.get(key) if isinstance(v, dict) else None


# ICU's order of ASCII, the en locale's localeCompare, by its first level; case only breaks a tie.
ICU_ASCII = " _-,;:!?.'\"()[]{}@*/\\&#%`^+<=>|~$0123456789aAbBcCdDeEfFgGhHiIjJkKlLmMnNoOpPqQrRsStTuUvVwWxXyYzZ"
ICU_RANK = {}
for c in ICU_ASCII:
    ICU_RANK[c] = ICU_RANK[c.lower()] if c.isupper() else len(set(ICU_RANK.values()))


def locale_key(s):
    """A key that sorts as `localeCompare` does for ASCII names: punctuation before digits before letters, a
    lower case letter before its capital. Beyond ASCII it falls back to the code point."""
    return ([ICU_RANK.get(c, 1000 + ord(c)) for c in s], [c.isupper() for c in s])


class JsYamlLoader(yaml.SafeLoader):
    """Reads YAML as js-yaml 5's load() does: YAML 1.2's core schema, so `yes`, `on` and dates stay text, `017`
    is 17, `<<` merges nothing, and a duplicated key or a tag such as !!binary is an error."""

    yaml_implicit_resolvers = {}

    def flatten_mapping(self, node):
        """No merge keys in the core schema."""

    def construct_mapping(self, node, deep=False):
        """A mapping, refusing a key it has twice."""
        keys = [self.construct_object(k, deep=deep) for k, _ in node.value]
        for i, key in enumerate(keys):
            try:
                again = key in keys[:i]
            except TypeError:
                again = False
            if again:
                raise yaml.constructor.ConstructorError(None, None, "duplicated mapping key", node.start_mark)
        return super().construct_mapping(node, deep=deep)

    def construct_core_int(self, node):
        """An integer of the core schema: decimal with any leading zeros, 0o or 0x."""
        value = self.construct_scalar(node)
        if value[:2] == "0o":
            return int(value[2:], 8)
        if value[:2] == "0x":
            return int(value[2:], 16)
        return int(value)

    def construct_core_float(self, node):
        """A float of the core schema."""
        value = self.construct_scalar(node).lower()
        if value.endswith(".inf"):
            return -math.inf if value[0] == "-" else math.inf
        if value.endswith(".nan"):
            return math.nan
        return float(value)


JsYamlLoader.yaml_constructors = {
    tag: f for tag, f in yaml.SafeLoader.yaml_constructors.items()
    if tag is None or tag.rsplit(":", 1)[-1] in ("null", "bool", "str", "seq", "map")
}
JsYamlLoader.add_constructor("tag:yaml.org,2002:int", JsYamlLoader.construct_core_int)
JsYamlLoader.add_constructor("tag:yaml.org,2002:float", JsYamlLoader.construct_core_float)
JsYamlLoader.add_implicit_resolver(
    "tag:yaml.org,2002:null", re.compile(r"^(?:~|null|Null|NULL|)$"), ["~", "n", "N", ""])
JsYamlLoader.add_implicit_resolver(
    "tag:yaml.org,2002:bool", re.compile(r"^(?:true|True|TRUE|false|False|FALSE)$"), list("tTfF"))
JsYamlLoader.add_implicit_resolver(
    "tag:yaml.org,2002:int", re.compile(r"^(?:[-+]?[0-9]+|0o[0-7]+|0x[0-9a-fA-F]+)$"), list("-+0123456789"))
JsYamlLoader.add_implicit_resolver(
    "tag:yaml.org,2002:float",
    re.compile(r"^(?:[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)(?:[eE][-+]?[0-9]+)?"
               r"|[-+]?\.(?:inf|Inf|INF)|\.(?:nan|NaN|NAN))$"), list("-+0123456789."))


def read(path):
    """A file as readFileSync(path, 'utf8') gives it: no newline translation, a bad byte as U+FFFD."""
    with open(path, encoding="utf-8", errors="replace", newline="") as f:
        return f.read()


def load_yaml(text):
    """js-yaml's load() of a text; raises where it throws."""
    return yaml.load(text, Loader=JsYamlLoader)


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
    return js_trim(re.sub(f"{S}+", " ", re.sub('[,"“”]', " ", s.replace("’", "'"))))


def stem(w):
    """A word without the ending of a plural or an adjective: "Gedrosian" and "Gedrosia" share "Gedros"."""
    return STEM.sub("", w, count=1)


def finder(s):
    """A form standing as a word of its own."""
    return regex.compile(r"(?<![\p{L}\p{M}-])" + regex.escape(s) + r"(?![\p{L}\p{M}]|-\p{L})")


def number(s):
    """The number a section's name or a "First named in" cell opens with, or None."""
    m = re.match("[0-9]+", s)
    return int(m[0]) if m else None


def sentences(md):
    """A text as sentences, without its headings, sources list, @ lines, block quotes, quotations and markup."""
    kept, sources = [], False
    for line in md.split("\n"):
        heading = HEADING.match(line)
        if heading:
            sources = bool(SOURCES.match(js_trim(heading[1])))
            if line.startswith("#") or sources:
                continue
        if sources or SKIPPED.match(line):
            continue
        kept.append(line)
    out = []
    for para in re.split(f"\n{S}*\n", "\n".join(kept)):
        para = LINK.sub(lambda m: m[1], para)
        para = re.sub('“[^”]*”|"[^"]*"', " … ", para)
        para = re.sub(r"[*_`]", "", re.sub(r"\\\*", " ", para))
        para = js_trim(re.sub(f"{S}+", " ", LIST_MARK.sub("", para)))
        out += [s for s in SENTENCE_END.split(para) if s]
    return out


class Row:
    """A row of a table of names.md. Rows of the People table get `key`, `rest` and `telling` when grouped."""

    def __init__(self, table, name, forms, who, first, several):
        self.table, self.name, self.forms, self.who, self.first, self.several = table, name, forms, who, first, several
        self.key, self.rest, self.telling = None, [], set()


class NamesFileError(Exception):
    """The story or its names file cannot be checked: the script's status 2."""


def read_rows(names_file, known, stems):
    """The rows of names.md's tables; every capitalised word it writes goes into `known`, its stem into `stems`."""
    rows, table, cols = [], None, None
    for line in read(names_file).split("\n"):
        for w in words(line):
            if capital(w):
                known.add(w)
                if js_len(stem(w)) > 3:
                    stems.add(stem(w))
        h = re.match(f"## ([^{LINE_END}]+)", line)
        if h:
            table, cols = js_trim(h[1]), None
            continue
        if not table or table == "Rules" or not line.startswith("|"):
            continue
        cells = [js_trim(c) for c in line.split("|")[1:-1]]
        if cells and cells[0] == "Name":
            cols = cells
            continue
        if not cols or all(re.fullmatch(":?-+:?", c) for c in cells):
            continue

        def cell(name):
            # findIndex gives -1 where no column has the name, and cells[-1] is undefined in JavaScript
            at = next((i for i, c in enumerate(cols) if c.startswith(name)), -1)
            return cells[at] if 0 <= at < len(cells) else ""

        name = js_trim(re.sub(r"\([^)]*\)", "", cell("Name")))
        parts = name.split(", ")
        # "Andromachus, Menedemus, Caranus" is three people, "Nicanor, the fleet commander" is one
        several = len(parts) > 1 and all(regex.fullmatch(r"\p{Lu}[\p{L}\p{M}-]*", p) for p in parts)
        forms = [f for f in map(plain, parts if several else name.split(";")) if f]
        rows.append(Row(table, plain(name), forms, cell("Who"), cell("First named in"), several))
    return rows


def group_people(rows):
    """The names the bare word of which several people share, or one person whose row tells him apart, each to
    its rows. A row whose "Who" says the bare name is its own takes that name as a form."""
    groups = {}
    for row in rows:
        if row.table != "People" or row.several or " and " in row.name:
            continue
        key, *rest = words(row.name) or [""]
        # "the Bastard of Orléans" and "the Gesta" share no name: a word in lower case is no name to share
        if not capital(key):
            continue
        row.key = key
        row.rest = [w.lower() for w in rest if js_len(w) > 3 and not numeral(w)]
        who = re.split(r"always with|to keep (?:him|her|them) apart|a different (?:man|woman)", row.who)[0]
        row.telling = [w for w in words(who) if js_len(w) > 3 and w.lower() not in SMALL]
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


def page_texts(pages_dir):
    """The texts of a story's pages, text/en.md, in its page order. Raises FileNotFoundError without pages/."""
    found = []

    def walk(folder):
        dirs = sorted((e.name for e in os.scandir(folder) if e.is_dir(follow_symlinks=False)), key=locale_key)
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


def said(v):
    """The English of a label, note or name, which is text or a mapping by language."""
    if isinstance(v, str):
        return v
    if isinstance(v, (dict, list)):
        values = [x for _, x in js_entries(v)]
        x = js_get(v, "en")
        if x is None:
            x = values[0] if values else None
        return js_string("" if x is None else x)
    return ""


def no_constant(word):
    """JSON.parse knows no NaN or Infinity, which Python's json reads."""
    raise ValueError(word)


def map_words(story):
    """The words of every marker, route and zone of a story, by "marker <id>", "route <id>" or "zone <id>", each
    with the file it stands in; the first file that has an id gives its words."""
    out = {}
    for f in files_named(story, lambda n, _: n == "markers.yaml"):
        for id_, m in js_entries(load_or_empty(f)):
            out.setdefault(f"marker {id_}", (f, f"{said(js_get(m, 'label'))}. {said(js_get(m, 'note'))}"))
    for f in files_named(story, lambda n, _: n == "zones.yaml"):
        for id_, z in js_entries(load_or_empty(f)):
            if js_truthy(js_get(z, "name")) and f"zone {id_}" not in out:
                out[f"zone {id_}"] = (f, said(z["name"]))
    drawings = files_named(
        story, lambda n, full: n.endswith(".geojson") and re.search(r"[\\/](routes|zones)[\\/]", full))
    for f in drawings:
        kind = "route" if re.search(r"[\\/]routes[\\/]", f) else "zone"
        id_ = os.path.basename(f)[: -len(".geojson")]
        if f"{kind} {id_}" in out:
            continue
        try:
            doc = json.loads(read(f), parse_constant=no_constant)
        except Exception:
            continue
        if doc is None:
            continue
        features = js_get(doc, "features")
        first = features[0] if isinstance(features, (list, str)) and features else js_get(features, "0")
        name = js_get(js_get(doc if first is None else first, "properties"), "name")
        if js_truthy(name):
            out[f"{kind} {id_}"] = (f, said(name))
    return out


def names_check(name, sections=()):
    """The problems of a story's texts against its names.md, sorted, as the script prints them; [] for none.
    `sections` are the section numbers as given on the command line, such as "030" or "30". Raises
    NamesFileError where the script stops with status 2, and FileNotFoundError for a story with no pages/."""
    story = story_dir(name) if name else None
    if not story:
        raise NamesFileError(USAGE)
    story = str(story)
    names_file = os.path.join(story, ".plan/names.md")
    if not os.path.exists(names_file):
        raise NamesFileError(f"{names_file}: no such file")
    wanted_sections = {js_number(s) for s in sections}

    known, stems = set(), set()
    rows = read_rows(names_file, known, stems)
    if not rows:
        raise NamesFileError(f"{names_file}: no table rows found")
    shared = group_people(rows)

    # every form of every row, the longest first, so "Perdiccas III" is taken before "Perdiccas"
    forms = {}
    for row in rows:
        for f in row.forms:
            forms.setdefault(f, []).append(row)
    ordered = [(forms[f], finder(f)) for f in sorted(forms, key=lambda f: -js_len(f))]

    pages_dir = os.path.join(story, "pages")
    pages = page_texts(pages_dir)

    def section_of(file):
        return os.path.relpath(file, pages_dir).split(os.sep)[0]

    def wanted(file):
        return not wanted_sections or number(section_of(file)) in wanted_sections

    def is_known(w):
        return (w in known or re.sub(r"n?s?\Z", "", w, count=1) in known
                or (js_len(stem(w)) > 3 and stem(w) in stems))

    # the word that opens a sentence is taken for a name only when no text of the story writes it in lower case
    texts = [(file, sentences(read(file))) for file in pages]
    common = {w for _, ss in texts for s in ss for w in words(s) if not capital(w)}

    def opener(w):
        return w.lower() in common or re.sub("-.*", "", w.lower(), count=1) in common or bool(
            re.search(r"(?:ing|ed|ly)\Z", w))

    problems, first_page, unknown = [], {}, {}
    for file, ss in texts:
        told, flagged = set(), set()   # shared names this page has pinned to a row, and those it has failed
        for sentence in ss:
            # names with no row
            tokens = list(WORD.finditer(sentence))
            i = 0
            while i < len(tokens):
                if not capital(tokens[i][0]) or (i == 0 and opener(tokens[0][0])):
                    i += 1
                    continue
                j = i
                while j + 1 < len(tokens) and capital(tokens[j + 1][0]) and re.fullmatch(
                        "(?:[’']s)? ", sentence[tokens[j].end():tokens[j + 1].start()]):
                    j += 1
                news = [t[0] for t in tokens[i:j + 1]]
                news = [w for w in news if js_len(w) > 1 and not numeral(w) and w not in NOT_NAMES and not is_known(w)]
                if news:
                    files = unknown.setdefault(" ".join(news), [])
                    if file not in files:
                        files.append(file)
                i = j + 1

            # the rows this sentence names
            rest = plain(sentence)
            lower = {w.lower() for w in words(sentence)}

            def hit(row):
                first_page.setdefault(row, file)
                if row.key in shared:
                    told.add(row.key)

            for rows_, rx in ordered:
                if rx.search(rest):
                    rest = rx.sub(" · ", rest)
                    for row in rows_:
                        hit(row)
            for key, rows_ in shared.items():
                if not finder(key).search(rest):
                    continue
                fits = [r for r in rows_ if r.rest and all(w in lower for w in r.rest)]
                for row in fits:
                    hit(row)
                if fits or key in told or key in flagged:
                    continue
                if any(w in lower for r in rows_ for w in r.telling):
                    told.add(key)
                    continue
                flagged.add(key)
                if wanted(file):
                    problems.append(f'{file}: "{key}" stands without the words that tell who it is; names.md has '
                                    + ", ".join(f'"{r.name}"' for r in rows_))

    # The words on each page's map stand alone in a legend or under an icon, so each must tell who a shared name
    # means by itself, though the page's text does. Only that is checked of them, not names with no row.
    def untold(text):
        rest, lower = plain(text), {w.lower() for w in words(text)}
        for _, rx in ordered:
            if rx.search(rest):
                rest = rx.sub(" · ", rest)
        return [(key, rows_) for key, rows_ in shared.items() if finder(key).search(rest) and not (
            any(r.rest and all(w in lower for w in r.rest) for r in rows_)
            or any(w in lower for r in rows_ for w in r.telling))]

    on_map, seen = map_words(story), set()
    for file in sorted(files_named(pages_dir, lambda n, _: n == "page.yaml"), key=js_sort_key):
        if not wanted(file):
            continue
        page = load_or_empty(file)
        items = []
        for kind in ("marker", "route", "zone"):
            ids = js_get(page, kind + "s")
            if ids is not None and not isinstance(ids, list):
                raise TypeError(f"page.{kind}s.map is not a function")
            items += [f"{kind} {js_string(i)}" for i in ids or []]
        for item in items:
            if item not in on_map or item in seen:
                continue
            seen.add(item)
            where, text = on_map[item]
            reads = js_trim(re.sub(r"\. \Z", "", text, count=1))
            for key, rows_ in untold(text):
                problems.append(f'{where}: the {item} reads "{reads}", where "{key}" stands without the words that '
                                'tell who it is; names.md has ' + ", ".join(f'"{r.name}"' for r in rows_))

    for name_, files in unknown.items():
        at = [f for f in files if wanted(f)]
        if at:
            more = f" (and on {len(at) - 1} more page{'s' if len(at) > 2 else ''})" if len(at) > 1 else ""
            problems.append(f'{at[0]}: "{name_}" has no row in names.md{more}')
    for row in rows:
        said_, file = number(row.first), first_page.get(row)
        if said_ is None or not file or not wanted(file):
            continue
        section = section_of(file)
        if number(section) != said_:
            problems.append(f'{names_file}: "{row.name}" is first named in {section}, in {file}, and its row says '
                            f"{row.first}")
    return sorted(problems, key=js_sort_key)


def write(stream, text):
    """Writes a line as console.log or console.error does, in UTF-8 whatever the locale."""
    stream.buffer.write((text + "\n").encode("utf-8"))
    stream.flush()


def main(argv):
    """The command line: prints the problems or `ok` and returns the script's status."""
    name, *only = argv or [""]
    try:
        problems = names_check(name, only)
    except NamesFileError as e:
        write(sys.stderr, str(e))
        return 2
    except FileNotFoundError as e:
        # where the script's walk of pages/ throws, and node prints the error and ends with status 1
        write(sys.stderr, f"Error: ENOENT: no such file or directory, scandir '{e.filename}'")
        return 1
    write(sys.stdout, "\n".join(problems) if problems else "ok")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
