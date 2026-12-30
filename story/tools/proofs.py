"""Prints the proofs of a part of a collection, or of the draft of one of its stories, each quote with the text around
it in its file, for the agent that reviews them. Run from the repo root:

    uv run python -m story.tools.proofs <collection> <part|story> [--from <event|page>]

For a part: each event with what it `says`, and its proofs and figures. For a story: each page of its draft, such as
`010.3`, with what it `tells`, its phases and its proof where it has one.

A quote stands between `>>>` and `<<<`, in the text as the rules read it, in lower case and without
markup. A line that starts with `!!` names what is odd in the quote above it: it is no fault yet, and a quote with no
such line may still be about another thing. Of a quote that stands more than once, the first place is shown.

It prints as much as one answer holds, and ends with the line that goes on."""

import argparse
import re
import sys

from story import collection
from story.rules import collection as rules

MOST = 28_000  # an agent sees a short preview alone of an answer over 30,000 characters
# The words of a claim that needs a line of a file of its own.
CLAIM = re.compile(r"\b(first|only|last|largest|biggest|greatest|heaviest|worst|deadliest|never)\b", re.IGNORECASE)


def claims(text):
    said = list(dict.fromkeys(one.lower() for one in CLAIM.findall(text)))
    return [f"    !! claims to find in a file: {', '.join(said)}"] if said else []


def shown(plan, of, one, **more):
    """A quote with the text around it, and what is odd in it."""
    out = [f"  {of}: {one.file}"]
    text = rules.body(plan, one.file)
    found = rules.spots(text, one.quote) if text is not None else []
    if found:
        before, quote, after = rules.around(text, found[0])
        out.append(f"    … {before}>>>{quote}<<<{after} …")
    else:
        out.append(f"    {one.quote}")
    said = rules.marks(plan, one.file, one.quote, **more)
    return out + ([f"    !! {'; '.join(said)}"] if said else [])


def of_part(plan, part):
    """Each event of a part as (id, its text)."""
    events = plan.events_of(part).value
    for event in events.events if events else ():
        out = [f"## {event.id}: {event.name}, {event.place}, {event.first} to {event.last}", f"  says: {event.says}"]
        out += claims(event.says)
        out += [f"  disputed: {event.disputed}"] if event.disputed else []
        for one in event.proof:
            out += shown(plan, f"{one.gives} {one.when}", one, when=one.when, event=event)
        for one in event.figures:
            out += shown(plan, f"{one.what}: {one.value}", one, event=event, value=one.value)
        yield event.id, "\n".join(out)


def of_draft(plan, member):
    """Each page of a draft, as (its place, its text)."""
    draft, events = plan.draft(member).value, plan.events() or {}
    for section in draft.sections if draft else ():
        for place, page in enumerate(section.pages, 1):
            out = [f"## {section.number}.{place}: opens {page.opens}, {page.when}", f"  tells: {page.tells}"]
            out += claims(page.tells)
            for number, phase in enumerate(page.phases or (), 1):
                out += [f"  phase {number}, {phase.first} to {phase.last}: {phase.tells}", *claims(phase.tells)]
            if page.proof:
                out += shown(plan, f"proof {page.when}", page.proof, when=page.when, event=events.get(page.opens))
            else:
                event = events.get(page.opens)
                out.append(f"  no proof of its own: {page.opens} begins on {event.first if event else 'no known day'}")
            yield f"{section.number}.{place}", "\n".join(out)


def report(plan, name, start=None):
    if name not in plan.parts and name not in plan.members:
        raise SystemExit(f"{plan.id} has no part and no story `{name}`")
    entries = list((of_part if name in plan.parts else of_draft)(plan, name))
    names = [one for one, _ in entries]
    if start and start not in names:
        raise SystemExit(f"`{name}` has no entry `{start}`")
    at = names.index(start) if start else 0
    out, size = [], 0
    for number, (one, text) in enumerate(entries[at:], at):
        if out and size + len(text) > MOST:
            out.append(f"{number} of {len(entries)} so far. Go on with --from {one}")
            break
        out.append(text)
        size += len(text) + 2
    else:
        out.append(f"All {len(entries)} entries of `{name}` are shown to the last.")
    return "\n\n".join(out)


def main():
    parser = argparse.ArgumentParser(prog="python -m story.tools.proofs", description=__doc__.split("\n\n")[0])
    parser.add_argument("collection")
    parser.add_argument("name", metavar="part|story")
    parser.add_argument("--from", dest="start", metavar="event|page")
    args = parser.parse_args()
    print(report(collection.Collection(collection.PLANS / args.collection), args.name, args.start))


if __name__ == "__main__":
    sys.exit(main())
