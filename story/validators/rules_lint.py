"""Tests that a story's built pages follow the rules of agents/pages.md and agents/text.md, ported from
scripts/rules-lint.mjs, which says in full what it reports and what it cannot judge. Run from the repo root:

    python -m story.validators.rules_lint <story> [section number ...]

It prints each fault as an entry of the fault list of agents/report.md, with the id <list>-rules-lint-<n>, or ok
where there is none, and ends with status 1 where there are faults. `lint` gives the faults to a task.

The script reads its YAML with js-yaml 5 (the core schema), prints with js-yaml's dump, sorts folders with
localeCompare and matches with JavaScript's regular expressions. Each has its counterpart here, so that the answer
is the script's byte for byte: the JavaScript values a YAML file gives, their text, and the dump's quoting.
"""

import json
import math
import os
import re
import sys
from decimal import Decimal

import regex
import yaml

from .common import js_round, story_dir
from .view import crowded, merc, scale

NEAR, WORDS = 20, (150, 350)

# JavaScript's \s, which Python's differs from outside ASCII; every pattern here spells it out
WS = "\t\n\x0b\x0c\r \xa0  -     　﻿"
S = f"[{WS}]"
# JavaScript's \b, which looks at ASCII word characters only, for the patterns that also need \p{L}
B = r"(?:(?<=[A-Za-z0-9_])(?![A-Za-z0-9_])|(?<![A-Za-z0-9_])(?=[A-Za-z0-9_]))"
# re.ASCII gives JavaScript's \b and \w and, with re.I, its case folding of ASCII letters alone
A, AI = re.ASCII, re.ASCII | re.IGNORECASE


# JavaScript values. A YAML file gives str, int, float, bool, None, list and dict with string keys in the order a
# JavaScript object keeps them; these give what JavaScript makes of them.

def js_num_str(x):
    """String(x) of a JavaScript number."""
    if isinstance(x, int) and abs(x) <= 2 ** 53:
        return str(x)
    x = float(x)
    if x != x:
        return "NaN"
    if math.isinf(x):
        return "Infinity" if x > 0 else "-Infinity"
    if x == 0:
        return "0"
    sign = "-" if x < 0 else ""
    # repr is the shortest text that reads back as x, as JavaScript's is; only the layout differs
    _, digits, exp = Decimal(repr(abs(x))).normalize().as_tuple()
    s = "".join(map(str, digits))
    k, n = len(s), exp + len(s)
    if k <= n <= 21:
        return sign + s + "0" * (n - k)
    if 0 < n <= 21:
        return sign + s[:n] + "." + s[n:]
    if -6 < n <= 0:
        return sign + "0." + "0" * -n + s
    e = n - 1
    mantissa = s if k == 1 else s[0] + "." + s[1:]
    return f"{sign}{mantissa}e{'+' if e >= 0 else '-'}{abs(e)}"


def js_str(v):
    """String(v), as a template literal gives it."""
    if v is None:
        return "null"
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (int, float)):
        return js_num_str(v)
    if isinstance(v, list):
        return ",".join("" if x is None else js_str(x) for x in v)
    if isinstance(v, dict):
        return "[object Object]"
    return v


def js_truthy(v):
    """JavaScript's truth of a value: an empty list or object is true."""
    if isinstance(v, (list, dict)):
        return True
    if isinstance(v, float) and v != v:
        return False
    return bool(v)


def js_get(v, key):
    """v[key] of a value read from YAML: a property of an object, undefined (None) for anything else."""
    return v.get(key) if isinstance(v, dict) else None


def js_entries(v):
    """Object.entries(v), which is also what Object.assign and a spread take of v."""
    if isinstance(v, dict):
        return list(v.items())
    if isinstance(v, (list, str)):
        return [(str(i), x) for i, x in enumerate(v)]
    return []


def js_number(v):
    """Number(v)."""
    if v is None:
        return 0
    if isinstance(v, bool):
        return int(v)
    if isinstance(v, (int, float)):
        return v
    if isinstance(v, list):
        return js_number(js_str(v))
    if isinstance(v, dict):
        return math.nan
    t = js_trim(v)
    if not t:
        return 0
    for prefix, base in (("0x", 16), ("0o", 8), ("0b", 2)):
        if t[:2].lower() == prefix:
            try:
                return int(t[2:], base) if re.fullmatch(r"[0-9a-zA-Z]+", t[2:]) else math.nan
            except ValueError:
                return math.nan
    if re.fullmatch(r"[+-]?Infinity", t):
        return -math.inf if t[0] == "-" else math.inf
    if re.fullmatch(r"[+-]?(?:\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)", t, A):
        return float(t)
    return math.nan


def js_gt(a, b):
    """a > b: of two strings by their text, else by their numbers."""
    if isinstance(a, str) and isinstance(b, str):
        return a.encode("utf-16-be") > b.encode("utf-16-be")
    if isinstance(a, (list, dict)) or isinstance(b, (list, dict)):
        a, b = (js_str(x) if isinstance(x, (list, dict)) else x for x in (a, b))
        if isinstance(a, str) and isinstance(b, str):
            return js_gt(a, b)
    return js_number(a) > js_number(b)


def same(v):
    """What a JavaScript Set tells v by: its value for a string, number or boolean, its identity for the rest."""
    if isinstance(v, bool):
        return ("b", v)
    if isinstance(v, (int, float)):
        return ("n", "nan" if v != v else float(v))
    if isinstance(v, str):
        return ("s", v)
    return ("o", id(v))


def js_json(v):
    """JSON.stringify(v)."""
    if v is None or isinstance(v, float) and (v != v or math.isinf(v)):
        return "null"
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (int, float)):
        return js_num_str(v)
    if isinstance(v, str):
        return json.dumps(v, ensure_ascii=False)
    if isinstance(v, list):
        return "[" + ",".join(js_json(x) for x in v) + "]"
    return "{" + ",".join(f"{json.dumps(k, ensure_ascii=False)}:{js_json(x)}" for k, x in v.items()) + "}"


def js_trim(s):
    """String.prototype.trim."""
    return re.sub(f"^{S}+|{S}+$", "", s)


