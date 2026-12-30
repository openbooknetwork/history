"""Writes the overseer's rulings on the failures a producer declined into the reviewer's file, the same way every
time, and a line for each into the story's `decisions.md`. Run from the repo root, with the rulings as YAML on stdin:

    uv run python -m story.tools.rule_declined <story> <file> [--again] <<'EOF'
    - index: 0
      ruling: drop          # drop, uphold or wait
      reason: "text.yaml gives the image to the card alone."
    - index: 1
      ruling: wait
      for: plan             # plan or person; with wait alone
      reason: "The plan names no stage for the page."
    EOF

For a collection, `--collection <collection> <file>` stands in the place of `<story> <file>`.

<file> is the reviewer's last file for the producer, as the task `rule-declined` gives it under `file`. `index` is
the place of a failure in the file's `failures` as it stands, from 0. One call rules on the whole file: it needs an
entry for every failure that has no ruling yet, because a drop moves the failures after it, and an index read before
the drop would name another failure after it.

- `drop`: the failure moves from `failures` to the list `ruled` of the file, with the ruling, its reason and the day.
- `uphold`: the failure stays, with `ruling: uphold` and the reason. The producer reads both with its own reply.
- `wait`: the failure stays, with `waits: plan` or `waits: person` and the reason, and nobody is asked.

The file's `actioned` stays true while a failure of it waits, so the producer is not asked for a part of its file.
Else it becomes false: Winslow then reads a file with no failure as passed, and a file with upheld failures as work
for the producer.

A failure to which its reviewer gave a key `reason` of its own is refused, since a ruling would write over it: it
holds its file as a wait does, for a person.

With `--again` an entry may name a failure that carries a ruling or a wait already, and the new ruling takes the
place of the old. That is how a wait ends, and how a person rules on a failure that was declined a second time.

It refuses, with status 1 and nothing written, a call that would leave the file in a state nobody chose: the lines
of `refusals` say which. It asks no Winslow server. The file is written anew beside the old one, read back as
Winslow reads it, and moved over the old one, so Winslow never reads half a file. The comments of the file are lost.
"""

import os
import sys
import textwrap
from datetime import date
from pathlib import Path

import yaml
from winslow.conf import settings
from winslow.exceptions import ReviewCycleError
from winslow.review import ReviewFile, ReviewFolder
from winslow.review.files import ROUND_NAME, ReviewLoader

from story import collection as plans
from story import disk
from story.declined import RULED, WAITS, clashes, ruled
from story.tools import sessions
from story.validators.common import story_dir

RULINGS = ("drop", "uphold", "wait")
# The characters of a failure's first value that a line of `decisions.md` names it by.
NAMED = 60
# The width the lines of `decisions.md` are wrapped at.
WIDTH = 120
SAID = {"drop": "dropped", "uphold": "upheld"}


class Refused(Exception):
    """A call the tool does not carry out. Its text says why."""


def place(story, file, collection=False):
    """The path of a review file with its reviewer, its producer and its round, read from the path alone. It
    refuses a path that is not a reviewer's last file for a producer, in a workflow of this story: Winslow reads
    the last file alone, and a ruling in any other would change nothing."""
    path, reviews = Path(file).resolve(), Path(settings.REVIEWS_DIR).resolve()
    parts = path.relative_to(reviews).parts if path.is_relative_to(reviews) else ()
    number = ROUND_NAME.fullmatch(parts[2]) if len(parts) == 4 else None
    if not (number and path.suffix == ".yaml" and path.is_file()):
        raise Refused(f"{file} is no file of a producer in a round of a reviewer under {reviews}")
    of_collection = parts[0].startswith(("collection-", "briefs-"))
    if sessions.story_of(parts[0]) != story or of_collection != collection:
        raise Refused(f"{file} is a review of {sessions.story_of(parts[0])}, not of {story}")
    last = ReviewFolder(path.parents[1]).last_round
    if int(number[1]) != last:
        raise Refused(f"{file} is of round {number[1]}, and the reviewer's last round is {last}: a ruling goes into "
                      "the last file")
    return path, parts[1], path.stem, last


