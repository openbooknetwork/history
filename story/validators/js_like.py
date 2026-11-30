"""What the ports of points, route-surface, units-check and card-guard need to give JavaScript's answers in Python.

Node's Math.sin, cos, asin and atan2 are fdlibm's and differ from the C library Python calls by one unit in the last
place about one time in seven, so they are ported here; Math.hypot is V8's. Then how JavaScript prints a number
(String and toFixed), turns text into one (unary plus), trims and splits on its whitespace, tells truthy from falsy,
orders names as localeCompare does, joins paths as path.join, walks a folder as the scripts walk it, and reads YAML
as js-yaml 5 does with its default schema, the YAML 1.2 core one."""

import math
import os
import posixpath
import re
import struct
import unicodedata
from decimal import ROUND_HALF_UP, Decimal

import yaml


# --- fdlibm, as V8 runs it -------------------------------------------------------------------------------------

def _high(x):
    """The high 32 bits of a double, signed as fdlibm reads them."""
    return struct.unpack(">i", struct.pack(">d", x)[:4])[0]


def _low(x):
    """The low 32 bits of a double, unsigned."""
    return struct.unpack(">I", struct.pack(">d", x)[4:])[0]


def _with_low_zero(x):
    """x with its low 32 bits cleared, as fdlibm's SET_LOW_WORD(x, 0)."""
    return struct.unpack(">d", struct.pack(">d", x)[:4] + b"\0\0\0\0")[0]


def _from_words(high, low):
    """The double of two 32-bit words."""
    return struct.unpack(">d", struct.pack(">II", high & 0xFFFFFFFF, low & 0xFFFFFFFF))[0]


_S1, _S2, _S3 = -1.66666666666666324348e-01, 8.33333333332248946124e-03, -1.98412698298579493134e-04
_S4, _S5, _S6 = 2.75573137070700676789e-06, -2.50507602534068634195e-08, 1.58969099521155010221e-10
_C1, _C2, _C3 = 4.16666666666666019037e-02, -1.38888888888741095749e-03, 2.48015872894767294178e-05
_C4, _C5, _C6 = -2.75573143513906633035e-07, 2.08757232129817482790e-09, -1.13596475577881948265e-11


def _kernel_sin(x, y, iy):
    """sin on [-pi/4, pi/4], x + y the argument."""
    if (_high(x) & 0x7FFFFFFF) < 0x3E400000 and int(x) == 0:
        return x
    z = x * x
    v = z * x
    r = _S2 + z * (_S3 + z * (_S4 + z * (_S5 + z * _S6)))
    if iy == 0:
        return x + v * (_S1 + z * r)
    return x - ((z * (0.5 * y - v * r) - y) - v * _S1)


def _kernel_cos(x, y):
    """cos on [-pi/4, pi/4], x + y the argument."""
    ix = _high(x) & 0x7FFFFFFF
    if ix < 0x3E400000 and int(x) == 0:
        return 1.0
    z = x * x
    r = z * (_C1 + z * (_C2 + z * (_C3 + z * (_C4 + z * (_C5 + z * _C6)))))
    if ix < 0x3FD33333:
        return 1.0 - (0.5 * z - (z * r - x * y))
    qx = 0.28125 if ix > 0x3FE90000 else _from_words(ix - 0x00200000, 0)
    hz = 0.5 * z - qx
    a = 1.0 - qx
    return a - (hz - (z * r - x * y))


_INVPIO2 = 6.36619772367581382433e-01
_PIO2_1, _PIO2_1T = 1.57079632673412561417e+00, 6.07710050650619224932e-11
_PIO2_2, _PIO2_2T = 6.07710050630396597660e-11, 2.02226624879595063154e-21
_PIO2_3, _PIO2_3T = 2.02226624871116645580e-21, 8.47842766036889956997e-32
_NPIO2_HW = [
    0x3FF921FB, 0x400921FB, 0x4012D97C, 0x401921FB, 0x401F6A7A, 0x4022D97C, 0x4025FDBB, 0x402921FB,
    0x402C463A, 0x402F6A7A, 0x4031475C, 0x4032D97C, 0x40346B9C, 0x4035FDBB, 0x40378FDB, 0x403921FB,
    0x403AB41B, 0x403C463A, 0x403DD85A, 0x403F6A7A, 0x40407E4C, 0x4041475C, 0x4042106C, 0x4042D97C,
    0x4043A28C, 0x40446B9C, 0x404534AC, 0x4045FDBB, 0x4046C6CB, 0x40478FDB, 0x404858EB, 0x404921FB,
]


