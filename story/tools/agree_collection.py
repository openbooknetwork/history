"""Writes what the owner agreed of a collection into its `agreed.yaml`. Run from the repo root of the checkout that
holds the plan and its reviews:

    uv run python -m story.tools.agree_collection <collection> --stories [--in-briefs] --by <owner|overseer>
    uv run python -m story.tools.agree_collection <collection> --briefs [--except <story> ...] --by <owner|overseer>

`--stories` agrees every story of `stories.yaml` and every event it leaves out, as `plan.md` shows them. It refuses
where the lists do not stand, where `plan.md` is not made of them, or where the historian has not passed them. With
`--in-briefs`, for a list that changed while briefs are written, the historian is not asked: the collection-reader
reviews that change. It is refused before a first agreement.

`--briefs` agrees every brief but those named after `--except`. It refuses a brief that is not made of its draft, or
whose draft does not stand on the lists as they are, or whose two reviews have not passed it. It refuses all where the
collection-reader has not passed the lists.

`--by` says who agreed. An agent writes `owner` only on the owner's own word. Nothing is written where one thing is
refused."""

import argparse
import sys
from datetime import date

from story import collection, rules
from story.disk import load
from story.tools.collection_reviews import last, passed


class Refused(Exception):
    """An agreement the tool does not write. Its text says why."""


def of_stories(plan, in_briefs):
    lines = [line for name in ("scope", "events", "stories") for found in rules.each(name, plan.folder)
             for line in (found.lines or ([f"{found.unwritten} is not written"] if found.unwritten else []))]
    if lines:
        raise Refused("the lists do not stand:\n" + "\n".join(lines[:20]))
    if plan.files.text(plan.plan_file) != plan.plan():
        raise Refused("plan.md is not made of the lists as they are: run the launcher first, and show the owner that "
                      "page")
    if in_briefs:
        if not plan.agreed("stories"):
            raise Refused("--in-briefs is for a list that was agreed before: this one was not")
    else:
        for reviewer in ("review-part", "review-events"):
            left = [part for part in plan.parts if not passed(
                last(plan.id, "collection", reviewer, "write-events", {"part": part},
                     {"part": part} if reviewer == "review-part" else None), plan.id, "events", part)]
            if left:
                raise Refused(f"{reviewer} has not passed the events of {', '.join(left)} as they are")
        if not passed(last(plan.id, "collection", "review-stories", "write-stories"), plan.id, "stories"):
            raise Refused("review-stories has not passed the stories as they are")
    return {"stories": {name: plan.story_digest(name) for name in plan.members}, "left_out": plan.left_digests()}


def unsettled(plan, name):
    """Why the draft does not stand on the lists as they are, a line each: `hand_over` asks the same."""
    if not plan.cut_current(name):
        return ["its events.yaml is not cut from the lists as they are"]
    return rules.run("draft", plan.folder, member=name).lines


def of_briefs(plan, held):
    unknown = [name for name in held if name not in plan.members]
    if unknown:
        raise Refused(f"no story {', '.join(unknown)} in stories.yaml")
    found, lines = {}, []
    if not passed(last(plan.id, "briefs", "review-collection", "settle-corrections"), plan.id, "lists"):
        lines.append("review-collection has not passed the lists as they are")
    for name in plan.members:
        if name in held:
            continue
        own = {"member": name}
        if not plan.brief_current(name):
            lines.append(f"{name}: the brief is not made of the draft as it is")
        lines += [f"{name}: {line}" for line in unsettled(plan, name)]
        for reviewer, of in (("review-draft", own), ("review-collection", None)):
            if not passed(last(plan.id, "briefs", reviewer, "write-draft", own, of), plan.id, "draft", name):
                lines.append(f"{name}: {reviewer} has not passed the draft as it is")
        found[name] = plan.brief_digest(name)
    if lines:
        raise Refused("\n".join(lines))
    return {"briefs": found}


def agree(name, kind, by, in_briefs=False, held=(), today=None):
    """Writes the agreement and returns the lines to print. It raises Refused before anything is written."""
    folder = collection.PLANS / name
    if not folder.is_dir():
        raise Refused(f"no collection {name} in collections/.plan/")
    plan = collection.Collection(folder)
    found = of_stories(plan, in_briefs) if kind == "stories" else of_briefs(plan, held)
    data, said = load(plan.agreed_file), []
    for key, digests in found.items():
        entries = data.get(key) if isinstance(data.get(key), dict) else {}
        # a story or an event that is there no more leaves the file: brought back, it is agreed anew
        kept = {one: entry for one, entry in entries.items() if key == "briefs" and one in plan.members}
        for one, digest in digests.items():
            old = entries.get(one)
            if isinstance(old, dict) and old.get("digest") == digest:
                kept[one] = old
                continue
            kept[one] = {"digest": digest, "by": by, "date": today or date.today().isoformat()}
            said.append(f"agreed, {key.replace('_', ' ')}: {one}")
        data[key] = kept
    new = plan.agreed_file.with_name(".agreed.new")
    new.write_text("# Written by story.tools.agree_collection, and by nothing else.\n" + collection.dump(data))
    new.replace(plan.agreed_file)
    return said or ["nothing new to agree"]


def main(args):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("collection")
    kind = parser.add_mutually_exclusive_group(required=True)
    kind.add_argument("--stories", action="store_true")
    kind.add_argument("--briefs", action="store_true")
    parser.add_argument("--in-briefs", action="store_true")
    parser.add_argument("--except", dest="held", nargs="+", default=[], metavar="STORY")
    parser.add_argument("--by", required=True, choices=["owner", "overseer"])
    given = parser.parse_args(args)
    if given.stories and given.held or given.briefs and given.in_briefs:
        parser.error("--except goes with --briefs, and --in-briefs with --stories")
    try:
        print("\n".join(agree(given.collection, "stories" if given.stories else "briefs", given.by, given.in_briefs,
                              given.held)))
    except Refused as error:
        sys.exit(f"refused, and nothing is written:\n{error}")


if __name__ == "__main__":
    main(sys.argv[1:])
