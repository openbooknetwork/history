"""The passages a section's pages rest on, ported from scripts/passages.mjs. From the root of the repository:

    python -m story.validators.passages <story> <section number> [page id ...] [--around <characters>]
    python -m story.validators.passages <story> <section number> --part <part file>

For one section it writes content/<story>/.plan/passages-<section>.md, which git ignores, with each claim its pages
rest on: the digest's line whole, then for each quote of the line the file and the passage around the quote, about
270 characters before it and 600 after by default. It writes the same a file a page too, passages-<section>-<page
id>.md, cut where a file would pass what one Read gives. With --part it gives every line of a researcher's part
file instead, in passages-<section>-part.md. It prints the path and the counts.

A quote is found by its first words, with anything but letters between them, as a scan of a book breaks its lines
anywhere. Positions are JavaScript's, in UTF-16 code units, since the script prints them."""

import math
import os
import re
import sys
import unicodedata

import regex

from .common import story_dir
from .plan_js import (JS_S, UNDEF, js_includes, js_iter, js_map, js_num, js_string, js_trim, load_yaml, nullish,
                      opt, prop, read_text, readdir, say, str_to_number, truthy, u16_to_index, u16len, u16slice,
                      write_text, basename, join, index_to_u16)

USAGE = "usage: node scripts/passages.mjs <story> <section number> [page id ...] [--around <characters>], from the " \
        "repo root"
LIMIT = 40000
# JavaScript's . outside a class: any character but a line terminator
JS_DOT = "[^\n\r\u2028\u2029]"


class Stop(Exception):
    """A run that cannot start: the script's message, and exit code 2."""


def js_round(x):
    """Math.round, which leaves an infinity as it is."""
    return x if math.isinf(x) else math.floor(x + 0.5)


def place(text, quote):
    """Where a quote starts in its file, as a UTF-16 position: its first eight words, then five, then three, with
    anything but letters and digits between them. -1 where it is not found."""
    head = unicodedata.normalize("NFC", regex.split(r"…|\.\.\.", quote)[0]).replace("‘", "'").replace("’", "'")
    words = regex.findall(r"[\p{L}\p{N}]+", head)
    for n in (8, 5, 3):
        if len(words) < min(n, 3):
            break
        m = regex.search(r"[^\p{L}\p{N}]+".join(regex.escape(w) for w in words[:n]), text, regex.IGNORECASE)
        if m:
            return index_to_u16(text, m.start())
    return -1


def tidy(s):
    """A passage with its runs of spaces and blank lines closed up."""
    s = re.sub(r"[ \t]*\n[ \t]*", "\n", s)
    s = re.sub(r"\n{3,}", "\n\n", s)
    return js_trim(re.sub(r"[ \t]{2,}", " ", s))


def slice_bounds(length, start, end):
    """The UTF-16 bounds String.prototype.slice takes from start and end: truncated, from the end where negative,
    and within the string."""
    def clamp(x):
        """One bound within the string."""
        x = -math.inf if x == -math.inf else math.inf if x == math.inf else math.trunc(x)
        return int(max(length + x, 0)) if x < 0 else int(min(x, length))
    return clamp(start), clamp(end)


def line_at(text, unit):
    """The line of a text a UTF-16 position stands on, from 1."""
    return text.count("\n", 0, u16_to_index(text, unit)) + 1