def _rem_pio2(x):
    """x reduced by a multiple n of pi/2: (n, y0, y1). Only for |x| up to 2^19 pi/2, which every caller keeps to."""
    hx = _high(x)
    ix = hx & 0x7FFFFFFF
    if ix < 0x4002D97C:
        if hx > 0:
            z = x - _PIO2_1
            if ix != 0x3FF921FB:
                y0 = z - _PIO2_1T
                return 1, y0, (z - y0) - _PIO2_1T
            z -= _PIO2_2
            y0 = z - _PIO2_2T
            return 1, y0, (z - y0) - _PIO2_2T
        z = x + _PIO2_1
        if ix != 0x3FF921FB:
            y0 = z + _PIO2_1T
            return -1, y0, (z - y0) + _PIO2_1T
        z += _PIO2_2
        y0 = z + _PIO2_2T
        return -1, y0, (z - y0) + _PIO2_2T
    if ix > 0x413921FB:
        raise ValueError(f"{x}: too large an angle for this port of fdlibm")
    t = abs(x)
    n = int(t * _INVPIO2 + 0.5)
    fn = float(n)
    r = t - fn * _PIO2_1
    w = fn * _PIO2_1T
    if n < 32 and ix != _NPIO2_HW[n - 1]:
        y0 = r - w
    else:
        j = ix >> 20
        y0 = r - w
        i = j - ((_high(y0) >> 20) & 0x7FF)
        if i > 16:
            t = r
            w = fn * _PIO2_2
            r = t - w
            w = fn * _PIO2_2T - ((t - r) - w)
            y0 = r - w
            i = j - ((_high(y0) >> 20) & 0x7FF)
            if i > 49:
                t = r
                w = fn * _PIO2_3
                r = t - w
                w = fn * _PIO2_3T - ((t - r) - w)
                y0 = r - w
    y1 = (r - y0) - w
    if hx < 0:
        return -n, -y0, -y1
    return n, y0, y1


def js_sin(x):
    """Math.sin."""
    ix = _high(x) & 0x7FFFFFFF
    if ix <= 0x3FE921FB:
        return _kernel_sin(x, 0.0, 0)
    if ix >= 0x7FF00000:
        return math.nan
    n, y0, y1 = _rem_pio2(x)
    return (_kernel_sin(y0, y1, 1), _kernel_cos(y0, y1), -_kernel_sin(y0, y1, 1), -_kernel_cos(y0, y1))[n & 3]


def js_cos(x):
    """Math.cos."""
    ix = _high(x) & 0x7FFFFFFF
    if ix <= 0x3FE921FB:
        return _kernel_cos(x, 0.0)
    if ix >= 0x7FF00000:
        return math.nan
    n, y0, y1 = _rem_pio2(x)
    return (_kernel_cos(y0, y1), -_kernel_sin(y0, y1, 1), -_kernel_cos(y0, y1), _kernel_sin(y0, y1, 1))[n & 3]


_ATANHI = [4.63647609000806093515e-01, 7.85398163397448278999e-01, 9.82793723247329054082e-01,
           1.57079632679489655800e+00]
_ATANLO = [2.26987774529616870924e-17, 3.06161699786838301793e-17, 1.39033110312309984516e-17,
           6.12323399573676603587e-17]
_AT = [3.33333333333329318027e-01, -1.99999999998764832476e-01, 1.42857142725034663711e-01,
       -1.11111104054623557880e-01, 9.09088713343650656196e-02, -7.69187620504482999495e-02,
       6.66107313738753120669e-02, -5.83357013379057348645e-02, 4.97687799461593236017e-02,
       -3.65315727442169155270e-02, 1.62858201153657823623e-02]


def js_atan(x):
    """Math.atan."""
    hx = _high(x)
    ix = hx & 0x7FFFFFFF
    if ix >= 0x44100000:
        if math.isnan(x):
            return x + x
        return _ATANHI[3] + _ATANLO[3] if hx > 0 else -_ATANHI[3] - _ATANLO[3]
    if ix < 0x3FDC0000:
        if ix < 0x3E400000:
            return x
        ident = -1
    else:
        x = abs(x)
        if ix < 0x3FF30000:
            if ix < 0x3FE60000:
                ident, x = 0, (2.0 * x - 1.0) / (2.0 + x)
            else:
                ident, x = 1, (x - 1.0) / (x + 1.0)
        elif ix < 0x40038000:
            ident, x = 2, (x - 1.5) / (1.0 + 1.5 * x)
        else:
            ident, x = 3, -1.0 / x
    z = x * x
    w = z * z
    s1 = z * (_AT[0] + w * (_AT[2] + w * (_AT[4] + w * (_AT[6] + w * (_AT[8] + w * _AT[10])))))
    s2 = w * (_AT[1] + w * (_AT[3] + w * (_AT[5] + w * (_AT[7] + w * _AT[9]))))
    if ident < 0:
        return x - x * (s1 + s2)
    z = _ATANHI[ident] - ((x * (s1 + s2) - _ATANLO[ident]) - x)
    return -z if hx < 0 else z


