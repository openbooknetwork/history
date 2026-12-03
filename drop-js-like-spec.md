# Spec: read every YAML file with plain PyYAML, and drop js_like

Status: proposed. History only; Winslow and harita do not change.

## Problem

`story/validators/js_like.py` (649 lines) and `plan_js.py` (508 lines) make Python read YAML as js-yaml **5**
does (core schema, no timestamps, duplicate keys refused) and copy JavaScript's number formatting, sort order,
trimming, `undefined` lookups and fdlibm maths. They existed so that each port gave the bytes of its JavaScript
script, and the scripts are retired. `rules_lint.py` and `names_check.py` carry YAML loaders of their own in the
same spirit (`CoreLoader`, `JsYamlLoader`). 19 modules rest on them.

They copy the wrong reader. harita and kitap, which build the book from the same files, load with their own
js-yaml **4.3.2**, `yaml.load(text)` with no options: the DEFAULT schema, with timestamps and `<<`. An inventory of
3 Dec 2026 (scratchpad `yaml-inventory/`) parsed all 18,950 YAML files of the repo with harita's js-yaml and with
PyYAML: they agree on 18,945. Against js-yaml 5, which the ports copy, 228 more files differ, by their unquoted
dates.

## Goal

- One way to read YAML in Python: PyYAML's `CSafeLoader` (`SafeLoader` where libyaml is missing), through one
  function. No js-yaml emulation and no JavaScript semantics are left in `story/`.
- Every YAML file the book reads parses to the same data with harita's js-yaml 4.3.2 and with that loader, and a
  test keeps it so.
- The checks keep their meaning. Their wording and formatting may change where it came only from JavaScript.

## Design

### 1. The files: quote what the two readers disagree on

The 25 values in 5 files, by kind:

| Kind | Values | Fix |
|---|---|---|
| A key with a leading zero, `010:` (PyYAML: octal 8; js-yaml: 10) | 7 | quote the key, `'010':`, and check what reads it expects a string |
| A word that is a number with an exponent, `commit: 972e0258` (js-yaml: 9.72e+260; PyYAML: a string) | 8 | quote it; js-yaml reads it wrong today |
| `on:` as a key (PyYAML: `true`) | 6, in `.github/workflows/` | leave: GitHub reads these, not us; the test skips `.github/` |

Each change is a quote only: the bytes of no other line change. After the change both readers give the same data
for the file, by the side-by-side test below.

### 2. The loader

`story/yamlread.py`:

```python
def load(text):          # the data of a YAML text; raises yaml.YAMLError
def load_file(path):     # (data, None) or (None, the reason, with its line), as the readers return today
```

`CSafeLoader`, with one change: a key or a value written twice in one mapping is an error (PyYAML keeps the last;
js-yaml 4 throws), so a duplicate key fails in Python as it fails in harita. Dates come back as `datetime.date` or
`datetime.datetime`, as harita gets `Date`s. `story/parsecache.py` memoises it under one key.

`story/disk.py`'s `read_text_yaml` (every value as text, `BaseLoader`) and `read_json_yaml` (`_JsonRules`) are
readers of their own choosing, not js-yaml copies: each stays only if a caller needs exactly that reading, and the
implementer reports which callers those are. The default is `yamlread`.

### 3. The modules

Every module that imports `js_like` or `plan_js`, or defines a YAML loader of its own (`rules_lint.CoreLoader`,
`names_check.JsYamlLoader`), reads through `yamlread` and drops its JavaScript copies:

- **YAML:** `yamlread.load`. A date is turned to its ISO text where a check compares or prints it
  (`when`, `when.from`, `when.to`, a claim's date), in one helper, `yamlread.text(value)`.
- **Lookups:** plain `dict.get` and `isinstance` checks in place of `js_get` and `undefined`.
- **Numbers:** Python's `repr`/`format` in place of JavaScript's number printing; a check that prints a figure
  prints it the Python way.
- **Sort:** `sorted(..., key=str.casefold)` or plain `sorted` in place of `localeCompare`, as the order matters.
- **Maths:** `math` in place of the fdlibm port. Geometry outputs may change in the last decimal places; a file a
  tool writes, such as `ground`'s GeoJSON, is rounded where it is written, as today.

`js_like.py` and `plan_js.py` are deleted. `grep -rn "js_like\|plan_js\|js_get\|JsYaml\|CoreLoader" story tests`
lists nothing.

### 4. The side-by-side test

`tests/test_yaml_readers.py`:

- For every YAML file under `content/` (dot folders included, `.candidates/` left out), `site.yaml` and `i18n/`:
  the data from harita's js-yaml (`node_modules/@openbooknetwork/harita`'s own copy, called as harita calls it,
  through a small node script that prints canonical JSON) equals the data from `yamlread.load`, with dates and
  `NaN`/`Infinity` canonicalised alike. Node runs once for all files, not once a file.
- It fails with each file, key path and both values that differ.
- It runs in under a minute. It is the test that keeps a new file from bringing `010` or `972e0258` back.

### 5. The tests

The recorded expected files of `tests/validators/expected/` and `tests/tools/expected/` hold the scripts' bytes.
Where a check's output changes only because JavaScript formatting left it, the implementer re-records it from the
Python and lists each kind of change. A change in what a check finds (a fault found or lost, an exit code) is a bug,
not a re-recording.

## Out of scope

- harita, kitap and their js-yaml.
- `.github/` and `.winslow/` YAML (read by GitHub and Winslow).
- Rewriting the unquoted dates of `page.yaml`: both readers already read them as dates.

## Cost

The quoting touches 5 story files (Expedition of the Thousand's and Joan of Arc's `.plan/`). On the next build of
those stories, the producers whose fingerprints cover them look changed, and their reviewers wake once. No Genpei
file changes.

## Done when

- The side-by-side test passes on all files.
- `js_like.py` and `plan_js.py` are gone, and the grep above lists nothing.
- `tests/` passes; each re-recorded expected file has its kind of change listed in the report, and no check finds
  more or fewer problems on any real story than before (run each check on every story before and after, compare
  the exit codes and the count of problems).
- A check pass of the Genpei War build (`winslow run --mode headless --check`) gives the same status for each of the
  59 tasks as before.
