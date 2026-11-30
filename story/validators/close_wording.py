"""Lists the sentences of a section's texts that follow a source's wording closely, ported from
scripts/close-wording.mjs and giving its answer byte for byte. From the root of the repository:

    python -m story.validators.close_wording <story> <section number> [page id ...] [--min <share>]

As the script does, it first runs `node scripts/passages.mjs <story> <section>`, which writes the section's
passages to content/<story>/.plan/passages-<section>.md, and reads that file. Each sentence of a page's text, outside
quotation marks and without small words, is measured against the passages its page's claims quote: the longest
run of its words a window of the passage has in the same order, with gaps, as a share of its words. A sentence of
eight such words or more whose share is at least 0.55 is listed, the highest first. `close_wording()` returns the
list; the command line prints it and always ends with status 0, as it is a list to read and no verdict."""

import os
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

import regex

from .common import js_round, story_dir
from .names_check import LINK, SENTENCE_END, S, js_get, js_number, js_trim, js_truthy, load_yaml, read, write

USAGE = ("usage: node scripts/close-wording.mjs <story> <section number> [page id ...] [--min <share>], "
         "from the repo root")
PASSAGES = Path(__file__).resolve().parents[2] / "scripts" / "passages.mjs"

SMALL = set("""a an the of and or but nor for to in on at by with from into onto over under as is are was were be been
  being has have had do does did he she it they his her its their him them this that these those who whom which
  what when where while then than so not no if there here also still only very will would shall should may might
  can could must one two more most some any all each both such own same other after before""".split())
WORD = regex.compile(r"[\p{L}\p{N}]+")
NOT_S = S.replace("[", "[^", 1)


class CloseWordingError(Exception):
    """The section cannot be read: the script's status 2."""


class ScriptCrash(Exception):
    """Where the script throws and node ends with status 1, with the line of node's error that names the cause."""


def words(s):
    """The words of a text in lower case, without the small ones."""
    return [w for w in WORD.findall(unicodedata.normalize("NFC", s.lower())) if w not in SMALL]


def common(a, b):
    """The length of the longest run of a's words that b has in the same order, with gaps allowed."""
    prev = [0] * (len(b) + 1)
    for x in a:
        cur = [0]
        for j, y in enumerate(b):
            cur.append(prev[j] + 1 if x == y else max(prev[j + 1], cur[j]))
        prev = cur
    return prev[-1]


def sentences(md):
    """A text's sentences, without headings, @ lines, block quotes, quotations and markup, up to its sources."""
    kept = []
    for line in md.split("\n"):
        if re.match(f"{S}*(#|@|>)", line):
            if re.match(f"#+{S}*(sources|references)", line, re.I | re.A):
                break
            continue
        kept.append(line)
    out = []
    for para in re.split(f"\n{S}*\n", "\n".join(kept)):
        para = re.sub('“[^”]*”|"[^"]*"', " ", LINK.sub(lambda m: m[1], para))
        para = js_trim(re.sub(f"{S}+", " ", re.sub(r"[*_`]", "", re.sub(r"\\\*", " ", para))))
        out += [s for s in SENTENCE_END.split(para) if s]
    return out


def basename(p):
    """path.basename of node, which drops a trailing slash."""
    return p.rstrip("/").rsplit("/", 1)[-1]


def read_passages(file):
    """The passages of passages-<section>.md by claim id, each a list of {src, text}, and the claims by page."""
    passages, claims = {}, {}
    page = claim = None
    in_block, src = False, ""
    for line in read(file).split("\n"):
        p, c = re.match(r"## ([^:]+):", line), re.match(f"### ({NOT_S}+)", line)
        source = re.match(f"Passage, ({NOT_S}+?),", line)
        if p:
            page = p[1]
            claims[page] = []
        elif c:
            claim = c[1]
            if page in claims:
                claims[page].append(claim)
        elif source:
            src = basename(source[1])
        elif line.startswith("```"):
            in_block = not in_block
        elif in_block and claim:
            found = passages.setdefault(claim, [])
            if found and found[-1]["src"] == src:
                found[-1]["text"] += " " + line
            else:
                found.append({"src": src, "text": line})
    return passages, claims