_PI, _PI_LO, _PI_O_2, _TINY = 3.1415926535897931160e+00, 1.2246467991473531772e-16, 1.5707963267948965580e+00, 1e-300


def js_atan2(y, x):
    """Math.atan2."""
    if math.isnan(x) or math.isnan(y):
        return x + y
    if math.isinf(x) or math.isinf(y):
        return math.atan2(y, x)     # fdlibm's values for infinities are the exact ones the C library gives
    hx, hy = _high(x), _high(y)
    ix, iy = hx & 0x7FFFFFFF, hy & 0x7FFFFFFF
    if x == 1.0:
        return js_atan(y)
    m = ((hy >> 31) & 1) | ((hx >> 30) & 2)
    if y == 0.0:
        return (y, y, _PI + _TINY, -_PI - _TINY)[m]
    if x == 0.0:
        return -_PI_O_2 - _TINY if hy < 0 else _PI_O_2 + _TINY
    k = (iy - ix) >> 20
    if k > 60:
        z = _PI_O_2 + 0.5 * _PI_LO
        m &= 1
    elif hx < 0 and k < -60:
        z = 0.0
    else:
        z = js_atan(abs(y / x))
    if m == 0:
        return z
    if m == 1:
        return -z
    if m == 2:
        return _PI - (z - _PI_LO)
    return (z - _PI_LO) - _PI


_PIO2_HI, _PIO2_LO, _PIO4_HI = 1.57079632679489655800e+00, 6.12323399573676603587e-17, 7.85398163397448278999e-01
_PS = [1.66666666666666657415e-01, -3.25565818622400915405e-01, 2.01212532134862925881e-01,
       -4.00555345006794114027e-02, 7.91534994289814532176e-04, 3.47933107596021167570e-05]
_QS = [-2.40339491173441421878e+00, 2.02094576023350569471e+00, -6.88283971605453293030e-01,
       7.70381505559019352791e-02]


def _asin_pq(t):
    """The two polynomials of fdlibm's asin."""
    p = t * (_PS[0] + t * (_PS[1] + t * (_PS[2] + t * (_PS[3] + t * (_PS[4] + t * _PS[5])))))
    q = 1.0 + t * (_QS[0] + t * (_QS[1] + t * (_QS[2] + t * _QS[3])))
    return p, q


def js_asin(x):
    """Math.asin."""
    hx = _high(x)
    ix = hx & 0x7FFFFFFF
    if ix >= 0x3FF00000:
        if ix == 0x3FF00000 and _low(x) == 0:
            return x * _PIO2_HI + x * _PIO2_LO
        return math.nan
    if ix < 0x3FE00000:
        if ix < 0x3E400000:
            return x
        t = x * x
        p, q = _asin_pq(t)
        return x + x * (p / q)
    w = 1.0 - abs(x)
    t = w * 0.5
    p, q = _asin_pq(t)
    s = math.sqrt(t)
    if ix >= 0x3FEF3333:
        t = _PIO2_HI - (2.0 * (s + s * (p / q)) - _PIO2_LO)
    else:
        w = _with_low_zero(s)
        c = (t - w * w) / (s + w)
        r = p / q
        p = 2.0 * s * r - (_PIO2_LO - 2.0 * c)
        q = _PIO4_HI - 2.0 * w
        t = _PIO4_HI - (p - q)
    return t if hx > 0 else -t


def js_hypot(*values):
    """Math.hypot as V8 computes it: the largest value scales a compensated sum of squares."""
    absolute = [abs(float(v)) for v in values]
    if any(math.isinf(v) for v in absolute):
        return math.inf
    if any(math.isnan(v) for v in absolute):
        return math.nan
    top = max(absolute, default=0.0)
    if top == 0:
        return 0.0
    total = compensation = 0.0
    for v in absolute:
        n = v / top
        summand = n * n - compensation
        preliminary = total + summand
        compensation = (preliminary - total) - summand
        total = preliminary
    return math.sqrt(total) * top


