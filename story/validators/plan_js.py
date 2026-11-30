"""The JavaScript the plan scripts rest on, for their ports: js-yaml's reading of a file, JavaScript's values as
text, its lookups that give `undefined`, and Node's order of a folder. scripts/plan-check.mjs, plan-zones.mjs and
passages.mjs print what these give, so each follows JavaScript and not Python where the two part."""

import decimal
import math
import os
import posixpath
import re
import sys

import yaml


class _Undefined:
    """JavaScript's undefined: what a missing field reads as, which prints as `undefined` and differs from null."""

    def __repr__(self):
        """Prints as JavaScript does."""
        return "undefined"

    def __bool__(self):
        """False, as undefined is in JavaScript."""
        return False


UNDEF = _Undefined()

# the white space of JavaScript's trim and \s, which is not Python's: it has U+FEFF and lacks U+001C to U+001F
JS_WS = "\t\n\v\f\r \u00a0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a" \
        "\u2028\u2029\u202f\u205f\u3000\ufeff"
JS_S = "[" + JS_WS + "]"
JS_NOT_S = "[^" + JS_WS + "]"


def js_trim(s):
    """String.prototype.trim."""
    return s.strip(JS_WS)


_ASTRAL = re.compile("[\U00010000-\U0010ffff]")


def has_astral(s):
    """Whether a string holds a character beyond the BMP, which JavaScript counts as two code units."""
    return not s.isascii() and _ASTRAL.search(s) is not None


def u16len(s):
    """The length of a string as JavaScript counts it, in UTF-16 code units."""
    return len(s) if s.isascii() else len(s.encode("utf-16-le", "surrogatepass")) // 2


def u16slice(s, start, end=None):
    """String.prototype.slice by UTF-16 code units, for bounds within the string. A pair it cuts leaves a lone
    surrogate, as in JavaScript."""
    if not has_astral(s):
        return s[start:end]
    units = s.encode("utf-16-le", "surrogatepass")
    return units[2 * start:None if end is None else 2 * end].decode("utf-16-le", "surrogatepass")


def u16_to_index(s, unit):
    """The index in a Python string of the character at a UTF-16 position of it."""
    if not has_astral(s):
        return unit
    return len(u16slice(s, 0, unit).encode("utf-32-le", "surrogatepass")) // 4


def index_to_u16(s, index):
    """The UTF-16 position of the character at an index of a Python string."""
    return index if not has_astral(s) else u16len(s[:index])


def js_num(x):
    """Number.prototype.toString: 3 for 3.0, 1e+21 and 1e-7 where JavaScript switches to an exponent."""
    if isinstance(x, int):
        if abs(x) < 2 ** 53:
            return str(x)
        x = float(x)
    if x != x:
        return "NaN"
    if math.isinf(x):
        return "Infinity" if x > 0 else "-Infinity"
    if x == 0:
        return "0"
    if x < 0:
        return "-" + js_num(-x)
    # the shortest digits that read back as x, which Python's repr and JavaScript both give
    sign, digits, exp = decimal.Decimal(repr(x)).as_tuple()
    s = "".join(map(str, digits)).lstrip("0")
    stripped = s.rstrip("0")
    exp += len(s) - len(stripped)
    s, k = stripped, len(stripped)
    n = k + exp
    if k <= n <= 21:
        return s + "0" * (n - k)
    if 0 < n <= 21:
        return s[:n] + "." + s[n:]
    if -6 < n <= 0:
        return "0." + "0" * -n + s
    e = n - 1
    return (s if k == 1 else s[0] + "." + s[1:]) + "e" + ("+" if e >= 0 else "-") + str(abs(e))


def is_num(v):
    """Whether a value is a JavaScript number: an int or a float, and no bool."""
    return isinstance(v, (int, float)) and not isinstance(v, bool)


def js_string(v):
    """String(v), as a template literal prints a value."""
    if v is None:
        return "null"
    if v is UNDEF:
        return "undefined"
    if v is True:
        return "true"
    if v is False:
        return "false"
    if is_num(v):
        return js_num(v)
    if isinstance(v, str):
        return v
    if isinstance(v, list):
        return ",".join("" if x is None or x is UNDEF else js_string(x) for x in v)
    return "[object Object]"


def _json_str(s):
    """A string as JSON.stringify writes it: the short escapes, \\u00xx for the other control characters."""
    out = []
    for c in s:
        if c in '"\\':
            out.append("\\" + c)
        elif c in "\b\f\n\r\t":
            out.append({"\b": "\\b", "\f": "\\f", "\n": "\\n", "\r": "\\r", "\t": "\\t"}[c])
        elif ord(c) < 0x20 or 0xD800 <= ord(c) <= 0xDFFF:
            out.append(f"\\u{ord(c):04x}")
        else:
            out.append(c)
    return '"' + "".join(out) + '"'


