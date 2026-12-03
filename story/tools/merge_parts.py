"""Merges the files that agents working on one story at the same time write in place of the shared ones, then
deletes them, so a later run cannot overwrite newer edits. Run from the repo root:

    uv run python -m story.tools.merge_parts <story id> i18n    .i18n-parts/<name>.<lang>.yaml -> i18n/<lang>.yaml
    uv run python -m story.tools.merge_parts <story id> zones   .plans/zones.yaml -> each page's zones line

The zones file stays. After i18n, `harita i18n <lang> --story <story id>` puts the catalogue back in harita's
layout. Ported from scripts/merge-parts.mjs. A file that is no YAML, or a missing folder, is printed as an error
line on stderr, with exit 1."""

import json
import os
import re
import shutil
import sys

from ..validators.common import story_dir
from ..yamlread import YamlError, load, read as read_text

USAGE = "usage: uv run python -m story.tools.merge_parts <story id> i18n|zones, from the repo root"
# a page's line of zones
_ZONES_LINE = re.compile(r"^zones:[^\n\r]*", re.M)


class _Exit(Exception):
    """process.exit(code) in the middle of the work."""

    def __init__(self, code):
        super().__init__(code)
        self.code = code


def _write(file, text):
    """Writes a text file as UTF-8, line ends as they are."""
    with open(file, "w", encoding="utf-8", newline="") as f:
        f.write(text)


def _json(value):
    """A value as JSON on one line, its letters as they are."""
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def _items(value):
    """The (key, value) pairs of a mapping, or of a list by its indexes; none for anything else."""
    if isinstance(value, dict):
        return list(value.items())
    if isinstance(value, list):
        return [(str(i), v) for i, v in enumerate(value)]
    return []


def _page_dirs(folder, found):
    """Each page's folder by its id, its folder name without the number, walking the folders by name; a later
    folder of the same id wins. A missing folder is an error."""
    if not os.path.isdir(folder):
        raise FileNotFoundError(f"ENOENT: no such file or directory, scandir '{folder}'")
    for name in sorted(os.listdir(folder)):
        full = os.path.join(folder, name)
        if not os.path.isdir(full) or os.path.islink(full):
            continue
        if os.path.exists(os.path.join(full, "page.yaml")):
            found[re.sub(r"^\d+-", "", name)] = full
        else:
            _page_dirs(full, found)
    return found


def _flow(value):
    """A list as a YAML flow line: JSON with a space after each comma and the quotes off plain ids."""
    return re.sub(r'"([a-z0-9-]+)"', r"\1", _json(value).replace(",", ", "))


def _zones(story, pages):
    """Writes each page's zones line from .plans/zones.yaml."""
    zones_map = load(read_text(os.path.join(story, ".plans/zones.yaml")))
    if zones_map is None:
        raise TypeError(".plans/zones.yaml is empty")
    for page_id, zones in _items(zones_map):
        folder = pages.get(page_id)
        if not folder:
            print(f"no page {page_id}", flush=True)
            continue
        file = os.path.join(folder, "page.yaml")
        text = read_text(file)
        match = _ZONES_LINE.search(text)
        if match:
            text = text[:match.start()] + f"zones: {_flow(zones)}" + text[match.end():]
        _write(file, text)
        count = len(zones) if isinstance(zones, (list, str)) else "no"
        print(f"{page_id}: {count} zones", flush=True)


def _i18n(story):
    """Merges .i18n-parts/<name>.<lang>.yaml into i18n/<lang>.yaml and deletes the parts' folder."""
    folder = os.path.join(story, ".i18n-parts")
    by_lang = {}
    for name in sorted(os.listdir(folder)) if os.path.isdir(folder) else []:
        m = re.search(r"\.([a-z]{2}(?:-[A-Za-z]+)?)\.yaml\Z", name)
        if m:
            by_lang.setdefault(m.group(1), []).append(name)
    for lang in by_lang:
        file = os.path.join(story, "i18n", lang + ".yaml")
        catalogue = {}
        if os.path.exists(file):
            catalogue = dict(_items(load(read_text(file))))
        n = 0
        for name in by_lang[lang]:
            for key, value in _items(load(read_text(os.path.join(folder, name)))):
                # a battle's strings live in its folder's catalogue
                if key.startswith("battles."):
                    print(f"{name}: {key} goes into shared/battles/<id>/i18n/{lang}.yaml as battle.<field>, "
                          "nothing merged", file=sys.stderr, flush=True)
                    raise _Exit(1)
                catalogue[key] = value
                n += 1
        os.makedirs(os.path.dirname(file), exist_ok=True)
        _write(file, "".join(f"{k}: {_json(v if isinstance(v, str) else _json(v))}\n" for k, v in catalogue.items()))
        print(f"merged {n} strings into {file}", flush=True)
    shutil.rmtree(folder, ignore_errors=True)


def main(argv):
    """Runs the script on its arguments and gives its exit code."""
    story_id = argv[0] if argv else ""
    what = argv[1] if len(argv) > 1 else None
    story = story_dir(story_id) if story_id else None
    if not story or what not in ("i18n", "zones"):
        print(USAGE, file=sys.stderr)
        return 2
    story = str(story)
    try:
        pages = _page_dirs(os.path.join(story, "pages"), {})
        if what == "zones":
            _zones(story, pages)
        else:
            _i18n(story)
    except _Exit as e:
        return e.code
    except YamlError as e:
        print(e.line, file=sys.stderr)
        return 1
    except (OSError, TypeError) as e:
        print(f"Error: {e}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
