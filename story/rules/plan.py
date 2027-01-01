"""The validations of `plan`: the claims of a section, the names, the map design, the rough zones, the plan of a
section and the plan of a battle. Rule ids are those of the spec: L, N, M, S, B and H.

The plan of a section and the plan of a battle give lines on different things, so that two agents are never asked
for one entry. The section's validation reads the pages that are no phase pages, the three files beside them and
the cards of the battles with a card alone. A battle's validation reads its own file, its phase pages and its card.

The count of a whole section, the spec's B6, is no line of its own: the section's pages that are no phase pages are
held by P1, a battle's phases by B4, and its phase pages are its phases (story/battleplan.py). Together they hold
the brief's `pages`, and each says its line to the agent that wrote the pages (tests/test_rules.py).

Each line goes to an agent that may write the file it names, or may be asked of the owner of that file: the names
(N3, N6, N7, N8), the map architect (M2, M4, M5, C47, C48, and M7 for a zone the design does not give the page or
one that is drawn), the zone planner (M7, for a zone whose shape is its rough one), the overseer (P3, P5, P6, P8, P9,
B4, B7, B9, and S4 for a ruling), and the section coordinator, for the `bbox` of a page that a card of a battle with
phases lies outside (S6) and for the day of a page that a phase page runs past (B9).

The names agent gets N9 in its own validation, before any plan is written: a word with a capital that a claim says
and the names do not write. N7 and N8 then hold the prose of a plan to the same test, which is the test of the
build's names check (story/validators/names_check.py): the build has nobody who may change the names, so a name
must be refused while the names agent can still be asked.
"""

import difflib
import re
import unicodedata
from pathlib import Path

import numpy as np

from story import atlas, markdown
from story.brief import earlier, moment
from story.forms import prose
from story.forms.base import Entries, Fault
from story.forms.battle import BattlePlan
from story.forms.claims import Claims
from story.forms.design import Design
from story.forms.files import (
    FETCHED,
    HOLDERS_UNGIVEN,
    LOSSES_UNSAID,
    PLANNED_BEFORE_M7,
    PLANNED_BEFORE_N6,
    PLANNED_BEFORE_N7,
    Files,
    lines,
    own,
)
from story.forms.names import Names
from story.forms.pages import PageList
from story.forms.rough import FILE as ROUGH
from story.forms.rough import Rough, area, digest
from story.names import named, people_of
from story.pageorder import ListOrder
from story.rules import validation
from story.rules.pre_plan import PAGE_RULES, page_list_form, pages_file
from story.validators.card_guard import authors, figure_text, places_of
from story.validators.names_check import NamesFileError, lower_words, reading, unnamed_in, words
from story.validators.plan_zones import Shape
from story.zonepatches import bare, joined

ARCHITECT, NAMES, OVERSEER, SECTION = "map-architect", "names", "overseer", "section-coordinator"
PLANNER = "zone-planner"
# M9: on a grid this fine over the smaller zone's box, the blind shapes of the South story overlap in no pair, and
# shapes pushed outward by 0.01 degree overlap in some by more than this share (the spec's tests 6 and 8).
APART, MOST_SHARED = 100, 0.01
# The divisions and brigades a text names by number, "the 2nd and 24th Infantry Divisions" both of them. What stands
# between is any words with a capital: each army has kinds of its own, "4th Panzer Division", "2nd U.S. Division".
DIVISIONS = re.compile(
    r"\b(\d+(?:st|nd|rd|th)(?:(?:, and |, | and )\d+(?:st|nd|rd|th))*) (?:[A-Z][\w.]* ){0,3}(Division|Brigade)s?\b"
)


def plan(name):
    return lambda story: Path(story) / ".plan" / name


# the claims


def claims_file(story, section):
    return Files(story).claims_file(section)


def claims_form(files, section):
    return lines(files.claims(section))


def quotes_have_rows(files, section):
    """L1: a quote's `file` has a row in the Works table of sources.md, and its `kind` is the kind of that row. A
    file gives one line for each of the three faults, with the first claim that quotes it and how many more do."""
    claims, rows = files.claims(section).value, files.works()
    if claims is None or rows is None:
        return
    found = {}
    for claim in claims.claims:
        for quote in claim.quotes:
            row = prose.row_of(quote.file, rows)
            if row not in rows:
                fault = "row"
            elif rows[row] not in prose.KINDS:  # O18, for a row a researcher added: the outline is over
                fault = "kind"
            elif rows[row] != quote.kind:
                fault = "other"
            else:
                continue
            ids = found.setdefault((fault, quote.file, row), [])
            ids += [claim.id] if claim.id not in ids else []
    for (fault, file, row), ids in found.items():
        more = len(ids) - 1
        quoted = f"the claim {ids[0]} quotes" if not more else f"the claim {ids[0]} and {more} more quote"
        if fault == "row":
            yield Fault(f"sources.md: a row under `## Works` for `{file}`, which {quoted}", "L1")
        elif fault == "kind":
            yield Fault(
                f"sources.md: a kind alone in the Kind cell, one of {', '.join(prose.KINDS)}, with nothing after "
                f"it, for `{row}`, which {quoted}",
                "L1",
            )
        else:
            of = f"the claim {ids[0]}" if not more else f"the claim {ids[0]} and {more} more"
            yield Fault(
                f"research/{section}.yaml: the `kind` of its row in sources.md, {rows[row]}, for the quote "
                f"of `{file}` for {of}",
                "L1",
            )


validation(
    "claims",
    Claims,
    claims_file,
    claims_form,
    (quotes_have_rows,),
    per=("section",),
    says="the claims of the section {section}",
    unit="claims",
)


def wikipedia_alone(story):
    """L3: every claim of the story whose quotes are all of the kind `wikipedia`, with or without `thin`, for the
    overseer who rules on the thin claims."""
    claims, _ = Files(story).every_claim()
    return [
        {"claim": claim.id, "says": claim.says, "thin": claim.thin, "pages": list(claim.pages)}
        for claim in claims.values()
        if claim.wikipedia_alone
    ]


# the names


def finders(forms):
    """The forms as patterns of whole words, the longest first, as story.names matches a commander."""
    return [re.compile(rf"(?<![\w-]){re.escape(form)}(?!\w|-\w)") for form in sorted(set(forms), key=len, reverse=True)]


def names_form(files):
    return lines(files.names_file())


def whole_forms(entry):
    """The forms of an entry that name it whole: its `name`, its `also` and its `other_forms`."""
    return list(dict.fromkeys((entry.name, *(entry.also or ()), *(entry.other_forms or ()))))