def read(path, number):
    """The file's data with every key it holds, once Winslow's own reader takes the file."""
    try:
        ReviewFile.read(path, number)
    except ReviewCycleError as error:
        raise Refused(str(error)) from None
    return yaml.load(path.read_text(encoding="utf-8"), Loader=ReviewLoader)


def refusals(entries, failures, again):
    """Why the rulings cannot be applied to the failures, a line each: none where they can."""
    if not isinstance(entries, list) or not entries or not all(isinstance(entry, dict) for entry in entries):
        return [("the rulings on stdin are a list with one entry for each failure ruled on, each with `index`, "
                 "`ruling` and `reason`")]
    lines, seen = [], set()
    for entry in entries:
        index, ruling = entry.get("index"), entry.get("ruling")
        if type(index) is not int or not 0 <= index < len(failures):
            lines.append(f"index {index!r}: the file has {len(failures)} failures, counted from 0")
            continue
        if index in seen:
            lines.append(f"index {index} has two entries")
        seen.add(index)
        if ruling not in RULINGS:
            lines.append(f"index {index}: the ruling is {ruling!r}, and not one of {', '.join(RULINGS)}")
        if not disk.text(entry.get("reason")):
            lines.append(f"index {index}: no reason")
        if ruling == "wait" and entry.get("for") not in WAITS:
            lines.append(f"index {index}: a wait names what it waits for, `for: plan` or `for: person`")
        if ruling != "wait" and "for" in entry:
            lines.append(f"index {index}: `for` goes with `wait` alone")
        if ruled(failures[index]) and not again:
            lines.append(f"index {index} carries a ruling already: only a call with --again gives it another")
        if clashes(failures[index]):
            lines.append(f"index {index} holds a key `reason` of its reviewer's own, which a ruling would write "
                         "over: a person gives that key another name first")
    left = [at for at, failure in enumerate(failures)
            if not ruled(failure) and not clashes(failure) and at not in seen]
    if left:
        lines.append(f"no entry for {', '.join(map(str, left))}: one call rules on every failure that has no ruling")
    return lines


def standing(failure):
    """The ruling a failure carries, in the words of a line of `decisions.md`, or None."""
    if "waits" in failure:
        return f"waits for {WAITS.get(failure['waits'], failure['waits'])}"
    return SAID.get(failure.get("ruling"), failure.get("ruling")) if "ruling" in failure else None


def flat(text):
    """A text on one line: a reason given as a YAML block holds line breaks, and a line of `decisions.md` is one
    list item."""
    return " ".join(str(text).split())


def named(index, failure):
    """A failure as a line names it: by the first key its reviewer gave it, such as `page van`."""
    key = next(iter(failure), None)
    return f"failure {index}" if key in (None, "says", "reply", *RULED) else f"{key} {flat(failure[key])[:NAMED]}"


def applied(data, entries, today):
    """The file's data after the rulings, and for each ruling what a line says of it."""
    by = {entry["index"]: entry for entry in entries}
    kept, dropped, said = [], list(data.get("ruled") or []), []
    for index, failure in enumerate(data["failures"]):
        entry = by.get(index)
        if entry is None:
            kept.append(failure)
            continue
        plain = {key: value for key, value in failure.items() if key not in RULED}
        reason, before = entry["reason"].strip(), standing(failure)
        if entry["ruling"] == "drop":
            dropped.append({**plain, "ruling": "drop", "reason": reason, "date": today})
        elif entry["ruling"] == "uphold":
            kept.append({**plain, "ruling": "uphold", "reason": reason})
        else:
            kept.append({**plain, "waits": entry["for"], "reason": reason})
        now = SAID.get(entry["ruling"]) or f"waits for {WAITS[entry['for']]}"
        was = f" (before: {before}, \"{flat(failure.get('reason'))}\")" if before else ""
        said.append(f"{named(index, failure)}: {now}{was} — {flat(reason)}")
    # A producer is asked for its whole file or not at all: one failure that waits holds the file, and so does
    # one that no call can rule on.
    held = any("waits" in failure or clashes(failure) for failure in kept)
    after = {**data, "failures": kept, "actioned": held}
    return ({**after, "ruled": dropped} if dropped else after), said


