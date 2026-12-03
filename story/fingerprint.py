"""Prints the fingerprint of a producer's work as it stands. From the repository's root:

    uv run python -m story.fingerprint <story> texts <section>
    uv run python -m story.fingerprint <story> maps <section>
    uv run python -m story.fingerprint <story> images <section>
    uv run python -m story.fingerprint <story> battle <section> <battle>
    uv run python -m story.fingerprint <story> zones

A reviewer that changed the work adds `--since <fingerprint>`, the fingerprint its context gave for the producer's
file, and gets the two lines it copies into that file: `after`, the fingerprint now, and `changes`, the types of the
change between the two, computed from their snapshots (story.changes.recorded).
"""

import sys

from . import changes
from .battles import BattlePages
from .disk import CONTENT
from .imagelist import SectionImages
from .maps import SectionMaps
from .pagelists import PageLists
from .texts import SectionTexts
from .zones import Zones

KINDS = {
    "texts": lambda story, pages, _: SectionTexts(story, pages),
    "maps": lambda story, pages, _: SectionMaps(story, pages),
    "images": lambda story, pages, _: SectionImages(story, pages),
    "battle": lambda story, pages, battle: BattlePages(story, pages, battle),
}


def fingerprint(story_id, kind, section=None, battle=None):
    story = CONTENT / story_id
    if kind == "zones":
        return Zones(story).fingerprint()
    return KINDS[kind](story, PageLists(story).of(section), battle).fingerprint()


# The producer of each kind, by its task's name.
PRODUCERS = {"texts": "write-texts", "maps": "draw-maps", "images": "find-images", "battle": "build-battle",
             "zones": "draw-zones"}


def since(before, after, declared):
    """The lines a reviewer copies for the change from one fingerprint to the other, of a producer that declares
    these types. The fingerprint now has its snapshot, as computing it saved one."""
    if before == after:
        return "no change: write neither `after` nor `changes`"
    kinds = changes.computed(before, after)
    types = changes.recorded(None if kinds is None else set(kinds), declared)
    return f'after: "{after}"\nchanges: [{", ".join(sorted(types))}]'


def main(args):
    before = None
    if "--since" in args:
        at = args.index("--since")
        before, args = (args[at + 1] if at + 1 < len(args) else None), args[:at] + args[at + 2:]
        if not before:
            sys.exit(__doc__)
    if len(args) < 2 or args[1] not in {*KINDS, "zones"} or (args[1] != "zones" and len(args) < 3):
        sys.exit(__doc__)
    now = fingerprint(*args)
    print(since(before, now, changes.DECLARED[PRODUCERS[args[1]]]) if before else now)


if __name__ == "__main__":
    main(sys.argv[1:])
