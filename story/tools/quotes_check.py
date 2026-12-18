"""Proves that each quote stands in the file it names, ported from scripts/quotes-check.mjs. From the root of the
repository:

    python -m story.tools.quotes_check <story>                    the digest, content/<story>/.plan/research.md
    python -m story.tools.quotes_check <story> --digest <file>    a part file a researcher wrote, before it is merged
    python -m story.tools.quotes_check --names <lang>             the names of a language, i18n/names/<lang>.yaml
    python -m story.tools.quotes_check --terms <lang>             the titles of the glossary's entries in a language,
                                                                  i18n/terms/<lang>.yaml

A digest line opens with its claim id and ends with "<quote>" (<file>, heading or page, <kind>), and the file is
looked up in the story's .wikipedia/ and .references/. An id stands once in the digest, and each id a section plan
names, in the rests_on of its pages.yaml and the disputes of its text.yaml, is a line of the digest. A names entry
lists sources as { file: <path from the repo root>, quote } and its name stands in one of its quotes. Wiki markup,
case and spacing are left out of the comparison, and a quote with … in it is found part by part, in order.

It prints one problem a line and a count, and ends with status 1 when there is a problem, 2 for wrong arguments or a
missing digest or names file. A value of the wrong type in a file stops it with a line that names the error, and
status 1.

The squashing of a text is story/claims.py's. A section plan is read with JSON's rules (story/disk.py), so a claim
id such as 040.5 stays text."""

import os
import re
import sys
import unicodedata
from pathlib import Path

from story.disk import read_json_yaml
from story.validators.common import CONTENT, say, story_dir
from story.yamlread import load, read

MARKUP = (
    (re.compile(r"<ref[^>]*/>|<ref[^>]*>[\s\S]*?</ref>|<!--[\s\S]*?-->", re.I), ""),
    (re.compile(r"\[\[(?:[^\]|]*\|)?([^\]]*)\]\]"), r"\1"),
    (re.compile(r"\{\{(?:[^{}|]*\|)*([^{}|]*)\}\}"), r"\1"),
    (re.compile(r"'{2,}"), ""),
    (re.compile(r"[‘’]"), "'"),
    (re.compile(r"[“”]"), '"'),
    (re.compile(r"\s+"), " "),
)
# a quote and what follows it in round brackets: the file up to its first comma, then the rest
CITE = re.compile(r'"([^"]+)"\s*\(((?:[^,()]|\([^(),]*\))+)((?:\([^()]*\)|[^)])*)\)')
BARRED = re.compile(r"\[\[[^\]]*\]\]|\{\{[^{}]*\}\}")
CLAIM_ID = re.compile(r"- ([0-9]+\.[0-9]+) ")
SECTION = re.compile(r"[0-9]+-")
# as the recorded runs of the tests print it; --terms <lang> reads the glossary's titles the same way as --names
USAGE = "usage: uv run python -m story.tools.quotes_check <story> | --names <lang>, from the repo root"


def squash(text):
    """A text as its words alone: no markup, one space between words, lower case. Raises TypeError on a value
    that is no text."""
    if not isinstance(text, str):
        raise TypeError(f"{text!r} is no text")
    text = unicodedata.normalize("NFC", text)
    for pattern, to in MARKUP:
        text = pattern.sub(to, text)
    return text.strip().lower()


def holds(body, quote):
    """True when a squashed text holds the quote: its parts in order, each after the one before."""
    at = 0
    for part in (p.strip() for p in re.split(r"…|\.\.\.", squash(quote))):
        if not part:
            continue
        found = body.find(part, at)
        if found < 0:
            return False
        at = found + len(part)
    return True


def barred(quote):
    """A quote of the digest with the bars of its wiki markup back, in the two ways it may have stood. The digest
    writes each | of a line as / (`cell` in story/markdown.py), so [[Kodok|Fashoda]] stands there as
    [[Kodok/Fashoda]]. Either every / of a link or template was a bar, or its first alone, as in
    {{nowrap|1/2 November}}."""
    return [BARRED.sub(lambda found: found[0].replace("/", "|", count), quote) for count in (-1, 1)]