def named_earlier(files):
    """N2, a note that fails nothing: a claim of a section before the section of an entry's `claim` holds a whole
    form of the entry in its `says`. A form counts as a whole phrase, where it is the form of one entry alone and
    does not lie inside a longer form of another entry. On the built stories a third of such lines were no fault,
    "Hall" in "the Hall of Mirrors" and "Canada" in "Veterans Affairs Canada", so the rule is no line: the names
    agent reads the notes with `plan_check`."""
    names = files.names_file().value
    if names is None:
        return
    claims, _ = files.every_claim()
    said = sorted((claim.id[:3], int(claim.id[4:]), claim.id, claim.says) for claim in claims.values())
    of = {}
    for entry in names.entries:
        for form in whole_forms(entry):
            of.setdefault(form, set()).add(entry.name)
    spans, by_claim = {}, {}
    for form in of:
        (find,) = finders([form])
        spans[form] = [
            (place, match.start(), match.end())
            for place, one in enumerate(said)
            if form in one[3]
            for match in find.finditer(one[3])
        ]
        for place, start, end in spans[form]:
            by_claim.setdefault(place, []).append((start, end, form))
    for kind, entries in names.lists.items():
        for entry in entries:
            mine = whole_forms(entry)
            hits = [
                (place, form)
                for form in mine
                if len(of[form]) == 1
                for place, start, end in spans[form]
                # not a part of a longer form of another entry: "Mustafa" in "Mustafa Pasha"
                if not any(
                    a <= start and end <= b and b - a > end - start and other not in mine
                    for a, b, other in by_claim[place]
                )
            ]
            if not entry.claim or not hits:
                continue
            place, form = min(hits)
            if entry.claim[:3] > said[place][0]:
                yield (
                    f"names.yaml: the claim {said[place][2]}, of a section before its `claim` {entry.claim}, may "
                    f"name `{entry.name}` of `{kind}` first, by `{form}`"
                )


def names_read(files):
    """The names as the build's check reads them: the text that export-plan writes from names.yaml, so that a
    rule of the plan and the build's check give one answer for one word. Nothing where the names do not stand:
    their own validation has the line."""
    if files.names_file().value is None:  # also puts names.yaml among the files the answer rests on
        return None
    try:
        return reading(files.story, "names.yaml", markdown.names(files.story).encode(), "plan")
    except NamesFileError:
        return None


def said_by_claims(files):
    """The `says` of every claim of the story, in the order of the sections and of their numbers."""
    claims, _ = files.every_claim()
    return [(claim.id, claim.says) for claim in sorted(claims.values(), key=lambda one: (one.id[:3], int(one.id[4:])))]


def claim_words_are_named(files):
    """N9: each word with a capital that a claim says is a word the names write, or stands under `no_names`. A
    writer reads the sources of its claims and writes their names, and the build's names check refuses a name the
    names do not write: here the names agent meets the word in its own session, before a plan is written.

    Which word of a claim is a name and which is not is the agent's to judge, and `no_names` keeps its answer.
    The list is no part of names.md, so it excuses a word here and nowhere else."""
    names, form = names_read(files), files.names_file().value
    if names is None or files.story.name in PLANNED_BEFORE_N7:
        return
    spared = {word for entry in form.no_names for word in words(entry)}
    found = {}
    for claim, run, opens in unnamed_in(names, said_by_claims(files)):
        if not all(word in spared for word in run.split(" ")):
            found.setdefault(run, []).append((claim, opens))
    for run, hits in found.items():
        ids = list(dict.fromkeys(claim for claim, _ in hits))
        more, fix = len(ids) - 1, "an entry, a line under `rules`, or the word under `no_names`"
        if all(opens for _, opens in hits):
            of = f"of the claim {ids[0]}" + (f" and of {more} more" if more else "")
            yield Fault(
                f"names.yaml: `{run}` opens a sentence {of}, and no claim writes it in lower case: {fix}", "N9"
            )
        else:
            say = f"the claim {ids[0]} and {more} more say" if more else f"the claim {ids[0]} says"
            yield Fault(f"names.yaml: no word writes `{run}`, which {say}: {fix}", "N9")


validation(
    "names",
    Names,
    plan("names.yaml"),
    names_form,
    (claim_words_are_named,),
    says="the names",
    unit="entries",
    notes=named_earlier,
)


# the map design


def design_form(files):
    return lines(files.design())


LISTED = ": `uv run python -m story.tools.countries <west,south,east,north>` lists the names in a box"


def the_atlas(files):
    """The names of the engine's atlas and the names it joins to another, or None where the engine cannot be asked.
    The two package.json of its install are read through `files`, so that a kept answer is judged anew once the
    engine is installed or changed: the atlas itself is a file of the tools, the same for every story, and too
    long to digest at each check."""
    installed = tuple(files.text(package) for package in atlas.PACKAGES)
    return None if None in installed else atlas.countries(installed)


def alike(name):
    """A name as the eye reads it: one form of its accents, no case and no space around it."""
    return unicodedata.normalize("NFC", name).strip().casefold()


def countries_are_drawn(files):
    """M10: each name of `land` stands in `countries`. M11: each name of both is a country of the engine's atlas.
    The engine cuts the zones to the shapes of the countries it draws, and stops on a name it cannot find: in
    `build`, where the map architect is no longer at work, unless the plan's check says so first."""
    design = files.design().value
    if design is None:
        return
    found = the_atlas(files)
    if found is None:
        # no fault of the design, and no rule of the spec: the line stands until the install, then goes by itself
        yield Fault(
            f"map-design.yaml: its countries cannot be checked, since {atlas.ABSENT}, and the design has no fault "
            "in this. Say so in your report",
            "atlas",
        )
        return
    known, joined = found
    for name in dict.fromkeys(design.land):
        # a name the atlas lacks gets the line of M11 alone: "in `countries` too" would ask for a wrong name twice
        if name in known and name not in design.countries:
            yield Fault(f"map-design.yaml: `{name}` in `countries` too, since `land` names it", "M10")
    for name in dict.fromkeys([*design.countries, *design.land]):
        if name in known:
            continue
        where = " and ".join(f"`{field}`" for field in ("countries", "land") if name in getattr(design, field))
        same = sorted(one for one in known if alike(one) == alike(name))
        if name in joined:
            hint = f", such as `{joined[name]}`, which holds it"
        elif same:
            hint = f": `{same[0]}`, letter for letter, with no space around it"
        else:
            # 0.8 and no lower: at the default, `Persia` is told `Serbia` and `Holland` `Poland`
            close = difflib.get_close_matches(name, sorted(known), 3, 0.8)
            hint = ", such as " + " or ".join(f"`{one}`" for one in close) if close else LISTED
        yield Fault(f"map-design.yaml: a name of Natural Earth in place of `{name}`, in {where}{hint}", "M11")


validation("map-design", Design, plan("map-design.yaml"), design_form, (countries_are_drawn,), says="the map design")


# the rough zones


def rough_form(files):
    return lines(files.rough())


def planned_before(files):
    """A story planned before M7 needs no rough zones: no line, whatever it has."""
    return [] if files.story.name in PLANNED_BEFORE_M7 else None


