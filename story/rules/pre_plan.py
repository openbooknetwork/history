"""The validation of `pre-plan`: the page list of one section, against its slice of the brief and the lists of the
sections before it. Rule ids are those of the spec: P1 to P8. The plan's validation runs P1, P3 and
P5 to P8 again.

Every rule here reads the pages that are no phase pages: a phase page is its battle's, and the battle plan's
validation judges it (story/rules/plan.py).
"""

from story.brief import differ, earlier, moment
from story.forms.base import Fault
from story.forms.files import Files, ends_judged, lines
from story.forms.pages import PageList
from story.forms.sources import NONE
from story.rules import validation

PLAN = ("map", "text", "battles")


def pages_file(story, section):
    return Files(story).plan_file(section, "pages")


def page_list_form(files, section):
    return lines(files.own_pages(section))


def count_is_the_briefs(files, section):
    """P1: the pages without `phase_of` are the brief's `pages` less the section's `phase_pages`."""
    slice, pages = files.slice(section).value, files.own_pages(section).value
    if slice is None or pages is None or not pages.root.whole:
        return
    wanted, has = slice.pages - slice.phase_pages, len(pages.pages)
    if has != wanted:
        yield Fault(
            f"pages.yaml: {wanted} pages that are no phase pages, the brief's {slice.pages} less its "
            f"{slice.phase_pages} phase pages, and it has {has}",
            "P1",
        )


def no_plan_parts_yet(files, section):
    """P2: no page has `rests_on` or `phase_of` while the section has no map.yaml, text.yaml and battles.yaml."""
    if any(files.written(files.plan_file(section, name)) for name in PLAN):
        return
    data, _ = files.data(files.plan_file(section, "pages"))
    for page in data if isinstance(data, list) else ():
        for part in ("rests_on", "phase_of"):
            if isinstance(page, dict) and part in page:
                yield Fault(
                    f"pages.yaml: no `{part}` while the section has no map.yaml, text.yaml and battles.yaml, "
                    f"for the page `{page.get('id')}`",
                    "P2",
                )


def battles_are_the_briefs(files, section):
    """P3: the battles of the list are the battles of the slice, by id, each with the `phases` of the brief."""
    slice, pages = files.slice(section).value, files.own_pages(section).value
    if slice is None or pages is None:
        return
    brief, listed = {battle.id: battle for battle in slice.battles}, pages.battles
    written = [name for page in pages.pages for name in page.battles.written]
    for name, battle in brief.items():
        if name not in written and pages.root.whole:
            yield Fault(f"pages.yaml: a page with the brief's battle `{name}`", "P3", "overseer", f"P3 {name}")
        elif name in listed and listed[name].phases != battle.phases:
            yield Fault(
                f"pages.yaml: `phases: {str(battle.phases).lower()}`, as the brief has it, for the battle `{name}`",
                "P3",
                "overseer",
                f"P3 {name}",
            )
    for name in dict.fromkeys(written):
        if name not in brief and name not in slice.battles.written:
            yield Fault(
                f"pages.yaml: no battle `{name}`, which is no battle of the brief's section {slice.number}",
                "P3",
                "overseer",
                f"P3 {name}",
            )


def across_sections(files, section):
    """P5: the section does not start before the last page of the section ahead, and no page, marker or battle id
    of it stands in a section before it. The later section gets the line, and it names the other."""
    pages = files.own_pages(section).value
    if pages is None:
        return
    before = [(number, files.pages(number).value) for number in files.before(section)]
    before = [(number, found) for number, found in before if found is not None]
    ahead = next(((number, found.own) for number, found in reversed(before) if found.own), None)
    if ahead and pages.pages and earlier(moment(pages.pages[0].when), moment(ahead[1][-1].when)):
        first, last = pages.pages[0], ahead[1][-1]
        yield Fault(
            f"pages.yaml: a first page not before `{last.id}`, {last.when}, the last page of the section "
            f"{ahead[0]}, for the page `{first.id}`",
            "P5",
            "overseer",
            f"P5 {first.id}",
        )
    own = {
        "page": [page.id for page in pages.pages],
        "marker": [marker for page in pages.pages for marker in page.markers],
        "battle": [name for page in pages.pages for name in page.battles.written],
    }
    for number, found in before:
        theirs = {
            "page": {page.id for page in found.pages},
            "marker": {marker for page in found.pages for marker in page.markers},
            "battle": {name for page in found.pages for name in page.battles.written},
        }
        for kind, names in own.items():
            for name in dict.fromkeys(names):
                if name in theirs[kind]:
                    yield Fault(
                        f"pages.yaml: no {kind} id `{name}`, which the section {number} has too",
                        "P5",
                        "overseer",
                        f"P5 {name}",
                    )


