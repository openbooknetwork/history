"""Searches a story's source files for many things at once and prints each hit with the lines around it. Run from
the repo root:
  uv run python -m story.tools.find_in_sources <story> [--in <part of a file's name>,...] [--around <lines>]
      [--hits <n>] [--out <file>] <term or range> ...
Try: uv run python -m story.tools.find_in_sources alexander-the-great --in anabasis Pelium

A researcher looks up dozens of things, and a search a turn is a turn each: give every term of a question in one
call. A term is a word or a phrase in quotation marks, such as "night crossing", read without regard to case, with
any spaces, line breaks and hyphens between its words, as a scanned book breaks its lines. --in keeps the search
to the files whose names hold one of the parts given, such as arrian,bosworth.

For each term it prints the count of hits by file and, for the first five hits of each file, the line with two
lines before and after it and its line number: --hits gives another count than five.

A range reads a part of one file with no search: <part of the file's name>:<first line>-<last line>, such as
monstrelet:14130-14180. The part must fit one file. Give every range and every term of a page in one call.

The whole result goes to a file too, where a long one can be read in parts: the file --out names, which is one in
the caller's own scratchpad, or else .cache/find/<story>-<the call's number>.txt. No two calls share a file.

A printed line is cut at 400 characters. Ported from scripts/find-in-sources.mjs."""

import bisect
import os
import re
import sys
from pathlib import Path

from story.validators.common import story_dir

USAGE = ("usage: uv run python -m story.tools.find_in_sources <story> [--in <part of a file name>,...] "
         "[--around <lines>] [--hits <n>] [--out <file>] <term or name:first-last> ..., from the repo root")
FOLDERS = (".references", ".wikipedia")
SOURCE = re.compile(r"\.(txt|wiki|md|html)\Z")
RANGE = re.compile(r"([^:\s]+):([0-9]+)-([0-9]+)\Z")


def count(text):
    """The whole number a flag was given, or None where it is not one."""
    try:
        return int(text.strip())
    except ValueError:
        return None


def cut(line, most=400):
    """A line cut to its first 400 characters."""
    return line[:most]


def value(args, name):
    """The value given after --<name>, both taken out of the arguments; None where the flag is missing, and also
    where it is the last argument."""
    flag = f"--{name}"
    if flag not in args:
        return None
    i = args.index(flag)
    taken = args[i:i + 2]
    del args[i:i + 2]
    return taken[1] if len(taken) > 1 else None


def read(file):
    """A file's text: UTF-8, bad bytes as U+FFFD, line ends left as they are."""
    return Path(file).read_bytes().decode("utf-8", errors="replace")


def names(folder):
    """The names in a folder, sorted."""
    return sorted(os.listdir(folder)) if os.path.exists(folder) else []


def numbered(number, mark, line):
    """A line as the result prints it, with its number right aligned in seven places."""
    return f"{str(number).rjust(7)}{mark} {cut(line)}"


def lines_around(t, n, around):
    """The lines printed around the hit on line n."""
    lo, hi = max(0, n - around), min(len(t["lines"]) - 1, n + around)
    return [numbered(i + 1, ">" if i == n else " ", t["lines"][i]) for i in range(lo, hi + 1)]


def search(term, texts, around, most):
    """The lines of the result for one term."""
    out = []
    words = [re.escape(w) for w in term.split()]
    pattern = re.compile(r"[\s-]+".join(words), re.IGNORECASE)
    by_file = []
    for t in texts:
        hits = list(dict.fromkeys(bisect.bisect_right(t["starts"], m.start()) - 1 for m in pattern.finditer(t["text"])))
        if hits:
            by_file.append((t, hits))
    total = sum(len(h) for _, h in by_file)
    out.append(f'=== "{term}": {total} {"hit" if total == 1 else "hits"} in {len(by_file)} '
               f'{"file" if len(by_file) == 1 else "files"}{"" if total else f", of {len(texts)} searched"}')
    for t, hits in sorted(by_file, key=lambda x: -len(x[1]))[:8]:
        shown = f", the first {most} shown" if len(hits) > most else ""
        out.append(f"--- {t['f']}: {len(hits)}{shown}")
        for n in hits[:most]:
            out.extend(lines_around(t, n, around))
            out.append("")
    return out


def read_range(term, match, every):
    """The lines of the result for a range of one file."""
    part, first, last = match.groups()
    fits = [f for f in every if part.lower() in os.path.basename(f).lower()]
    if len(fits) != 1:
        why = (f'{len(fits)} files have "{part}" in their name: {", ".join(os.path.basename(f) for f in fits)}'
               if fits else f'no file has "{part}" in its name')
        return [f"=== {term}: {why}"]
    lines = read(fits[0]).split("\n")
    start, end = max(1, int(first)), min(len(lines), int(last))
    out = [f"=== {fits[0]}, lines {start} to {end}"]
    out += [numbered(i, " ", lines[i - 1]) for i in range(start, end + 1)]
    out.append("")
    return out


def main(argv):
    args = list(argv)
    only = [s.strip().lower() for s in (value(args, "in") or "").split(",")]
    only = [s for s in only if s]
    around, most = value(args, "around"), value(args, "hits")
    numbers = {"around": 2 if around is None else count(around),
               "hits": 5 if most is None else count(most)}
    for name, number in numbers.items():
        if number is None:
            print(f"--{name} takes a whole number", file=sys.stderr)
            return 2
    around, most = numbers["around"], numbers["hits"]
    out_file = value(args, "out")
    story, terms = (args[0], args[1:]) if args else (None, [])
    folder = story_dir(story) if story else None
    if not folder or not terms:
        print(USAGE, file=sys.stderr)
        return 2
    dir_ = str(folder)
    files = [os.path.join(dir_, f, n) for f in FOLDERS for n in names(os.path.join(dir_, f)) if SOURCE.search(n)]
    files = [f for f in files if not only or any(o in os.path.basename(f).lower() for o in only)]
    texts = []
    for f in files:
        text = read(f)
        starts = [0] + [m.end() for m in re.finditer("\n", text)]
        texts.append({"f": f, "text": text, "starts": starts, "lines": text.split("\n")})
    every = [os.path.join(dir_, f, n) for f in FOLDERS for n in names(os.path.join(dir_, f))]
    out = []
    for term in terms:
        match = RANGE.match(term)
        out += read_range(term, match, every) if match else search(term, texts, around, most)
    file = out_file if out_file is not None else os.path.join(".cache", "find", f"{story}-{os.getpid()}.txt")
    os.makedirs(os.path.dirname(file) or ".", exist_ok=True)
    Path(file).write_bytes(("\n".join(out) + "\n").encode("utf-8", errors="replace"))
    shown = out[:400]
    text = "\n".join(shown) + "\n"
    if len(out) > len(shown):
        text += f"\n... {len(out) - len(shown)} more lines in {file}: read the part you need.\n"
    sys.stdout.buffer.write(text.encode("utf-8", errors="replace"))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