def passages(story, section, only=(), around=600, part=None):
    """Writes the passages files of a section and returns what the script prints of them: {file, lines, pages,
    claims, placed, quotes, made}. part: a part file, for every line of it, or None. Raises Stop where the story or
    the section has no folder."""
    only = list(only)
    folder_of_story = story_dir(story) if story else None
    if not folder_of_story:
        raise Stop(f"no story folder is named {story}")
    folder_of_story = str(folder_of_story)
    plan = join(folder_of_story, ".plan")
    folder = next((n for n in readdir(plan) if n.startswith(f"{section}-") and os.path.isdir(join(plan, n))), None)
    if not folder and not truthy(part):
        raise Stop(f"{plan} holds no plan folder numbered {section}")

    def read(name):
        """A YAML file of the section's plan folder, None where it is missing or does not parse."""
        try:
            return load_yaml(read_text(join(plan, folder or ".", name)))
        except Exception:
            return None

    pages = [p for p in js_map(nullish(read("pages.yaml"), []))
             if truthy(opt(p, "id")) and (not only or js_includes(only, prop(p, "id")))]
    disputes = nullish(opt(read("text.yaml"), "pages"), {})

    # the digest's lines by claim id
    lines = {}
    for line in read_text(part if part is not None else join(plan, "research.md")).split("\n"):
        m = re.match(r"- ([0-9]+\.[0-9]+) ", line)
        if m:
            lines[m[1]] = line

    raw = {}

    def body(file):
        """A source file's text, read once, None where the file is missing."""
        if raw.get(file) is None:
            raw[file] = read_text(file) if os.path.exists(file) else None
        return raw[file]

    by_page = []
    out = [f"Passages for {folder if folder else f'section {section}'}, made by scripts/passages.mjs. It is not "
           "edited: a quote is changed in research.md.", ""]
    printed = {}
    quotes = placed = 0
    # with a part file every line of it is printed, in its order, whether a page rests on it yet or not: the file
    # a research reviewer reads
    walked = [{"id": basename(part), "title": "every line of the part file", "all": True}] if truthy(part) else pages
    for p in walked:
        pid, title = prop(p, "id"), nullish(prop(p, "title"), "")
        out += [f"## {js_string(pid)}: {js_string(title)}", ""]
        own = []
        by_page.append([pid, title, own])
        if truthy(opt(p, "all")):
            ids = list(lines)
        else:
            claims = js_iter(nullish(prop(p, "rests_on"), [])) + \
                [opt(d, "claim") for d in js_map(nullish(opt(opt(disputes, pid), "disputes"), []))]
            ids = list(dict.fromkeys(js_string(c) for c in claims if truthy(c)))
        for ident in ids:
            # a page's own file holds every claim the page rests on, whether an earlier page printed it or not
            again, claim = ident in printed, []

            def put(*more):
                """Lines of the claim, which the section's file holds too at the claim's first page."""
                claim.extend(more)
                if not again:
                    out.extend(more)

            own.append(claim)
            if again:
                out += [f"### {ident}", "", "Printed above, at the first page that rests on it.", ""]
            printed[ident] = True
            line = lines.get(ident)
            if line is None:
                put(f"### {ident}", "", "No line of the digest has this id.", "")
                continue
            put(f"### {ident}", "", line, "")
            for m in re.finditer(f'"([^"]+)"{JS_S}*\\(([^,)]+)[^)]*\\)', line):
                quote, name = m[1], m[2]
                if not again:
                    quotes += 1
                file = next((f for f in (join(folder_of_story, d, js_trim(name)) for d in (".wikipedia", ".references"))
                             if os.path.exists(f)), None)
                text = body(file) if file else None
                i = place(text, quote) if text else -1
                if i < 0:
                    put(f'Not placed: "{u16slice(quote, 0, 80)}" in {file if file else js_trim(name)}'
                        f'{"" if file else ", which is not fetched"}.', "")
                    continue
                if not again:
                    placed += 1
                length = u16len(text)
                start = max(0, i - js_round(around * 0.45))
                end = min(length, i + u16len(quote) + around)
                a, b = slice_bounds(length, start, end)
                put(f"Passage, {file}, from line {line_at(text, min(start, length))}, character {js_num(start)}:", "",
                    "```", tidy(u16slice(text, a, max(a, b))), "```", "")
    # what else the section's part of the digest holds, so this file stands in for the digest's slice: its lines
    # that are no claim, such as its Coverage, and the claims no page rests on
    if not only and not truthy(part):
        mine, rest, inside = [], [], False
        for line in read_text(join(plan, "research.md")).split("\n"):
            if line.startswith("## "):
                inside = line.startswith(f"## {section} ")
                continue
            if not inside or not js_trim(line):
                continue
            m = re.match(r"- ([0-9]+\.[0-9]+) ", line)
            if not m:
                mine.append(line)
            elif m[1] not in printed:
                rest.append(line)
        if mine:
            out[2:2] = ["## The section's part of the digest, its lines that are no claim", "", *mine, ""]
        if rest:
            out += ["## Claims of the section that no page rests on", "", *rest, ""]
        if mine or rest:
            by_page.append(["0-rest", "what else the section's part of the digest holds",
                            [[*(["## Its lines that are no claim", "", *mine, ""] if mine else []),
                              *(["## Claims that no page rests on", "", *rest, ""] if rest else [])]]])
    made = []
    if not truthy(part):
        made = write_pages(plan, section, folder, around, only, by_page)
    file = join(plan, f"passages-{section}-part.md" if truthy(part) else f"passages-{section}.md")
    text = "\n".join(out)
    write_text(file, text)
    return {"file": file, "lines": text.count("\n") + 1, "pages": len(pages), "claims": len(printed),
            "placed": placed, "quotes": quotes, "made": made}