def each_zone_has_its_entry(files):
    """M6: each zone of the design that is drawn for this story, with no `shared` and no `same_as`, has an entry,
    drawn from the zone as the design has it now, and no other id has one. The line gives the digest, so a zone the
    design changed is drawn again and the entry then says so."""
    design, rough = files.design().value, files.rough().value
    if design is None or rough is None or not design.zones.whole:
        return
    wanted = {zone.id: digest(zone) for zone in design.zones if not zone.shared and not zone.same_as}
    for name, mark in wanted.items():
        entry = rough.zones.get(name)
        if name not in rough.zones.written:
            yield Fault(
                f'{ROUGH}: an entry for the zone `{name}` of the map design, drawn from its `land` and `basis`, with '
                f'`design: "{mark}"`',
                "M6",
            )
        elif entry is not None and entry.design != mark:
            yield Fault(
                f'{ROUGH}: `{name}` drawn again from its `land` and `basis` as they stand in the map design, with '
                f'`design: "{mark}"`',
                "M6",
            )
    for name in rough.zones.written:
        if name not in wanted:
            zone = design.zone(name)
            why = "is no zone of the map design" if zone is None else "has its drawing by `shared` or `same_as`"
            yield Fault(f"{ROUGH}: no entry for `{name}`, which {why}", "M6")


def lines_make_loops(files):
    """M8, beside what the form holds of it."""
    if files.design().value is not None and files.rough().value is not None:
        yield from files.closed()[1]


def share_a_day(design, one, other):
    return any(
        (theirs.to is None or not earlier(moment(theirs.to), moment(mine.start)))
        and (mine.to is None or not earlier(moment(mine.to), moment(theirs.start)))
        for mine in design.spans(one)
        for theirs in design.spans(other)
    )


def zones_lie_apart(files):
    """M9: two zones of different families that stand on one day share no land, unless one names the other under
    `over`. M7 counts land under a zone a page lists for no other zone, so a shape that lies over a neighbour hides
    the neighbour's land from it (the spec's tests 6 and 8)."""
    design, rough = files.design().value, files.rough().value
    if design is None or rough is None:
        return
    rings = files.closed()[0]
    for name, entry in rough.zones.items():
        for other in entry.over or ():
            if other not in rough.zones.written or other == name:
                yield Fault(
                    f"{ROUGH}: another zone with an entry under `over`, in place of `{other}`, for the zone `{name}`",
                    "M9",
                )
    zones = [zone for zone in design.zones if zone.id in rings]
    shapes = {zone.id: Shape(rings[zone.id]) for zone in zones}
    size = {zone.id: sum(abs(area(ring)) for ring in rings[zone.id]) for zone in zones}
    grids = {}
    for place, one in enumerate(zones):
        for other in zones[place + 1 :]:
            small, large = sorted((one, other), key=lambda zone: size[zone.id])
            laid = large.id in (rough.zones[small.id].over or ()) or small.id in (rough.zones[large.id].over or ())
            if one.family == other.family or laid or not share_a_day(design, one, other):
                continue
            west, south, east, north = shapes[small.id].box
            far = shapes[large.id].box
            if far[0] > east or far[2] < west or far[1] > north or far[3] < south:
                continue
            if small.id not in grids:
                xs = west + (east - west) * (np.arange(APART) + 0.5) / APART
                ys = south + (north - south) * (np.arange(APART) + 0.5) / APART
                grids[small.id] = (xs, ys, shapes[small.id].holds(xs, ys))
            xs, ys, mine = grids[small.id]
            both = mine & shapes[large.id].holds(xs, ys)
            if both.sum() > MOST_SHARED * mine.sum():
                column, row = np.argwhere(both).mean(axis=0)
                steps = np.arange(APART)
                around = [round(float(np.interp(place, steps, axis)), 2) for place, axis in ((column, xs), (row, ys))]
                yield Fault(
                    f"{ROUGH}: `over: [{large.id}]` for the zone `{small.id}`, where the map design lays its `land` "
                    f"on or inside that of `{large.id}`; else one line for their border, named by both, in place of "
                    f"the two that cross: they share {both.sum() / mine.sum() * 100:.0f}% of `{small.id}`, around "
                    f"{around}, and both stand on one day",
                    "M9",
                )


validation(
    "rough-zones",
    Rough,
    plan(ROUGH),
    rough_form,
    (each_zone_has_its_entry, lines_make_loops, zones_lie_apart),
    says="the rough zones",
    unit="zones",
    needs=lambda files: [files.plan / "map-design.yaml"],
    stead=planned_before,
)


# the plan of a section


def plan_form(files, section):
    """The form of the pages that are no phase pages, of the three files beside them, and of each card of a battle
    with a card alone."""
    yield from page_list_form(files, section)
    for name, read in (("map", files.map), ("text", files.texts), ("battles", files.battles)):
        if files.written(files.plan_file(section, name)):  # story.fullplan says which file is not written
            yield from lines(read(section))
    battles = files.battles(section).value
    for battle in battles.battles if battles else ():
        if not battle.phases and files.written(files.card_file(battle.id)):
            yield from lines(files.card(battle.id))


def zones_fit_their_pages(files, section):
    """M2, C47, C48: a page shows a zone of the design for this section, on the pages the design gives it, and
    only where a span of the zone meets the days of the page."""
    design, plan, pages = files.design().value, files.map(section).value, own(files, section)
    if design is None or plan is None:
        return
    for name, entry in plan.pages.items():
        for zone_id in entry.zones or ():
            zone, key = design.zone(zone_id), f"{zone_id} {name}"
            if zone is None or section not in zone.sections:
                if zone is not None or zone_id not in design.zones.written:
                    yield Fault(
                        f"map.yaml: a zone of the map design for this section, in place of `{zone_id}`, for the "
                        f"page `{name}`",
                        "C47",
                        ARCHITECT,
                        f"C47 {key}",
                    )
                continue
            if zone.on(section) is not None and name not in zone.on(section):
                yield Fault(
                    f"map.yaml: `{zone_id}` only on the pages the map design gives it, and not on the page `{name}`",
                    "C48",
                    ARCHITECT,
                    f"C48 {key}",
                )
            page, spans = pages.get(name), design.spans(zone)
            if page is None or not spans:
                continue
            meets = any(
                not earlier(moment(page.end), moment(span.start))
                and (span.to is None or not earlier(moment(span.to), moment(page.when)))
                for span in spans
            )
            if not meets:
                stands = ", ".join(f"{span.start} to {span.to or 'the end'}" for span in spans)
                days = page.when if page.end == page.when else f"{page.when} to {page.end}"
                yield Fault(
                    f"map.yaml: no zone `{zone_id}`, which stands {stands} and not in the days of the page, "
                    f"{days}, or an `until` in pages.yaml where the page tells days after its `when`, for the "
                    f"page `{name}`",
                    "M2",
                    ARCHITECT,
                    f"M2 {key}",
                )