def close_wording(name, section, only=(), share=0.55):
    """The sentences of a section's texts that follow a passage closely, the highest share first, each a dict of
    `text` (the file), `sentence`, `share`, `claim` and `src`. Runs scripts/passages.mjs first, as the script
    does. Raises CloseWordingError where the script stops with status 2 and ScriptCrash where it throws."""
    if not name or not re.fullmatch("[0-9]{3}", section or ""):
        raise CloseWordingError(USAGE)
    folder = story_dir(name)
    if not folder:
        raise CloseWordingError(f"no story folder is named {name}")
    folder = str(folder)
    plan = os.path.join(folder, ".plan")
    try:
        # its output and status are not read: the file it writes is
        subprocess.run(["node", str(PASSAGES), name, section], capture_output=True, stdin=subprocess.DEVNULL)
    except OSError:
        pass
    file = os.path.join(plan, f"passages-{section}.md")
    if not os.path.exists(file):
        raise CloseWordingError(f"{file} is missing: node scripts/passages.mjs {name} {section} writes it")

    passages, claims = read_passages(file)
    plan_folder = next((n for n in sorted(os.listdir(plan))
                        if n.startswith(f"{section}-") and os.path.isdir(os.path.join(plan, n))), None)
    if plan_folder is None:
        raise ScriptCrash('TypeError [ERR_INVALID_ARG_TYPE]: The "path" argument must be of type string. '
                          "Received undefined")
    pages_file = os.path.join(plan, plan_folder, "pages.yaml")
    if not os.path.exists(pages_file):
        raise ScriptCrash(f"Error: ENOENT: no such file or directory, open '{pages_file}'")
    listed = load_yaml(read(pages_file))
    if listed is not None and not isinstance(listed, list):
        raise TypeError("pages.yaml holds no list, and the script's filter() throws")
    pages = [p for p in listed or []
             if js_truthy(js_get(p, "id")) and (not only or js_get(p, "id") in only)]
    pages_dir = os.path.join(folder, "pages")
    if not os.path.exists(pages_dir):
        raise ScriptCrash(f"Error: ENOENT: no such file or directory, scandir '{pages_dir}'")
    # with no folder of the section the script reads the pages folder itself in its place
    section_dir = os.path.join(pages_dir, next((n for n in sorted(os.listdir(pages_dir))
                                                if n.startswith(f"{section}-")), ""))

    def text_of(id_):
        names = sorted(os.listdir(section_dir)) if os.path.exists(section_dir) else []
        d = next((n for n in names if re.sub("^[0-9]+-", "", n, count=1) == id_), None)
        f = d and os.path.join(section_dir, d, "text", "en.md")
        return f if f and os.path.exists(f) else None

    found = []
    for p in pages:
        id_ = p["id"]
        text = text_of(id_)
        if not text:
            continue
        sources = [{**x, "claim": c, "w": words(x["text"])}
                   for c in (claims.get(id_, []) if isinstance(id_, str) else []) for x in passages.get(c, [])]
        for sentence in sentences(read(text)):
            a = words(sentence)
            if len(a) < 8:
                continue
            best = None
            for s in sources:
                for start in range(0, max(1, len(s["w"]) - len(a)), max(1, len(a) >> 1)):
                    got = common(a, s["w"][start:start + len(a) * 2]) / len(a)
                    if not best or got > best["share"]:
                        best = {"share": got, "s": s}
            if best and best["share"] >= share:
                found.append({"text": text, "sentence": sentence, "share": best["share"],
                              "claim": best["s"]["claim"], "src": best["s"]["src"]})
    return sorted(found, key=lambda f: -f["share"])


def main(argv):
    """The command line: prints the sentences and a closing line, and returns the script's status."""
    args = list(argv)
    share = 0.55
    if "--min" in args:
        at = args.index("--min")
        given = args[at + 1:at + 2]
        del args[at:at + 2]
        value = js_number(given[0]) if given else 0.0
        # `+x || 0.55`: 0 and NaN give the default
        share = value if value == value and value != 0 else 0.55
    name, section, only = (args + ["", ""])[0], (args + ["", ""])[1], args[2:]
    try:
        found = close_wording(name, section, only, share)
    except CloseWordingError as e:
        write(sys.stderr, str(e))
        return 2
    except ScriptCrash as e:
        write(sys.stderr, str(e))
        return 1
    for f in found:
        write(sys.stdout, f"{f['text']}\n  {js_round(f['share'] * 100)}% of its words stand in order in a passage of "
                          f"claim {f['claim']}, {f['src']}\n  \"{f['sentence']}\"\n")
    n = len(found)
    write(sys.stdout, f"{n} {'sentence follows' if n == 1 else 'sentences follow'} a passage closely. Read each "
                      "beside its passage: reword what is the source's sentence, and leave what only shares its names "
                      "and dates." if n else "No sentence follows a passage closely.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
