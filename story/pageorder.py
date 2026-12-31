"""The order of the pages, held once for every workflow.

The build refuses a page that starts before the dated page ahead of it, and it counts phase pages. Each workflow holds
a file of its own to that rule long before there is a page to build, so that no order is agreed that no build takes.
`PageOrder` has the comparison. An adapter says how its file is read, in `steps`, and how a fault of it is worded, in
`line`. No adapter opens a file: the caller hands it what it parsed, and gives the fault its rule and its ask.

`key` has to order a `when` as kitap's build.mjs does (`whenEdge`, `whenKey`): tests/test_pageorder.py asks both.
"""

from dataclasses import dataclass

from story.brief import WHEN


def key(when):
    """A `when` as a number that sorts as the build sorts it: a part left out is the first, and the months of a year BC
    run forwards. None for no date, which the build passes over."""
    match = WHEN.fullmatch(str(when))
    if not match:
        return None
    sign, year, month, day = match.groups()
    return (-1 if sign else 1) * int(year) * 10000 + int(month or 1) * 100 + int(day or 1)


@dataclass(frozen=True)
class Step:
    """One page in the order, or one that will stand there. `battle` is set for a phase page alone."""

    name: str
    when: str
    section: str | None = None
    battle: str | None = None


def steps_back(steps, ahead=None):
    """Each dated step that is before the dated step ahead of it, with that step: (step, ahead)."""
    for step in steps:
        now = key(step.when)
        if now is None:
            continue
        if ahead is not None and now < key(ahead.when):
            yield step, ahead
        ahead = step


class PageOrder:
    def steps(self):
        """The pages in the order the build will meet them."""
        raise NotImplementedError

    def line(self, step, ahead):
        """What the file asks for, where `step` is before `ahead`."""
        raise NotImplementedError

    def back(self, section=None):
        """The steps back, or those of one section: the later step's section is the one that is told."""
        return [(step, ahead) for step, ahead in steps_back(self.steps()) if section in (None, step.section)]


class DraftOrder(PageOrder):
    """`draft.yaml` of a collection."""

    def __init__(self, draft):
        self.draft = draft

    def steps(self):
        for section in self.draft.sections:
            for place, page in enumerate(section.pages, 1):
                name = f"the page {place} of the section {section.number}"
                yield Step(name, page.when, section.number)
                for number, phase in enumerate(page.phases or (), 1):
                    yield Step(f"phase {number} on {name}", phase.first, section.number, page.battle)

    def line(self, step, ahead):
        return (f"draft.yaml: a day that is not before {ahead.when}, when {ahead.name} opens, and it has {step.when}, "
                f"for {step.name}")


class BriefOrder(PageOrder):
    """`brief.yaml`, which dates the two ends of a section and the pages of its battles, and no other page."""

    def __init__(self, brief):
        self.brief = brief

    def steps(self):
        for section in self.brief.sections:
            of = section.number
            last, battles = Step(f"the `last` of the section {of}", section.last, of), list(section.battles)
            yield Step(f"the `first` of the section {of}", section.first, of)
            for battle in battles:
                if battle.when is None:  # its phases have no page to follow
                    continue
                yield Step(f"the page of `{battle.id}`", battle.when, of)
                # the page that ends the section can be the last battle's own: its phase pages then come after `last`
                if battle is battles[-1] and battle.when == section.last:
                    yield last
                for number, day in enumerate(battle.phase_days or (), 1):
                    yield Step(f"phase {number} of `{battle.id}`", day, of, battle.id)
            if not (battles and battles[-1].when == section.last):
                yield last

    def line(self, step, ahead):
        return (f"brief.yaml: a day that is not before {ahead.when}, the day of {ahead.name}, and it has {step.when}, "
                f"for {step.name}")


class ListOrder(PageOrder):
    """The `pages.yaml` of sections in their order, as (number, pages as they parse): a page whose form does not stand
    has its place in the order all the same.

    With `days`, the days of the phase pages by battle, those stand after the battle's page, and a phase page that is
    written is passed over: it is the battle coordinator's, and nobody else can put it right. Without `days` the
    phase pages are the ones that are written, as the build will meet them."""

    def __init__(self, sections, days=None):
        self.sections, self.days = sections, days

    def steps(self):
        for number, pages in self.sections:
            for page in pages if isinstance(pages, list) else ():
                if not isinstance(page, dict):
                    continue
                battle = page.get("phase_of")
                if battle is not None and self.days is not None:
                    continue
                yield Step(f"`{page.get('id')}`", str(page.get("when")), number, battle)
                yield from self.planned(number, page)

    def planned(self, number, page):
        battles = page.get("battles")
        for battle in battles if self.days and isinstance(battles, list) else ():
            name = battle.get("id") if isinstance(battle, dict) else None
            for place, day in enumerate(self.days.get(name, ()) if isinstance(name, str) else (), 1):
                yield Step(f"phase {place} of `{name}`", day, number, name)

    def line(self, step, ahead):
        if step.battle and self.days is not None:
            return (f"pages.yaml: a `when` that is not after {step.when}, when {step.name} opens, and it has "
                    f"{ahead.when}, for the page {ahead.name}")
        return (f"pages.yaml: a `when` that is not before {ahead.when}, when {ahead.name} opens, and it has "
                f"{step.when}, for the page {step.name}")
