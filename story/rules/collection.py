"""The validations of a collection's plan: `scope`, `overviews`, `events`, `stories`, `brief-sources`, `draft` and
`corrections`. The "story" these are run for is the plan's folder, `collections/.plan/<collection>/`. Rule ids: E of
the events, S of the stories, D of a draft, C of the corrections.

A rule that looks for a quote says nothing while an address of the list its file is from has no file: a fresh checkout
fetches first. What only a historian can judge is no rule: `close`, `silent` and the other lists at the end of this
module are given to the reviewers."""

import re
import unicodedata
from collections import Counter
from pathlib import Path

from story import leadpage
from story.brief import earlier, moment
from story.collection import Collection, brief_data
from story.forms import prose
from story.forms.base import Fault, read_data
from story.forms.brief import Brief
from story.forms.collection import Corrections, Draft, Events, Scope, Stories
from story.quotes import WORDS, length, parts, places, squash
from story.rules import COLLECTION, validation
from story.rules.outline import address_faults


# The pages of a section without its phase pages.
LEAST, MOST = 3, 8
# The most characters a "…" of a quote passes over: its parts are words of one passage.
PASSAGE = 500
# A word in the names and places of more events than this says little about two that share it.
FEW = 6


def at(*names):
    """The path of a file of the plan: a name in braces is a parameter."""
    return lambda story, **params: Path(story).joinpath(*(name.format(**params) for name in names))


# the quotes


def fetched_from(plan, name):
    """The list of addresses and the folder a proof's `file` is of, `<part>/<file>` or `<story>/<file>`: None where
    it opens with neither."""
    head, _, rest = name.partition("/")
    if not rest or "/" in rest:
        return None
    if head in plan.parts:
        return (*plan.part_sources(head), rest)
    # by its list and not by `members`: a story that is renamed, merged or not in form now left its sources here, and
    # the event they prove is no surveyor's fault
    if plan.files.written(plan.member_sources(head)[0]):
        return (*plan.member_sources(head), rest)
    return None


def spots(body, quote):
    """Where a squashed text holds a quote, a (start, end) each: its parts in order, each within a passage of the one
    before it."""
    return list(places(body, parts(quote), PASSAGE))


def body(plan, file):
    """The squashed text of a proof's `file`, or None where it is not there."""
    of = fetched_from(plan, file)
    text = plan.files.text(of[1] / of[2]) if of else None
    return None if text is None else squash(text)


def quote_faults(plan, quotes, name, rule, entry):
    """The quotes that do not stand in the file they name, a line each."""
    from story.sources import names_of

    for file, quote in quotes:
        of = fetched_from(plan, file)
        if of is None:
            yield Fault(f"{name}: a `file` as `<part>/<file>` or `<story>/<file>`, and it has {file}, for {entry}",
                        rule)
            continue
        urls, folder, bare = of
        listed = [names_of(address) for _, address, *_ in prose.url_lines(plan.files.text(urls) or "") if address]
        here = set(plan.files.names(folder))
        if any(names[0] not in here for names in listed):
            continue  # the fetch says what is missing
        text = plan.files.text(folder / bare) if any(bare in names for names in listed) else None
        if text is None:
            yield Fault(f"{name}: a file that {urls.name} fetches, and it has {file}, for {entry}", rule)
        elif length(quote) < WORDS:
            yield Fault(f"{name}: a quote of {WORDS} words or more from {file} for {entry}", rule)
        elif not spots(squash(text), quote):
            yield Fault(f"{name}: a quote that stands in {file}, the parts beside a … in one passage, and it has "
                        f"\"{quote[:60]}\", for {entry}", rule)


# scope.yaml, and the two kinds of lists of addresses


validation("scope", Scope, at("scope.yaml"), lambda files: Collection(files.story, files).scope().faults,
           of=COLLECTION, says="the scope", unit="parts")


def overviews(files, part):
    return address_faults(f"sources/{part}.urls", files.text(files.story / "sources" / f"{part}.urls"))


