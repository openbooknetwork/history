"""Writes what the review of a map design reads (the task `check-design`): each zone beside the claims it names,
and what every claim of the story says. Run from the repo root:

    uv run python -m story.tools.design_claims <story> [--out <folder>]

A design names some seventy claims of six hundred, and a claims file is mostly quotes: to hold a zone against its
claims from the files themselves, the reviewer would read every claims file whole. So the two sides are laid out
once, in two files of the folder `--out` names, or else `.cache/fact-checker/<story>/`:

- `zones.md`: the zones family by family, each family's in the order of the first day they stand from, as the
  stages of one side follow each other. Each zone has its `land`, `years`, `stands` and `basis`, the sections and
  pages that draw it, and each claim it names: its type, its standing, what it `says`, and the passage of the
  source round each of its quotes, found as story/validators/passages.py finds it. A claim that a second zone
  names is printed once, and named where it was printed.
- `claims.md`: every claim of the story, section by section: its id, type, standing and what it `says`. No claim
  is left out by its type or its words: which claim gives a place to a side is the reader's to judge.

It prints the two paths. Status 2 for a story that has no folder, no design that parses, or a claims file that
does not parse.
"""

import sys
from pathlib import Path

from story.brief import moment
from story.claims import FOLDERS
from story.disk import read_text_yaml
from story.mapdesign import MapDesign
from story.validators.common import say, story_dir
from story.validators.passages import line_at, place, tidy

USAGE = "usage: uv run python -m story.tools.design_claims <story> [--out <folder>], from the repo root"
# the characters of a source printed before a quote and after its start, as the passages of a section have them
BEFORE, AFTER = 270, 600
MADE = "Made by story/tools/design_claims.py. It is not edited: a zone is changed in map-design.yaml."


class Broken(Exception):
    """A file the review reads that cannot be laid out: said by name, never passed over."""


def every_claim(story):
    """The claims of each section that has a claims file, by section number, each claim as it parses."""
    found = {}
    for file in sorted((story / ".plan" / "research").glob("[0-9][0-9][0-9].yaml")):
        data, problem = read_text_yaml(file, copy=False)
        claims = data.get("claims") if isinstance(data, dict) else None
        if problem or not isinstance(claims, list):
            # an empty section would read as "no claim gives this place", which is the fault the review looks for
            raise Broken(f"{file} does not parse into a list of claims")
        found[file.stem] = [claim for claim in claims if isinstance(claim, dict)]
    return found


def passage(story, quote, texts):
    """The lines of one quote of a claim: the passage round it in its file, or that it is not placed."""
    name, words = quote.get("file"), quote.get("quote")
    if not (isinstance(name, str) and isinstance(words, str)):
        return ["A quote with no `file` or no `quote`.", ""]
    file = next((story / folder / name for folder in FOLDERS if (story / folder / name).is_file()), None)
    if file is None:
        return [f'Not placed: "{words[:80]}" in {name}, which is not fetched.', ""]
    if file not in texts:
        texts[file] = file.read_text(errors="replace")
    text = texts[file]
    at = place(text, words)
    if at < 0:
        return [f'Not placed: "{words[:80]}" in {name}.', ""]
    start, end = max(0, at - BEFORE), min(len(text), at + len(words) + AFTER)
    return [f"Passage, {name}, from line {line_at(text, start)}:", "", "```", tidy(text[start:end]), "```", ""]


def head(claim):
    return f"{claim.get('id')} ({claim.get('type')}, {claim.get('standing')})"


def spans(zone):
    """A zone's `stands` in a line, and the first day it stands from, for the order of a family's stages."""
    stands = [span for span in zone.get("stands") or [] if isinstance(span, dict)] \
        if isinstance(zone.get("stands"), list) else []
    line = "; ".join(f"from {span.get('from')}" + (f" to {span['to']}" if span.get("to") else " to the story's end")
                     for span in stands)
    return line, min((str(span.get("from")) for span in stands), key=lambda day: moment(day) or (), default="")