def js_relative(start, to):
    """path.relative, which gives '' where Python gives '.'."""
    rel = os.path.relpath(to, start)
    return "" if rel == "." else rel


def js_exists(p):
    """fs.existsSync, false for anything but a path."""
    return isinstance(p, str) and p != "" and os.path.exists(p)


def object_order(d):
    """A dict in the order a JavaScript object keeps its keys: array indices first, ascending, then the rest."""
    def index(k):
        return re.fullmatch(r"0|[1-9][0-9]*", k) and int(k) < 2 ** 32 - 1
    ints = sorted((k for k in d if index(k)), key=int)
    return {**{k: d[k] for k in ints}, **{k: v for k, v in d.items() if not index(k)}}


# YAML as js-yaml 5 reads it: the core schema of YAML 1.2, so no dates, no yes/no and no merge keys, a duplicate
# key is an error, and keys become strings.

class JsYamlError(Exception):
    """A YAML file js-yaml would not load, with the first line of js-yaml's message."""


class CoreLoader(yaml.SafeLoader):
    """PyYAML's safe loader brought to js-yaml's core schema."""

    yaml_implicit_resolvers = {}
    yaml_constructors = {}

    def construct_mapping(self, node, deep=False):
        """A mapping as js-yaml's object map: string keys, no duplicates, no complex keys."""
        if not isinstance(node, yaml.MappingNode):
            raise JsYamlError(f"expected a mapping {self.at(node)}")
        out = {}
        for key_node, value_node in node.value:
            key = self.construct_object(key_node, deep=True)
            if isinstance(key, (dict, list)):
                raise JsYamlError(f"object-based map does not support complex keys {self.at(key_node)}")
            name = js_str(key)
            if name in out:
                raise JsYamlError(f"duplicated mapping key {self.at(key_node)}")
            out[name] = self.construct_object(value_node, deep=deep)
        return object_order(out)

    @staticmethod
    def at(node):
        """js-yaml's (line:column) of a node: of its value, inside a quote."""
        mark = node.start_mark
        quoted = isinstance(node, yaml.ScalarNode) and node.style in ("'", '"')
        return f"({mark.line + 1}:{mark.column + 1 + quoted})"

    def construct_core_int(self, node):
        """An int of the core schema, a JavaScript number; one too large for a number stays text, as in js-yaml."""
        value = self.construct_scalar(node)
        sign, body = (-1, value[1:]) if value[0] == "-" else (1, value.lstrip("+"))
        n = int(body[2:], 8) if body.startswith("0o") else int(body[2:], 16) if body.startswith("0x") else int(body)
        if n > 2 ** 53:
            try:
                return sign * float(n)
            except OverflowError:
                return value
        # "-0" is JavaScript's -0, which prints as 0 but dumps as -0.0
        return -0.0 if sign < 0 and n == 0 else sign * n

    def construct_core_float(self, node):
        """A float of the core schema; one that overflows stays text, as in js-yaml."""
        value = self.construct_scalar(node)
        low = value.lower()
        sign = -1 if low[0] == "-" else 1
        low = low.lstrip("+-")
        if low == ".inf":
            return sign * math.inf
        if low == ".nan":
            return math.nan
        result = sign * float(low)
        return value if math.isinf(result) else result


for _tag, _pattern, _first in (
    ("null", r"(?:~|null|Null|NULL|)\Z", ["~", "n", "N", ""]),
    ("bool", r"(?:true|True|TRUE|false|False|FALSE)\Z", list("tTfF")),
    ("int", r"(?:0o[0-7]+|0x[0-9a-fA-F]+|[-+]?[0-9]+)\Z", list("-+0123456789")),
    ("float", r"(?:[-+]?[0-9]+(?:\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|[-+]?\.[0-9]+(?:[eE][-+]?[0-9]+)?"
              r"|[-+]?\.(?:inf|Inf|INF)|\.(?:nan|NaN|NAN))\Z", list("-+.0123456789")),
):
    CoreLoader.add_implicit_resolver(f"tag:yaml.org,2002:{_tag}", re.compile(_pattern), _first)
for _tag, _make in (
    ("null", yaml.SafeLoader.construct_yaml_null), ("bool", yaml.SafeLoader.construct_yaml_bool),
    ("int", CoreLoader.construct_core_int), ("float", CoreLoader.construct_core_float),
    ("str", yaml.SafeLoader.construct_yaml_str), ("seq", yaml.SafeLoader.construct_yaml_seq),
    ("map", yaml.SafeLoader.construct_yaml_map),
):
    CoreLoader.add_constructor(f"tag:yaml.org,2002:{_tag}", _make)


def load_yaml(text):
    """yaml.load of js-yaml: one document, or an error."""
    try:
        docs = list(yaml.load_all(text, Loader=CoreLoader))
    except yaml.MarkedYAMLError as e:
        mark = e.problem_mark or e.context_mark
        where = f" ({mark.line + 1}:{mark.column + 1})" if mark else ""
        raise JsYamlError(f"{e.problem or e.context}{where}") from None
    if not docs:
        raise JsYamlError("expected a document, but the input is empty")
    if len(docs) > 1:
        raise JsYamlError("expected a single document in the stream, but found more")
    return docs[0]


def read_text(file):
    """fs.readFileSync(file, 'utf8'), with Node's message where it fails."""
    try:
        with open(file, encoding="utf-8", errors="replace", newline="") as f:
            return f.read()
    except FileNotFoundError:
        raise OSError(f"ENOENT: no such file or directory, open '{file}'") from None
    except IsADirectoryError:
        raise OSError("EISDIR: illegal operation on a directory, read") from None


# js-yaml 5's dump with its default options and lineWidth -1: how the fault list is printed.