def member_urls(files, member):
    return address_faults("sources.urls", files.text(files.story / "stories" / member / "sources.urls"))


validation("overviews", None, at("sources", "{part}.urls"), overviews, of=COLLECTION, per=("part",),
           says="the overviews of the part {part}", unit="lines")
validation("brief-sources", None, at("stories", "{member}", "sources.urls"), member_urls, of=COLLECTION,
           per=("member",), says="the list of sources of {member}", unit="lines")


# events/<part>.yaml


def events_form(files, part):
    return Collection(files.story, files).events_of(part).faults


def events_across(files, part):
    """E1: an event is in one part's list. The fault is of the later part, so that one surveyor alone is asked."""
    plan = Collection(files.story, files)
    events = plan.events_of(part).value
    for other in plan.parts[: plan.parts.index(part)] if part in plan.parts else ():
        ahead = plan.events_of(other).value
        for name in dict.fromkeys(events.events.written if events and ahead else ()):
            if name in ahead.events.written:
                yield Fault(f"events/{part}.yaml: no event `{name}`, which the part `{other}` has already", "E1")


def events_in_scope(files, part):
    """E2: an event lies inside the years of the scope."""
    plan = Collection(files.story, files)
    events, scope = plan.events_of(part).value, plan.scope().value
    for event in events.events if events and scope else ():
        if earlier(moment(event.first), moment(scope.first)) or earlier(moment(scope.last), moment(event.last)):
            yield Fault(f"events/{part}.yaml: dates from {scope.first} to {scope.last}, the years of the scope, for "
                        f"the event `{event.id}`", "E2")


def events_proved(files, part):
    """E4: each quote stands in the file it names."""
    plan = Collection(files.story, files)
    events = plan.events_of(part).value
    for event in events.events if events else ():
        yield from quote_faults(plan, event.quotes, f"events/{part}.yaml", "E4", f"the event `{event.id}`")


validation("events", Events, at("events", "{part}.yaml"), events_form,
           (events_across, events_in_scope, events_proved), of=COLLECTION, per=("part",),
           says="the events of the part {part}", unit="events")


# stories.yaml


def one_owner(files):
    """S1, S2: every event has one owner or is left out, and no story names what it owns or what is left out."""
    plan = Collection(files.story, files)
    stories, events = plan.stories().value, plan.events()
    if stories is None or events is None or not stories.stories.whole:
        return
    owners = {}
    for story in stories.stories:
        for name in story.owns.written:
            owners.setdefault(name, []).append(story.id)
    left = list(stories.left_out.written)
    for name, of in owners.items():
        if len(of) > 1:
            yield Fault(f"stories.yaml: one owner for the event `{name}`, and it has {', '.join(of)}", "S1")
        if name in left:
            yield Fault(f"stories.yaml: the event `{name}` with an owner or under `left_out`, and not both", "S1")
    for name in events:
        if name not in owners and name not in left:
            yield Fault(f"stories.yaml: an owner for the event `{name}`, or a reason under `left_out`", "S1")
    for name in dict.fromkeys([*owners, *left]):
        if name not in events:
            yield Fault(f"stories.yaml: no event `{name}`, which no list has", "S1")
    for story in stories.stories:
        for name in dict.fromkeys(story.mentions):
            where = f"for the story `{story.id}`"
            if name in story.owns.written:
                yield Fault(f"stories.yaml: no mention of `{name}`, which it owns, {where}", "S2")
            elif name not in owners:
                yield Fault(f"stories.yaml: no mention of `{name}`, which no story owns, {where}", "S2")
            elif story.mentions.count(name) > 1:
                yield Fault(f"stories.yaml: one mention of `{name}` {where}", "S2")


