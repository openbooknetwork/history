"""The events of a collection, a line for each: its id, name, place, days, kind and owner. A reader of the whole
collection finds an event here, and opens `events/<part>.yaml` for its proof. Run from the repo root:

    uv run python -m story.tools.events_index <collection> [<part>]

The owner is the story that owns the event in `stories.yaml`, `left out`, or `no owner`. An entry that is not in form
has no line, and the last lines name each list that is not whole. Status 2 for a collection or a part that is not
there."""

import sys

from story import collection


def lines(plan, parts):
    stories = plan.stories().value
    owners = {one.event: "left out" for one in stories.left_out} if stories else {}
    owners |= {owned.event: story.id for story in stories.stories for owned in story.owns} if stories else {}
    out, broken = [], []
    for part in parts:
        events = plan.events_of(part).value
        out.append(f"# {part}")
        for event in events.events if events else ():
            days = event.first if event.first == event.last else f"{event.first} to {event.last}"
            out.append(" | ".join(collection.one_line(one) for one in (
                event.id, event.name, event.place, days, event.kind, owners.get(event.id, "no owner"))))
        if events is None or not events.events.whole:
            broken.append(f"events/{part}.yaml is not written, or not whole: this list lacks some of its events")
    return [*out, *broken]


def main(args):
    if len(args) not in (1, 2):
        sys.exit(__doc__)
    folder = collection.PLANS / args[0]
    if not folder.is_dir():
        print(f"no collection {args[0]} in collections/.plan/", file=sys.stderr)
        return 2
    plan = collection.Collection(folder)
    if args[1:] and args[1] not in plan.parts:
        print(f"no part {args[1]} in scope.yaml: it has {', '.join(plan.parts)}", file=sys.stderr)
        return 2
    print("\n".join(lines(plan, args[1:] or plan.parts)))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