def js_json(v):
    """JSON.stringify(v) with no indent."""
    if v is None or (is_num(v) and not math.isfinite(v)):
        return "null"
    if v is True or v is False or is_num(v):
        return js_string(v)
    if isinstance(v, str):
        return _json_str(v)
    if isinstance(v, list):
        return "[" + ",".join("null" if x is UNDEF else js_json(x) for x in v) + "]"
    return "{" + ",".join(f"{_json_str(k)}:{js_json(x)}" for k, x in v.items() if x is not UNDEF) + "}"


def truthy(v):
    """JavaScript's truth of a value: 0, NaN, '', null, undefined and false are false, an empty list is true."""
    if v is None or v is UNDEF or v is False:
        return False
    if is_num(v):
        return v == v and v != 0
    if isinstance(v, str):
        return v != ""
    return True


def nullish(v, default):
    """v ?? default."""
    return default if v is None or v is UNDEF else v


def _index(k):
    """The list index a property name stands for, or None."""
    return int(k) if k.isdigit() and k.isascii() and str(int(k)) == k else None


def opt(o, k):
    """o?.[k]: the field of a mapping, the item or length of a list or a string, else undefined."""
    if isinstance(o, dict):
        return o.get(js_string(k), UNDEF)
    if isinstance(o, (list, str)):
        k = js_string(k)
        if k == "length":
            return u16len(o) if isinstance(o, str) else len(o)
        i = _index(k)
        if i is not None and i < (u16len(o) if isinstance(o, str) else len(o)):
            return u16slice(o, i, i + 1) if isinstance(o, str) else o[i]
    return UNDEF


def prop(o, k):
    """o[k], which throws on null and undefined as JavaScript does."""
    if o is None or o is UNDEF:
        raise TypeError(f"Cannot read properties of {js_string(o)} (reading '{js_string(k)}')")
    return opt(o, k)


def js_keys(o):
    """Object.keys: of a mapping in its order, of a list or a string its indexes, else none."""
    if isinstance(o, dict):
        return list(o)
    if isinstance(o, list):
        return [str(i) for i in range(len(o))]
    if isinstance(o, str):
        return [str(i) for i in range(u16len(o))]
    return []


def js_values(o):
    """Object.values."""
    return [opt(o, k) for k in js_keys(o)]


def js_entries(o):
    """Object.entries."""
    return [(k, opt(o, k)) for k in js_keys(o)]


def js_iter(v):
    """What for...of walks: a list's items or a string's characters. Anything else throws, as in JavaScript."""
    if isinstance(v, (list, str)):
        return list(v)
    raise TypeError(f"{js_string(v)} is not iterable")


def js_map(v):
    """The items of a value whose .map or .filter a script calls: a list. Anything else throws, as in JavaScript."""
    if isinstance(v, list):
        return v
    raise TypeError(f"{js_string(v)}.map is not a function")


def strict_eq(a, b):
    """a === b."""
    if is_num(a) and is_num(b):
        return a == b
    if type(a) is not type(b):
        return False
    if isinstance(a, (str, bool)) or a is None or a is UNDEF:
        return a == b
    return a is b


def key(v):
    """A value as a key of a JavaScript Map or Set: same for what SameValueZero holds the same, bools apart from
    numbers, and a mapping or a list by its identity."""
    if is_num(v):
        return ("number", "NaN" if v != v else float(v))
    if isinstance(v, (str, bool)) or v is None or v is UNDEF:
        return (type(v).__name__, v)
    return ("object", id(v))


def js_includes(container, x):
    """container.includes(x): an item of a list by SameValueZero, or a piece of a string."""
    if isinstance(container, str):
        return js_string(x) in container
    if isinstance(container, list):
        return any(key(y) == key(x) for y in container)
    raise TypeError("includes is not a function")


def to_number(v):
    """JavaScript's Number(v) for what a plan holds: numbers, bools, null, undefined and strings."""
    if v is True or v is False:
        return int(v)
    if is_num(v):
        return v
    if v is None:
        return 0
    if isinstance(v, str):
        return str_to_number(v)
    return math.nan