def told_as(files):
    """S3: phases are of a battle whose positions a map can show."""
    plan = Collection(files.story, files)
    stories, events = plan.stories().value, plan.events() or {}
    for story in stories.stories if stories else ():
        for owned in story.owns:
            event = events.get(owned.event)
            if event and owned.told == "phases" and not event.positions:
                yield Fault(f"stories.yaml: `as: page` for the event `{owned.event}` of the story `{story.id}`, "
                            "which is no battle with `positions: true`", "S3")


def sizes(files):
    """S4: a story keeps to the pages of the scope."""
    plan = Collection(files.story, files)
    stories, scope = plan.stories().value, plan.scope().value
    for story in stories.stories if stories and scope else ():
        if story.pages > scope.max_pages:
            yield Fault(f"stories.yaml: {scope.max_pages} pages at most, and its events take {story.pages}, for the "
                        f"story `{story.id}`", "S4")
        # a line is no page, and phase pages stand beside the pages of a section (D1)
        most = sum(1 if owned.told == "phases" else owned.count for owned in story.owns)
        if story.owns.whole and most < LEAST:
            yield Fault(f"stories.yaml: {LEAST} pages or more without phase pages, as one section has, and its events "
                        f"give {most}, for the story `{story.id}`", "S4")


_MONTHS = "January|February|March|April|May|June|July|August|September|October|November|December"
_YEAR = (rf"(?:(?:(?:\d{{1,2}} )?(?:{_MONTHS})|[Ee]arly|[Mm]id|[Ll]ate|[Ss]pring|[Ss]ummer|[Aa]utumn|[Ww]inter)[ -])?"
         r"(\d{1,4})")
_YEARS = re.compile(rf"{_YEAR}(?:(?:\s*[–—/-]\s*|\s+to\s+){_YEAR})?")


def span(years):
    """The first and the last year a text of years names: "October 1939 – 1945", "1914–15", "98 – 117". None for any
    other text, such as "the 1930s" or "1939 – present": the rule then says nothing."""
    read = _YEARS.fullmatch(years.strip())
    if not read:
        return None
    one, other = read[1], read[2] or read[1]
    if int(other) < int(one) and len(other) < len(one):
        # "1914–15": the end is short by the digits it shares with the start
        other = one[:-len(other)] + other
    return (int(one), int(other)) if int(one) <= int(other) else None


def inside_its_years(files):
    """S5: an event lies inside the years of the story that owns it. Years before the era are not read."""
    plan = Collection(files.story, files)
    stories, events = plan.stories().value, plan.events() or {}
    for story in stories.stories if stories else ():
        years = span(story.years)
        for owned in story.owns if years else ():
            event = events.get(owned.event)
            if event and moment(event.first)[0] > 0 and not (
                    years[0] <= moment(event.first)[0] and moment(event.last)[0] <= years[1]):
                yield Fault(f"stories.yaml: `years` that hold the event `{owned.event}`, {event.first} to "
                            f"{event.last}, for the story `{story.id}`", "S5")


def no_name_twice(files):
    """S6: a story's id is no part's, since a proof names its folder by either."""
    plan = Collection(files.story, files)
    for name in plan.members:
        if name in plan.parts:
            yield Fault(f"stories.yaml: an `id` that is no part of the scope for the story `{name}`", "S6")


validation("stories", Stories, at("stories.yaml"), lambda files: Collection(files.story, files).stories().faults,
           (one_owner, told_as, sizes, inside_its_years, no_name_twice), of=COLLECTION, says="the stories",
           unit="stories")


# stories/<story>/draft.yaml


def _draft(files, member):
    """The plan, the draft, the story and the events, or None where one of them does not stand yet."""
    plan = Collection(files.story, files)
    draft, stories, events = plan.draft(member).value, plan.stories().value, plan.events()
    story = stories.story(member) if stories else None
    return (plan, draft, story, events) if draft and story and events is not None else None


def _pages(draft):
    """Each page with its name in a line."""
    for section in draft.sections:
        for place, page in enumerate(section.pages, 1):
            yield section, place, page, f"for the page {place} of the section {section.number}"


