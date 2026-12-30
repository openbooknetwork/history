"""Writes a change the owner asks for into the last round of a review, as a failure, so that the producer is asked for
it and the reviewer reads it again. Run from the repo root of the checkout that holds the reviews:

    uv run python -m story.tools.owner_change <collection> stories "<what the owner wants>"
    uv run python -m story.tools.owner_change <collection> brief <story> "<what the owner wants>"
    uv run python -m story.tools.owner_change <collection> wish <story> "<what the owner wants>"

`stories` goes to the collection-planner, in the round of `review-stories`. `brief` goes to the story's brief-writer,
in the round of `review-collection`. `wish` is for the list of stories while `briefs` runs: the owner does not agree
what a correction made of the story. It writes a correction of the kind `wish` into the story's `corrections.yaml`,
which the collection-planner carries out, and the stop comes again. A choice that must last goes into `rules` of
`scope.yaml` too.

`stories` and `brief` are refused where the review has not passed the work as it is, since the producer is then at work
anyway, and where the round would be the reviewer's last: the producer would be blocked and not asked. A person then
removes the reviewer's folder of rounds, or raises `max_reviews` of the reviewer."""

import sys

import yaml
from winslow.review.files import ReviewLoader

from story import collection, rules
from story.disk import load
from story.reviews import producer_key
from story.tools import rule_declined
from story.tools.collection_reviews import LIMIT, folder, last, passed


class Refused(Exception):
    """A change the tool does not write. Its text says why."""


def wish(plan, member, says):
    """Adds the owner's wish to the corrections of a story."""
    file = plan.corrections_file(member)
    if not plan.agreed("stories"):
        raise Refused("the stories were never agreed: a change of them goes to the planner with `stories`")
    if rules.run("corrections", plan.folder, member=member).lines:
        raise Refused(f"{file} has faults that are put right first: run the launcher")
    entries = load(file).get("corrections") or []
    new = file.with_name(".corrections.new")
    new.parent.mkdir(parents=True, exist_ok=True)
    new.write_text(collection.dump({"corrections": [*entries, {"kind": "wish", "says": says.strip()}]}))
    new.replace(file)
    return f"written into {file}: run the launcher again"


def change(name, kind, says, member=None):
    if not (collection.PLANS / name).is_dir():
        raise Refused(f"no collection {name} in collections/.plan/")
    if not says.strip():
        raise Refused("the owner's words are blank")
    plan = collection.Collection(collection.PLANS / name)
    if kind != "stories" and member not in plan.members:
        raise Refused(f"no story {member} in stories.yaml")
    if kind == "wish":
        return wish(plan, member, says)
    if kind == "stories":
        place, producer, own, work = ("collection", "review-stories"), "write-stories", {}, ("stories",)
    else:
        place, producer, own = ("briefs", "review-collection"), "write-draft", {"member": member}
        work = ("draft", member)
    file = last(name, *place, producer, own)
    if not passed(file, name, *work):
        raise Refused(f"{place[1]} has not passed this work as it is: run the launcher first")
    rounds = folder(name, *place).files(producer_key(producer, own))
    used = sum(1 for one in rounds if one.failures or one.records_change)
    # the failure makes the last round count, and the producer needs one more to pass
    if used + (0 if file.records_change else 1) >= LIMIT:
        raise Refused(f"{place[1]} has used {used} of its {LIMIT} rounds on this work: a person removes the folder "
                      f"{file.path.parents[1]}, or raises `max_reviews` of the reviewer")
    data = yaml.load(file.path.read_text(encoding="utf-8"), Loader=ReviewLoader)
    data |= {"failures": [{"owner": "a change the owner asks for", "says": says.strip()}], "actioned": False}
    rule_declined.write(file.path, file.round, data)
    return f"written into {file.path}: run the launcher again"


def main(args):
    of = {"stories": 3, "brief": 4, "wish": 4}
    if len(args) < 2 or of.get(args[1]) != len(args):
        sys.exit(__doc__)
    try:
        print(change(args[0], args[1], args[-1], None if args[1] == "stories" else args[2]))
    except Refused as error:
        sys.exit(f"refused, and nothing is written:\n{error}")


if __name__ == "__main__":
    main(sys.argv[1:])
