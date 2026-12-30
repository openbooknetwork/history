"""Shows the picked terms of a story's glossary and records that they are agreed, in `.plan/glossary/agreed.yaml`. No
entry is written before that (story.glossary.Agreement). For the overseer alone, as `/build-glossary` says. Run from
the repo root:

    uv run python -m story.tools.agree_terms <story>                                    # the list, and its digest
    uv run python -m story.tools.agree_terms <story> --agree <digest> --by owner        # the owner agreed that list
    uv run python -m story.tools.agree_terms <story> --agree <digest> --by overseer     # the owner is away
    uv run python -m story.tools.agree_terms <story> --strike <id>                      # takes a term out

The digest is of the whole text of the list, so an agreement holds for the list that was shown and for no other. A term
that was agreed before with the same meaning keeps who agreed it and when, but the owner's agreement takes the place
of the overseer's. A struck term leaves both files, so one that
the picker brings back is asked about again. It refuses, with status 1 and nothing written, a digest that is not the
list's now, a list that is not whole, and a strike of a term whose entry is written and bound."""

import argparse
import hashlib
import os
import sys
from datetime import date

import yaml
from sozluk.disk import read_yaml

from story import disk
from story.glossary import Agreement, one_line
from story.validators.common import story_dir

BY = ("owner", "overseer")
COLUMNS = ("id", "title", "what", "page", "word", "entry")


class Refused(Exception):
    """A call the tool does not carry out. Its text says why."""


def agreement(story):
    folder = story_dir(story, disk.CONTENT)
    if folder is None:
        raise Refused(f"no story {story} in content/")
    found = Agreement(folder)
    if not found.terms.file.is_file():
        raise Refused(f"{story} has no list of terms: {found.terms.file} is not written")
    return found


def digest(found):
    return hashlib.sha256(found.terms.file.read_bytes()).hexdigest()[:12]


def whole(found):
    lacks = found.terms.lacks()
    if lacks:
        raise Refused("\n".join(["the list is not whole:", *lacks]))


def same(found, shown):
    """Refuses a list that is no longer the one with this digest. The digest of the list as it is now is not said:
    whoever read it here could agree a list that nobody was shown."""
    if digest(found) != shown:
        raise Refused("the list is not the one with this digest: it changed since. Show it again")


def write(file, data):
    """Puts the data in the file's place with one rename, so a check of Winslow never reads half a file."""
    new = file.with_name(f".{file.name}.new")
    try:
        new.write_text(yaml.safe_dump(data, sort_keys=False, allow_unicode=True, width=120), encoding="utf-8")
        os.replace(new, file)
    finally:
        new.unlink(missing_ok=True)


def show(story):
    """The list as a table, what waits, and the digest an agreement names."""
    found = agreement(story)
    shown = digest(found)
    whole(found)
    held, done, waiting = found.read(), found.done(), found.waiting()
    lines = [f"| {' | '.join((*COLUMNS, 'state'))} |", "|---" * (len(COLUMNS) + 1) + "|"]
    for term in found.terms.read():
        id = str(term["id"])
        state = ("waits" if id in waiting else f"agreed by {held[id].get('by')}" if found.agreed(term, held)
                 else "done" if id in done else "")
        cells = [one_line(term[column]).replace("|", "\\|") for column in COLUMNS]
        lines.append(f"| {' | '.join((*cells, state))} |")
    return [*lines, "", f"{len(waiting)} of {len(found.terms.read())} terms wait for an agreement", f"digest: {shown}"]


def agree(story, shown, by, today=None):
    """Records the agreement of every term of the list that was shown."""
    found = agreement(story)
    same(found, shown)
    whole(found)
    held, day = found.read(), today or date.today().isoformat()
    terms = found.terms.read()
    kept = [str(term["id"]) for term in terms if found.agreed(term, held)
            and (by != "owner" or held[str(term["id"])].get("by") == "owner")]
    # once more: the list was read after the first look, and an agent may have written it meanwhile
    same(found, shown)
    write(found.file, {str(term["id"]): held[str(term["id"])] if str(term["id"]) in kept else
                       {"what": one_line(term["what"]), "by": by, "date": day} for term in terms})
    return [f"{len(terms) - len(kept)} terms agreed by {by}, {len(kept)} agreed before"]


def strike(story, id):
    """Takes a term out of the list and out of the agreement."""
    found = agreement(story)
    before = digest(found)
    data, problem = read_yaml(found.terms.file)
    if problem or not isinstance(data, list):
        raise Refused(f"the list does not parse as a list{f': {problem}' if problem else ''}")
    if id not in found.terms.ids():
        raise Refused(f"the list has no term {id}")
    if found.terms.ids().count(id) > 1:
        raise Refused(f"the list has the term {id} more than once: take out the wrong one by hand")
    if id in found.done():
        raise Refused(f"the term {id} is done: its entry is written and its word is bound")
    held = found.read()
    same(found, before)
    # the agreement first: a call that ends between the two leaves a term that waits, and never one agreed unseen
    if held.pop(id, None) is not None:
        write(found.file, held)
    write(found.terms.file, [term for term in data if not (isinstance(term, dict) and str(term.get("id")) == id)])
    return [f"{id} is struck: show the list again for its new digest"]


def main(args):
    parser = argparse.ArgumentParser(prog="story.tools.agree_terms", description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("story")
    does = parser.add_mutually_exclusive_group()
    does.add_argument("--agree", metavar="DIGEST")
    does.add_argument("--strike", metavar="ID")
    parser.add_argument("--by", choices=BY)
    given = parser.parse_args(args)
    if (given.agree is None) != (given.by is None):
        parser.error("--agree and --by go together")
    try:
        lines = (agree(given.story, given.agree, given.by) if given.agree is not None
                 else strike(given.story, given.strike) if given.strike is not None else show(given.story))
    except Refused as error:
        sys.exit(f"refused, and nothing is written:\n{error}")
    print("\n".join(lines))


if __name__ == "__main__":
    main(sys.argv[1:])