def the_tally_it_lacks(files, section, tally, page, given):
    """What a page's `tally` lacks of the design's, or None. Of several figures each stands from the page it starts on,
    and on none before, as the engine wants it: said here, since in `build` nobody may change the plan."""
    if not tally:
        return None
    if tally.figures is None:
        if isinstance(given, dict):
            return "its `tally` as one number or range, since the map design counts one thing"
        return "its `tally`, since the map design sets one" if given is None else None
    if not tally.figures.whole:
        return None
    if given is not None and not isinstance(given, dict):
        return "its `tally` by the ids of the map design's `figures`"
    given = given or {}
    unknown = [name for name in given if name not in tally.figures.written]
    if unknown:
        return f"no `{unknown[0]}` in its `tally`, which is no figure of the map design"
    for one in tally.figures:
        stands = one.start is None or has_begun(files, section, page, one.start)
        if stands is None:
            return f"its tally: `{one.start}`, the `from` of the figure `{one.id}` in map-design.yaml, is no page"
        if stands and one.id not in given:
            return f"the figure `{one.id}` in its `tally`, since the map design sets one"
        if not stands and one.id in given:
            return f"no `{one.id}` in its `tally`, since the figure starts on the page `{one.start}`"
    return None


def has_begun(files, section, page, start):
    """Whether `page` of `section` is `start` or comes after it, and None where no page of the story is `start`. A page
    list that does not stand has lines of its own, so nothing is said of the order until then."""
    brief = files.brief().value
    if brief is None:
        return True
    lists = {number: files.pages(number).value for number in sorted(part.number for part in brief.sections)}
    if None in lists.values():
        return True
    order = [(number, one.id) for number, pages in lists.items() for one in pages.pages]
    at = next((place for place, (_, name) in enumerate(order) if name == start), None)
    if at is None:
        return None
    return (section, page) in order[at:]


def boxes_and_tallies(files, section):
    """M4, its second half, and M5: a page's `bbox` lies inside the design's `extent`, and each page has its
    `tally` where the design sets one."""
    design, plan = files.design().value, files.map(section).value
    if design is None or plan is None:
        return
    west, south, east, north = design.extent
    for name, entry in plan.pages.items():
        box = entry.bbox
        if not (west <= box[0] and south <= box[1] and box[2] <= east and box[3] <= north):
            yield Fault(
                f"map.yaml: a `bbox` inside the `extent` of the map design, {design.extent}, for the page `{name}`",
                "M4",
                ARCHITECT,
                f"M4 {name}",
            )
        said = the_tally_it_lacks(files, section, design.tally, name, entry.tally)
        if said:
            yield Fault(f"map.yaml: {said}, for the page `{name}`", "M5", ARCHITECT, f"M5 {name}")


def no_land_is_left_bare(files, section):
    """M7: a page lists every zone of the design that stands on its `when` and has land in its frame, or a zone of
    the same family, or names one under `bare`. The judgment is `bare` of story/zonepatches.py, which `build`
    shares, so that the line comes in `plan` and the two never disagree; a zone `build` added by rule counts as
    listed. No zone is exempt: where the design does not give the zone to the page the line says so, since listing
    it would break C47 or C48."""
    for found in bare(files, section, patched=True):
        zone, name, rough = found.zone, found.page, found.rough
        guess = "its rough shape (a guess) " if rough else ""
        holds = f"{guess}holds {found.share * 100:.1f}% of a {found.screen}, bare"
        where = f"it stands on {found.when} and {holds}, for the page `{name}`"
        if not found.given:
            line = (
                f"map.yaml: `{zone}` under `bare` with the reason, or an ask to the map architect, who does "
                f"not give it to this page: {where}"
            )
        else:
            # a drawing is the last word on where the land lies, so only the zone's days are left to ask about
            ask = (
                "zone planner where its land does not reach the frame" if rough
                else "map architect where it does not stand on that day"
            )
            line = (
                f"map.yaml: `{zone}` under `zones`, or under `bare` with the reason, or an ask to the {ask}: "
                f"{where}"
            )
        yield Fault(line, "M7", PLANNER if found.given and rough else ARCHITECT, f"M7 {zone} {name}")


def places_are_named(files, section):
    """N3: a marker's `name` and each station of a route stand in a form of names.yaml: each word with a capital
    letter is inside a form."""
    names, plan = files.names_file().value, files.map(section).value
    if names is None or plan is None:
        return
    find = finders(form for entry in names.entries for form in entry.written)
    for name, entry in plan.pages.items():
        places = [(f"the marker `{marker}`", one.name) for marker, one in (entry.markers or {}).items()]
        places += [(f"the route `{route.id}`", station) for route in entry.routes or () for station in route.stations]
        for where, place in places:
            if not named(place, find):
                yield Fault(
                    f"map.yaml: a form of names.yaml, in place of `{place}`, for {where} of the page `{name}`",
                    "N3",
                    NAMES,
                    f"N3 {place}",
                )


def introductions_are_named(files, section):
    """N6: each word with a capital letter in an item of `introduces` is a word the names write. The build's names
    check refuses a text that writes a name the names do not, and no agent of the build may change the names: so
    the test is that check's own, on the names as the build exports them."""
    names, text = names_read(files), files.texts(section).value
    if names is None or text is None or files.story.name in PLANNED_BEFORE_N6:
        return
    news = {}
    for item, run, _ in unnamed_in(names, [(item, item) for item in text.section.introduces or ()], prose=False):
        news.setdefault(item, []).extend(run.split(" "))
    for item, lacking in news.items():
        yield Fault(
            f"text.yaml: words that names.yaml writes, in place of {', '.join(f'`{word}`' for word in lacking)}, "
            f"for `{item}` under `introduces`",
            "N6",
            NAMES,
            f"N6 {item}",
        )


def section_prose(files, section):
    """What a writer tells the pages of a section from, each as ((file, where), text): the `tells` of each page
    that is no phase page, each `account`, and the `opens` and `hands_on` of the section."""
    pages, text = files.own_pages(section).value, files.texts(section).value
    out = [(("pages.yaml", f"in the `tells` of the page `{page.id}`"), page.tells) for page in pages.pages] \
        if pages else []
    if text:
        out += [(("text.yaml", f"in the `account` of the page `{name}`"), page.account)
                for name, page in text.pages.items()]
        out += [(("text.yaml", f"in `{part}` of `section`"), getattr(text.section, part))
                for part in ("opens", "hands_on")]
    return out


def unnamed_line(file, where, run, opens, rule):
    """The line of N7 and N8 for one run. A run at the first word of a sentence may be a common word with its
    capital, which no rule of code can tell from a name: the line then says where it stands, so that its writer
    sees at once whether to ask for the name or to start the sentence with another word."""
    if opens:
        line = (
            f"{file}: `{run}` opens a sentence {where}, and no claim or plan text writes it in lower case: a word "
            "that names.yaml writes, or another first word"
        )
    else:
        line = f"{file}: words that names.yaml writes, in place of `{run}`, {where}"
    return Fault(line, rule, NAMES, f"{rule} {run}")


