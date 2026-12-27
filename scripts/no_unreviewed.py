"""Fails where git tracks a translated text that no review stamped. For a book's CI, run before its build:

    python3 scripts/no_unreviewed.py

kitap's build shows a text whether or not it has a stamp, so a text that a model wrote and nobody reviewed would
go live with the commit that holds it. A stamp is written only after a review, so this check reads the stamps.
It reads what git tracks, and fails where:

- a tracked text/<lang>.md, of a language that is not the default one, has no key in the tracked stamps file of
  its folder: for a page of a story the page's id in the story's i18n/stamps/<lang>.yaml, and for a folder's own
  text, as a glossary entry's, the key `text` in that folder's file;
- a story.yaml lists a language that has no tracked stamps file;
- a file of a folder i18n/machine/ is tracked: the record of what a model wrote is never committed.

A book that had translations before it had stamps lists them beside this script, in no_unreviewed.exceptions,
one `<story's folder> <language> <count of its texts with no stamp>` a line. A pair with more such texts than
its count fails: a new text of that story is not hidden behind the old ones. A pair with fewer fails too, with
the count to write, so the list only gets shorter.

This file imports nothing but Python's own library: CI installs no package for it. A book copies it from the
package lisan as it is (lisan/no_unreviewed.py)."""

import re
import subprocess
import sys
from pathlib import Path, PurePosixPath

_TEXT = re.compile(r"(?:^|/)text/([^/]+)\.md$")
_NUMBER = re.compile(r"^[0-9]+-")
_DEFAULT = re.compile(r"^default_language:[ \t]*['\"]?([A-Za-z-]+)", re.MULTILINE)
_FLOW = re.compile(r"^languages:[ \t]*\[([^\]\n]*)\]", re.MULTILINE)
_BLOCK = re.compile(r"^languages:[ \t]*(?:#[^\n]*)?\n((?:[ \t]+-[^\n]*\n?)+)", re.MULTILINE)
# A key of a stamps file as kitap writes it: two spaces, the key, a colon.
_KEY = re.compile(r"^  (?:'([^']+)'|\"([^\"]+)\"|([^\s:#'\"][^:\n]*?))[ \t]*:", re.MULTILINE)
_PAGES = re.compile(r"^pages:[ \t]*(?:#[^\n]*)?\n((?:(?:[ \t]+[^\n]*|[ \t]*#[^\n]*|[ \t]*)\n?)*)", re.MULTILINE)


def stamp_keys(text):
    """The keys under `pages:` of a stamps file, read by the form of its lines."""
    block = _PAGES.search(text)
    return {a or b or c for a, b, c in _KEY.findall(block.group(1))} if block else set()


def languages_of(text):
    flow, block = _FLOW.search(text), _BLOCK.search(text)
    if flow:
        return [code.strip().strip("'\"") for code in flow.group(1).split(",") if code.strip()]
    if block:
        return [line.split("-", 1)[1].split("#")[0].strip().strip("'\"") for line in block.group(1).splitlines()
                if "-" in line]
    return []


def default_of(text):
    found = _DEFAULT.search(text or "")
    return found.group(1) if found else None


def faults(tracked, read, exceptions=()):
    """Each fault as a line. `tracked` is the paths git tracks, with forward slashes; `read(path)` gives a
    tracked file's text; `exceptions` is {(story's folder, language): the count of
    texts excused}."""
    tracked = set(tracked)
    # Not a story.yaml under a folder whose name starts with a dot: such a folder holds a story's working files,
    # and one of them can have the same name and be no story, as a list of faults is.
    stories = sorted(str(PurePosixPath(path).parent) for path in tracked if PurePosixPath(path).name == "story.yaml"
                     and not any(part.startswith(".") for part in PurePosixPath(path).parts))
    site_default = default_of(read("site.yaml")) if "site.yaml" in tracked else None
    exceptions = dict(exceptions)
    lines, keys, excused = [], {}, {pair: 0 for pair in exceptions}

    def default(story):
        own = default_of(read(f"{story}/story.yaml")) if story else None
        return own or site_default or "en"

    def keys_of(home, lang):
        file = f"{home}/i18n/stamps/{lang}.yaml"
        if file not in keys:
            keys[file] = stamp_keys(read(file)) if file in tracked else None
        return file, keys[file]

    def fault(story, lang, line, text=True):
        if (story, lang) in excused:
            excused[story, lang] += text
        else:
            lines.append(line)

    for path in sorted(tracked):
        if "/i18n/machine/" in f"/{path}":
            lines.append(f"{path}: the record of a model's drafts is tracked: it is never committed")
            continue
        found = _TEXT.search(path)
        if not found:
            continue
        lang, folder = found.group(1), str(PurePosixPath(path).parent.parent)
        # A page of a story: under the pages/ of the nearest folder above it that has a story.yaml.
        story = next((s for s in sorted(stories, key=len, reverse=True) if folder.startswith(f"{s}/pages/")), None)
        if lang == default(story):
            continue
        home, id = (story, _NUMBER.sub("", PurePosixPath(folder).name)) if story else (folder, "text")
        file, held = keys_of(home, lang)
        if held is None:
            fault(story, lang, f"{path}: no review stamped it: {file} is not tracked")
        elif id not in held:
            fault(story, lang, f"{path}: no review stamped it: {file} has no key {id}")
    for story in stories:
        for lang in languages_of(read(f"{story}/story.yaml")):
            if lang != default(story) and f"{story}/i18n/stamps/{lang}.yaml" not in tracked:
                fault(story, lang, f"{story}/story.yaml lists {lang}, and {story}/i18n/stamps/{lang}.yaml is "
                                   "not tracked", text=False)
    for (story, lang), count in excused.items():
        allowed = exceptions[story, lang]
        if count > allowed:
            lines.append(f"{story} {lang}: {count} texts have no stamp, and no_unreviewed.exceptions excuses "
                         f"{allowed}: a new text is reviewed and stamped before it is committed")
        elif not count:
            lines.append(f"no_unreviewed.exceptions lists {story} {lang}, which has every stamp: take the line out")
        elif count < allowed:
            lines.append(f"no_unreviewed.exceptions excuses {allowed} texts of {story} {lang}, and {count} are "
                         f"left: write {count}")
    return lines


def exceptions_of(text):
    """{(story's folder, language): count}. A line with no count excuses nothing: the count is 0."""
    out = {}
    for line in text.splitlines():
        words = line.split("#")[0].split()
        if len(words) in (2, 3):
            out[words[0], words[1]] = int(words[2]) if len(words) == 3 and words[2].isdigit() else 0
    return out


def main(root="."):
    root = Path(root)
    listed = subprocess.run(["git", "ls-files", "-z"], cwd=root, capture_output=True, check=True).stdout
    tracked = [path for path in listed.decode().split("\0") if path]
    excepted = Path(__file__).with_name("no_unreviewed.exceptions")
    exceptions = exceptions_of(excepted.read_text(encoding="utf-8")) if excepted.is_file() else []
    found = faults(tracked, lambda path: (root / path).read_text(encoding="utf-8", errors="replace"), exceptions)
    for line in found:
        print(line)
    if found:
        print(f"{len(found)} faults: a translated text goes into git with its review's stamp, and not before")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(*sys.argv[1:2]))