def of_the_cut(files, member):
    """D7: the draft was written from the story's events as they are."""
    plan = Collection(files.story, files)
    draft, now = plan.draft(member).value, plan.cut_digest(member)
    if draft and now and draft.events != now:
        yield Fault(f"draft.yaml: `events: \"{now}\"`, once the draft keeps to events.yaml as it now is", "D7")


def makes_a_brief(files, member):
    """D1: the brief made of the draft keeps to the form `outline` holds it to, and a section has three to eight
    pages without its phase pages."""
    found = _draft(files, member)
    if not found or not found[1].whole:
        return
    plan, draft, _, events = found
    numbers = [section.number for section in draft.sections]
    if numbers != sorted(set(numbers)):
        yield Fault(f"draft.yaml: the sections in the order of their numbers, no number twice, and it has "
                    f"{', '.join(numbers)}", "D1")
    if re.search(r"^\s*#", draft.opening, re.M):
        # a heading would be read as a section of the brief
        yield Fault("draft.yaml: an `opening` with no line that starts with `#`", "D1")
    for section in draft.sections:
        if not LEAST <= len(section.pages) <= MOST:
            yield Fault(f"draft.yaml: three to eight pages without phase pages, and it has {len(section.pages)}, for "
                        f"the section {section.number}", "D1")
    if all(section.pages for section in draft.sections):
        scope = plan.scope().value
        data = brief_data(draft, events, scope.max_pages if scope else 50)
        yield from read_data(Brief, data, "draft.yaml, as a brief").faults


def in_time_order(files, member):
    """D2: the pages of a section run forward, each held to every page before it."""
    found = _draft(files, member)
    for section in found[1].sections if found else ():
        latest = None  # the last page that gave a day: "1939-12" between two days hides no step back
        for place, page in enumerate(section.pages, 1):
            now, where = moment(page.when), f"for the page {place} of the section {section.number}"
            if latest and earlier(now, latest):
                yield Fault(f"draft.yaml: a `when` that is not before that of a page ahead of it, and it has "
                            f"{page.when}, {where}", "D2")
            if latest is None or len(now) >= len(latest) or earlier(latest, now):
                latest = now


def tells_its_events(files, member):
    """D3: each owned event is told, once or on as many pages as it has, and no page names an event of another
    story that this one does not mention."""
    found = _draft(files, member)
    if not found or not found[1].whole or not found[2].owns.whole:
        return
    _, draft, story, _ = found
    told, named = {}, set()
    for _, _, page, where in _pages(draft):
        for name in dict.fromkeys(page.events):
            told[name] = told.get(name, 0) + 1
            if name not in story.owns.written:
                yield Fault(f"draft.yaml: no `{name}` under `events`, which the story does not own, {where}", "D3")
        for name in page.mentions:
            named.add(name)
            if name not in story.mentions:
                yield Fault(f"draft.yaml: no `{name}` under `mentions`, which the story does not name, {where}", "D3")
    for owned in story.owns:
        count, most = told.get(owned.event, 0), max(owned.pages or 1, 1)
        if not count:
            yield Fault(f"draft.yaml: a page that tells the event `{owned.event}`", "D3")
        elif count > most:
            yield Fault(f"draft.yaml: the event `{owned.event}` on {most} page{'s' if most > 1 else ''} at most, and "
                        f"it is on {count}", "D3")
    for name in story.mentions:
        if name not in named:
            yield Fault(f"draft.yaml: a page that mentions the event `{name}`", "D3")