def words_are_named(files, section):
    """N7: each word with a capital in what a writer tells the section from is a word the names write. The build's
    names check refuses such a word in a text, and nobody of the build may change the names: so the plan is held
    to that check's own test, while the names agent can be asked.

    The first word of a sentence passes where the section's prose or a claim of the story writes it in lower
    case. The claims stand before any plan, so the pool does not move while sections are planned side by side.
    The site and the commanders of a battle with a card alone are items, held by no other rule."""
    names = names_read(files)
    if names is None or files.story.name in PLANNED_BEFORE_N7:
        return
    prose_ = section_prose(files, section)
    said = lower_words(names, [says for _, says in said_by_claims(files)])
    found = unnamed_in(names, prose_, said)
    battles, items = files.battles(section).value, []
    for battle in battles.battles if battles else ():
        if battle.phases:
            continue
        if battle.site:
            items.append((("battles.yaml", f"for the site of the battle `{battle.id}`"), battle.site))
        for side in battle.sides or ():
            for party in (side, *(side.forces or ())):
                items += [
                    (("battles.yaml", f"for the commander `{commander}` of the battle `{battle.id}`"), commander)
                    for commander in party.commanders
                ]
    for (file, where), run, opens in (*found, *unnamed_in(names, items, prose=False)):
        yield unnamed_line(file, where, run, opens, "N7")


def images(files, section):
    text = files.texts(section).value
    return text.images if text else []


def card_images(files, section):
    """(battle id, name) for each image a card of the section lists that its text.yaml does not give the card."""
    battles, given = files.battles(section).value, {(image.on, image.name) for _, image in images(files, section)}
    for battle in battles.battles if battles else ():
        card = files.card(battle.id).value if files.written(files.card_file(battle.id)) else None
        for name in card.images if card else ():
            if (f"card {battle.id}", name) not in given:
                yield battle.id, name


def an_image_once(files, section):
    """S2: no image name stands twice in the story. The later section gets the line."""
    mine = [(f"the page `{page}`", image.name) for page, image in images(files, section)]
    mine += [(f"the card of `{battle}`", name) for battle, name in card_images(files, section)]
    names = [name for _, name in mine]
    for where, name in mine:
        if names.count(name) > 1:
            yield Fault(f"text.yaml: one image only with the name `{name}`, for {where}", "S2")
    for number in files.before(section):
        theirs = {image.name for _, image in images(files, number)} | {name for _, name in card_images(files, number)}
        for where, name in mine:
            if name in theirs:
                yield Fault(
                    f"text.yaml: no image named `{name}`, which the section {number} has too, for {where}", "S2"
                )


def images_stand_on_the_plan(files, section):
    """S3, its second half: an image's `on` names a marker or a route of this section's map.yaml, or a battle of
    its battles.yaml."""
    plan, battles = files.map(section).value, files.battles(section).value
    if plan is None or battles is None or not plan.root.whole or not battles.root.whole:
        return
    known = {
        "marker": {marker for entry in plan.pages.values() for marker in (entry.markers or {})},
        "route": {route.id for entry in plan.pages.values() for route in entry.routes or ()},
        "card": {battle.id for battle in battles.battles},
    }
    for page, image in images(files, section):
        kind, _, name = (image.on or "").partition(" ")
        if image.on and name not in known[kind]:
            yield Fault(
                f"text.yaml: `on` as a {kind} of this section's plan, in place of `{image.on}`, for the image "
                f"`{image.name}` of the page `{page}`",
                "S3",
            )


def parties(sides):
    """(party, side) for each side of a battle, whose own side is None, and then for each force of a side."""
    sides = tuple(sides or ())
    return [(side, None) for side in sides] + [(force, side) for side in sides for force in side.forces or ()]


def whose(party, side):
    """A party as a line names it."""
    return f"`{party.name}`" + (f" of `{side.name}`" if side else "")


def figures(file, battle, sides, claims, rulings, places):
    """S4: each `strength` and `casualties` that holds a number names an author, and each has its `_claims`; each
    of them is a claim of the story that is not ruled `drop`, and one that Wikipedia alone gives is ruled `tell` or
    `doubt`. That last line may be asked of the overseer, who alone writes a ruling."""
    for party, side in parties(sides):
        for part in ("strength", "casualties"):
            figure, cited = getattr(party, part), getattr(party, f"{part}_claims")
            where = f"for the {part} of {whose(party, side)} in the battle `{battle}`"
            if figure is None:
                if cited is not None:
                    yield Fault(f"{file}: no `{part}_claims` without a `{part}`, {where}", "S4")
                continue
            if re.search(r"\d", figure_text(figure)) and not authors(figure, places):
                yield Fault(
                    f"{file}: the author of the figure, in brackets after it, `12,000 (Showalter)`, or before a "
                    f"colon, `Showalter: 12,000`, {where}",
                    "S4",
                )
            if not cited:
                yield Fault(f"{file}: `{part}_claims`, the claims the figure is from, {where}", "S4")
            for name in cited or ():
                claim = claims.get(name)
                if claim is None:
                    yield Fault(f"{file}: a claim of the story, in place of {name}, {where}", "S4")
                elif rulings.get(name) == "drop":
                    yield Fault(f"{file}: no claim ruled `drop`, as {name} is, {where}", "S4")
                elif claim.wikipedia_alone and rulings.get(name) not in ("tell", "doubt"):
                    yield Fault(
                        f"{file}: a claim that Wikipedia alone does not give, or no figure, in place of {name}, "
                        f"which has no ruling `tell` or `doubt`, {where}",
                        "S4",
                        OVERSEER,
                        f"S4 {name}",
                    )


def evidence(files):
    """What S4 reads beside the figures: the claims that stand, the rulings of the thin claims, and the places of
    the story, which are no authors."""
    claims, _ = files.every_claim()
    rulings = files.rulings().value
    # card_guard reads these two by itself: named here, so that a change of either is seen (story.rules.run)
    files.written(files.plan / "names.yaml"), files.written(files.story / "shared" / "markers.yaml")
    try:
        places = places_of(str(files.story))
    except Exception:  # noqa: BLE001 - a names file or a markers file that does not read: no place is known
        places = frozenset()
    return claims, rulings.of_claims() if rulings else {}, places


def formations_told(sides):
    """The formations the parties of a battle account for: those a figure covers, and those given as missing."""
    return {
        name
        for party, _ in parties(sides)
        for name in (*(party.casualties_cover or ()), *(party.casualties_missing or ()))
    }


def must_account(party, side):
    """True for a party that has to say whose losses it gives. A side with forces leaves it to them, unless it has a
    figure of its own: its forces are then asked only where that figure covers no formation."""
    if side is not None:
        return side.forces.whole and not (side.casualties and side.casualties_cover)
    return party.forces is None or not party.forces.count or (party.forces.whole and bool(party.casualties))