def str_to_number(s):
    """Number(s), +s, of a string."""
    s = js_trim(s)
    if s == "":
        return 0
    for prefix, base in (("0x", 16), ("0o", 8), ("0b", 2)):
        if s[:2].lower() == prefix:
            try:
                return int(s[2:], base) if s[2:].isascii() and s[2:].isalnum() else math.nan
            except ValueError:
                return math.nan
    if re.fullmatch(r"[+-]?Infinity", s):
        return -math.inf if s[0] == "-" else math.inf
    if re.fullmatch(r"[+-]?(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:[eE][+-]?[0-9]+)?", s):
        x = float(s)
        return int(x) if x.is_integer() and abs(x) < 2 ** 53 else x
    return math.nan


def js_gt(a, b):
    """a > b: strings by their UTF-16 units, anything else as numbers."""
    if isinstance(a, str) and isinstance(b, str):
        return a.encode("utf-16-be", "surrogatepass") > b.encode("utf-16-be", "surrogatepass")
    a, b = to_number(a), to_number(b)
    return a > b


# ---- js-yaml 5 ----

class YamlError(Exception):
    """A file js-yaml would not read, with the reason js-yaml gives where it is known."""

    def __init__(self, reason):
        """The fault, in js-yaml's words where known."""
        super().__init__(reason)
        self.reason = reason


def _is_index_key(k):
    """Whether a property name is an array index, which a JavaScript object keeps first, in ascending order."""
    i = _index(k)
    return i is not None and i < 2 ** 32 - 1


def js_object(pairs):
    """A mapping with the order of a JavaScript object's keys: array indexes first, ascending, then the others in
    the order they came."""
    d = dict(pairs)
    if not any(_is_index_key(k) for k in d):
        return d
    first = sorted((k for k in d if _is_index_key(k)), key=int)
    return {**{k: d[k] for k in first}, **{k: v for k, v in d.items() if not _is_index_key(k)}}


def _int(source):
    """js-yaml's integer of a source its pattern took: decimal, or 0b, 0o and 0x, as a JavaScript number. None where
    js-yaml gives the source up as no integer."""
    sign, value = 1, source
    if value[0] in "-+":
        sign, value = (-1 if value[0] == "-" else 1), value[1:]
    base = {"0b": 2, "0o": 8, "0x": 16}.get(value[:2], 10)
    n = sign * int(value[2:] if base != 10 else value, base)
    if abs(n) < 2 ** 53:
        return n
    try:
        return float(n)
    except OverflowError:
        return None


def _float(source):
    """js-yaml's float of a source its pattern took. None where the number is out of range, so it stays a string."""
    value = source.lower()
    sign = -1 if value[0] == "-" else 1
    if value[0] in "+-":
        value = value[1:]
    if value == ".inf":
        return sign * math.inf
    if value == ".nan":
        return math.nan
    x = sign * float(value)
    return x if math.isfinite(x) else None


def _make_loader(name, resolvers):
    """A PyYAML loader that resolves plain scalars by a js-yaml schema's implicit tags, in its order, and builds
    mappings as js-yaml's object map does."""
    loader = type(name, (yaml.SafeLoader,), {})
    loader.yaml_implicit_resolvers = {}
    loader.yaml_constructors = {}
    for tag, pattern, first in resolvers:
        loader.add_implicit_resolver(tag, re.compile(pattern), first)

    def scalar_or_str(convert):
        """A constructor that gives the source as text where convert gives the number up."""
        def construct(self, node):
            value = convert(node.value)
            return node.value if value is None else value
        return construct

    def construct_map(self, node):
        """A mapping with text keys, in a JavaScript object's order, that refuses a key twice."""
        if not isinstance(node, yaml.MappingNode):
            raise YamlError("expected a mapping")
        pairs = {}
        for key_node, value_node in node.value:
            k = self.construct_object(key_node, deep=True)
            if isinstance(k, (dict, list)):
                raise YamlError("object-based map does not support complex keys")
            k = js_string(k)
            if k in pairs:
                raise YamlError("duplicated mapping key")
            pairs[k] = self.construct_object(value_node, deep=True)
        return js_object(pairs.items())

    def unknown(self, node):
        """Refuses a tag the schema does not have."""
        raise YamlError(f"unknown tag !<{node.tag}>")

    loader.add_constructor("tag:yaml.org,2002:null", lambda self, node: None)
    loader.add_constructor("tag:yaml.org,2002:bool", lambda self, node: node.value.lower() == "true")
    loader.add_constructor("tag:yaml.org,2002:int", scalar_or_str(_int))
    loader.add_constructor("tag:yaml.org,2002:float", scalar_or_str(_float))
    loader.add_constructor("tag:yaml.org,2002:str", yaml.SafeLoader.construct_yaml_str)
    loader.add_constructor("tag:yaml.org,2002:seq", lambda self, node: self.construct_sequence(node, deep=True))
    loader.add_constructor("tag:yaml.org,2002:map", construct_map)
    loader.add_constructor(None, unknown)
    return loader