def zones_text(story, data, claims):
    """The text of `zones.md`."""
    by_id = {str(claim.get("id")): claim for found in claims.values() for claim in found}
    families = [family for family in data.get("families") or [] if isinstance(family, dict)]
    zones = [zone for zone in data.get("zones") or [] if isinstance(zone, dict)]
    by_zone = {zone.get("id"): zone for zone in zones}
    out, printed, texts = [f"The zones of {story.name} beside the claims they name. {MADE}", ""], {}, {}
    # a zone of a family the design does not list is still printed, under its own heading
    named = [family.get("id") for family in families]
    stray = list(dict.fromkeys(zone.get("family") for zone in zones if zone.get("family") not in named))
    for family in [*families, *({"id": name} for name in stray)]:
        out += [f"## Family `{family.get('id')}`: {family.get('state') or 'no family of the design'}", ""]
        own = [zone for zone in zones if zone.get("family") == family.get("id")]

        def first_day(zone):
            # a zone with `same_as` and no span of its own stands when the other does
            return spans(zone)[1] or spans(by_zone.get(zone.get("same_as")) or {})[1]

        # as dates and not as text: a year before our era, `-0334`, sorts after `-0323` as text
        for zone in sorted(own, key=lambda zone: moment(first_day(zone)) or ()):
            out += [f"### Zone `{zone.get('id')}`", ""]
            if zone.get("same_as"):
                out.append(f"- same_as: `{zone['same_as']}`, whose land it has")
            out += [f"- {part}: {zone[part]}" for part in ("land", "years") if zone.get(part)]
            out += [f"- stands: {spans(zone)[0]}"] if spans(zone)[0] else []
            out += [f"- basis: {zone['basis']}"] if zone.get("basis") else []
            out += [f"- reconstruction: {zone['reconstruction']}"] if "reconstruction" in zone else []
            out += [f"- sections: {', '.join(map(str, zone.get('sections') or []))}"]
            some = zone.get("pages") if isinstance(zone.get("pages"), dict) else {}
            out += [f"- pages, of the section {number} only: {', '.join(map(str, pages or []))}"
                    for number, pages in some.items()]
            ids = [str(ident) for ident in zone.get("claims") or []] if isinstance(zone.get("claims"), list) else []
            out += [f"- claims: {', '.join(ids) or 'none'}", ""]
            for ident in ids:
                claim = by_id.get(ident)
                if claim is None:
                    out += [f"#### {ident}", "", "No claim of the story has this id.", ""]
                elif ident in printed:
                    out += [f"#### {head(claim)}", "", f"Printed above, at the zone `{printed[ident]}`.", ""]
                else:
                    printed[ident] = zone.get("id")
                    out += [f"#### {head(claim)}", "", str(claim.get("says")), ""]
                    quotes = claim.get("quotes") if isinstance(claim.get("quotes"), list) else []
                    for quote in quotes:
                        out += passage(story, quote, texts) if isinstance(quote, dict) else []
    return "\n".join(out)


def claims_text(story, claims):
    """The text of `claims.md`."""
    out = [f"What every claim of {story.name} says, section by section: id, type, standing, then `says`. "
           "Made by story/tools/design_claims.py. It is not edited: a claim is changed in its claims file.", ""]
    for number, found in claims.items():
        out += [f"## {number}", "", *(f"- {head(claim)}: {claim.get('says')}" for claim in found), ""]
    return "\n".join(out)


def write(story, out):
    """Writes the two files for the story in the folder `story`, and gives their paths. None where the design is
    not there or does not parse into a mapping."""
    design = MapDesign(story)
    data, problem = design.read() if design.file.is_file() else (None, "not written")
    if problem or not isinstance(data, dict):
        return None
    if not isinstance(data.get("zones"), list):
        raise Broken(f"{design.file} has no list `zones`")
    claims = every_claim(story)
    out.mkdir(parents=True, exist_ok=True)
    files = {out / "zones.md": zones_text(story, data, claims), out / "claims.md": claims_text(story, claims)}
    for file, text in files.items():
        file.write_text(text)
    return list(files)


def main(argv):
    args = list(argv)
    out = None
    if "--out" in args:
        at = args.index("--out")
        if at + 1 >= len(args):
            say("err", USAGE)
            return 2
        out = Path(args[at + 1])
        del args[at:at + 2]
    if len(args) != 1:
        say("err", USAGE)
        return 2
    story = story_dir(args[0])
    if story is None:
        say("err", f"no story folder is named {args[0]}")
        return 2
    try:
        made = write(story, out or Path(".cache") / "fact-checker" / args[0])
    except Broken as broken:
        say("err", str(broken))
        return 2
    if made is None:
        say("err", f"{story}/.plan/map-design.yaml is not written, or does not parse")
        return 2
    say("out", "\n".join(str(file) for file in made))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