# --- numbers as JavaScript prints and reads them ---------------------------------------------------------------

def js_number(x):
    """String(x) of a number: the shortest digits that read back as x, in JavaScript's layout."""
    if isinstance(x, bool):
        return "true" if x else "false"
    if isinstance(x, int):
        x = float(x)
    if math.isnan(x):
        return "NaN"
    if math.isinf(x):
        return "Infinity" if x > 0 else "-Infinity"
    if x == 0:
        return "0"
    _, digits, exponent = Decimal(repr(abs(x))).normalize().as_tuple()
    digits = "".join(map(str, digits))
    k, n = len(digits), len(digits) + exponent
    head = "-" if x < 0 else ""
    if k <= n <= 21:
        return head + digits + "0" * (n - k)
    if 0 < n <= 21:
        return head + digits[:n] + "." + digits[n:]
    if -6 < n <= 0:
        return head + "0." + "0" * -n + digits
    e = n - 1
    mantissa = digits if k == 1 else digits[0] + "." + digits[1:]
    return f"{head}{mantissa}e{'+' if e > 0 else '-'}{abs(e)}"


def js_fixed(x, places):
    """x.toFixed(places): the exact value of the double rounded half up, which Python's format does not do."""
    x = float(x)
    if math.isnan(x) or math.isinf(x) or abs(x) >= 1e21:
        return js_number(x)
    if x == 0:
        x = 0.0
    return format(Decimal(x).quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP), "f")


_JS_SPACE = "\t\n\v\f\r \u00a0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a" \
            "\u2028\u2029\u202f\u205f\u3000\ufeff"
# JavaScript's \s, for patterns: Python's \s takes \x1c to \x1f and \x85 too and leaves out \ufeff
JS_S = "[" + _JS_SPACE.replace("\v", "\\v").replace("\f", "\\f").replace("\t", "\\t").replace("\n", "\\n") \
    .replace("\r", "\\r") + "]"


def js_trim(text):
    """String.prototype.trim."""
    return text.strip(_JS_SPACE)


_DECIMAL = re.compile(r"[+-]?(?:Infinity|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)")


def js_to_number(text):
    """Unary plus on a string: '' is 0, hexadecimal, octal and binary read, anything else NaN."""
    text = js_trim(text)
    if not text:
        return 0.0
    if re.fullmatch(r"0[xX][0-9a-fA-F]+|0[oO][0-7]+|0[bB][01]+", text):
        return float(int(text[2:], {"x": 16, "o": 8, "b": 2}[text[1].lower()]))
    if _DECIMAL.fullmatch(text):
        return float(text.replace("Infinity", "inf"))
    return math.nan


# --- values as JavaScript sees them ----------------------------------------------------------------------------

class _Undefined:
    """JavaScript's undefined, which a missing key gives and null is not."""

    def __repr__(self):
        return "undefined"

    def __bool__(self):
        return False


UNDEFINED = _Undefined()


def js_get(value, key):
    """value?.[key]: the field of an object, undefined for a missing one or a value that is no object."""
    if isinstance(value, dict):
        return value.get(key, UNDEFINED)
    if isinstance(value, list) and re.fullmatch(r"0|[1-9]\d*", key) and int(key) < len(value):
        return value[int(key)]
    return UNDEFINED


def nullish(value):
    """True for null and undefined, which ?? passes over."""
    return value is None or value is UNDEFINED


def js_truthy(value):
    """JavaScript truthiness: 0, NaN, '', null and undefined are false, every object and array true."""
    if nullish(value) or value is False:
        return False
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        return value == value and value != 0
    if isinstance(value, str):
        return value != ""
    return True


def js_string(value):
    """String(value) of a value from YAML or JSON."""
    if value is None:
        return "null"
    if value is UNDEFINED:
        return "undefined"
    if isinstance(value, str):
        return value
    if isinstance(value, (bool, int, float)):
        return js_number(value)
    if isinstance(value, list):
        return ",".join("" if nullish(v) else js_string(v) for v in value)
    return "[object Object]"


def js_strict_equal(a, b):
    """a === b for values from YAML or JSON: a boolean is no number, and objects are equal only to themselves."""
    if isinstance(a, (dict, list)) or isinstance(b, (dict, list)):
        return a is b
    if isinstance(a, bool) or isinstance(b, bool):
        return isinstance(a, bool) and isinstance(b, bool) and a == b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return a == b
    if a is UNDEFINED or b is UNDEFINED or a is None or b is None:
        return a is b
    return type(a) is type(b) and a == b