def losses_are_accounted(files, file, battle, sides, armies=Entries()):
    """S10: a battle says of each formation that fought whose losses a figure holds, or that they are missing and why.
    The figure of one formation else passes for its whole side's, and no later check sees it: each holds the card
    against the claims, which lack the other formation too. `armies` are the `sides` of a battle plan, whose units
    name the formations. A battle with a card alone has none: `divisions_left_out` is its note."""
    if files.story.name in LOSSES_UNSAID or sides is None:
        return
    units = [unit for army in armies for unit in army.units]
    unsaid = [f"`{unit.id}`" for unit in units if unit.formation is None]
    if unsaid:
        yield Fault(
            f"{file}: `formation`, the body whose losses a source would count, or `unknown`, for the units "
            f"{', '.join(unsaid)} of the battle `{battle}`",
            "S10",
        )
    # an entry with a fault of its form may be the one that names the formation: the line waits for it
    forces = [side.forces for side in sides if side.forces is not None]
    if all(entries.whole for entries in (sides, armies, *forces, *(army.units for army in armies))):
        told = {None, "unknown", *formations_told(sides)}
        for name in dict.fromkeys(unit.formation for unit in units):
            if name not in told:
                yield Fault(
                    f"{file}: the formation `{name}` under `casualties_cover`, where the figure holds its losses, or "
                    f"under `casualties_missing` with the reason, for the battle `{battle}`",
                    "S10",
                )
    for party, side in parties(sides):
        where = f"for the casualties of {whose(party, side)} in the battle `{battle}`"
        if party.casualties_cover and not party.casualties:
            yield Fault(f"{file}: no `casualties_cover` without a `casualties`, {where}", "S10")
        elif must_account(party, side) and not (party.casualties_cover or party.casualties_missing):
            yield Fault(
                f"{file}: `casualties` with `casualties_cover`, or `casualties_missing` with each formation and the "
                f"reason, {where}",
                "S10",
            )
        for name in dict.fromkeys(party.casualties_cover or ()):
            if name in (party.casualties_missing or ()):
                yield Fault(
                    f"{file}: the formation `{name}` under `casualties_cover` or under `casualties_missing`, and not "
                    f"under both, {where}",
                    "S10",
                )


def divisions(text):
    """The divisions and brigades a text names, each as its number and its kind alone: `24th Division`."""
    return [
        f"{number} {found[2]}"
        for found in DIVISIONS.finditer(text)
        for number in re.findall(r"\d+\w+", found[1])
    ]


def divisions_left_out(files, section):
    """A note that fails nothing: the divisions and brigades that the claims of a battle's page name and no side of the
    battle accounts for. A battle with a card alone has no order of battle, so no line can refuse a formation that was
    forgotten. Almost half of the divisions its claims name fought elsewhere, so the fact checker judges each."""
    battles = files.battles(section).value
    if battles is None or files.story.name in LOSSES_UNSAID:
        return
    claims, _ = files.every_claim()
    for battle in battles.battles:
        if battle.phases:
            continue
        told = {one for name in formations_told(battle.sides) for one in divisions(name)}
        said = [one for claim in claims.values() if battle.page in claim.pages for one in divisions(claim.says)]
        left = [one for one in dict.fromkeys(said) if one not in told]
        if left:
            yield (
                f"battles.yaml: the claims of the page `{battle.page}` name the {', '.join(left)}, which no side of "
                f"the battle `{battle.id}` accounts for"
            )


def figures_name_their_claims(files, section):
    battles = files.battles(section).value
    if battles is None:
        return
    known = evidence(files)
    for battle in battles.battles:
        yield from figures("battles.yaml", battle.id, battle.sides, *known)
        if not battle.phases:
            yield from losses_are_accounted(files, "battles.yaml", battle.id, battle.sides)


def card_holds(files, battle, page, box, given, phased=False):
    """S6: the card lists the card images of the plan, and the page's `bbox` holds its `lnglat`. The card of a
    battle with a card alone and the `bbox` are both the section coordinator's. The card of a battle with phases
    is its battle coordinator's and the `bbox` is not: the line is on the card, and may be asked of the section
    coordinator where the box is the one at fault."""
    card = files.card(battle).value if files.written(files.card_file(battle)) else None
    if card is None:
        return
    for name in given:
        if name not in card.images:
            yield Fault(f"the card of `{battle}`: the image `{name}` of text.yaml under its `images`", "S6")
    lng, lat = card.lnglat
    if not box or (box[0] <= lng <= box[2] and box[1] <= lat <= box[3]):
        return
    if phased:
        yield Fault(
            f"the card of `{battle}`: an `lnglat` inside the `bbox` of its page `{page}` in map.yaml, {list(box)}, "
            f"and it has {card.lnglat}",
            "S6",
            SECTION,
            f"S6 {battle}",
        )
    else:
        yield Fault(
            f"map.yaml: a `bbox` that holds the card of `{battle}`, at {card.lnglat}, for the page `{page}`", "S6"
        )


def cards_hold(files, section):
    battles, plan = files.battles(section).value, files.map(section).value
    for battle in battles.battles if battles else ():
        if battle.phases:  # its card is its battle plan's
            continue
        given = [image.name for _, image in images(files, section) if image.on == f"card {battle.id}"]
        entry = plan.pages.get(battle.page) if plan else None
        yield from card_holds(files, battle.id, battle.page, entry.bbox if entry else None, given)


def a_shared_marker_has_no_note(files, section):
    """S7: a marker id that pages of different `when` share has no `note`."""
    plan, pages = files.map(section).value, own(files, section)
    if plan is None:
        return
    shown = {}
    for name, entry in plan.pages.items():
        for marker in entry.markers or ():
            shown.setdefault(marker, []).append(name)
    for marker, names in shown.items():
        if len({pages[name].when for name in names if name in pages}) > 1:
            for name in names:
                if plan.pages[name].markers[marker].note:
                    yield Fault(
                        f"map.yaml: no `note`, since pages of different `when` share it, for the marker "
                        f"`{marker}` of the page `{name}`",
                        "S7",
                    )


CONTESTED, NOBODY = "contested", "none"  # what a `holder` says where it names no family


def markers_have_a_holder(files, section):
    """H1: each marker names who holds its place: a family that has a zone on the page, `contested` or `none`. Only
    the plan can say it: a marker's colour often names who acts there. Once the maps are drawn H3 holds the zones to
    it (story/rules/build.py)."""
    design, plan, patches = files.design().value, files.map(section).value, files.zone_patches().value
    if design is None or plan is None:
        return
    for name, entry in plan.pages.items():
        zones = [design.zone(zone) for zone in joined(entry.zones, patches.of(name) if patches else ())]
        families = list(dict.fromkeys(zone.family for zone in zones if zone))
        words = [f"`{family}`" for family in families]
        words = ", ".join([*words, f"`{CONTESTED}`"]) + f" or `{NOBODY}`"
        for marker, its in (entry.markers or {}).items():
            where = f"for the marker `{marker}` of the page `{name}`"
            if its.holder is None:
                if files.story.name not in HOLDERS_UNGIVEN:
                    yield Fault(f"map.yaml: a `holder`, as {words}, {where}", "H1")
            # a zone the design does not have is M2's: its family is not known, so no family is refused for it
            elif its.holder not in (*families, CONTESTED, NOBODY) and None not in zones:
                yield Fault(
                    f"map.yaml: a `holder` whose zone the page lists, as {words}, in place of `{its.holder}`, {where}",
                    "H1",
                )