_C_PRINTABLE = "\t\n\r\x20-\x7e\x85\xa0-퟿-�\U00010000-\U0010ffff"
_NB_CHAR = f"(?:(?![\n\r﻿])[{_C_PRINTABLE}])"
_NS_CHAR = f"(?:(?![ \t]){_NB_CHAR})"
_INDICATOR = "[-?:,\\[\\]{}#&*!|>'\"%@`]"
_FIRST = f"(?:(?:(?!{_INDICATOR}){_NS_CHAR})|[?:-](?={_NS_CHAR}))"
_PLAIN_CHAR = f"(?:(?:(?![:#]){_NS_CHAR})|:(?={_NS_CHAR}))#*"
_IN_LINE = f"(?:[ \t]*{_PLAIN_CHAR})*"
_ONE_LINE = f"{_FIRST}#*{_IN_LINE}"
NS_PLAIN = re.compile(f"(?:{_ONE_LINE}(?:\n+{_PLAIN_CHAR}{_IN_LINE})*)\\Z")
NS_PLAIN_KEY = re.compile(f"(?:{_ONE_LINE})\\Z")
NB_SINGLE_ONE_LINE = re.compile("[\t\x20-퟿-￿\U00010000-\U0010ffff]*\\Z")
NB_SINGLE_MULTI_LINE = re.compile("[\t\n\x20-퟿-￿\U00010000-\U0010ffff]*\\Z")
BLOCK_CONTENT = re.compile(f"(?:{_NB_CHAR}|\n)*\\Z")
FORBIDDEN_FIRST = re.compile(r"(?:---|\.\.\.)(?=$|[ \t\n\r])")
FORBIDDEN = re.compile(r"^(?:---|\.\.\.)(?=$|[ \t\n\r])", re.M)
ESCAPE = re.compile("[\"\\\\\x00-\x1f\x7f-\xa0  \ud800-\udfff﻿￾￿]")
ESCAPES = {"\0": "\\0", "\x07": "\\a", "\b": "\\b", "\t": "\\t", "\n": "\\n", "\x0b": "\\v", "\x0c": "\\f",
           "\r": "\\r", "\x1b": "\\e", '"': '\\"', "\\": "\\\\", "\x85": "\\N", "\xa0": "\\_", " ": "\\L",
           " ": "\\P"}
PLAIN, SINGLE, DOUBLE, LITERAL = "plain", "single", "double", "literal"


def _finite_int(digits, base):
    """parseInt(digits, base) is a finite number: there are digits and they do not overflow a double."""
    try:
        return digits != "" and math.isfinite(float(int(digits, base)))
    except OverflowError:
        return False


def _int11(s):
    """js-yaml's YAML 1.1 int: resolves where the text is one and its number finite."""
    if not re.fullmatch(r"[-+]?0b[0-1_]+|[-+]?0[0-7_]+|[-+]?0x[0-9a-fA-F_]+|[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+"
                        r"|[-+]?(?:0|[1-9][0-9_]*)", s):
        return False
    v = s.replace("_", "").lstrip("+-")
    if ":" in v:
        return True
    if v[:2] in ("0b", "0x"):
        return _finite_int(v[2:], 2 if v[1] == "b" else 16)
    return _finite_int(v, 8 if v != "0" and v[0] == "0" else 10)


def _int_core(s):
    """js-yaml's core int."""
    if not re.fullmatch(r"0o[0-7]+|0x[0-9a-fA-F]+|[-+]?[0-9]+", s):
        return False
    v = s.lstrip("+-")
    return _finite_int(v[2:], 8 if v[1] == "o" else 16) if v[:2] in ("0o", "0x") else _finite_int(v, 10)


def _float11(s):
    """js-yaml's YAML 1.1 float."""
    if not re.fullmatch(r"[-+]?(?:(?:[0-9][0-9_]*)?\.[0-9_]*)(?:[eE][-+][0-9]+)?|[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+"
                        r"\.[0-9_]*|[-+]?\.(?:inf|Inf|INF)|\.(?:nan|NaN|NAN)", s):
        return False
    v = s.lower().replace("_", "").lstrip("+-")
    if v in (".inf", ".nan") or ":" in v:
        return True
    m = re.match(r"[0-9]*\.?[0-9]*(?:e[-+][0-9]+)?", v)
    return bool(re.search(r"[0-9]", m.group(0).split("e")[0])) and math.isfinite(float(m.group(0)))


def _float_core(s):
    """js-yaml's core float."""
    if not re.fullmatch(r"[-+]?[0-9]+(?:\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|[-+]?\.[0-9]+(?:[eE][-+]?[0-9]+)?"
                        r"|[-+]?\.(?:inf|Inf|INF)|\.(?:nan|NaN|NAN)", s):
        return False
    return "inf" in s.lower() or "nan" in s.lower() or math.isfinite(float(s))