_FLOAT_FIRST = list("-0123456789")
JSON_LOADER = _make_loader("JsonSchemaLoader", [
    ("tag:yaml.org,2002:null", r"^null\Z", ["n"]),
    ("tag:yaml.org,2002:bool", r"^(?:true|false)\Z", ["t", "f"]),
    ("tag:yaml.org,2002:int", r"^-?(?:0|[1-9][0-9]*)\Z", _FLOAT_FIRST),
    ("tag:yaml.org,2002:float", r"^-?(?:0|[1-9][0-9]*)(?:\.[0-9]*)?(?:[eE][-+]?[0-9]+)?\Z", _FLOAT_FIRST),
])
CORE_LOADER = _make_loader("CoreSchemaLoader", [
    ("tag:yaml.org,2002:null", r"^(?:|~|null|Null|NULL)\Z", ["", "~", "n", "N"]),
    ("tag:yaml.org,2002:bool", r"^(?:true|True|TRUE|false|False|FALSE)\Z", list("tTfF")),
    ("tag:yaml.org,2002:int", r"^(?:0o[0-7]+|0x[0-9a-fA-F]+|[-+]?[0-9]+)\Z", list("-+0123456789")),
    ("tag:yaml.org,2002:float", r"^(?:[-+]?[0-9]+(?:\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|[-+]?\.[0-9]+(?:[eE][-+]?[0-9]+)?"
     r"|[-+]?\.(?:inf|Inf|INF)|\.(?:nan|NaN|NAN))\Z", list("-+.0123456789")),
])


def load_yaml(text, loader=JSON_LOADER):
    """yaml.load of js-yaml 5 with a schema: JSON_LOADER for yaml.JSON_SCHEMA, CORE_LOADER for the default. Raises
    YamlError with js-yaml's reason for a duplicate key, a complex key, an empty file and a second document, and
    with PyYAML's words for any other fault, which js-yaml words its own way."""
    parser = loader(text)
    try:
        node = parser.get_single_node()
        if node is None:
            raise YamlError("expected a document, but the input is empty")
        return parser.construct_document(node)
    except yaml.MarkedYAMLError as e:
        problem = e.problem or str(e)
        if (e.context or "").startswith("expected a single document"):
            raise YamlError("expected a single document in the stream, but found more") from None
        raise YamlError(problem) from None
    finally:
        parser.dispose()


# ---- Node ----

def read_text(path):
    """fs.readFileSync(path, 'utf8'): no newline is changed, and a byte that is no UTF-8 reads as U+FFFD."""
    with open(path, "rb") as f:
        return f.read().decode("utf-8", "replace")


def write_text(path, text):
    """fs.writeFileSync of a string: a lone surrogate is written as U+FFFD."""
    with open(path, "wb") as f:
        f.write(well_formed(text).encode("utf-8"))


def well_formed(text):
    """A string with each lone surrogate made U+FFFD, as Node does where it writes one out."""
    return re.sub("[\ud800-\udfff]", "\ufffd", text)


def readdir(path):
    """fs.readdirSync: the names of a folder, which libuv sorts by their bytes."""
    return sorted(os.listdir(path), key=os.fsencode)


def js_sort(names):
    """Array.prototype.sort with no compare function: by UTF-16 code units."""
    return sorted(names, key=lambda s: s.encode("utf-16-be", "surrogatepass"))


def join(*parts):
    """path.join: the parts that are not empty joined by slashes and normalised, a trailing slash kept, '.' where
    nothing is left."""
    joined = "/".join(p for p in parts if p)
    if not joined:
        return "."
    normal = posixpath.normpath(joined)
    if normal.startswith("//"):
        normal = "/" + normal.lstrip("/")
    return normal + "/" if joined.endswith("/") and normal != "/" else normal


def basename(p, ext=""):
    """path.basename, which ignores a trailing slash and strips ext where the name ends with it."""
    p = p.rstrip("/")
    base = p[p.rfind("/") + 1:]
    return base[:-len(ext)] if ext and base.endswith(ext) and base != ext else base


def say(stream, text):
    """console.log or console.error of a string: its line, with lone surrogates written as U+FFFD."""
    stream = sys.stdout if stream == "out" else sys.stderr
    stream.flush()
    stream.buffer.write((well_formed(text) + "\n").encode("utf-8"))
    stream.buffer.flush()