def file_named(story, name, rest):
    """The file a digest line names, among the story's fetched files. A file's own name may hold a comma, as
    Douglas_Haig,_1st_Earl_Haig.wiki does, so the longest run of the bracket's parts that is a file is taken.
    Where none is a file, the name up to the first comma, for the problem to print."""
    parts = (name + rest).split(",")
    for count in range(len(parts), 0, -1):
        named = ",".join(parts[:count]).strip()
        for folder in (".wikipedia", ".references"):
            if named and os.path.isfile(os.path.join(story, folder, named)):
                return os.path.join(story, folder, named)
    return name.strip()


class Check:
    """The problems found and the quotes counted, with each file read and squashed once."""

    def __init__(self):
        self.problems, self.quotes, self.texts = [], 0, {}

    def text(self, file):
        """A file squashed, or None where it does not exist."""
        name = str(file)
        if name not in self.texts:
            exists = isinstance(file, str) and os.path.exists(file)
            self.texts[name] = squash(read(file)) if exists else None
        return self.texts[name]

    def prove(self, where, file, quote, *also):
        """Counts a quote, and adds a problem where its file is missing or does not hold it. `also` is the same
        quote as its line may have been written from: it stands where the file holds one of them."""
        self.quotes += 1
        body = self.text(file) if file else None
        if body is None:
            self.problems.append(f"{where}: no file {'named' if file is None else file}, fetch it with "
                                 "./node_modules/.bin/harita sources <story>")
        elif not any(holds(body, text) for text in (quote, *also)):
            self.problems.append(f'{where}: "{quote[:60]}" is not in {file}, copy the quote again from the file')

    def end(self):
        """Prints the problems and the count; the status to end with."""
        for p in self.problems:
            say("out", p)
        n = len(self.problems)
        say("out", f"{n} problems in {self.quotes} quotes" if n else f"ok, {self.quotes} quotes")
        return 1 if n else 0


# The marks of scholarly Turkish that this book's names leave out ("Turkish" in agents/translator.md): a source may
# print İsmâil or Ma‘n where the name is İsmail or Man. And the short vowel marks a Persian name leaves out ("Persian"
# there): a source may print بایلِن where the name is بایلن.
SCHOLARLY = {"tr": str.maketrans({"â": "a", "î": "i", "û": "u", "Â": "A", "Î": "İ", "Û": "U",
                                  "‘": "", "ʿ": "", "ʾ": ""}),
             "fa": str.maketrans(dict.fromkeys([*map(chr, range(0x064B, 0x0653)), "\u0670"], ""))}


def plain(lang, text):
    """A text without the scholarly marks the names of the language leave out, to hold a name against a quote
    that prints them. It is read before `squash`, which writes the ayn mark as a plain apostrophe. Any other
    language's text, and a value that is no text, is as it was."""
    return text.translate(SCHOLARLY[lang]) if lang in SCHOLARLY and isinstance(text, str) else text


def check_names(lang, kind="names", writer="name-finder"):
    """The names of a language: each entry's quotes, their count for its status, and its name in one of them. With
    the kind `terms`, the titles of the glossary's entries in that language, i18n/terms/<lang>.yaml, in the same
    layout."""
    file = os.path.join("i18n", kind, f"{lang}.yaml")
    if not os.path.exists(file):
        say("err", f"{file} is missing: the {writer} writes it")
        return 2
    check = Check()
    names = load(read(file))
    for key, entry in (names.items() if isinstance(names, dict) else []):
        if entry is None:
            raise TypeError(f"the entry {key} is empty")
        entry = entry if isinstance(entry, dict) else {}
        sources, status = entry.get("sources", []), entry.get("status")
        sources = [] if sources is None else sources
        need = {"sourced": 2, "single": 1}.get(status, 0)
        count = len(sources) if isinstance(sources, (list, str)) else None
        if count is not None and count < need:
            check.problems.append(f"{key}: status {status} takes {need} sources, it has {count}")
        if not isinstance(sources, list):
            raise TypeError(f"the sources of {key} are no list")
        for s in sources:
            s = s if isinstance(s, dict) else {}
            check.prove(key, s.get("file"), s.get("quote"))
        forms = entry.get("forms") or []
        if not isinstance(forms, list):
            raise TypeError(f"the forms of {key} are no list")
        forms = [squash(plain(lang, f)) for f in [entry.get("name"), *forms] if f]
        if count and not any(f in squash(plain(lang, s.get("quote") if isinstance(s, dict) else None))
                             for s in sources for f in forms):
            check.problems.append(f'{key}: "{entry.get("name")}" is in none of its quotes, write the '
                                  "form a quote has under forms")
    return check.end()


