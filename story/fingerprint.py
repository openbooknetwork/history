"""Prints the fingerprint of a producer's work as it stands. From the repository's root:

    uv run python -m story.fingerprint <story> texts <section>
    uv run python -m story.fingerprint <story> maps <section>
    uv run python -m story.fingerprint <story> images <section>
    uv run python -m story.fingerprint <story> battle <section> <battle>
    uv run python -m story.fingerprint <story> zones
    uv run python -m story.fingerprint <story> entries
    uv run python -m story.fingerprint <story> entry-images
    uv run python -m story.fingerprint <story> people
    uv run python -m story.fingerprint <story> people-names
    uv run python -m story.fingerprint <story> person-entries
    uv run python -m story.fingerprint <story> person-images
    uv run python -m story.fingerprint <story> page-list <section>
    uv run python -m story.fingerprint <story> claims <section>
    uv run python -m story.fingerprint <story> plan <section>
    uv run python -m story.fingerprint <story> battle-plan <section> <battle>
    uv run python -m story.fingerprint <story> map-design
    uv run python -m story.fingerprint --collection <collection> events <part>
    uv run python -m story.fingerprint --collection <collection> stories
    uv run python -m story.fingerprint --collection <collection> draft <story>
    uv run python -m story.fingerprint --collection <collection> lists

A reviewer of the build or the glossary that changed the work adds `--since <fingerprint> --round <path>`: the
fingerprint its context gave for the producer's file, and the path its context gives under `write`. The command
then checks the change before it prints (story.selfcheck):

- It runs the names check and the linter on the files that differ between the two versions. Where they report, it
  prints their lines and "not checked", prints no `after`, and ends with status 1.
- It reads the marks of the texts among them (story.marks), and stops in the same way.
- Else it prints three lists: each sentence that differs, old and new; every earlier `did` of any reviewer for a
  page of those sentences; and the lines of the close-wording script for the new sentences of a text.
- Then the two lines the reviewer copies into that file: `after`, the fingerprint now, and `changes`, the types of
  the change between the two, computed from their snapshots (story.changes.recorded). A change of a text is named
  with the compartment of the reviewer whose folder `--round` is in: `story-fact` for the editor's.

The zones, and the work of a glossary (its entries and their images, and its people: the list, the names, the
entries and their images), have no section, so of their change the marks alone are checked. `--since` without
`--round` prints this text.

The kinds from `page-list` on are the work of `pre-plan`, `plan` and a collection, whose producers declare no type. Their reviewer
writes what the plain form prints as `after`, with no `changes` (agents/reviews.md). They take no `--since`: the
command says so and ends with status 1.
"""

import sys
from pathlib import Path

from . import changes, collection, marks, selfcheck
from .battleplan import BattlePlan
from .battles import BattlePages
from .claims import Claims
from .disk import CONTENT
from .fullplan import FullPlan
from .glossary import Entries, EntryImages, People, PeopleNames, PersonEntries, PersonImages
from .imagelist import SectionImages
from .mapdesign import MapDesign
from .maps import SectionMaps
from .pagelists import PageLists
from .reviews import digest, producer_key
from .texts import SectionTexts
from .zones import Zones

KINDS = {
    "texts": lambda story, pages, _: SectionTexts(story, pages),
    "maps": lambda story, pages, _: SectionMaps(story, pages),
    "images": lambda story, pages, _: SectionImages(story, pages),
    "battle": lambda story, pages, battle: BattlePages(story, pages, battle),
    "page-list": lambda story, pages, _: pages,
    "claims": lambda story, pages, _: Claims(story, pages.number),
    "plan": lambda story, pages, _: FullPlan(story, pages),
    "battle-plan": lambda story, pages, battle: BattlePlan(story, pages, battle),
}


def fingerprint(story_id, kind, section=None, battle=None):
    story = CONTENT / story_id
    if kind in WHOLE:
        return WHOLE[kind](story).fingerprint()
    return KINDS[kind](story, PageLists(story).of(section), battle).fingerprint()


# The kinds of work of the whole story, which have no section.
WHOLE = {"zones": Zones, "entries": Entries, "entry-images": EntryImages,
         "people": People, "people-names": PeopleNames, "person-entries": PersonEntries, "person-images": PersonImages,
         "map-design": MapDesign}
# The kinds of `pre-plan` and `plan`. Their producers declare no type, so their change has no lines to compute.
UNTYPED = {"page-list", "claims", "plan", "battle-plan", "map-design"}
NO_SINCE = ("{kind} takes no --since: its change is not checked here. Run the line without --since and --round, and "
            "write what it prints as `after`, with no `changes` (agents/reviews.md)")
# The producer of each kind, by its task's name.
PRODUCERS = {"texts": "write-texts", "maps": "draw-maps", "images": "find-images", "battle": "build-battle",
             "zones": "draw-zones", "entries": "write-entries", "entry-images": "find-entry-images",
             "people": "pick-people", "people-names": "name-people", "person-entries": "write-people",
             "person-images": "find-person-images"}


