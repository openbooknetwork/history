"""What a reviewer's own change is checked with, before it hands its round in: `story.fingerprint --since` prints
these, and `story.reviews.unchecked` asks them again. Each function reads only: the two snapshots of a change
(story.changes), the story's folder and the round files of the reviewers.

The names check and the linter take a story's name and a section's number, and read the story's folder from the
repository's root, as the writer's own check runs them (story.texts)."""

import difflib
import json
import re
from pathlib import Path

import yaml

from . import changes
from .validators import close_wording as closeness
from .validators.names_check import NamesFileError, names_check, sentences as text_sentences
from .validators.rules_lint import lint

# The folder of a page in the name of a file: `.../pages/<section>/<number>-<page id>/...`.
PAGE = re.compile(r"/pages/[^/]+/([^/]+)/")


def page_of(name):
    """The id of the page a file belongs to, by its name in a snapshot: `the-cliff` of
    `.../pages/050-ichi-no-tani/022-the-cliff/text/en.md`. None for a file of no page."""
    found = PAGE.search(f"/{name}")
    return bare(found[1]) if found else None


def bare(page):
    """A page's id without the number its folder opens with."""
    return re.sub(r"^[0-9]+-", "", str(page), count=1)


def differing(before, after):
    """The files that differ between the snapshots of two fingerprints, each by its name with its text in the one
    and in the other: None for a file one of them does not hold. None where a snapshot is missing."""
    old, new = changes.load(before), changes.load(after)
    if old is None or new is None:
        return None
    return {name: (old.get(name), new.get(name)) for name in sorted(set(old) | set(new))
            if old.get(name) != new.get(name)}


def reports(story, section, files):
    """What the names check and the linter report on these files of one section, a line each, as the writer's
    check words them (story.texts.SectionTexts.check_lacks). `story` is the story's name. Where a name is first
    named is a question of the whole story, and is left out. A names file that cannot be read is a report."""
    files = {str(file) for file in files}
    try:
        lines = [f"names-check: {line}" for line in names_check(story, [section])
                 if any(line.startswith(f"{file}:") for file in files) and " is first named in " not in line]
    except (NamesFileError, FileNotFoundError) as error:
        lines = [f"names-check: {error}"]
    faults, _ = lint(story, [section])
    lines += [f"rules-lint: {f.get('file')}: {f.get('field')}: {f.get('new') or f.get('old')}"
              for f in faults if str(f.get("file")) in files]
    return lines


def _units(name, text):
    """A file's text as the things a change of it is listed in: the sentences of a page's text, the lines of any
    other file. The part a producer owns in a shared file is JSON on one line, and is listed a field a line."""
    if text is None:
        return []
    if name.endswith(".md"):
        return text_sentences(text)
    if name == "part":
        try:
            text = json.dumps(json.loads(text), indent=1, ensure_ascii=False, sort_keys=True)
        except ValueError:
            pass
    return [line.strip() for line in text.splitlines() if line.strip()]


def sentences(old, new, name="en.md"):
    """The sentences that are in one text of a `.md` file and not in the other, each as (old, new): a changed
    sentence with what it became, a dropped one with None after it, a new one with None before it. For a file of
    another name, its lines."""
    a, b = _units(name, old), _units(name, new)
    found = []
    for kind, a1, a2, b1, b2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if kind == "equal":
            continue
        gone, come = a[a1:a2], b[b1:b2]
        found += [(gone[i] if i < len(gone) else None, come[i] if i < len(come) else None)
                  for i in range(max(len(gone), len(come)))]
    return found


def raw_lines(old, new, name="en.md"):
    """The lines of a `.md` file that differ where no sentence does, each as (old, new): the target of a link, an
    `@` line, a heading, a block quote, a line of the sources. `sentences` reads none of these (names_check
    kept_lines, clean), and a change of one can change what the page claims or shows. None for a file of another
    name: `sentences` lists its lines already."""
    if not name.endswith(".md"):
        return []
    a, b = ([line.strip() for line in (text or "").splitlines() if line.strip()] for text in (old, new))
    found = []
    for kind, a1, a2, b1, b2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if kind == "equal":
            continue
        gone, come = a[a1:a2], b[b1:b2]
        if text_sentences("\n".join(gone)) != text_sentences("\n".join(come)):
            continue    # the sentences of these lines differ, and are listed as sentences
        found += [(gone[i] if i < len(gone) else None, come[i] if i < len(come) else None)
                  for i in range(max(len(gone), len(come)))]
    return found


def listed(old, new, name="en.md"):
    """Everything that differs between two texts of a file, each as (old, new): its sentences, then the lines that
    differ where no sentence does."""
    return sentences(old, new, name) + raw_lines(old, new, name)


def fixed_of(path):
    """The `fixed` entries of a round file, each a mapping: none where the file cannot be read."""
    try:
        data = yaml.safe_load(Path(path).read_text())
    except (OSError, yaml.YAMLError):
        return []
    entries = data.get("fixed") if isinstance(data, dict) else None
    return [entry for entry in entries if isinstance(entry, dict)] if isinstance(entries, list) else []


def earlier(reviews, producer_key, pages):
    """Every `fixed` entry of these pages that a reviewer recorded for the producer, in any round: its `reviewer`,
    `round`, `page` and `did`. `reviews` is the folder that holds each reviewer's folder."""
    pages = {bare(page) for page in pages}
    found = []
    for file in sorted(Path(reviews).glob(f"*/review-*/{producer_key}.yaml")):
        number = file.parent.name.removeprefix("review-")
        if not number.isdigit():
            continue
        found += [{"reviewer": file.parent.parent.name, "round": int(number), "page": bare(entry["page"]),
                   "did": entry.get("did")}
                  for entry in fixed_of(file) if "page" in entry and bare(entry["page"]) in pages]
    return sorted(found, key=lambda e: (e["reviewer"], e["round"]))


def _words(sentence):
    """A sentence as its words alone: the two scripts clean a quotation and a list mark in two ways."""
    return " ".join(re.findall(r"\w+", str(sentence).lower()))


def close(story, section, pages, new):
    """The lines of the close-wording script for these new sentences of these pages of one section: each
    sentence that follows a source's passage closely. `story` is the story's name."""
    wanted = {_words(sentence) for sentence in new if sentence}
    if not wanted:
        return []
    try:
        found = closeness.close_wording(story, section, [bare(page) for page in pages])
    except closeness.CloseWordingError as error:
        return [f"close-wording: {error}"]
    return [f"{entry['text']}: {entry['share']:.2f} of its words follow {entry['claim']} ({entry['src']}): "
            f"{entry['sentence']}" for entry in found if _words(entry["sentence"]) in wanted]
