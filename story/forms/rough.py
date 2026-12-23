"""The form of `.plan/rough-zones.yaml`, the zone planner's file, and the code that closes its lines into rings.

    lines:
      serbia-bulgaria:                 # each border once
        basis: "The border of 1913."
        sure: fair                     # sure, fair or guess
        points: [[22.67, 44.21], [22.55, 44.07], [22.93, 41.34]]
    zones:
      serbia-1914:
        design: "5c1f0a9e"             # the digest of the zone in the map design it was drawn from
        parts:
          - [sava-drina, danube-east, serbia-bulgaria]
        over: [austria-hungary-1914]   # a zone it lies inside, or on top of

A zone is no list of points: two neighbours that name one line cannot overlap, and a part is a set of lines that
is joined by end points alone, so no order and no direction of a line can be wrong. Nothing is written back: the
rings are made at each read, so the file an agent wrote is the only one there is.
"""

import hashlib
import json
import math
from typing import Annotated, ClassVar

import numpy as np
from pydantic import Field

from story.forms.base import Fault, Form, Keyed, Num, Slug, Text, one_of

FILE = "rough-zones.yaml"
# Each drawing of the South story cut to 16 points gave every true line of the rule and no false one, and 8 points
# gave a false one (the spec's test 4).
FLOOR = 16
NEAR = 0.3  # degrees

Point = Annotated[list[Num], Field(min_length=2, max_length=2)]


class Line(Form):
    entry: ClassVar[str] = "the line `{}`"
    rule_of: ClassVar[dict] = {"points": "M8"}

    basis: Text
    sure: one_of("sure", "fair", "guess")
    points: Annotated[list[Point], Field(min_length=2)]


class Entry(Form):
    entry: ClassVar[str] = "the zone `{}`"

    # not held by the form: M6 gives the digest it should be, which a line of the form could not
    design: Text | None = None
    parts: Annotated[list[Annotated[list[Text], Field(min_length=1)]], Field(min_length=1)]
    over: list[Slug] | None = None


class Rough(Form):
    lines: Keyed[Line]
    zones: Keyed[Entry]


def digest(zone):
    """What stands for a zone of the map design as the planner read it. Its `sections`, `pages` and colours are
    left out: a change of them moves no border, and must start no drawing."""
    told = [zone.land, [[span.start, span.to] for span in zone.stands or ()], zone.basis, list(zone.claims or ())]
    return hashlib.blake2b(json.dumps(told, ensure_ascii=False).encode(), digest_size=4).hexdigest()


def shown(point):
    return f"[{point[0]!r}, {point[1]!r}]"


def crossing(ring):
    here = np.array(ring, dtype=float)
    there = np.roll(here, -1, axis=0)

    def side(a, b, c):
        return (b[:, None, 0] - a[:, None, 0]) * (c[None, :, 1] - a[:, None, 1]) - (b[:, None, 1] - a[:, None, 1]) * (
            c[None, :, 0] - a[:, None, 0]
        )

    one = side(here, there, here) * side(here, there, there)
    cross = (one < 0) & (one.T < 0)
    found = np.argwhere(np.triu(cross, 2))
    return (int(found[0][0]), int(found[0][1])) if len(found) else None


def area(ring):
    return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(ring, ring[1:] + ring[:1])) / 2


def loose_ends(names, lines, ends):
    """Each phrase names one step, so that an agent clears a line of the check in one change of the file."""
    single = {point: got[0] for point, got in ends.items() if len(got) == 1}
    said, paired = [], set()
    for point, got in ends.items():
        if len(got) > 2:
            said.append(
                f"two lines that end at {shown(point)}, and {len(got)} do, {', '.join(f'`{n}`' for n in sorted(got))}: "
                "take out the one that is no edge of this part,"
            )
    for point, name in single.items():
        if point in paired:
            continue
        inner = [other for other, points in lines.items() if point in points[1:-1]]
        inner = [other for other in inner if other in names] or inner
        others = [(math.dist(point, other), other) for other in single if other != point]
        gap, near = min(others) if others else (math.inf, None)
        if inner:
            said.append(
                f"`{inner[0]}` split into two lines at {shown(point)}, where `{name}` ends: a line is used whole, "
                "and the part takes the half it needs,"
            )
        elif gap < NEAR and single[near] == name:
            paired.add(near)
            said.append(
                f"the last point of `{name}` as its first, in the same two numbers: it begins at {shown(point)} and "
                f"ends at {shown(near)}, {gap:.2f} degree apart,"
            )
        elif gap < NEAR:
            paired.add(near)
            said.append(
                f"the same two numbers in both lines: `{name}` ends at {shown(point)} and `{single[near]}` at "
                f"{shown(near)}, {gap:.2f} degree apart,"
            )
        else:
            said.append(f"a line that ends at {shown(point)}, where `{name}` ends and no other line of the part does,")
    return said


