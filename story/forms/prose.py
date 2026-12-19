"""The small readers of the plan files that are no YAML: `brief.md`, `sources.md`, `rules.md` and the two `.urls`.
Each gives what a rule compares, and never raises."""

import re

from story.forms.base import SLUG

HEADING = re.compile(rf"^### (\d{{3}}) ({SLUG})(?:,[ \t]*(.*?))?[ \t]*$", re.MULTILINE)
PART = re.compile(r"^\*\*(\w+):\*\*[ \t]*(.*)$")
TICKS = re.compile(r"`([^`\n]+)`")
KINDS = ("wikipedia", "scholarly", "primary", "institution")
WIKIPEDIA = re.compile(r"https?://[a-z-]+\.wikipedia\.org/wiki/\S+")


def brief_sections(text):
    """The sections `brief.md` tells, by number: the `years` of the heading, and the text under each of its parts
    `**Tells:**`, `**Battles:**` and `**Pages:**`. None where the brief has no `## Sections`."""
    if not re.search(r"^## Sections[ \t]*$", text, re.MULTILINE):
        return None
    found, heads = {}, list(HEADING.finditer(text))
    for place, head in enumerate(heads):
        end = heads[place + 1].start() if place + 1 < len(heads) else len(text)
        body = re.split(r"^##? ", text[head.end() : end], maxsplit=1, flags=re.MULTILINE)[0]
        parts, name = {}, None
        for line in body.splitlines():
            opens = PART.match(line)
            if opens:
                name = opens[1]
                parts[name] = [opens[2]]
            elif name:
                parts[name].append(line)
        found[head[1]] = {
            "id": head[2],
            "years": head[3],
            **{key: "\n".join(lines).strip() for key, lines in parts.items()},
        }
    return found


def headings(text):
    """The `## ` headings of a text."""
    return [heading.strip() for heading in re.findall(r"^## (.+?)[ \t]*$", text, re.MULTILINE)]


def works(text):
    """The rows of the Works table of `sources.md`: for each file its Kind cell as written."""
    table = re.search(r"^## Works[ \t]*$(.*?)(?=^## |\Z)", text, re.MULTILINE | re.DOTALL)
    lines = [line.strip() for line in (table[1] if table else "").splitlines() if line.strip().startswith("|")]
    rows = [[cell.strip() for cell in line.strip("|").split("|")] for line in lines[2:]]  # less its two head rows
    return {row[0].strip("`"): row[2] for row in rows if len(row) >= 4}


def row_of(name, rows):
    """The row a file counts under: its own, or its article's for an `.infobox.txt`."""
    if name not in rows and name.endswith(".infobox.txt"):
        return name[: -len(".infobox.txt")] + ".wiki"
    return name


def battle_parts(text):
    """The text of every "Battles:" part of `sources.md`, each to the next blank line or heading."""
    return "\n".join(re.findall(r"^Battles:(.*?)(?=^[ \t]*$|^#|\Z)", text, re.MULTILINE | re.DOTALL))


def ticked(text):
    """Each text in backticks."""
    return TICKS.findall(text or "")


def url_lines(text):
    """The lines of a `.urls` file that are no comment and not blank, each as (line number, address or None, what
    follows `#`)."""
    found = []
    for number, line in enumerate(text.splitlines(), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        address, _, note = line.partition("#")
        address = address.strip()
        found.append((number, address if re.fullmatch(r"http\S+", address) else None, note.strip(), line))
    return found
