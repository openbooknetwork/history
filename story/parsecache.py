"""Each distinct YAML text parsed once per process for each loader.

A parse is a function of the loader and the text alone: the loaders of `story/` hold no state between calls and
write no marks into the data. So `parsed` keeps the result of each parse by the loader's key and a digest of the
text, and hands it out again for the same text. The key is the content, never a path or a time, so a changed file
is parsed again the next time it is read.

An error that follows from the text alone (a `yaml.YAMLError`, or a class a loader registers with `memoise_errors`)
is kept too, without its traceback and chaining, and raised again as a fresh copy. Any other exception passes
through and is not kept.

`HISTORY_PARSE_CACHE`, read on each call: `0` turns the memo off (every call parses, and nothing is stored);
`check` parses again on each hit of a value and raises AssertionError if the memo's value differs, which catches a
caller that changed data it took with copy=False. A memoised error raised again has no `__cause__`: its type,
message and marks are those of the first raise, but a printed traceback is shorter.

The bound counts the texts' bytes; the parsed values are some times larger.
"""

import collections
import copy as copying
import hashlib
import math
import os
import threading
import time

import yaml

MAX_BYTES = 32 * 1024 * 1024
MAX_ENTRIES = 4096

_lock = threading.Lock()
_memo = collections.OrderedDict()  # key -> (is_error, value or exception, size)
_counts = {"hits": 0, "misses": 0, "errors": 0, "bytes": 0, "deepcopy_s": 0.0}
_errors = (yaml.YAMLError,)


def memoise_errors(*classes):
    """Adds exception classes that a loader raises from the text alone, so that they are memoised with the parse."""
    global _errors
    with _lock:
        _errors = tuple(dict.fromkeys(_errors + classes))


def _mode():
    return os.environ.get("HISTORY_PARSE_CACHE", "1")


def _same(a, b):
    """Deep equality where nan equals nan, and types and key order count."""
    if type(a) is not type(b):
        return False
    if isinstance(a, float):
        return a == b or (math.isnan(a) and math.isnan(b))
    if isinstance(a, dict):
        return list(a) == list(b) and all(_same(a[k], b[k]) for k in a)
    if isinstance(a, list):
        return len(a) == len(b) and all(_same(x, y) for x, y in zip(a, b))
    return a == b


def _store(key, entry):
    """Keeps an entry, evicting the oldest past either bound. Called under the lock."""
    old = _memo.pop(key, None)
    if old is not None:
        _counts["bytes"] -= old[2]
    _memo[key] = entry
    _counts["bytes"] += entry[2]
    while _memo and (_counts["bytes"] > MAX_BYTES or len(_memo) > MAX_ENTRIES):
        _, dropped = _memo.popitem(last=False)
        _counts["bytes"] -= dropped[2]


def _deepcopy(value):
    start = time.perf_counter()
    value = copying.deepcopy(value)
    spent = time.perf_counter() - start
    with _lock:
        _counts["deepcopy_s"] += spent
    return value


def parsed(loader_key, text, parse, copy=True):
    """The result of parse(text), memoised by (loader_key, digest of text). A memoised error of the text is raised
    again as a fresh copy. With copy, the caller gets a deep copy of the value."""
    mode = _mode()
    if mode == "0":
        return parse(text)
    encoded = text.encode("utf-8", "surrogatepass")
    key = (loader_key, hashlib.blake2b(encoded, digest_size=16).digest())
    with _lock:
        entry = _memo.get(key)
        if entry is not None:
            _memo.move_to_end(key)
            _counts["hits"] += 1
        else:
            _counts["misses"] += 1
    if entry is not None:
        is_error, value, _ = entry
        if is_error:
            raise copying.copy(value)
        if mode == "check" and not _same(value, parse(text)):
            raise AssertionError(f"the memo's value for {loader_key} differs from a fresh parse: a caller changed it")
        return _deepcopy(value) if copy else value
    size = len(encoded)
    try:
        value = parse(text)
    except _errors as error:
        if size <= MAX_BYTES:
            # copy.copy keeps the type, the arguments and the attributes (problem, mark, reason), and drops the
            # traceback, __context__ and __cause__.
            try:
                stored = copying.copy(error)
            except Exception:  # noqa: BLE001 - an error that will not copy is raised as is, not memoised
                stored = None
            if stored is not None:
                with _lock:
                    _counts["errors"] += 1
                    _store(key, (True, stored, size))
        raise
    if size <= MAX_BYTES:
        # The stored value is never handed to a caller that may change it: with copy, the caller gets the fresh
        # value and the memo keeps a copy.
        kept = _deepcopy(value) if copy else value
        with _lock:
            _store(key, (False, kept, size))
    return value


def stats():
    """The memo's counters: hits, misses, errors (misses that ended in a memoised error), entries, bytes of the
    memoised texts, and the seconds spent in deepcopy."""
    with _lock:
        return {"hits": _counts["hits"], "misses": _counts["misses"], "errors": _counts["errors"],
                "entries": len(_memo), "bytes": _counts["bytes"], "deepcopy_s": _counts["deepcopy_s"]}


def clear():
    """Empties the memo and the counters."""
    with _lock:
        _memo.clear()
        _counts.update(hits=0, misses=0, errors=0, bytes=0, deepcopy_s=0.0)