def on_the_day(files, member):
    """D4, D6: a page starts on the day its event begins, or says why not and proves its own day. The first and the
    last page of a section have a proof."""
    found = _draft(files, member)
    for section, place, page, where in _pages(found[1]) if found else ():
        event = found[3].get(page.opens)
        if event and page.when != event.first and not (page.instead and page.proof):
            yield Fault(f"draft.yaml: `when: \"{event.first}\"`, the day `{page.opens}` begins, or `instead` with the "
                        f"reason and a `proof` of the page's own day, {where}", "D4")
        if event and page.when == event.first and page.instead:
            yield Fault(f"draft.yaml: no `instead`, since the page starts on the day of its event, {where}", "D4")
        if place in (1, section.pages.count) and page.proof is None:
            yield Fault(f"draft.yaml: a `proof` of its day, as the {'first' if place == 1 else 'last'} page of the "
                        f"section, {where}", "D6")


def quotes_stand(files, member):
    """D6: the quote of each proof stands in its file."""
    found = _draft(files, member)
    for _, place, page, where in _pages(found[1]) if found else ():
        if page.proof:
            yield from quote_faults(found[0], [(page.proof.file, page.proof.quote)], "draft.yaml", "D6",
                                    where.removeprefix("for "))


def battles_and_phases(files, member):
    """D5, D8: a page's battle is one the story owns; its phases keep to the battle's days and to the count the
    planner gave; the page before them tells no later day."""
    found = _draft(files, member)
    if not found or not found[1].whole:
        return
    _, draft, story, events = found
    owns, carried = {owned.event: owned for owned in story.owns}, []
    for _, _, page, where in _pages(draft):
        if not page.battle:
            continue
        carried.append(page.battle)
        event, owned = events.get(page.battle), owns.get(page.battle)
        if not event or not owned:
            continue  # D3 says so
        if event.kind != "battle":
            yield Fault(f"draft.yaml: a `battle` that is an event of `kind: battle`, and it has `{page.battle}`, "
                        f"{where}", "D5")
        if bool(page.phases) != (owned.told == "phases"):
            yield Fault(f"draft.yaml: {'no `phases`' if page.phases else '`phases`'} for `{page.battle}`, which "
                        f"events.yaml has `as: {owned.told}`, {where}", "D5")
        elif page.phases and len(page.phases) > owned.phase_pages:
            yield Fault(f"draft.yaml: {owned.phase_pages} phases at most for `{page.battle}`, and it has "
                        f"{len(page.phases)}, {where}", "D5")
        for number, phase in enumerate(page.phases or (), 1):
            if earlier(moment(phase.first), moment(event.first)) or earlier(moment(event.last), moment(phase.last)):
                yield Fault(f"draft.yaml: a phase {number} inside the days of `{page.battle}`, {event.first} to "
                            f"{event.last}, {where}", "D5")
        if page.phases:
            lead = {"id": page.opens, "tells": page.tells, "battles": [{"id": page.battle, "phases": True}]}
            first = {"id": "phase-1", "phase_of": page.battle, "when": page.phases[0].first}
            for line in leadpage.late([lead, first], {}):
                yield Fault(f"draft.yaml: {line}, {where}", "D8")
    for name, owned in owns.items():
        if name in events and events[name].kind == "battle" and owned.told != "line" and name not in carried:
            yield Fault(f"draft.yaml: the battle `{name}` under `battle` of a page that tells it", "D5")


validation("draft", Draft, at("stories", "{member}", "draft.yaml"),
           lambda files, member: Collection(files.story, files).draft(member).faults,
           (of_the_cut, makes_a_brief, in_time_order, tells_its_events, on_the_day, quotes_stand, battles_and_phases),
           of=COLLECTION, per=("member",), says="the draft of {member}", unit="pages")


# stories/<story>/corrections.yaml


def corrections_form(files, member):
    plan = Collection(files.story, files)
    return plan.corrections(member).faults if files.written(plan.corrections_file(member)) else ()


def corrections_proved(files, member):
    plan = Collection(files.story, files)
    corrections = plan.corrections(member).value
    for one in corrections.corrections if corrections else ():
        # an answered one is a record: the source it named may have left the list since
        if one.file and one.quote and not one.answered:
            yield from quote_faults(plan, [(one.file, one.quote)], "corrections.yaml", "C2",
                                    f"the correction of `{one.event or 'a missing event'}`")