def write(path, number, data):
    """Puts the data in the file's place with one rename. The new file's name starts with a dot and does not end
    in `.yaml`: Winslow reads every `*.yaml` of a round, a dot name too."""
    new = path.with_name(f".{path.stem}.ruled")
    try:
        new.write_text(yaml.safe_dump(data, sort_keys=False, allow_unicode=True), encoding="utf-8")
        ReviewFile.read(new, number)
        os.replace(new, path)
    except ReviewCycleError as error:
        raise Refused(f"the file with its rulings would not be read, so nothing is changed: {error}") from None
    finally:
        new.unlink(missing_ok=True)


def state(data):
    """What Winslow should now read of the pair, for whoever ruled."""
    if data["actioned"]:
        count = sum("waits" in failure or clashes(failure) for failure in data["failures"])
        return f"declined, as before: {count} of its failures wait, so the producer is not asked"
    if data["failures"]:
        return "fix: the producer is asked again, and reads each ruling with its failure"
    return "passed, or review where the reviewer's own change is still to be read"


def rule(story, file, rulings, again=False, today=None, collection=False):
    """Applies the rulings, a YAML text, to the review file, and returns the lines to print. It raises Refused
    before anything is written."""
    if collection:
        plan = plans.PLANS / story
        if not plan.is_dir():
            raise Refused(f"no collection {story} in collections/.plan/")
    else:
        folder = story_dir(story, disk.CONTENT)
        if folder is None or not (folder / ".plan").is_dir():
            raise Refused(f"no story {story} with a plan folder in content/")
        plan = folder / ".plan"
    decisions = plan / "decisions.md"
    path, reviewer, producer, number = place(story, file, collection)
    data = read(path, number)
    if data.get("actioned") is not True:
        raise Refused(f"{file} does not hold `actioned: true`: its producer declined nothing")
    try:
        entries = yaml.safe_load(rulings)
    except yaml.YAMLError as error:
        raise Refused(f"the rulings on stdin are no YAML: {' '.join(str(error).split())}") from None
    lines = refusals(entries, data["failures"], again)
    if lines:
        raise Refused("\n".join(lines))
    day = today or date.today().isoformat()
    after, said = applied(data, entries, day)
    write(path, number, after)
    # a file whose last line has no end would take the first ruling into that line
    held = decisions.read_text(encoding="utf-8") if decisions.is_file() else ""
    with decisions.open("a", encoding="utf-8") as record:
        record.write("\n" if held and not held.endswith("\n") else "")
        for line in said:
            # wrapped as the file's other lines are, and still one list item
            record.write(textwrap.fill(f"- {day} ruling on a declined failure: {reviewer} on {producer}, {line}",
                                       width=WIDTH, subsequent_indent="  ", break_long_words=False,
                                       break_on_hyphens=False) + "\n")
    return [*(f"{reviewer} on {producer}, {line}" for line in said), f"the pair should now read {state(after)}"]


def main(args):
    again = "--again" in args
    collection = "--collection" in args
    rest = [arg for arg in args if arg not in ("--again", "--collection")]
    if len(rest) != 2 or rest[0].startswith("-"):
        sys.exit(__doc__)
    try:
        print("\n".join(rule(*rest, sys.stdin.read(), again, collection=collection)))
    except Refused as error:
        sys.exit(f"refused, and nothing is written:\n{error}")


if __name__ == "__main__":
    main(sys.argv[1:])
