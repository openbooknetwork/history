"""The claims and names of a story as Markdown, `.plan/research.md` and `.plan/names.md`, in the layout the book's
validators read: passages, rules_lint, names_check and plan_check of story/validators/, and `scripts/zones-lib.mjs`.
The YAML files are the record; these two are made from them and never edited."""

import re

from .claims import Claims
from .names import Names
from .rulings import Rulings

MADE = "Made from {source} by the task export-plan. It is not edited: a change goes into {source}."


def cell(value):
    """A value as the text of one table cell or one line: no pipe, no line break."""
    return " ".join(str(value or "").replace("|", "/").split())


def quoted(value):
    """A quote as the text of one line: no line break, and every other mark as the source has it. The bar of a
    link, [[Kodok|Fashoda]], stays: the line is no table cell, and quotes-check holds the quote against its file."""
    return " ".join(str(value or "").split())


def claim_line(claim):
    """One claim as a line of the digest: `- <id> <type>: <says> <standing>. "<quote>" (<file>, <kind>)`. A
    straight double quote of the text becomes a curly one, since a straight one opens a quote in the line."""
    says = cell(claim.get("says")).replace('"', "”").rstrip(".!? ")
    # rules-lint reads a claim as disputed where "disputed" follows a full stop or a semicolon before the quotes:
    # the standing alone stands there.
    says = re.sub(r"([.;]\s+)disputed\b", r"\1contested", says)
    quotes = " ".join(
        f'"{quoted(q.get("quote")).replace(chr(34), "”")}" ({cell(q.get("file"))}, {cell(q.get("kind"))})'
        for q in claim.get("quotes") or [] if isinstance(q, dict)
    )
    thin = f" Thin: wikipedia alone, {cell(claim['thin']).replace(chr(34), '”')}" if claim.get("thin") else ""
    return f"- {claim.get('id')} {claim.get('type')}: {says}. {claim.get('standing')}. {quotes}{thin}".rstrip()


def not_found_line(entry):
    """What the research looked for and did not find, as a line of the digest."""
    return f"Not found for the page {cell(entry.get('page'))}: {cell(entry.get('says'))}"


def research(story, page_lists):
    """The digest of every section's claims, a part for each section in the order of the page lists. A claim marked
    `thin` and ruled to be dropped is left out."""
    dropped = Rulings(story).thin_ruled("drop")
    out = [f"# Research for {story.name}", "", MADE.format(source="`.plan/research/<number>.yaml`"), ""]
    for pages in page_lists.lists:
        data, _ = Claims(story, pages.number).read()
        data = data if isinstance(data, dict) else {}
        out += [f"## {pages.number} {pages.name}", ""]
        out += [claim_line(c) for c in data.get("claims") or []
                if isinstance(c, dict) and not (c.get("thin") and c.get("id") in dropped)]
        out += [not_found_line(e) for e in data.get("not_found") or [] if isinstance(e, dict)]
        out.append("")
    return "\n".join(out)


def first(entry):
    """Where an entry is first named: its section and claim, or its section alone."""
    claim = entry.get("claim")
    return f"{claim.split('.')[0]} ({claim})" if claim else cell(entry.get("section"))


def forms(entry):
    """The forms a text writes for a person, the full form first, divided by semicolons as names-check reads them,
    each form of a time with its years in brackets, which names-check leaves out."""
    written = [cell(entry.get("name")), *(cell(a) for a in entry.get("also") or [])]
    written += timed(entry)
    return "; ".join(dict.fromkeys(name for name in written if name))


def timed(entry):
    """The forms of an entry for a time of the story, each with its years in brackets."""
    return [f"{cell(f.get('name'))} ({cell(f.get('years'))})" for f in entry.get("forms") or [] if isinstance(f, dict)]


def place_years(entry):
    """The years of a place, with the other forms a text writes and when: plan-check reads the Name cell as one
    place."""
    also = [cell(a) for a in entry.get("also") or []] + timed(entry)
    return "; ".join([cell(entry.get("years")), *(f"also {form}" for form in also)])


def check_line(check):
    """One check of the names as a line: its phrase, where a text may write it, and what the check says."""
    def forms_of(part):
        value = check.get(part)
        return ", ".join(f'"{cell(form)}"' for form in value) if isinstance(value, list) else ""

    where = f"only inside {forms_of('within')}" if "within" in check else \
        f"only on a page that also writes one of {forms_of('needs')}"
    return f'- "{cell(check.get("phrase"))}" {where}: {cell(check.get("say"))}'


TABLES = (
    ("people", "People", ("Who", "First named in", "Other forms in the sources"), forms,
     lambda e: (e.get("who"), first(e), ", ".join(e.get("other_forms") or []))),
    ("places", "Places", ("Years", "Today", "First named in", "Other forms in the sources"),
     lambda e: cell(e.get("name")),
     lambda e: (place_years(e), e.get("today"), first(e), ", ".join(e.get("other_forms") or []))),
    ("states", "States and peoples", ("Adjective", "Years", "First named in"), forms,
     lambda e: (e.get("adjective"), e.get("years"), first(e))),
)


def names(story):
    """The names of the story as tables, a table for people, places and states, then the rules, the works and
    the checks. The works and the checks are lists and no tables: names-check takes a table's rows for names,
    and reads the two from names.yaml."""
    data, _ = Names(story).read()
    data = data if isinstance(data, dict) else {}
    out = [f"# Names of {story.name}", "", MADE.format(source="`.plan/names.yaml`"), ""]
    for kind, heading, columns, name, values in TABLES:
        out += [f"## {heading}", "", "| Name | " + " | ".join(columns) + " |", "|---" * (len(columns) + 1) + "|"]
        for entry in data.get(kind) or []:
            if isinstance(entry, dict):
                out.append("| " + " | ".join([name(entry), *(cell(v) for v in values(entry))]) + " |")
        out.append("")
    out += ["## Rules", ""] + [f"- {cell(rule)}" for rule in data.get("rules") or []] + [""]
    works = [w for w in data.get("works") or [] if isinstance(w, dict)] if isinstance(data.get("works"), list) else []
    if works:
        out += ["## Works", "", "Each is written in italics.", ""]
        out += [f"- *{cell(w.get('name'))}*, first named in {first(w)}" for w in works] + [""]
    checks = [c for c in data.get("checks") or [] if isinstance(c, dict)] if isinstance(data.get("checks"), list) \
        else []
    if checks:
        out += ["## Checks", "", "The rules names-check reads in each text and in each marker's note.", ""]
        out += [check_line(c) for c in checks] + [""]
    return "\n".join(out)


def files(story, page_lists):
    """Each file as it should stand, by its path."""
    plan = story / ".plan"
    return {plan / "research.md": research(story, page_lists), plan / "names.md": names(story)}