validation("corrections", Corrections, at("stories", "{member}", "corrections.yaml"), corrections_form,
           (corrections_proved,), of=COLLECTION, per=("member",), optional=True,
           says="the corrections of {member}", unit="corrections")


# what code sees and only a reviewer can judge


def wikipedia(file):
    """True for a file that is an article of Wikipedia."""
    return file.endswith((".wiki", ".infobox.txt"))


def folded(text):
    """A text in lower case with no accents, so that Blücher is Blucher and Tromsø is Tromso."""
    text = unicodedata.normalize("NFKD", text.lower()).translate(str.maketrans("øłđæœß", "oldaos"))
    return "".join(letter for letter in text if not unicodedata.combining(letter))


# Words of a name or a place that say nothing about which event it is.
COMMON = set("""after again against army around attack battle before between campaign city coast death
    east eastern fall falls first fleet force forces from front german great into island islands lake landing last line
    massacre murder near north northern offensive over people port prisoners raid raids river road second siege south
    southern strait the third towards town under west western with""".split())


def words(event):
    """The words that tell an event from another: those of its name and place, of four letters or more."""
    return {word for word in re.findall(r"[^\W\d_]{4,}", folded(f"{event.name} {event.place}")) if word not in COMMON}


def close(events, of=None, apart=False):
    """Pairs of events that may be one under two ids, or one subject told twice: two of one place or name whose days
    overlap; and of two that `of` gives different parts or owners, those begun on one day with no battle among them,
    and those whose days overlap and that share a word few events have. The pairs that `of` parts stand first. With
    `apart`, they stand alone."""
    parted, others, listed = [], [], list(events.values())
    named = {event.id: words(event) for event in listed}
    count = Counter(word for own in named.values() for word in own)
    for number, one in enumerate(listed):
        for other in listed[number + 1:]:
            if earlier(moment(one.last), moment(other.first)) or earlier(moment(other.last), moment(one.first)):
                continue
            between = of is not None and of.get(one.id) != of.get(other.id)
            if apart and not between:
                continue
            same = squash(one.place) == squash(other.place) or squash(one.name) == squash(other.name)
            twins = (between and one.first == other.first and len(moment(one.first)) == 3
                     and "battle" not in (one.kind, other.kind))
            shared = between and any(count[word] <= FEW for word in named[one.id] & named[other.id])
            if same or twins or shared:
                (parted if between else others).append(
                    f"{one.id} ({one.first} to {one.last}) and {other.id} ({other.first} to {other.last})")
    return parted + others


# what is odd in a quote

_ORDINALS = ("first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth "
             "fifteenth sixteenth seventeenth eighteenth nineteenth twentieth").split()
_ORDINALS += [f"twenty-{one}" for one in _ORDINALS[:9]] + ["thirtieth", "thirty-first"]
_TENS = ("", "十", "二十", "三十")