def check_digest(story, part_file):
    """A story's digest, or a part file of it: each line's id and quotes, and each id its section plans name."""
    digest = part_file if part_file is not None else os.path.join(story, ".plan", "research.md")
    if not os.path.exists(digest):
        say("err", f"{digest} is missing: the researcher writes it")
        return 2
    check, ids = Check(), set()
    for n, line in enumerate(read(digest).split("\n")):
        where, cites = f"{digest}:{n + 1}", [m.groups() for m in CITE.finditer(line)]
        item = line.startswith("- ")
        if item and not cites:
            check.problems.append(f'{where}: the line has no quote, end it with "<quote>" (<file>, heading, <kind>)')
        found = CLAIM_ID.match(line)
        claim = found and found[1]
        if item and not claim:
            check.problems.append(f"{where}: the line has no claim id, open it with <section number>.<n>")
        elif claim and claim in ids:
            check.problems.append(f"{where}: claim {claim} stands twice, give the later line the next free number")
        elif claim:
            ids.add(claim)
        for quote, name, rest in cites:
            check.prove(where, file_named(story, name, rest), quote, *barred(quote))
    if part_file:
        return check.end()
    # the claims a plan rests on: the rests_on of each page of a section's pages.yaml, and the claim of each dispute
    # of its text.yaml
    plan_dir = os.path.dirname(digest)
    for section in sorted(os.listdir(plan_dir)):
        if not SECTION.match(section) or not os.path.isdir(os.path.join(plan_dir, section)):
            continue
        pages, text = (read_plan(os.path.join(plan_dir, section, name)) for name in ("pages.yaml", "text.yaml"))
        named = [(f"pages.yaml: {_text(field(p, 'id'))}", claim)
                 for p in (pages if isinstance(pages, list) else [])
                 for claim in listed(field(p, "rests_on"), "rests_on")]
        texts = field(text, "pages")
        texts = texts.items() if isinstance(texts, dict) else enumerate(texts) if isinstance(texts, list) else []
        named += [(f"text.yaml: {page}", field(d, "claim"))
                  for page, t in texts
                  for d in listed(field(t, "disputes"), "disputes")]
        for where, claim in named:
            if _text(claim) not in ids:
                check.problems.append(f"{os.path.join(plan_dir, section)}/{where}: claim {_text(claim)} is not in "
                                      "the digest, name a line it has")
    return check.end()


def read_plan(path):
    """A plan file read with JSON's rules, or None where it is missing or does not parse."""
    try:
        return read_json_yaml(Path(path))[0]
    except OSError:
        return None


def field(value, name):
    """A field of a mapping, None for anything else."""
    return value.get(name) if isinstance(value, dict) else None


def listed(value, name):
    """A list a plan gives, [] where it gives none; a value that is no list is an error."""
    if value is None:
        return []
    if not isinstance(value, list):
        raise TypeError(f"{name} is no list: {value!r}")
    return value


def _text(value):
    """A claim id as the digest writes it: 10 for a whole number, null for none."""
    if value is None:
        return "null"
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, float) and value.is_integer():
        return str(int(value))
    return str(value)


def main(argv):
    """The command line; the status to end with."""
    argv = list(argv)
    part_file = None
    if "--digest" in argv:
        at = argv.index("--digest")
        taken = argv[at:at + 2]
        del argv[at:at + 2]
        part_file = taken[1] if len(taken) > 1 else None
    first = argv[0] if argv else None
    second = argv[1] if len(argv) > 1 else None
    if first == "--names" and second:
        return check_names(second)
    if first == "--terms" and second:
        return check_names(second, "terms", "glossary-name-finder")
    if first:
        if not CONTENT.is_dir():
            raise FileNotFoundError(f"no folder {CONTENT}")
        story = story_dir(first)
        if story:
            return check_digest(str(story), part_file)
    say("err", USAGE)
    return 2


if __name__ == "__main__":
    try:
        sys.exit(main(sys.argv[1:]))
    except Exception as e:  # a file of the wrong shape: the error's line, without the stack
        say("err", f"{type(e).__name__}: {e}")
        sys.exit(1)
