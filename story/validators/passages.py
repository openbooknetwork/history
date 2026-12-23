"""The passages a section's pages rest on, ported from scripts/passages.mjs. From the root of the repository:

    python -m story.validators.passages <story> <section number> [page id ...] [--around <characters>]
    python -m story.validators.passages <story> <section number> --part <part file>

For one section it writes content/<story>/.plan/passages-<section>.md, which git ignores, with each claim its pages
rest on: the digest's line whole, then for each quote of the line the file and the passage around the quote, about
270 characters before it and 600 after by default. It writes the same a file a page too, passages-<section>-<page
id>.md, cut where a file would pass what one Read gives, and a file a battle of the section's battles folder with
every claim its plan names. Before any page lists what it rests on, each claim's `pages` say it. With --part it
gives every line of a researcher's part file instead, in passages-<section>-part.md. It prints the path and the
counts.

A quote is found by its first words, with anything but letters between them, as a scan of a book breaks its lines
anywhere. Positions count characters.

The digest, research.md, is made by the build's task export-plan. Before it stands, as in the plan workflow, the
section's claims are read from research/<section number>.yaml in the same form."""

import contextlib
import os
import re
import sys
import threading
import unicodedata

import regex

from .. import yamlread
from .common import say, story_dir, write_text

USAGE = ("usage: python -m story.validators.passages <story> <section number> [page id ...] "
         "[--around <characters>], from the repo root")
LIMIT = 40000


class Stop(Exception):
    """A run that cannot start: the message, and exit code 2."""


def place(text, quote):
    """Where a quote starts in its file: its first eight words, then five, then three, with
    anything but letters and digits between them. -1 where it is not found."""
    head = unicodedata.normalize("NFC", regex.split(r"…|\.\.\.", quote)[0]).replace("‘", "'").replace("’", "'")
    words = regex.findall(r"[\p{L}\p{N}]+", head)
    for n in (8, 5, 3):
        if len(words) < min(n, 3):
            break
        m = regex.search(r"[^\p{L}\p{N}]+".join(regex.escape(w) for w in words[:n]), text, regex.IGNORECASE)
        if m:
            return m.start()
    return -1


def tidy(s):
    """A passage with its runs of spaces and blank lines closed up."""
    s = re.sub(r"[ \t]*\n[ \t]*", "\n", s)
    s = re.sub(r"\n{3,}", "\n\n", s)
    return re.sub(r"[ \t]{2,}", " ", s).strip()


def line_at(text, index):
    """The line of a text a position stands on, from 1."""
    return text.count("\n", 0, index) + 1


def digest(plan, section):
    """The digest's text: research.md, or the section's own part of it, made from its claims file, where
    research.md does not stand yet."""
    from ..markdown import claim_line, not_found_line  # story.markdown reads this module on its own import

    made = os.path.join(plan, "research.md")
    claims = os.path.join(plan, "research", f"{section}.yaml")
    if os.path.exists(made) or not os.path.exists(claims):
        return yamlread.read(made)
    data = yamlread.load(yamlread.read(claims))
    data = data if isinstance(data, dict) else {}
    return "\n".join([f"## {section} {os.path.basename(claims)}", "",
                      *(claim_line(c) for c in data.get("claims") or [] if isinstance(c, dict)),
                      *(not_found_line(e) for e in data.get("not_found") or [] if isinstance(e, dict)), ""])


def number(x):
    """A window as a name and a message print it."""
    return str(x)