def close_part(names, lines, written):
    """(ring, phrases). A part that names a line whose own form has a fault gives neither: the line's form has
    said it."""
    said = [f"a line of `lines`, in place of `{name}`," for name in dict.fromkeys(names) if name not in written]
    said += [
        f"`{name}` once, and it is there {names.count(name)} times,"
        for name in dict.fromkeys(names)
        if names.count(name) > 1
    ]
    if said or any(name not in lines for name in names):
        return None, said
    ends = {}
    for name in names:
        for point in (lines[name][0], lines[name][-1]):
            ends.setdefault(point, []).append(name)
    said = loose_ends(names, lines, ends)
    if said:
        return None, said
    left, ring = list(names[1:]), list(lines[names[0]])
    while left and ring[0] != ring[-1]:
        name = next(name for name in left if ring[-1] in (lines[name][0], lines[name][-1]))
        left.remove(name)
        ring += (lines[name] if lines[name][0] == ring[-1] else lines[name][::-1])[1:]
    if left:
        apart = ", ".join(f"`{name}`" for name in sorted(left))
        return None, [f"one loop, and its lines make two: a part of their own for {apart},"]
    ring = ring[:-1]
    if len(ring) < 3:
        return None, [f"three points or more, and it has {len(ring)},"]
    twice = sorted(point for point in set(ring) if ring.count(point) > 1)
    if twice:
        return None, [f"each point once, and {shown(twice[0])} is there twice: the outline touches itself,"]
    cross = crossing(ring)
    if cross:
        a, b, c, d = (shown(ring[at % len(ring)]) for at in (cross[0], cross[0] + 1, cross[1], cross[1] + 1))
        return None, [f"an outline that does not cross itself: move a point of {a} to {b}, which crosses {c} to {d},"]
    # one ring whatever the order of the lines and the direction of each: turned one way, from its lowest point
    ring = ring if area(ring) > 0 else ring[::-1]
    low = ring.index(min(ring, key=lambda point: (point[1], point[0])))
    return ring[low:] + ring[:low], []


def closed(rough, extent=None):
    """(rings by zone id, the lines of M8). A zone with a part that does not close has no rings: half a shape
    would hide land from M7, or ask for land the zone does not hold."""
    lines = {name: [(float(x), float(y)) for x, y in line.points] for name, line in rough.lines.items()}
    rings, faults = {}, []
    west, south, east, north = extent or (-math.inf, -math.inf, math.inf, math.inf)
    for name, points in lines.items():
        off = [point for point in points if not (west <= point[0] <= east and south <= point[1] <= north)]
        if off:
            faults.append(
                Fault(
                    f"{FILE}: each point as [lng, lat] inside the `extent` of the map design, {list(extent)}, and it "
                    f"has {shown(off[0])}: a point beyond the map goes on the map's edge, for the line `{name}`",
                    "M8",
                )
            )
    for zone, entry in rough.zones.items():
        found = []
        for place, names in enumerate(entry.parts, 1):
            ring, said = close_part(list(names), lines, rough.lines.written)
            faults += [Fault(f"{FILE}: {phrase} for the part {place} of the zone `{zone}`", "M8") for phrase in said]
            found.append(ring)
        if all(found):
            rings[zone] = found
            most = max(len(ring) for ring in found)
            if most < FLOOR:
                faults.append(
                    Fault(
                        f"{FILE}: {FLOOR} points or more in its largest part, and it has {most}: {FLOOR - most} more "
                        f"where its border turns, for the zone `{zone}`",
                        "M8",
                    )
                )
    return rings, faults