def ends_are_the_briefs(files, section):
    """P6: the first and the last page have the slice's `first` and `last`, as far as both give the date."""
    slice, pages = files.slice(section).value, files.own_pages(section).value
    if slice is None or pages is None or not pages.pages or len(pages.root.written) != pages.root.count:
        return
    for key, page, written in (
        ("first", pages.pages[0], pages.root.written[0]),
        ("last", pages.pages[-1], pages.root.written[-1]),
    ):
        told = getattr(slice, key)
        if page.id == written and differ(told, page.when):  # an end page with a fault of its own is not judged
            yield Fault(
                f"pages.yaml: the brief's `{key}`, {told}, as the `when` of its {key} page, and `{page.id}` "
                f"has {page.when}",
                "P6",
                "overseer",
                f"P6 {key}",
            )


def ends_carry_the_named_battle(files, section):
    """P7: the first and the last page carry the battle the source map names for that end of `dates`, and carry
    no battle with phases that it does not name. The outline held the brief's `first` and `last` to the days of the
    page the source map described (O29, O31): on another page those days are held to the wrong event, and a false
    `none` let a lead page pass unjudged. A story of ENDS_UNNAMED is not judged."""
    slice, pages, sources = files.slice(section).value, files.own_pages(section).value, files.sources().value
    if slice is None or pages is None or not pages.pages or len(pages.root.written) != pages.root.count:
        return
    entry = (sources.dates or {}).get(section) if sources else None
    if entry is None or not ends_judged(files.story, sources):
        return
    phased = [battle.id for battle in slice.battles if battle.phases]
    for key, page, written in (
        ("first", pages.pages[0], pages.root.written[0]),
        ("last", pages.pages[-1], pages.root.written[-1]),
    ):
        named, carried = getattr(entry, key).battle, page.battles.written
        if named is None or page.id != written:  # O30 asks for the `battle`; an end page with a fault is not judged
            continue
        has = ", ".join(f"`{name}`" for name in carried) or "no battle"
        if named != NONE and named not in carried:
            yield Fault(
                f"pages.yaml: the battle `{named}` on its {key} page, which sources.yaml names for the brief's "
                f"`{key}`, and `{page.id}` has {has}",
                "P7",
                "overseer",
                f"P7 {key}",
            )
            continue
        for name in carried:
            if name in phased and name != named:
                yield Fault(
                    f"pages.yaml: no battle with phases on its {key} page but the one sources.yaml names for the "
                    f"brief's `{key}`, which is {named}, and `{page.id}` has `{name}`",
                    "P7",
                    "overseer",
                    f"P7 {key}",
                )


def phases_fit_between_the_pages(files, section):
    """P8: the phase pages of a battle stand straight after its page, so no page starts before the last of the brief's
    `phase_days` of a battle ahead of it, and the battle's own page not after the first. The build's order check
    counts phase pages, and this list has none."""
    pages = files.own_pages(section).value
    if pages is None:
        return
    before = [(files.slice(number).value, files.pages(number).value) for number in files.before(section)]
    latest = None
    for slice, listed in (*before, (files.slice(section).value, pages)):
        if slice is None or listed is None:
            continue
        days = {battle.id: battle.phase_days for battle in slice.battles if battle.phase_days}
        for page in listed.own:
            if listed is pages and latest and earlier(moment(page.when), moment(latest[0])):
                yield Fault(
                    f"pages.yaml: a `when` that is not before {latest[0]}, when the last phase of `{latest[1]}` "
                    f"opens, for the page `{page.id}`",
                    "P8",
                    "overseer",
                    f"P8 {page.id}",
                )
            for battle in page.battles:
                opens = days.get(battle.id) if battle.phases else None
                if not opens:
                    continue
                if listed is pages and earlier(moment(opens[0]), moment(page.when)):
                    yield Fault(
                        f"pages.yaml: a `when` that is not after {opens[0]}, when the first phase of `{battle.id}` "
                        f"opens, for the page `{page.id}`",
                        "P8",
                        "overseer",
                        f"P8 {page.id}",
                    )
                if latest is None or earlier(moment(latest[0]), moment(opens[-1])):
                    latest = opens[-1], battle.id


PAGE_RULES = (
    count_is_the_briefs,
    battles_are_the_briefs,
    across_sections,
    ends_are_the_briefs,
    ends_carry_the_named_battle,
    phases_fit_between_the_pages,
)

validation(
    "page-list",
    PageList,
    pages_file,
    page_list_form,
    (no_plan_parts_yet, *PAGE_RULES),
    per=("section",),
    says="the page list of the section {section}",
    unit="pages",
    needs=lambda files, section: [files.slice_file(section)],
)