def passages(story, section, only=(), around=600, part=None):
    """Writes the passages files of a section and returns what the script prints of them: {file, lines, pages,
    claims, placed, quotes, made}. part: a part file, for every line of it, or None. Raises Stop where the story or
    the section has no folder."""
    only = list(only)
    folder_of_story = story_dir(story) if story else None
    if not folder_of_story:
        raise Stop(f"no story folder is named {story}")
    folder_of_story = str(folder_of_story)
    plan = os.path.join(folder_of_story, ".plan")
    folder = next((n for n in sorted(os.listdir(plan)) if n.startswith(f"{section}-")
                   and os.path.isdir(os.path.join(plan, n))), None)
    if not folder and not part:
        raise Stop(f"{plan} holds no plan folder numbered {section}")

    def read(name):
        """A YAML file of the section's plan folder, None where it is missing or does not parse."""
        try:
            return yamlread.load(yamlread.read(os.path.join(plan, folder or ".", name)))
        except (OSError, yamlread.YamlError):
            return None

    listed = read("pages.yaml")
    pages = [p for p in (listed if isinstance(listed, list) else [])
             if isinstance(p, dict) and p.get("id") and (not only or p["id"] in only)]
    # before the section is planned no page lists what it rests on: then each claim names its pages
    named = {}
    if not any(isinstance(p.get("rests_on"), list) for p in pages):
        claims_file = read(os.path.join("..", "research", f"{section}.yaml")) if folder else None
        for c in (claims_file.get("claims") or []) if isinstance(claims_file, dict) else []:
            for page in (c.get("pages") or []) if isinstance(c, dict) and isinstance(c.get("pages"), list) else []:
                named.setdefault(str(page), []).append(c.get("id"))
    text_plan = read("text.yaml")
    disputes = text_plan.get("pages") if isinstance(text_plan, dict) else None
    disputes = disputes if isinstance(disputes, dict) else {}

    # the digest's lines by claim id
    lines = {}
    for line in (yamlread.read(part) if part is not None else digest(plan, section)).split("\n"):
        m = re.match(r"- ([0-9]+\.[0-9]+) ", line)
        if m:
            lines[m[1]] = line

    raw = {}

    def body(file):
        """A source file's text, read once, None where the file is missing."""
        if raw.get(file) is None:
            raw[file] = yamlread.read(file) if os.path.exists(file) else None
        return raw[file]

    by_page = []
    out = [f"Passages for {folder if folder else f'section {section}'}, made by story/validators/passages.py. It is "
           "not edited: a quote is changed in research.md.", ""]
    printed = {}
    quotes = placed = 0
    # with a part file every line of it is printed, in its order, whether a page rests on it yet or not: the file
    # a research reviewer reads
    walked = [{"id": os.path.basename(part.rstrip("/")), "title": "every line of the part file", "all": True}] \
        if part else pages + battles(os.path.join(plan, folder, "battles"), only)
    for p in walked:
        pid, title = p["id"], p.get("title")
        title = "" if title is None else title
        out += [f"## {pid}: {title}", ""]
        own = []
        by_page.append([pid, title, own])
        if p.get("all"):
            ids = list(lines)
        elif "claims" in p:
            ids = p["claims"]
        else:
            rests_on = p.get("rests_on", named.get(str(pid)))
            told = disputes.get(str(pid))
            told = told.get("disputes") if isinstance(told, dict) else None
            claims = (rests_on if isinstance(rests_on, list) else []) + \
                [d.get("claim") for d in (told if isinstance(told, list) else []) if isinstance(d, dict)]
            ids = list(dict.fromkeys(str(c) for c in claims if c))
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
            for m in re.finditer(r'"([^"]+)"\s*\(((?:[^,()]|\([^()]*\))+)[^)]*\)', line):
                quote, name = m[1], m[2]
                if not again:
                    quotes += 1
                found = (os.path.join(folder_of_story, d, name.strip()) for d in (".wikipedia", ".references"))
                file = next((f for f in found if os.path.exists(f)), None)
                text = body(file) if file else None
                i = place(text, quote) if text else -1
                if i < 0:
                    put(f'Not placed: "{quote[:80]}" in {file if file else name.strip()}'
                        f'{"" if file else ", which is not fetched"}.', "")
                    continue
                if not again:
                    placed += 1
                start = max(0, i - round(around * 0.45))
                end = min(len(text), i + len(quote) + around)
                put(f"Passage, {file}, from line {line_at(text, start)}, character {start}:", "",
                    "```", tidy(text[start:max(start, end)]), "```", "")
    # what else the section's part of the digest holds, so this file stands in for the digest's slice: its lines
    # that are no claim, such as its Coverage, and the claims no page rests on
    if not only and not part:
        mine, rest, inside = [], [], False
        for line in digest(plan, section).split("\n"):
            if line.startswith("## "):
                inside = line.startswith(f"## {section} ")
                continue
            if not inside or not line.strip():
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
    if not part:
        made = write_pages(plan, section, folder, around, only, by_page)
    file = os.path.join(plan, f"passages-{section}-part.md" if part else f"passages-{section}.md")
    text = "\n".join(out)
    write_whole(file, text)
    return {"file": file, "lines": text.count("\n") + 1, "pages": len(pages), "claims": len(printed),
            "placed": placed, "quotes": quotes, "made": made}