def _timestamp(s):
    """js-yaml's timestamp: a real date, with a real time where it has one."""
    m = re.fullmatch(r"([0-9]{4})-([0-9]{2})-([0-9]{2})", s) or re.fullmatch(
        r"([0-9]{4})-([0-9][0-9]?)-([0-9][0-9]?)(?:[Tt]|[ \t]+)([0-9][0-9]?):([0-9][0-9]):([0-9][0-9])"
        r"(?:\.([0-9]*))?(?:[ \t]*(Z|([-+])([0-9][0-9]?)(?::([0-9][0-9]))?))?", s)
    if not m:
        return False
    year, month, day = int(m[1]), int(m[2]), int(m[3])
    leap = year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)
    days = [31, 29 if leap else 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    if not (1 <= month <= 12 and 1 <= day <= days[month - 1]):
        return False
    if m.lastindex and m.lastindex > 3:
        if int(m[4]) > 23 or int(m[5]) > 59 or int(m[6]) > 59:
            return False
        if m[9] and (int(m[10]) > 23 or int(m[11] or 0) > 59):
            return False
    return True


def implicit_tag(s):
    """The tag js-yaml's dump schema reads a plain scalar as."""
    if s in ("", "~", "null", "Null", "NULL"):
        return "null"
    if s in ("true", "True", "TRUE", "false", "False", "FALSE", "y", "Y", "yes", "Yes", "YES", "on", "On", "ON",
             "n", "N", "no", "No", "NO", "off", "Off", "OFF"):
        return "bool"
    if _int11(s) or _int_core(s):
        return "int"
    if _float11(s) or _float_core(s):
        return "float"
    if _timestamp(s):
        return "timestamp"
    if s == "<<":
        return "merge"
    return "str"


def _scalar(v):
    """The tag and text js-yaml gives a scalar value."""
    if v is None:
        return "null", "null"
    if isinstance(v, bool):
        return "bool", "true" if v else "false"
    if isinstance(v, (int, float)):
        text = js_num_str(v)
        negative_zero = v == 0 and math.copysign(1, v) < 0
        if v == v and not math.isinf(v) and v == int(v) and "e" not in text and not negative_zero:
            return "int", text
        if v != v:
            return "float", ".nan"
        if math.isinf(v):
            return "float", ".inf" if v > 0 else "-.inf"
        if v == 0:
            return "float", "-0.0"
        return "float", text.replace("e", ".e", 1) if re.match(r"[-+]?[0-9]+e", text) else text
    return "str", v


def _render_scalar(v, level, is_key, flow):
    """A scalar as js-yaml writes it at a level: the style its rules pick, and the text."""
    tag, value = _scalar(v)
    # js-yaml's shifts: of the parent, of the content and of the first line, at two spaces a level
    parent, content, first = 2 * (level - 1) if level else -1, 2 * max(1, level), 2 * level
    plain = True
    if value != "":
        if not (NS_PLAIN_KEY if is_key else NS_PLAIN).match(value):
            plain = False
        elif first == 0 and FORBIDDEN_FIRST.match(value):
            plain = False
        elif content == 0 and "\n" in value and FORBIDDEN.search(value.split("\n", 1)[1]):
            plain = False
    resolved = implicit_tag(value)
    if resolved != tag or value == "=" and resolved == "str":
        plain = False
    single = bool((NB_SINGLE_ONE_LINE if is_key else NB_SINGLE_MULTI_LINE).match(value))
    single = single and not re.search(r"[ \t]\n|\n[ \t]", value)
    block = not flow and bool(BLOCK_CONTENT.match(value)) and content - parent >= 1
    block = block and not (content - parent > 9 and re.match(r"\n* ", value))
    allowed = {DOUBLE} | ({PLAIN} if plain else set()) | ({SINGLE} if single else set()) | (
        {LITERAL} if block else set())

    style = PLAIN
    if re.search("[\t\x7f-\xa0  ﻿￾￿]", value) or re.fullmatch(f"{S}+", value):
        style = DOUBLE
    elif not is_key and "\n" in value:
        style = LITERAL if LITERAL in allowed else DOUBLE
    if style == PLAIN and PLAIN not in allowed:
        style = SINGLE if SINGLE in allowed else DOUBLE
    if style not in allowed:
        style = DOUBLE

    if style == PLAIN:
        body = _flow_breaks(value, content)
    elif style == SINGLE:
        body = "'" + _flow_breaks(value, content).replace("'", "''") + "'"
    elif style == LITERAL:
        indicator = str(content - parent) if re.match(r"\n* ", value) else ""
        clip = value.endswith("\n")
        chomp = "+" if clip and (value[-2:-1] == "\n" or value == "\n") else "" if clip else "-"
        indented = "".join(" " * content + line if line not in ("", "\n") else line
                           for line in re.findall(r"[^\n]*\n|[^\n]+$", value))
        body = f"|{indicator}{chomp}\n" + (indented[:-1] if indented.endswith("\n") else indented)
    else:
        body = '"' + ESCAPE.sub(lambda m: _escape(m.group(0)), value) + '"'
    if style != PLAIN and tag != "str":
        body = f"!!{tag} {body}"
    return body


def _escape(ch):
    """A character of a double-quoted scalar as js-yaml escapes it."""
    if ch in ESCAPES:
        return ESCAPES[ch]
    code = ord(ch)
    return f"\\x{code:02X}" if code <= 255 else f"\\u{code:04X}"


def _flow_breaks(value, indent):
    """js-yaml's encodeFlowBreaks: each run of line breaks doubled, and the next line indented."""
    first = value.find("\n")
    if first < 0:
        return value
    out = value[:first]
    for breaks, line in re.findall(r"(\n+)([^\n]*)", value[first:]):
        out += "\n" * (len(breaks) + 1) + " " * indent + line
    return out


def _write(v, level, compact, is_key=False, block=True):
    """js-yaml's writeNode for a value of plain data."""
    if isinstance(v, (list, dict)) and v and block:
        if isinstance(v, list):
            out = ""
            for item in v:
                text = _write(item, level + 1, True)
                if not compact or out:
                    out += "\n" + "  " * level
                out += ("-" if text == "" or text[0] == "\n" else "- ") + text
            return out
        out = ""
        for key, value in v.items():
            pair = "\n" + "  " * level if not compact or out else ""
            key_text = _write(key, level + 1, True, is_key=True)
            explicit = "\n" in key or len(key_text) > 1024
            if explicit:
                pair += "?" if key_text[:1] == "\n" else "? "
            pair += key_text
            if explicit:
                pair += "\n" + "  " * level
            text = _write(value, level + 1, explicit)
            pair += ":" if text == "" or text[0] == "\n" else ": "
            out += pair + text
        return out
    if isinstance(v, list):
        return "[" + ", ".join(_write(x, level, False, block=False) for x in v) + "]"
    if isinstance(v, dict):
        return "{" + ", ".join(f"{_write(k, level, False, True, False)}: {_write(x, level, False, block=False)}"
                               for k, x in v.items()) + "}"
    return _render_scalar(v, level, is_key, not block)


def dump(value):
    """yaml.dump(value, {lineWidth: -1}) of js-yaml 5, for the plain data of a fault list."""
    return _write(value, 0, True) + "\n"


# localeCompare of the en locale for folder names: ICU's root order, in which control characters are ignored,
# punctuation comes before digits and digits before letters, and case counts only where nothing else differs

ICU_ASCII = ("\t\n\x0b\x0c\r _-,;:!?.'\"()[]{}@*/\\&#%`^+<=>|~$0123456789"
             "aAbBcCdDeEfFgGhHiIjJkKlLmMnNoOpPqQrRsStTuUvVwWxXyYzZ")
PRIMARY = {c: (ICU_ASCII.lower().index(c.lower()) if c.isalpha() else ICU_ASCII.index(c)) for c in ICU_ASCII}


def locale_key(name):
    """A sort key for a name that orders as localeCompare does, for ASCII names; other characters follow, by code."""
    chars = [c for c in name if not (ord(c) < 0x20 and c not in "\t\n\x0b\x0c\r" or c == "\x7f")]
    return ([PRIMARY.get(c, 1000 + ord(c.lower())) for c in chars], [int(c.isupper()) for c in chars])


# the script

MAP_WORDS = [re.compile(p, AI) for p in (
    r"\b(?:the|this|these|that|those|our|its|every|each|all|both|next|earlier|later|chapter[’']s) maps?\b",
    r"\bon (?:a|the|this|these) maps?\b", r"\bmap[’']s\b",
    r"\bmaps? (?:now |here |also |only |still )?(?:shows?|draws?|follows?|marks?|takes?|leaves?|changes?|places?"
    r"|gives?|counts?|names?|has|have|is|are)\b",
    r"\b(?:is|are|stays?) (?:not |here )?(?:drawn|marked|shown|plotted) (?:at|as|along|on|here|only|approximately"
    r"|where)\b", r"\b(?:is|are) not (?:drawn|marked|shown)\b",
    r"\bthe drawing\b", r"\b(?:box|figure|count|counter|legend|key) at the (?:top|bottom|side)\b",
    r"\b(?:lines?|routes?|roads?|borders?|arrows?|marches|courses?|paths?) (?:drawn|shown|marked)\b",
    r"\b(?:lines?|zones?|edges?) (?:\w+ ){0,4}(?:is|are) (?:approximate|a reconstruction)\b",
    r"\bapproximate (?:lines?|zones?|edges?|routes?)\b",
    r"\b(?:this|these|next|earlier|later|previous|following|battle) pages?\b", r"\bpages (?:that follow|tell|give)\b",
    r"\bthe page [“\"]", r"\b(?:a|the) (?:first|last|later|next) page of\b",
    r"\bpage[’']s (?:date|months?|years?)\b",
    r"\b(?:this|next|later|earlier|previous|following) chapters?\b", r"\b(?:a|the) (?:later|next|earlier) chapter\b",
    r"\b(?:in|of|through) this story\b", r"\bthis story (?:calls?|tells?|follows?|takes?)\b",
    r"\bthis book(?:[’']s)? (?:own|counts?|follows?|draws?|covers?|calls?|tells?|takes?)\b",
    r"\bsources? (?:of )?this book\b",
    r"\b(?:account|told|counted|reconstructed) here\b",
)]
WHO_WORDS = [
    regex.compile(B + r"by (?:the )?[A-Z][\p{L}'’ -]{1,40}?[’']s? (?:own )?(?:count|account|reckoning|dating"
                  r"|telling|estimate)" + B),
    re.compile(r"\bby (?:her|his|their) own (?:count|account|telling)\b", A),
    re.compile(r"\bby the (?:count|account|reckoning|telling) of\b", A),
    regex.compile(B + r"(?:she|he|they|[A-Z][\p{L}'’-]+) (?:later |afterwards )?(?:said|recalled|remembered"
                  r"|testified|deposed)" + B),
    re.compile(r"\btold (?:her|his|the|their) (?:judges|court)\b", A),
    re.compile(r"\b(?:according to|historians|modern (?:accounts?|writers?|estimates?|authors?))\b", AI),
    re.compile(r"\bputs (?:it|them|this|the [a-z]+(?: [a-z]+)?) (?:at|in|on|to|as|about|before|after)\b", A),
    re.compile(r"\bdates (?:it|this|them|the [a-z]+) to\b", A),
    re.compile(r"\breckons\b", A),
]
SENTENCE = regex.compile(rf"(?<=[.!?](?:\\\*)*){S}+(?=[A-Z\\\[“\"])")
WORD = regex.compile(r"[\p{L}\p{N}]")
HEADING_OR_IMAGE = re.compile(rf"{S}*(?:@image\b|#)", A)
NOTES = re.compile(rf"###{S}+Notes{S}*\Z")
FOOTNOTE = re.compile(r"\[\^[^\]]+\]:")
SOURCES = re.compile(rf"{S}*(?:#+{S}+)?Sources:?{S}*\Z", AI)
LINK = re.compile(r"\]\([^)]*\)")


def says_who(s):
    """A sentence that tells who says a thing, its link targets and quoted words left out."""
    t = re.sub(r"[“\"][^”\"]*[”\"]", "“”", LINK.sub("]", s))
    return any(r.search(t) for r in WHO_WORDS)


def names_map(s):
    """A sentence that names the book's map, page, chapter or the book, a map of the time taken out."""
    t = re.sub(r"\bmaps? (?:of|by) (?=[A-Z])", "atlas of ", LINK.sub("]", s), flags=A)
    return any(r.search(t) for r in MAP_WORDS)


def bare(name):
    """A folder's name without its number."""
    return re.sub(r"^\d+-", "", name, flags=A)


def number(name):
    """A folder's number, or its whole name where it has none."""
    m = re.match(r"\d+", name, A)
    return m.group(0) if m else name


def years(text):
    """The years a text names, BC as negative numbers: "Winter 327-326 BC" gives [-327, -326]. A number counts as
    a year where BC follows it or its range, or where it has three digits or more, and a text that says BC and
    never AD is BC throughout."""
    s = "" if text is None else js_str(text)
    all_bc = bool(re.search(r"\bBCE?\b", s, A)) and not re.search(r"\b(AD|CE)\b", s, A)
    out = []
    for m in re.finditer(rf"(\d{{1,4}})({S}*BCE?\b)?(?=({S}*(?:[–—-]|to){S}*\d{{1,4}}{S}*BCE?\b)?)", s, A):
        bc = m[2] or m[3] or (all_bc and len(m[1]) >= 3)
        if bc or len(m[1]) >= 3:
            out.append(-int(m[1]) if bc else int(m[1]))
    return out


def when_year(v):
    """The year a `when` value starts with."""
    m = re.match(r"(-?)(\d{1,4})", "" if v is None else js_str(v), A)
    return int(m[1] + m[2]) if m else None


def span(page):
    """The first and last year of a page, from its `when` or else from its date line."""
    w = page.get("when")
    start = js_get(w, "from") if js_truthy(w) and isinstance(w, (dict, list)) else w
    if start is not None:
        to = js_get(w, "to")
        ys = [y for y in (when_year(start), when_year(start if to is None else to)) if y is not None]
    else:
        ys = years(page.get("date"))
    return [min(ys), max(ys)] if ys else None


def year_text(y):
    """A year as text, BC for a negative one."""
    return f"{-y} BC" if y < 0 else str(y)


def is_point(v):
    """[lng, lat] of two finite numbers."""
    return isinstance(v, list) and len(v) == 2 and all(
        isinstance(x, (int, float)) and not isinstance(x, bool) and math.isfinite(x) for x in v)


def walk(folder, out=None):
    """Every file under a folder in localeCompare order, hidden folders and node_modules left out."""
    out = [] if out is None else out
    if not os.path.exists(folder):
        return out
    with os.scandir(folder) as it:
        entries = sorted(it, key=lambda d: locale_key(d.name))
    for d in entries:
        if d.name.startswith(".") or d.name == "node_modules":
            continue
        full = os.path.join(folder, d.name)
        if d.is_dir(follow_symlinks=False):
            walk(full, out)
        else:
            out.append(full)
    return out


class Lint:
    """One run of the script over a story: what it read, the messages of what it could not, and the faults."""

    def __init__(self, folder, only):
        self.dir, self.only = folder, list(only)
        self.messages, self.faults, self.counts = [], [], {}

    def read(self, file):
        """A YAML file's value, or {} with a message where it does not load."""
        try:
            value = load_yaml(read_text(file))
        except (JsYamlError, OSError) as e:
            self.messages.append(f"{file}: {str(e).splitlines()[0] if str(e) else ''}")
            return {}
        return {} if value is None else value

    def fault(self, page, file=None, field=None, old=None, has_old=False, **f):
        """An entry of the fault list, numbered within its section's list."""
        key = js_str(page["list"])
        self.counts[key] = self.counts.get(key, 0) + 1
        entry = {"id": f"{key}-rules-lint-{self.counts[key]}", "severity": "wrong",
                 "file": page.get("file") if file is None else file, "field": field}
        if has_old:
            entry["old"] = old
        entry.update(new=f["new"], source=f["source"], kind=f["kind"], introduced=f["introduced"], owner=f["owner"],
                     state="open")
        self.faults.append(entry)

    def run(self):
        """The script's work, in its order."""
        folder = str(self.dir)
        files = walk(folder)
        above = []
        up = os.path.dirname(folder)
        while True:
            above += walk(os.path.join(up, "shared"))
            if up in ("content", ".") or up == os.path.dirname(up):
                break
            up = os.path.dirname(up)
        every = above + files

        self.markers = {}
        for f in every:
            if os.path.basename(f) == "markers.yaml":
                self.markers.update(js_entries(self.read(f)))

        self.outlines, self.entries, self.outline_name = {}, {}, {}
        for f in every:
            if f.endswith(".geojson") and re.search(r"(^|/)zones/", f):
                base = os.path.basename(f)
                self.outlines[os.path.basename(os.path.dirname(f)) if base == "zone.geojson" else base[:-8]] = f
            if os.path.basename(f) == "zones.yaml":
                for ident, e in js_entries(self.read(f)):
                    if isinstance(e, (dict, list)):
                        self.entries[ident] = e

        self.cards = {}
        for f in every:
            if os.path.basename(f) == "battle.yaml":
                self.cards[os.path.basename(os.path.dirname(f))] = self.read(f)

        story = self.read(os.path.join(folder, "story.yaml"))
        lang = js_get(story, "default_language")
        lang = "en" if lang is None else lang
        self.root = root = os.path.join(folder, "pages")
        pages = []
        for file in files:
            if os.path.basename(file) != "page.yaml" or not file.startswith(root + os.sep):
                continue
            page_folder = os.path.dirname(file)
            section = js_relative(root, page_folder).split(os.sep)[0]
            page = {"file": file, "folder": page_folder, "section": section, "list": number(section),
                    "id": bare(os.path.basename(page_folder)),
                    "text": os.path.join(page_folder, "text", f"{js_str(lang)}.md")}
            page.update(js_entries(self.read(file)))
            pages.append(page)

        # the plans' rests_on and the digest's disputed claims are read by the script and used nowhere: only the
        # messages of a plan that does not load are left of them
        plan_dir = os.path.join(folder, ".plan")
        if os.path.exists(plan_dir):
            for d in os.scandir(plan_dir):
                file = os.path.join(plan_dir, d.name, "pages.yaml")
                if d.is_dir(follow_symlinks=False) and os.path.exists(file):
                    self.read(file)

        first_use, too_long = {}, set()
        for page in pages:
            self.page(page, first_use, too_long)
        return self.faults

    def zone_name(self, ident, seen=None):
        """A zone's legend name: its zones.yaml entry's, or else its outline's."""
        seen = set() if seen is None else seen
        if same(ident) in seen:
            return None
        seen.add(same(ident))
        key = js_str(ident)
        e = self.entries.get(key)
        if js_truthy(js_get(e, "name")):
            name = e["name"]
            if isinstance(name, str):
                return name
            values = [v for _, v in js_entries(name)] if isinstance(name, (dict, list)) else []
            return values[0] if values else None
        if js_truthy(js_get(e, "zone")):
            return self.zone_name(e["zone"], seen)
        if key not in self.outlines:
            return None
        if key not in self.outline_name:
            name = None
            try:
                g = json.loads(read_text(self.outlines[key]), parse_constant=_no_constant)
                props = js_get(g, "properties")
                name = js_get(props, "name")
                if name is None:
                    features = js_get(g, "features")
                    first = features[0] if isinstance(features, list) and features else None
                    name = js_get(js_get(first, "properties"), "name")
            except (OSError, ValueError):
                pass   # harita check reports a file that does not parse
            self.outline_name[key] = name
        return self.outline_name[key]

    def picked(self, page):
        """A page of the sections asked for, or of every section where none was."""
        return not self.only or page.get("list") in self.only

    def page(self, page, first_use, too_long):
        """The faults of one page."""
        markers, root = self.markers, self.root
        shown = page.get("markers") if isinstance(page.get("markers"), list) else []
        mine = self.picked(page)

        for ident in shown:
            key = js_str(ident)
            first = first_use.setdefault(key, page)
            mk = markers.get(key)
            if mine and js_truthy(js_get(mk, "note")) and event_of(first) != event_of(page):
                self.fault(page, field="markers", old=ident, has_old=True,
                           new=f"a marker id of this page's own, with a note that tells this page's event. {key} is "
                               f"first shown on {js_relative(root, first['folder'])} "
                               f"({_or(first.get('date'), 'no date')}), and its note reads \"{js_str(mk['note'])}\"",
                           source="agents/pages.md, Zones and markers from page to page: a marker's note tells the "
                                  "event of its own page", kind="map", introduced="plan", owner="cartographer")
            if mine and js_truthy(mk) and same(ident) not in too_long:
                for field, limit in (("label", 30), ("note", 60)):
                    text = js_get(mk, field)
                    text = text if isinstance(text, str) else ""
                    if len(text) <= limit:
                        continue
                    too_long.add(same(ident))
                    tell = ("The label is the name alone" if field == "label" else
                            "The note tells one event in a few words, with its date, and the text tells the rest")
                    self.fault(page, field="markers", old=f"{key}: {text}", has_old=True,
                               new=f"a {field} of {limit} characters or fewer for {key}, where this one has "
                                   f"{len(text)}. {tell}",
                               source="agents/pages.md, Zones and markers from page to page: a marker's label has 30 "
                                      "characters at most and its note 60", kind="map", introduced="maps",
                               owner="cartographer")
        if not mine:
            return

        battle = page.get("battle")
        icons = len({same(i) for i in shown}) + (1 if isinstance(battle, str) else 0)
        if icons > 7:
            self.fault(page, field="markers", old=f"{icons} icons", has_old=True,
                       new=f"seven icons at most on the page, its battle card counted as one, where it shows {icons}. "
                           "Keep the places the event turns on, and leave the others as names in the text without a "
                           "link",
                       source="agents/pages.md, Zones and markers from page to page: a page shows seven icons at most",
                       kind="map", introduced="plan", owner="section-coordinator")

        date = page.get("date")
        if page.get("when") is None:
            ys = years(date)
            such = f", such as {'-' if ys[0] < 0 else ''}{str(abs(ys[0])).zfill(4)}" if ys else ""
            during = f" ({js_str(date)})" if js_truthy(date) else ""
            self.fault(page, field="when", new=f"a `when` for the page's date{during}{such}",
                       source="spec.md 3.1: every page has a `when`; node_modules/@openbooknetwork/harita/README.md, "
                              "page.yaml, gives its form", kind="order", introduced="maps", owner="cartographer")

        at = span(page)
        zones = page.get("zones")
        for ident in zones if isinstance(zones, list) else []:
            name = self.zone_name(ident)
            ys = years(name)
            if not at or not ys:
                continue
            start, end = min(ys), max(ys)
            if end >= at[0] and start <= at[1]:
                continue
            self.fault(page, field="zones", old=ident, has_old=True,
                       new="a zones.yaml entry on the same outline whose name carries no date, or the page's. The name "
                           f"\"{js_str(name)}\" {'ends before' if end < at[0] else 'starts after'} the page's date, "
                           f"{_or(date, year_text(at[0]))}",
                       source="agents/pages.md, Zones and markers from page to page: a zone's legend name carries no "
                              "date", kind="map", introduced="maps", owner="cartographer")

        # A marker that waits under another icon at the opening view and that the text does not link. A page with
        # no text yet is not judged.
        text_file = page.get("text")
        written = read_text(text_file) if js_exists(text_file) else None

        def linked(ident):
            return written is None or f"(@{js_str(ident)})" in written

        def waits(ident, under, px):
            self.fault(page, field="markers", old=ident, has_old=True,
                       new=f"a link to {js_str(ident)} in the page's text, a higher rank for it in markers.yaml, or "
                           f"the list without it. At the opening view it waits under {js_str(under)}, about "
                           f"{js_num_str(px)} pixels away, and the text does not link it",
                       source="agents/pages.md, Zones and markers from page to page: a marker that waits under "
                              "another is linked in the text", kind="map", introduced="plan", owner="cartographer")

        bbox = page.get("bbox")
        framed = isinstance(bbox, list) and len(bbox) == 4
        # JavaScript turns a bbox's entries into numbers where it computes with them
        box = [js_number(x) for x in bbox] if framed else None
        if framed:
            places = [[i, js_get(markers.get(js_str(i)), "lnglat"), js_truthy(js_get(markers.get(js_str(i)), "image"))]
                      for i in shown if is_point(js_get(markers.get(js_str(i)), "lnglat"))]

            def rank(i):
                r = js_get(markers.get(js_str(i)), "rank")
                return 0 if r is None else r

            said = set()
            for a, b, px, _ in crowded(box, places, isinstance(battle, str)):
                lead, wait = (b, a) if js_gt(rank(b), rank(a)) else (a, b)
                if not linked(wait) and same(wait) not in said:
                    said.add(same(wait))
                    waits(wait, lead, px)

        if isinstance(battle, str):
            card = self.cards.get(battle)
            if not re.search(r"-\d+\Z", battle, A):
                ys = years(js_get(card, "date"))
                y = ys[0] if ys else at[0] if at else None
                self.fault(page, field="battle", old=battle, has_old=True,
                           new=f"{battle}-{'<year>' if y is None else abs(y)}, with the battle's folder renamed to it",
                           source="agents/pages.md, Battle cards, and spec.md 2.3: a battle id has the form "
                                  "<name>-<year>", kind="battle", introduced="plan", owner="section-coordinator")
            site_at = js_get(card, "lnglat")
            if is_point(site_at) and framed:
                k, site = scale(box), merc(site_at)
                for ident in shown:
                    lnglat = js_get(markers.get(js_str(ident)), "lnglat")
                    if not is_point(lnglat):
                        continue
                    x, y = merc(lnglat)
                    px = math.hypot(x - site[0], y - site[1]) * k
                    if px <= NEAR and not linked(ident):
                        waits(ident, f"the card of {battle}", js_round(px))
                w, s, e, n = box
                lng, lat = site_at
                if lng < w or lng > e or lat < s or lat > n:
                    self.fault(page, field="bbox", old=js_json(bbox), has_old=True,
                               new=f"a bbox that holds the site of {battle}, [{js_num_str(lng)}, {js_num_str(lat)}], "
                                   "so that the battle shows beside the docked card",
                               source="spec.md 3.1: a card page's opening frame shows the battle beside the docked "
                                      "card; agents/pages.md, Battle cards: the card never moves for layout",
                               kind="map", introduced="maps", owner="cartographer")

        if not js_exists(text_file):
            return
        self.text(page, read_text(text_file))

    def text(self, page, text):
        """The faults of a page's text: its length, its sentences and its notes."""
        file = page.get("text")
        lines = text.split("\n")
        end = next((i for i, line in enumerate(lines) if NOTES.match(line) or FOOTNOTE.match(line)), len(lines))
        body = []
        for line in lines[:end]:
            if SOURCES.match(line):
                break   # a sources list ends the body
            if not HEADING_OR_IMAGE.match(line):
                body.append(line)
        joined = LINK.sub(" ", re.sub(r"\[\^[^\]]+\]", " ", " ".join(body)))
        words = sum(1 for w in re.split(f"{S}+", joined) if WORD.search(w))
        if words < WORDS[0] or words > WORDS[1]:
            off = (f"{WORDS[0] - words} under the hard lower limit" if words < WORDS[0] else
                   f"{words - WORDS[1]} over the hard upper limit")
            self.fault(page, file=file, field="body",
                       new=f"a body of at least 150 words and at most 350, with 300 the limit to aim under. It runs "
                           f"{words} words, {off}",
                       source="agents/text.md, What matters, in order, 7: a body is never under 150 words and never "
                              "over 350", kind="wording", introduced="texts", owner="section-reviewer")

        for line in lines:
            if HEADING_OR_IMAGE.match(line):
                continue
            for sentence in SENTENCE.split(line):
                if names_map(sentence):
                    self.fault(page, file=file, field="body", old=js_trim(sentence), has_old=True,
                               new="the sentence as story alone, without the map, a page, a chapter or the book: the "
                                   "event in the story's own terms (\"Normandy is now English\"), or nothing where it "
                                   "only describes the picture or points at another page",
                               source="agents/text.md, Only the story: a text never names the map, a page, a chapter "
                                      "or the book", kind="wording", introduced="texts", owner="section-reviewer")

        for line in body:
            for sentence in SENTENCE.split(line):
                if says_who(sentence):
                    self.fault(page, file=file, field="body", old=js_trim(sentence), has_old=True,
                               new="the sentence as the event alone, in the present tense, without the witness or the "
                                   "author: the account the text follows, or a wording true for every account",
                               source="agents/text.md, Who says it: the body tells what happens and names no one who "
                                      "reports it", kind="attribution", introduced="texts", owner="section-reviewer")

        # the line that ends the body is left out of the notes, a first footnote with it
        notes = [line for line in lines[end + 1:] if js_trim(line) and not SOURCES.match(line)] \
            if end < len(lines) else []

        def note_words(line):
            stripped = LINK.sub(" ", re.sub(rf"^(?:\\\*)+{S}*", "", line))
            return sum(1 for w in re.split(f"{S}+", stripped) if WORD.search(w))

        if len(notes) > 2:
            self.fault(page, file=file, field="notes", old=f"{len(notes)} notes", has_old=True,
                       new="two notes at most, and each only where the text would confuse a reader without it: no "
                           "note for who says a thing or for a second account",
                       source="agents/text.md, Notes: a page has two notes at most", kind="wording",
                       introduced="texts", owner="section-reviewer")
        for line in notes:
            if note_words(line) > 25:
                self.fault(page, file=file, field="notes", old=js_trim(line), has_old=True,
                           new=f"a note of 25 words at most, where this one has {note_words(line)}, or no note where "
                               "the text is clear without it",
                           source="agents/text.md, Notes: a note has 25 words at most", kind="wording",
                           introduced="texts", owner="section-reviewer")


def _no_constant(name):
    """JSON.parse knows no NaN or Infinity."""
    raise ValueError(name)


def _or(v, fallback):
    """`v ?? fallback` in a template."""
    return js_str(fallback if v is None else v)


def event_of(page):
    """The event a page tells, as the script tells events apart: by section and by date."""
    when = page.get("when")
    return f"{js_str(page.get('section'))}|{js_json(when) if when is not None else _or(page.get('date'), '')}"


def lint(story, sections=()):
    """The faults of a story's pages, of the sections given or of all, as entries of the fault list, and the
    messages of the YAML files that did not load. Raises LookupError for a story no folder has."""
    folder = story_dir(story)
    if not folder:
        raise LookupError(f"no story folder is named {story}")
    run = Lint(folder, sections)
    return run.run(), run.messages


def main(argv):
    """The command line of scripts/rules-lint.mjs: prints the faults or ok, and gives the exit status."""
    if not argv or not argv[0]:
        print("usage: node scripts/rules-lint.mjs <story> [section number ...], from the repo root", file=sys.stderr)
        return 2
    try:
        faults, messages = lint(argv[0], argv[1:])
    except LookupError as e:
        print(e, file=sys.stderr)
        return 2
    # the script writes UTF-8 whatever the locale says
    sys.stderr.buffer.write("".join(f"{m}\n" for m in messages).encode())
    sys.stderr.flush()
    sys.stdout.buffer.write((dump(faults) if faults else "ok\n").encode())
    return 1 if faults else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