def one_holder_for_an_id(files, section):
    """H2: a marker id has one holder in the section, since one id is one marker with one colour. `none` clashes with
    nothing: another page may list no zone there. P5 keeps an id within one section."""
    plan = files.map(section).value
    first = {}
    for name, entry in plan.pages.items() if plan else ():
        for marker, its in (entry.markers or {}).items():
            if its.holder in (None, NOBODY):
                continue
            page, holder = first.setdefault(marker, (name, its.holder))
            if its.holder != holder:
                yield Fault(
                    f"map.yaml: one holder for a marker id: `{marker}` is `{holder}` on the page `{page}`. An id of "
                    "its own in pages.yaml and map.yaml, or the same holder, for the page "
                    f"`{name}`, which has `{its.holder}`",
                    "H2",
                )


def a_battle_in_one_section(files, section):
    """S8: a battle id stands in the battles.yaml of one section only."""
    battles = files.battles(section).value
    for number in files.before(section) if battles else ():
        theirs = files.battles(number).value
        for name in battles.root.written:
            if theirs and name in theirs.root.written:
                yield Fault(f"battles.yaml: no battle `{name}`, which is a battle of the section {number} too", "S8")


def a_route_id_once(files, section):
    """S9: a route id is one route of one section. Ids are the story's and the engine refuses a route defined
    twice, but each section is planned alone and its cartographer writes its own route files beside the others at
    work: a clash shows in `build` alone, where nobody may rename a planned route. The later section gets the
    line, as in S2 and S8. A route of one family through the same stations on two pages of a section is one route
    shown twice, and stands, whatever passage each page gives it: the family and the stations are what is drawn."""
    plan = files.map(section).value
    if plan is None:
        return
    first = {}

    def drawn(route):
        return route.family, list(route.stations)

    for page, entry in plan.pages.items():
        here = set()
        for route in entry.routes or ():
            if route.id in here:
                yield Fault(f"map.yaml: the route `{route.id}` once only, on the page `{page}`", "S9")
            elif route.id in first and drawn(first[route.id][1]) != drawn(route):
                yield Fault(
                    f"map.yaml: one route only with the id `{route.id}`, which the page `{first[route.id][0]}` "
                    f"gives another family or other stations, for the page `{page}`",
                    "S9",
                )
            here.add(route.id)
            first.setdefault(route.id, (page, route))
    for number in files.before(section):
        theirs = files.map(number).value
        # as written, standing or not: an entry with a fault of its form still takes its id, and the clash would
        # else show only once that fault is put right, in a section whose plan had passed
        lists = [entry.routes for entry in theirs.pages.values() if entry.routes is not None] if theirs else []
        taken = {name for routes in lists for name in routes.written}
        for page, entry in plan.pages.items():
            for route in entry.routes or ():
                if route.id in taken:
                    yield Fault(
                        f"map.yaml: another id for the route `{route.id}`, an id the section {number} has too, for "
                        f"the page `{page}`",
                        "S9",
                    )


def no_phase_page_of_a_card_alone(files, section):
    """B10: a battle ruled `no-phases` has no phase page. Ones written before the ruling have no battle coordinator any
    more, and the build would count them."""
    rulings, data = files.rulings().value, files.data(files.plan_file(section, "pages"))[0]
    for page in data if rulings and isinstance(data, list) else ():
        battle = page.get("phase_of") if isinstance(page, dict) else None
        if isinstance(battle, str) and rulings.of_battle(battle, "no-phases"):
            yield Fault(f"pages.yaml: no phase page `{page.get('id')}`, since `{battle}` is ruled `no-phases`", "B10")


validation(
    "plan",
    PageList,
    pages_file,
    plan_form,
    (
        *PAGE_RULES,
        zones_fit_their_pages,
        boxes_and_tallies,
        no_land_is_left_bare,
        places_are_named,
        introductions_are_named,
        an_image_once,
        images_stand_on_the_plan,
        figures_name_their_claims,
        cards_hold,
        a_shared_marker_has_no_note,
        markers_have_a_holder,
        one_holder_for_an_id,
        a_battle_in_one_section,
        a_route_id_once,
        no_phase_page_of_a_card_alone,
        words_are_named,
    ),
    per=("section",),
    says="the plan of the section {section}",
    needs=lambda files, section: [files.slice_file(section)],
    notes=divisions_left_out,
)


# the plan of a battle


def battle_file(story, section, battle):
    return Files(story).battle_file(section, battle)


def planned_or_ruled(files, section, battle):
    """B7: a battle the page list gives phases has its plan, or a ruling `no-phases`. Where no file gives the
    positions of both sides the battle coordinator writes no plan and reconstructs none: it asks, and the overseer
    rules that the battle keeps a card alone. The battle then has nothing for this validation to judge: its
    entry of battles.yaml and its card are its section coordinator's (story/fullplan.py)."""
    rulings = files.rulings().value
    if rulings and rulings.of_battle(battle, "no-phases"):
        return []
    if not files.written(files.battle_file(section, battle)):
        return [
            Fault(
                f"battles/{battle}.yaml: the plan of the battle `{battle}`, or an ask where no file gives the "
                "positions of both sides",
                "B7",
                OVERSEER,
                f"B7 {battle}",
            )
        ]
    return None


def battle_form(files, section, battle):
    """The form of the battle's plan, of its phase pages, and of its card."""
    yield from lines(files.battle(section, battle))
    for fault in lines(files.phase_pages(section, battle)):
        yield Fault(fault.line.replace("pages.yaml", "pages.yaml, a phase page", 1), fault.rule)
    if files.written(files.card_file(battle)):
        yield from lines(files.card(battle))


def sources_are_fetched(files, section, battle):
    """B2: each `sources[].file` is a fetched file."""
    plan = files.battle(section, battle).value
    for source in plan.sources if plan else ():
        parts = Path(source.file).parts
        if not (len(parts) == 2 and parts[0] in FETCHED and parts[1] in files.names(files.story / parts[0])):
            yield Fault(
                f"battles/{battle}.yaml: a fetched file, as `.wikipedia/<name>` or `.references/<name>`, in "
                f"place of `{source.file}` under `sources`",
                "B2",
            )


def ground_is_there(files, section, battle):
    """B3: the ground file of the battle is there where `ground.water` is true."""
    plan = files.battle(section, battle).value
    if plan and plan.ground.water and f"{battle}-ground.geojson" not in files.names(files.folder(section) / "battles"):
        yield Fault(f"battles/{battle}-ground.geojson, the ground file, since `ground.water` is true", "B3")


def kept(files, section, battle):
    """The phase pages the brief gives a battle, or the count a ruling `fewer-phases` leaves it: (count, ruled)."""
    slice, rulings = files.slice(section).value, files.rulings().value
    told = next((one for one in slice.battles if one.id == battle), None) if slice else None
    ruling = rulings.of_battle(battle, "fewer-phases") if rulings else None
    if ruling:
        return ruling.pages, True
    return (told.phase_pages if told else None), False


def phases_are_the_briefs(files, section, battle):
    """B4: the plan has the brief's `phase_pages` phases, or the count a ruling `fewer-phases` gives."""
    plan = files.battle(section, battle).value
    wanted, ruled = kept(files, section, battle)
    if plan is None or wanted is None or not plan.phases.whole or plan.phases.count == wanted:
        return  # a ruling `fewer-phases` without its `pages` gives no count: the rulings say so (O25)
    whose = "the count its ruling `fewer-phases` gives" if ruled else "the brief's `phase_pages`"
    yield Fault(
        f"battles/{battle}.yaml: {wanted} phase{'' if wanted == 1 else 's'}, {whose}, and it has {plan.phases.count}",
        "B4",
        OVERSEER,
        f"B4 {battle}",
    )


