# Spec: parse each YAML text once

Status: proposed, revised after review. History only; Winslow does not change.

## Problem

A check pass of the Genpei War's build (59 tasks, `winslow run --mode headless --check --disable-concurrency`) takes
160 s, nearly all of it Python CPU in the Winslow process. The profile (`cProfile`, 3 Dec 2026):

| Caller | Time | Parses |
|---|---|---|
| `story/claims.py` `read` → `disk.read_text_yaml` (`.plan/research/<n>.yaml`) | 37 s | 182 |
| `validators/rules_lint.py` `read` → `load_yaml` | 14 s | 1,312 |
| `story/pagelists.py` `read` (`pages.yaml`) | 13 s | 732 |
| `disk.read_json_yaml` from `maps.plan`, `texts.fingerprint`, `imagelist.load`, `maps.fingerprint` … | 14 s | 1,368 |
| `validators/names_check.py` `load_or_empty` → `load_yaml` | 6 s | 629 |
| `story/brief.py` (`Brief.entries` parses again for `numbers` and `sections`) | 6 s | 2,688 |

About 90 s of the 160 s is PyYAML's pure-Python parser, reading the same few hundred files again and again. Each
agent's `check_tasks` costs a check pass of its tasks, and several agents check at once, so a batch waits minutes for
the claim of a task another batch is checking. Winslow's own review reads cost 0.6 s. The checks' tools
(`harita check`, names-check, rules-lint) take about 2 s a section; they are not the cost.

## Goal

- Each distinct YAML text is parsed once per process for each loader. A check pass parses only the texts that
  changed since the last pass.
- Every reader returns exactly what it returns today, errors included.
- No stale result: an edited file is parsed again the next time it is read, whoever edited it and however fast.

## Why a memo by content is safe here

The loaders of `story/` are set up at import (`disk.py` `_JsonRules`, `names_check.py` `JsYamlLoader`,
`rules_lint.py` `CoreLoader`, `js_like.py`, `plan_js.py`) and hold no state between calls. No loader writes marks or
line numbers into the data: marks appear only in error texts. So a parse is a function of `(loader, text)`, and a
memo keyed by both returns what a fresh parse returns.

## Design

`story/parsecache.py`:

```python
def parsed(loader_key, text, parse, copy=True):
    """The result of parse(text), memoised by (loader_key, digest of text). A memoised error of the text is raised
    again as a fresh copy. With copy, the caller gets a deep copy of the value."""

def stats():   # {"hits": n, "misses": n, "errors": n, "entries": n, "bytes": n, "deepcopy_s": seconds}
def clear():   # empties the memo and the counters
```

- **Key:** `(loader_key, hashlib.blake2b(text.encode("utf-8", "surrogatepass"), digest_size=16).digest())`. The key
  is the content, not a path or a time, so a change is always seen, and two paths with one text share one parse.
- **What is parsed inside `parsed`:** the text alone. Every file read stays outside, as each reader does it today
  (`pagelists.read` reads strictly and can raise `UnicodeDecodeError`; `read_text_yaml` reads with
  `errors="replace"`), so reading errors are unchanged.
- **Errors:** only errors that follow from the text alone are memoised: `yaml.YAMLError` and each loader's own error
  classes (`rules_lint.JsYamlError`, raised inside `construct_mapping` and not a `YAMLError`; `js_like.YamlError`;
  `plan_js.YamlError`). The memo stores the exception with its traceback, `__context__` and `__cause__` cleared. A hit
  raises `copy.copy(stored)`, with no traceback, so the raise site adds its own frames and chaining (`from e`,
  `from None`) works as today. Any other exception (`RecursionError`, `MemoryError`, `KeyboardInterrupt` …) passes
  through and is not memoised.
- **Copy:** a hit returns `copy.deepcopy(value)` by default, which keeps shared nodes of YAML anchors shared, as a
  fresh parse does. A reader whose callers are audited not to change the data passes `copy=False`; the spec's review
  found the hot readers read only (`claims.py`, `pagelists.py`, `maps.py`, `fullplan.py`, `imagelist.py`), so those
  may skip the copy. Each `copy=False` call names in a comment why it is safe.