def js_items(value):
    """Object.entries of a value: the keys of an object in its order, the indexes of an array or a string."""
    if isinstance(value, dict):
        return list(value.items())
    if isinstance(value, (list, str)):
        return [(str(i), v) for i, v in enumerate(value)]
    return []


def js_iter(value):
    """for ... of over a value, and spread: an array's items, a string's characters; an object cannot be."""
    if isinstance(value, (list, str)):
        return list(value)
    raise TypeError(f"{js_string(value)} is not iterable")


# --- names, paths and folders ----------------------------------------------------------------------------------

# the order of ASCII punctuation and symbols in the root collation of ICU, which localeCompare uses: all before
# the digits, and the digits before the letters, whose case counts only where nothing else differs
_PUNCTUATION = "\t\n\v\f\r _-,;:!?.'\"()[]{}@*/\\&#%`^+<=>|~$"


def locale_key(name):
    """A sort key that orders names as a.localeCompare(b) does in Node, for names of ASCII and of letters with
    accents; any other character sorts after the letters by its code point."""
    primary, secondary, tertiary = [], [], []
    for ch in name:
        base = unicodedata.normalize("NFD", ch)
        letter, marks = base[0], base[1:]
        if letter in _PUNCTUATION:
            primary.append(_PUNCTUATION.index(letter))
        elif letter.isdigit() and letter.isascii():
            primary.append(100 + int(letter))
        elif letter.isascii() and letter.isalpha():
            primary.append(200 + ord(letter.lower()) - ord("a"))
        elif ord(letter) < 32 or ord(letter) == 127:
            continue
        else:
            primary.append(1000 + ord(letter.lower()))
        secondary.append(tuple(ord(m) for m in marks))
        tertiary.append(1 if letter.isupper() else 0)
    return tuple(primary), tuple(secondary), tuple(tertiary)


def js_join(*parts):
    """path.join: the parts joined by slashes and the result normalised, '.' for nothing."""
    joined = "/".join(str(p) for p in parts if str(p))
    return posixpath.normpath(joined) if joined else "."


def entries(folder):
    """The entries of a folder as fs.readdirSync gives them, in the order of their names' bytes; a link to a
    folder is no folder, as a Dirent says. [] for a folder that is not there."""
    if not os.path.isdir(folder):
        return []
    with os.scandir(folder) as it:
        return sorted(((e.name, e.is_dir(follow_symlinks=False)) for e in it), key=lambda e: e[0].encode())


def walk(folder, test, found=None):
    """Every file under folder that test(name, path) accepts, each folder's entries in localeCompare order, as the
    walk of points.mjs and route-surface.mjs. Python's sort is stable as V8's is."""
    found = [] if found is None else found
    for name, is_dir in sorted(entries(folder), key=lambda e: locale_key(e[0])):
        full = js_join(folder, name)
        if is_dir:
            walk(full, test, found)
        elif test(name, full):
            found.append(full)
    return found


def numbered(folder, number):
    """The first folder in folder whose name starts with '<number>-', in readdirSync order, or None."""
    return next((name for name, is_dir in entries(folder) if is_dir and name.startswith(f"{number}-")), None)


# --- YAML as js-yaml 5 reads it --------------------------------------------------------------------------------

class YamlError(Exception):
    """A file js-yaml would not read; reason is js-yaml's word for it where the port knows it, mark the line and
    column it names."""

    def __init__(self, reason, mark=None):
        super().__init__(reason)
        self.reason, self.mark = reason, mark

    @property
    def line(self):
        """The line of node's stack trace that names the error, which a command prints where node would throw."""
        return f"YAMLException: {self.reason}" + (f" ({self.mark[0]}:{self.mark[1]})" if self.mark else "")


if hasattr(yaml, "CParser"):
    _READING = (yaml.CParser,)
else:
    _READING = (yaml.reader.Reader, yaml.scanner.Scanner, yaml.parser.Parser, yaml.composer.Composer)