def write_pages(plan, section, folder, around, only, by_page):
    """A file a page, cut at a claim where it would pass what one Read gives: passages-<section>-<page id>.md, with
    -2, -3 after it for the parts of a long page, and the window in the name where it is not the usual one. The
    files of an earlier run are removed first, unless the run names its pages. Returns the paths written."""
    tag = "" if around == 600 else f"-w{js_num(around)}"
    # the script builds its pattern from the window as it prints, so a dot or a plus in it is the regex's
    tail = tag.replace(".", JS_DOT) + r"(-\d+)?" if tag else r"(?<!-w\d+)(?<!-w\d+-\d+)"
    old = regex.compile(f"^passages-{section}-{JS_DOT}+{tail}\\.md\\Z", regex.ASCII)
    if not only:
        for n in readdir(plan):
            if old.search(n) and n != f"passages-{section}-part.md":
                os.remove(join(plan, n))
    made = []
    for ident, title, claims in by_page:
        parts = [[]]
        for c in claims:
            if parts[-1] and u16len("\n".join(parts[-1])) + u16len("\n".join(c)) > LIMIT:
                parts.append([])
            parts[-1].extend(c)
        for i, lines in enumerate(parts):
            f = join(plan, f"passages-{section}-{js_string(ident)}{tag}{f'-{i + 1}' if i else ''}.md")
            count = f", part {i + 1} of {len(parts)}" if len(parts) > 1 else ""
            write_text(f, "\n".join([f"Passages for the page {js_string(ident)} of {folder}{count}: {js_string(title)}."
                                     " Made by scripts/passages.mjs. It is not edited: a quote is changed in "
                                     "research.md.", "", *lines]))
            made.append(f)
    return made


def main(argv):
    """The command line, which takes its arguments as the script does and prints the path and the counts."""
    args = list(argv)
    around = 600
    if "--around" in args:
        at = args.index("--around")
        value = args[at + 1] if at + 1 < len(args) else UNDEF
        del args[at:at + 2]
        number = math.nan if value is UNDEF else str_to_number(value)
        around = number if truthy(number) else 600
    part = None
    if "--part" in args:
        at = args.index("--part")
        part = args[at + 1] if at + 1 < len(args) else None
        del args[at:at + 2]
    story, section, only = (args + [None, None])[0], (args + [None, None])[1], args[2:]
    if not story or not re.match(r"[0-9]{3}\Z", section or ""):
        say("err", USAGE)
        return 2
    try:
        r = passages(story, section, only, around, part)
    except Stop as e:
        say("err", str(e))
        return 2
    say("out", f"{r['file']}: {r['lines']} lines, {r['pages']} pages, {r['claims']} claims, {r['placed']} of "
               f"{r['quotes']} quotes placed."
               + (f"\nA file a page, each one Read: {' '.join(r['made'])}" if r["made"] else " Read it once, whole."))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