def phase_pages_follow_their_page(files, section, battle):
    """B5: a battle's phase pages come straight after its page in pages.yaml, and sit together."""
    data, _ = files.data(files.plan_file(section, "pages"))
    pages = [page if isinstance(page, dict) else {} for page in data] if isinstance(data, list) else []
    phases = [place for place, page in enumerate(pages) if page.get("phase_of") == battle]
    home = (
        next(
            (
                place
                for place, page in enumerate(pages)
                if any(isinstance(one, dict) and one.get("id") == battle for one in page.get("battles") or () if True)
                and "phase_of" not in page
            ),
            None,
        )
        if all(isinstance(page.get("battles") or [], list) for page in pages)
        else None
    )
    if phases and home is not None and phases != list(range(home + 1, home + 1 + len(phases))):
        yield Fault(
            f"pages.yaml: the phase pages of `{battle}` straight after its page `{pages[home].get('id')}`, "
            "and together",
            "B5",
        )


def day_is_the_briefs(files, section, name):
    """True for a page whose day the brief gives: an end of the section, or the page of a battle with a `when`."""
    slice, pages = files.slice(section).value, files.own_pages(section).value
    if slice is None or pages is None or name in (pages.root.written[:1] + pages.root.written[-1:]):
        return True
    return any(battle.when and (page := pages.page_of(battle.id)) and page.id == name for battle in slice.battles)


def phase_pages_run_forward(files, section, battle):
    """B9: the phase pages of the battle, as they are written, are in order with the pages beside them, the first page
    of the next section too. P8 holds the brief's days of them; the battle coordinator may open a phase on another.
    Where it is the page after them that has to move, the section coordinator is asked, or the overseer for a day that
    is the brief's: the battle coordinator may change neither."""
    after = [number for number in files.sections() if number > section][:1]
    order = ListOrder([(number, files.data(files.plan_file(number, "pages"))[0]) for number in (section, *after)])
    for step, ahead in order.back():
        if battle in (step.battle, ahead.battle):
            name = step.name[1:-1]
            theirs = step.battle is None and step.section == section and not day_is_the_briefs(files, section, name)
            yield Fault(order.line(step, ahead), "B9", SECTION if theirs else OVERSEER, f"B9 {name}")


def names_of(files):
    names = files.names_file().value
    return names.entries if names else []


def commanders_take_the_name(files, section, battle):
    """N5: a commander that is an `other_forms` of an entry, letter for letter, takes the entry's `name`."""
    plan = files.battle(section, battle).value
    other = {form: entry.name for entry in names_of(files) for form in entry.other_forms or ()}
    for commander in plan.commanders if plan else ():
        for person in people_of(commander):
            if person in other:
                yield Fault(
                    f"battles/{battle}.yaml: `{other[person]}`, the `name` of names.yaml, in place of its other "
                    f"form `{person}`, for the commander `{commander}`",
                    "N5",
                )


def battle_words_are_named(files, section, battle):
    """N8: each word with a capital in what a battle's phase pages are told from is a word the names write, by
    the test of N7: the `tells` of each phase page, the plan's `prelude`, a phase's `opens` and `decides` and a
    move's `does`. A commander is held to a whole form by N5 and the task `name-battle-people`."""
    names = names_read(files)
    if names is None or files.story.name in PLANNED_BEFORE_N7:
        return
    pages, plan = files.phase_pages(section, battle).value, files.battle(section, battle).value
    file = f"battles/{battle}.yaml"
    pieces = [
        (("pages.yaml, a phase page", f"in the `tells` of the page `{page.id}`"), page.tells)
        for page in (pages.pages if pages else ())
    ]
    if plan and plan.prelude:
        pieces.append(((file, "in `prelude`"), plan.prelude))
    for phase in plan.phases if plan else ():
        pieces += [((file, f"in the `{part}` of the phase `{phase.page}`"), getattr(phase, part))
                   for part in ("opens", "decides")]
        pieces += [((file, f"in the `does` of the unit `{move.unit}` of the phase `{phase.page}`"), move.does)
                   for move in phase.moves]
    said = lower_words(names, [says for _, says in said_by_claims(files)])
    said |= lower_words(names, [text for _, text in section_prose(files, section)])
    for (where_file, where), run, opens in unnamed_in(names, pieces, said):
        yield unnamed_line(where_file, where, run, opens, "N8")


def card_figures(files, section, battle):
    plan = files.battle(section, battle).value
    if plan is not None:
        file = f"battles/{battle}.yaml"
        yield from figures(file, battle, plan.card.sides, *evidence(files))
        yield from losses_are_accounted(files, file, battle, plan.card.sides, plan.sides)


def its_card_holds(files, section, battle):
    pages, plan = files.own_pages(section).value, files.map(section).value
    page = pages.page_of(battle) if pages else None
    entry = plan.pages.get(page.id) if plan and page else None
    given = [image.name for _, image in images(files, section) if image.on == f"card {battle}"]
    yield from card_holds(files, battle, page.id if page else None, entry.bbox if entry else None, given, True)


def near(one, other, most=2):
    """True where two names are one or two letters apart."""
    if one == other or abs(len(one) - len(other)) > most:
        return False
    row = list(range(len(other) + 1))
    for i, a in enumerate(one, 1):
        row, last = [i], row
        for j, b in enumerate(other, 1):
            row.append(min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a != b)))
    return row[-1] <= most


def battle_notes(files, section, battle):
    """What fails nothing and goes to the fact checker: a commander one or two letters from a form of names.yaml
    (N5), and how many moves of each phase are reconstructions."""
    plan = files.battle(section, battle).value
    if plan is None:
        return
    forms = {form for entry in names_of(files) for form in (*entry.written, *(entry.other_forms or ()))}
    find = finders(forms)
    for commander in plan.commanders:
        for person in people_of(commander):
            close = sorted(form for form in forms if near(person, form))
            if close and not named(person, find):
                yield f"battles/{battle}.yaml: the commander `{person}` is near `{close[0]}` of names.yaml"
    for phase in plan.phases:
        if phase.reconstructed:
            yield (
                f"battles/{battle}.yaml: {phase.reconstructed} of the {len(phase.moves)} moves of the phase "
                f"`{phase.page}` are reconstructions"
            )


validation(
    "battle-plan",
    BattlePlan,
    battle_file,
    battle_form,
    (
        sources_are_fetched,
        ground_is_there,
        phases_are_the_briefs,
        phase_pages_follow_their_page,
        phase_pages_run_forward,
        commanders_take_the_name,
        card_figures,
        its_card_holds,
        battle_words_are_named,
    ),
    per=("section", "battle"),
    says="the plan of the battle `{battle}`",
    notes=battle_notes,
    stead=planned_or_ruled,
)