class _Loader(*_READING, yaml.constructor.SafeConstructor, yaml.resolver.BaseResolver):
    """PyYAML's reader with js-yaml's core schema: null, true and false in three spellings each, integers in
    decimal, 0o and 0x, floats; no dates, no yes or no, no merge key. A key given twice is an error."""

    yaml_implicit_resolvers = {}

    def __init__(self, stream):
        if len(_READING) == 1:
            _READING[0].__init__(self, stream)
        else:
            yaml.reader.Reader.__init__(self, stream)
            yaml.scanner.Scanner.__init__(self)
            yaml.parser.Parser.__init__(self)
            yaml.composer.Composer.__init__(self)
        yaml.constructor.SafeConstructor.__init__(self)
        yaml.resolver.BaseResolver.__init__(self)


for _tag, _pattern, _first in [
    ("null", r"^(?:~|null|Null|NULL|)$", ["~", "n", "N", ""]),
    ("bool", r"^(?:true|True|TRUE|false|False|FALSE)$", list("tTfF")),
    ("int", r"^(?:0o[0-7]+|0x[0-9a-fA-F]+|[-+]?[0-9]+)$", list("-+0123456789")),
    ("float", r"^(?:[-+]?[0-9]+(?:\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|[-+]?\.[0-9]+(?:[eE][-+]?[0-9]+)?"
              r"|[-+]?\.(?:inf|Inf|INF)|\.(?:nan|NaN|NAN))$", list("-+.0123456789")),
]:
    _Loader.add_implicit_resolver(f"tag:yaml.org,2002:{_tag}", re.compile(_pattern), _first)


def _int(loader, node):
    """An integer as js-yaml's core schema reads it: 012 is twelve, and the value is a JavaScript number."""
    text = loader.construct_scalar(node)
    sign = -1 if text[0] == "-" else 1
    body = text[1:] if text[0] in "+-" else text
    value = int(body[2:], {"0b": 2, "0o": 8, "0x": 16}[body[:2]]) if body[:2] in ("0b", "0o", "0x") else int(body)
    return -0.0 if sign < 0 and value == 0 else sign * value


def _float(loader, node):
    """A float of the core schema."""
    text = loader.construct_scalar(node).lower()
    sign = -1.0 if text[0] == "-" else 1.0
    body = text[1:] if text[0] in "+-" else text
    if body == ".inf":
        return sign * math.inf
    if body == ".nan":
        return math.nan
    return sign * float(body)


def _bool(loader, node):
    """true or false in any of their three spellings."""
    return loader.construct_scalar(node).lower() == "true"


def _mapping(loader, node, deep=False):
    """A mapping as a JavaScript object: keys made strings, integer-like keys first in ascending order, as
    Object.entries gives them; a key twice is js-yaml's 'duplicated mapping key'."""
    pairs = {}
    for key_node, value_node in node.value:
        key = js_string(loader.construct_object(key_node, deep=True))
        if key in pairs:
            raise YamlError("duplicated mapping key", (key_node.start_mark.line + 1, key_node.start_mark.column + 1))
        pairs[key] = loader.construct_object(value_node, deep=deep)
    index = [k for k in pairs if re.fullmatch(r"0|[1-9]\d*", k) and int(k) < 2 ** 32 - 1]
    return {k: pairs[k] for k in sorted(index, key=int) + [k for k in pairs if k not in index]}


def _map(loader, node):
    """A mapping, built in two steps as PyYAML builds one, so that anchors work."""
    data = {}
    yield data
    data.update(_mapping(loader, node, deep=True))


_Loader.add_constructor("tag:yaml.org,2002:int", _int)
_Loader.add_constructor("tag:yaml.org,2002:float", _float)
_Loader.add_constructor("tag:yaml.org,2002:bool", _bool)
_Loader.add_constructor("tag:yaml.org,2002:map", _map)


def load_yaml(text):
    """yaml.load of js-yaml 5: the value of a YAML text of one document. Raises YamlError, with js-yaml's reason
    for a text of no document, of more than one, or with a key twice."""
    loader = _Loader(text)
    try:
        node = loader.get_single_node()
        if node is None:
            raise YamlError("expected a document, but the input is empty")
        return loader.construct_document(node)
    except yaml.composer.ComposerError as e:
        if "expected a single document" in str(e.context):
            raise YamlError("expected a single document in the stream, but found more") from e
        raise YamlError(e.problem or str(e)) from e
    except yaml.YAMLError as e:
        raise YamlError(getattr(e, "problem", None) or str(e)) from e
    finally:
        loader.dispose()


def read_text(file):
    """fs.readFileSync(file, 'utf8'): bytes that are no UTF-8 become U+FFFD, a byte order mark stays."""
    with open(file, encoding="utf-8", errors="replace", newline="") as f:
        return f.read()