def of_collection(args):
    """The fingerprint of a collection's work, as its producer in `collection` or `briefs` gives it."""
    name, kind, *rest = args if len(args) > 1 else (None, None)
    if kind not in ("events", "stories", "draft", "lists") or len(rest) != (kind in ("events", "draft")):
        sys.exit(__doc__)
    plan = collection.Collection(collection.PLANS / name)
    known = {"events": plan.parts, "draft": plan.members}.get(kind)
    if not plan.folder.is_dir() or known is not None and rest[0] not in known:
        sys.exit(f"the collection {name} has no {kind} {' '.join(rest)}".rstrip())
    return digest(paths={"events": lambda: [plan.events_file(*rest)], "stories": lambda: [plan.stories_file],
                         "draft": lambda: [plan.draft_file(*rest), plan.cut_file(*rest)],
                         "lists": plan.lists}[kind]())


UNKNOWN = "  not known: a snapshot is missing"
NOT_CHECKED = "not checked: put these right and run again"


def since(before, after, declared, compartment=None):
    """The lines a reviewer copies for the change from one fingerprint to the other, of a producer that declares
    these types, named with the reviewer's compartment where the work is a text. The fingerprint now has its
    snapshot, as computing it saved one."""
    if before == after:
        return "no change: write neither `after` nor `changes`"
    kinds = changes.computed(before, after)
    types = changes.recorded(None if kinds is None else set(kinds), declared, compartment)
    return f'after: "{after}"\nchanges: [{", ".join(sorted(types))}]'


def parameters(kind, section=None, battle=None):
    """The parameters of the producer of a kind, which its identity key is made from."""
    return {**({"section": section} if kind not in WHOLE else {}), **({"battle": battle} if kind == "battle" else {})}


def checked(before, now, round_path, story_id, kind, section=None, battle=None):
    """What the command prints for a change, as lines, and whether the change is checked: the reports of the
    names check and the linter alone where there are some, else the three lists."""
    differing = selfcheck.differing(before, now)
    if kind not in WHOLE:
        # with no snapshot of the version before, every file of the work as it stands is checked
        files = differing if differing is not None else changes.load(now) or {}
        found = selfcheck.reports(story_id, section, [name for name in files if name != "part"])
        if found:
            return [*found, NOT_CHECKED], False
    # the marks of every kind, the glossary's too: a slip that passes here goes to the producer, and what the producer
    # mends asks every reviewer again
    found = marks.work_faults(changes.load(now) or {}, story_id, only=differing)
    if found:
        return [*(f"marks: {line}" for line in found), NOT_CHECKED], False
    lines = ["changed sentences, old then new:"]
    if differing is None:
        return [*lines, UNKNOWN, "earlier fixes of the changed pages:", UNKNOWN,
                "close wording of the new sentences:", UNKNOWN], True
    pairs = {name: selfcheck.sentences(old, new, name) for name, (old, new) in differing.items()}
    for name, found in pairs.items():
        lines.append(f"  {name}:")
        for old, new in found:
            lines += [f"    old: {old}" if old is not None else "    old: (none)",
                      f"    new: {new}" if new is not None else "    new: (none)"]
    pages = sorted({page for page in map(selfcheck.page_of, differing) if page})
    key = producer_key(PRODUCERS[kind], parameters(kind, section, battle))
    lines.append("earlier fixes of the changed pages:")
    earlier = selfcheck.earlier(Path(round_path).parent.parent, key, pages)
    lines += [f"  {e['reviewer']}, round {e['round']}, {e['page']}: {e['did']}" for e in earlier] or ["  (none)"]
    lines.append("close wording of the new sentences:")
    new = [new for name, found in pairs.items() if name.endswith(".md") for _, new in found if new]
    close = selfcheck.close(story_id, section, pages, new) if kind == "texts" else []
    lines += [f"  {line}" for line in close] or ["  (none)"]
    return lines, True


def option(args, name):
    """The value of an option and the arguments without it: None where it is not given, "" where it has no value."""
    if name not in args:
        return None, args
    at = args.index(name)
    return (args[at + 1] if at + 1 < len(args) else ""), args[:at] + args[at + 2:]


def main(args):
    if args[:1] == ["--collection"]:
        print(of_collection(args[1:]))
        return
    before, args = option(args, "--since")
    round_path, args = option(args, "--round")
    if before == "" or round_path == "" or (before is None) != (round_path is None):
        sys.exit(__doc__)
    if len(args) < 2 or args[1] not in {*KINDS, *WHOLE} or (args[1] not in WHOLE and len(args) < 3):
        sys.exit(__doc__)
    # a battle's plan with no battle would print the fingerprint of nothing, which a reviewer would write as `after`
    if args[1] == "battle-plan" and len(args) < 4:
        sys.exit(__doc__)
    if before and args[1] in UNTYPED:
        sys.exit(NO_SINCE.format(kind=args[1]))
    now = fingerprint(*args)
    if not before:
        print(now)
        return
    if before != now:
        lines, ok = checked(before, now, round_path, *args)
        print("\n".join(lines))
        if not ok:
            sys.exit(1)
    # the fixer's task is the name of its folder, the one above the round's, without its digest
    producer, fixer = PRODUCERS[args[1]], Path(round_path).parent.name.rsplit("-", 1)[0]
    print(since(before, now, changes.declared(producer, args[0]), changes.compartment(fixer, producer, args[0])))


if __name__ == "__main__":
    main(sys.argv[1:])