def names_the_day(quote, when):
    """True where a quote holds the number of the day of `when`, or `when` has no day: in the digits of any script, as
    an English word, or in Chinese numerals. A number that is an hour, a month or a part of a larger one is none."""
    now = moment(when)
    if len(now) < 3:
        return True
    _, month, day = now
    text = "".join(str(unicodedata.digit(one)) if one.isdigit() else one
                   for one in unicodedata.normalize("NFKC", quote).lower())
    numeral = _TENS[day // 10] + ("", *"一二三四五六七八九")[day % 10]
    if re.search(rf"\b{_ORDINALS[day - 1]}\b", text) or re.search(rf"(?<![一二三四五六七八九十]){numeral}[日號号]", text):
        return True
    for found in re.finditer(rf"(?<!\d)0?{day}(?!\d)", text):
        before, after = text[:found.start()], text[found.end():]
        of_more = re.match(r"[., ]\d{3}(?!\d)", after) or re.search(r"\d,$", before)
        hour = re.match(r"[.:](\d\d)(?!\d)", after)
        behind = re.search(r"(\d+)[.:]$", before)
        if not (of_more or hour and int(hour[1]) != month or behind and int(behind[1]) != month):
            return True
    return False


def names_the_event(event, near):
    """True where a text names the event or its place, by the first letters of a word, since a name has endings in
    many languages. A text in another script than Latin is not judged."""
    near = folded(near)
    letters = [one for one in near if one.isalpha()]
    if sum(one < "\u0250" for one in letters) * 2 < len(letters):
        return True
    return any(word[:5] in near for word in words(event))


def around(text, spot, more=300):
    """The text before a spot, the spot itself and the text after it."""
    start, end = spot
    return text[max(0, start - more):start], text[start:end], text[end:end + more]


def digits(text):
    """The numbers of a text, each as its digits alone: 6,490 and 6 490 and 6.490 are one number."""
    text = unicodedata.normalize("NFKC", text)
    return {re.sub(r"\D", "", one) for one in re.findall(r"\d{1,3}(?:[., ]\d{3})+(?!\d)|\d+", text)}


def marks(plan, file, quote, when=None, event=None, value=None):
    """What is odd in a quote, in a few words each. None of it is a fault: a reviewer looks."""
    text = body(plan, file)
    found = spots(text, quote) if text is not None else []
    said = [] if found else ["not in its file"]
    if when and not names_the_day(quote, when):
        said.append("does not give the day")
    if len(found) > 1:
        said.append(f"stands {len(found)} times in its file")
    if value and digits(value) - digits(quote):
        said.append("does not give the value")
    if event and found and not names_the_event(event, "".join(around(text, found[0], 600))):
        said.append("neither it nor the text around it names the event or its place")
    return said


def odd_proofs(plan, part):
    """The proofs and figures of a part's events that have a mark, a line each."""
    events, found = plan.events_of(part).value, []
    for event in events.events if events else ():
        quotes = [(one.gives, marks(plan, one.file, one.quote, one.when, event)) for one in event.proof]
        quotes += [(one.what, marks(plan, one.file, one.quote, event=event, value=one.value)) for one in event.figures]
        found += [f"{event.id}, {of}: {'; '.join(said)}" for of, said in quotes if said]
    return found


def odd_pages(plan, member):
    """The proofs of a draft's pages that have a mark, a line each."""
    draft, events = plan.draft(member).value, plan.events() or {}
    return [f"{page.when}, {where}: {'; '.join(said)}" for *_, page, where in (_pages(draft) if draft else ())
            if page.proof and (said := marks(plan, page.proof.file, page.proof.quote, page.when,
                                             events.get(page.opens)))]


def on_wikipedia_alone(events):
    """The events with an end whose day no other source gives."""
    return [event.id for event in events.values() if any(
        all(wikipedia(one.file) for one in event.proof if one.gives == end) for end in {p.gives for p in event.proof})]


def disputed(events):
    return [f"{event.id}: {event.disputed}" for event in events.values() if event.disputed]


def silent(draft):
    """The days between two phases of a battle that no phase tells."""
    found = []
    for _, _, page, where in _pages(draft):
        for ahead, phase in zip(page.phases or (), (page.phases or ())[1:]):
            one, other = leadpage.day_of(ahead.last), leadpage.day_of(phase.first)
            if one and other and (other - one).days > 1:
                found.append(f"{page.battle}: nothing between {ahead.last} and {phase.first}, {where}")
    return found


def instead(draft):
    """The pages that start on another day than their event."""
    return [f"{page.when} for `{page.opens}`, {where}: {page.instead}" for *_, page, where in _pages(draft)
            if page.instead]


def wikipedia_ends(draft):
    """The ends of sections whose day is proved by Wikipedia."""
    return [f"{page.when}, {where}" for section, place, page, where in _pages(draft)
            if place in (1, section.pages.count) and page.proof and wikipedia(page.proof.file)]