def battles(folder, only):
    """The battles of a section's battles folder, as pages that rest on every claim their plan names, in its order:
    [{id, title, claims}]. Only those in `only`, where it names any."""
    found = []
    for name in sorted(os.listdir(folder)) if os.path.isdir(folder) else []:
        if not name.endswith(".yaml") or only and name[:-5] not in only:
            continue
        try:
            plan = yamlread.load(yamlread.read(os.path.join(folder, name)))
        except (OSError, yamlread.YamlError):
            continue
        claims = []

        def walk(x):
            """Every claim id under a value, from its keys claim and claims."""
            if isinstance(x, dict):
                for k, v in x.items():
                    if k == "claim" and v:
                        claims.append(str(v))
                    elif k == "claims" and isinstance(v, list):
                        claims.extend(str(c) for c in v if c)
                    else:
                        walk(v)
            elif isinstance(x, list):
                for v in x:
                    walk(v)
        walk(plan)
        title = plan.get("name") if isinstance(plan, dict) else None
        found.append({"id": name[:-5], "title": title or name[:-5], "claims": list(dict.fromkeys(claims))})
    return found


def write_pages(plan, section, folder, around, only, by_page):
    """A file a page, cut at a claim where it would pass what one Read gives: passages-<section>-<page id>.md, with
    -2, -3 after it for the parts of a long page, and the window in the name where it is not the usual one. The
    files of an earlier run are removed, unless the run names its pages. Returns the paths written."""
    tag = "" if around == 600 else f"-w{number(around)}"
    tail = re.escape(tag) + r"(-\d+)?" if tag else r"(?<!-w\d+)(?<!-w\d+-\d+)"
    old = regex.compile(f"^passages-{section}-.+{tail}\\.md\\Z", regex.ASCII)
    made = []
    for ident, title, claims in by_page:
        parts = [[]]
        for c in claims:
            if parts[-1] and len("\n".join(parts[-1])) + len("\n".join(c)) > LIMIT:
                parts.append([])
            parts[-1].extend(c)
        for i, lines in enumerate(parts):
            f = os.path.join(plan, f"passages-{section}-{ident}{tag}{f'-{i + 1}' if i else ''}.md")
            count = f", part {i + 1} of {len(parts)}" if len(parts) > 1 else ""
            write_whole(f, "\n".join([f"Passages for the page {ident} of {folder}{count}: {title}."
                                     " Made by story/validators/passages.py. It is not edited: a quote is changed in "
                                     "research.md.", "", *lines]))
            made.append(f)
    # The files of an earlier run go last, and only those this run did not write again: the agents of a section
    # run the script at the same time, and a file one of them reads must not be away while another writes. Such
    # a call may have listed the same files and removed one first.
    for n in sorted(os.listdir(plan)) if not only else []:
        f = os.path.join(plan, n)
        if old.search(n) and n != f"passages-{section}-part.md" and f not in made:
            with contextlib.suppress(FileNotFoundError):
                os.remove(f)
    return made


def write_whole(path, text):
    """The agents of a section run the script at the same time and read its files meanwhile. A file is put in its
    place whole, so a reader meets the earlier file or the new one, never an empty one or a part."""
    temp = os.path.join(os.path.dirname(path), f".{os.path.basename(path)}.{os.getpid()}.{threading.get_ident()}")
    try:
        write_text(temp, text)
        os.replace(temp, path)
    finally:
        with contextlib.suppress(FileNotFoundError):
            os.remove(temp)


def main(argv):
    """The command line, which takes its arguments as the script does and prints the path and the counts."""
    args = list(argv)
    around = 600
    if "--around" in args:
        at = args.index("--around")
        value = args[at + 1] if at + 1 < len(args) else ""
        del args[at:at + 2]
        if not re.fullmatch(r"[0-9]+", value) or int(value) == 0:
            say("err", "--around takes a whole number of characters, above 0")
            return 2
        around = int(value)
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