- **Bound:** an LRU (`collections.OrderedDict`) capped by the total length of the memoised texts, 32 MB, and by 4,096
  entries, whichever is reached first.
- **Threads:** one `threading.Lock` guards the memo and the counters. The parse runs outside the lock. Two threads
  that miss one key may both parse; one store wins. That costs one parse, never a wrong answer.
- **Off switch:** the environment variable `HISTORY_PARSE_CACHE=0`, read on each call, turns it off: every call
  parses, and nothing is stored.

## Where it applies

Every YAML parse of `story/` and `story/validators/` goes through `parsed`. Each `load_yaml` is wrapped whole, so its
own errors ("expected a document", "more than one document") are memoised with the parse.

| Function | loader_key |
|---|---|
| `story/disk.py` `load` | `"safe"` |
| `story/disk.py` `read_text_yaml` | `"base"` |
| `story/disk.py` `read_json_yaml` | `"json-rules"` |
| `story/pagelists.py` `read` | the key of the loader it uses |
| `story/brief.py` `Brief.cut` and `Brief.entries` | the key of the loader it uses |
| `story/changes.py` `_parse` | `"changes-safe"` |
| `story/validators/rules_lint.py` `load_yaml` | `"rules-lint-core"` |
| `story/validators/names_check.py` `load_yaml` | `"names-js"` |
| `story/validators/js_like.py` `load_yaml` | `"js-like"` (it uses `yaml.CParser` where libyaml is present; the key does not need to say so, since one process uses one) |
| `story/validators/plan_js.py` `load_yaml` | `"plan-js-json"` or `"plan-js-core"`, by the loader passed in |

When the work is done, `grep -rnE "yaml\.(safe_)?load|load_all|get_single_node|construct_document" story/` lists no
parse outside `parsed` and the loaders' own definitions.

## Out of scope

- Moving the other loaders onto the C parser. js_like already uses it, so its misses are cheaper and its error texts
  are libyaml's; the others stay on the Python parser, whose error texts the side-by-side tests compare with the
  JavaScript checkers. A later step, measured after this one.
- Caching `Claims`, `PageLists` or `Brief` objects (they hold no state by design, and would need invalidation), the
  checks' results, or anything in Winslow.

## Tests

From the repo root: `UV_NO_SYNC=1 uv run --with pytest python -m pytest tests/test_parsecache.py`.

- `tests/test_parsecache.py`, each test calling `clear()` first:
  - a hit returns an equal value (nan-safe deep equality) and a different object; changing it does not change the
    next hit; with `copy=False` the same object comes back;
  - a value with anchors keeps one shared node after the copy;
  - a changed text parses again; the same text under another `loader_key` parses again, and `rules-lint-core` and
    `names-js` give their own different results for a text where they differ (`0x`, a sign, key order);
  - a memoised YAML error is raised again with the same type, message and mark, without the first raise's
    traceback, and chains as the reader chains it;
  - a `RecursionError` is not memoised;
  - the LRU evicts the oldest entry past each bound;
  - `HISTORY_PARSE_CACHE=0` parses every time, set after import;
  - two threads on one key both get the right value; `stats()` counts hits and misses.
- For each wrapped reader: the same value and the same reason as with `HISTORY_PARSE_CACHE=0`, for a good file, a file
  with a YAML error, a missing file and an empty file.
- The existing suites pass, with the memo on and with `HISTORY_PARSE_CACHE=0`: `tests/validators/` (the side-by-side
  tests with the JavaScript checkers), `tests/test_reviews.py`, `tests/test_changes.py`.

## Done when

- **Same answers:** the check pass of the Genpei War run with `HISTORY_PARSE_CACHE=0` and with the memo gives the same
  status and the same message for each of the 59 tasks (diff the two logs, timestamps removed).
- **Faster:** the profile of the pass with the memo shows YAML parsing under 10 s and the pass under 85 s (from
  160 s). Report total, parses, hits, misses, entries, bytes and the time in `deepcopy`.
- **No parse when nothing changed:** a second check pass in the same process, with no file changed, misses no
  entry.
- **End to end:** a real launcher run of the Genpei War on the Winslow server, with agents doing work, finishes with
  every task completed or with a status the work explains, and its check batches are timed from the server log
  against the batches of the runs of 2–3 Dec.
