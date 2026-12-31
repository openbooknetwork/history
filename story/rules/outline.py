"""The validations of `outline`: the brief, the two lists of addresses, the source map, the rulings and the rules.
Rule ids are those of the spec: O1 to O34, F11."""

import re
from pathlib import Path

from story.articles import Articles
from story.brief import differ, moment
from story.forms import prose
from story.forms.base import SLUG, Fault
from story.forms.articles import Answers
from story.forms.brief import Brief
from story.forms.files import DAYS_UNGIVEN, UNDATED, articles_reviewed, ends_judged, lines
from story.forms.rulings import Rulings
from story.forms.sources import NONE, SourceMap
from story.pageorder import BriefOrder
from story.quotes import WORDS, holds, length, squash
from story.rules import validation

KINDS = ", ".join(prose.KINDS)


def plan(name):
    return lambda story: Path(story) / ".plan" / name


def at_root(name):
    return lambda story: Path(story) / name


# the brief


def brief_form(files):
    yield from lines(files.brief())
    if not files.written(files.plan / "brief.md"):
        yield Fault("brief.md is not written")


def brief_text_agrees(files):
    """O2, O3, O6, O11: `brief.md` says of each section what its entry says."""
    brief, text = files.brief().value, files.text(files.plan / "brief.md")
    if brief is None or text is None:
        return
    told = prose.brief_sections(text)
    if told is None:
        yield Fault("brief.md: the heading `## Sections`", "O11")
        return
    for section in brief.sections:
        part, name = told.get(section.number), f"for the section {section.number}"
        if part is None:  # story.brief.Brief.lacks asks for the heading
            continue
        if part["years"] != section.years:
            yield Fault(
                f"brief.md: the `years` of its entry, {section.years}, letter for letter in its heading {name}", "O2"
            )
        pages = re.match(r"\d+", part.get("Pages", ""))
        if not pages or int(pages[0]) != section.pages:
            yield Fault(f"brief.md: the `pages` of its entry, {section.pages}, under `**Pages:**` {name}", "O3")
        ticked, ids = prose.ticked(part.get("Battles")), section.battles.written
        for battle in ids:
            if battle not in ticked:
                yield Fault(f"brief.md: the battle id `{battle}` in backticks under `**Battles:**` {name}", "O6")
        for word in dict.fromkeys(ticked):
            if word not in ids:
                yield Fault(
                    f"brief.md: no `{word}` in backticks under `**Battles:**`, which is no battle id of its "
                    f"entry, {name}",
                    "O6",
                )
        if not part.get("Tells"):
            yield Fault(f"brief.md: `**Tells:**` with a line or more {name}", "O11")


def story_file(files):
    """O12: `story.yaml` is there when the brief is, with `id` as the folder's name, `title` and `languages`."""
    data, fault = files.data(files.story / "story.yaml")
    if fault:
        yield Fault(fault.line, "O12")
        return
    data = data if isinstance(data, dict) else {}
    if data.get("id") != files.story.name:
        yield Fault(f"story.yaml: the `id` {files.story.name}, the name of its folder", "O12")
    if not (isinstance(data.get("title"), str) and data["title"].strip()):
        yield Fault("story.yaml: its `title`", "O12")
    languages = data.get("languages")
    if not (isinstance(languages, list) and languages and all(isinstance(one, str) for one in languages)):
        yield Fault("story.yaml: `languages`, a list of one language or more", "O12")


def no_stray_folder(files):
    """F11: each folder `<number>-<id>` of the plan, and each slice, is of a section of the brief."""
    data, _ = files.data(files.plan / "brief.yaml")
    entries = data.get("sections") if isinstance(data, dict) else None
    if not isinstance(entries, list):
        return
    entries = [entry for entry in entries if isinstance(entry, dict)]
    folders = {f"{entry.get('number')}-{entry.get('id')}" for entry in entries}
    numbers = {str(entry.get("number")) for entry in entries}
    for name in files.names(files.plan):
        if re.fullmatch(rf"\d{{3}}-{SLUG}", name) and name not in folders and (files.plan / name).is_dir():
            yield Fault(f"brief.yaml: a section for the folder `{name}` of the plan, or no such folder", "F11")
    for name in files.names(files.plan / "brief"):
        if re.fullmatch(r"\d{3}\.(?:md|yaml)", name) and name[:3] not in numbers:
            yield Fault(f"brief.yaml: a section for the slice `brief/{name}`, or no such slice", "F11")


def battles_give_their_days(files):
    """O14: each battle gives the day its page opens, and one with phases the day of each phase page. `pre-plan` lists
    no phase page, so an order that no build takes was agreed there."""
    brief = files.brief().value
    excused = Path(files.story).name in DAYS_UNGIVEN
    for section in brief.sections if brief else ():
        for battle in section.battles:
            where = f"for the battle `{battle.id}` of the section {section.number}"
            if battle.when is None and (battle.phase_days or not excused):
                yield Fault(f"brief.yaml: `when`, the day its page opens, {where}", "O14")
            if battle.phases and battle.phase_days is None and not excused:
                yield Fault(f"brief.yaml: `phase_days`, the day each phase page opens, {where}", "O14")


def days_run_forward(files):
    """O9: the days the brief gives are in the order the build holds the pages to."""
    brief = files.brief().value
    order = BriefOrder(brief)
    for step, ahead in order.back() if brief else ():
        yield Fault(order.line(step, ahead), "O9")


validation(
    "brief",
    Brief,
    plan("brief.yaml"),
    brief_form,
    (brief_text_agrees, story_file, no_stray_folder, battles_give_their_days, days_run_forward),
    says="the brief",
    unit="sections",
)


# the two lists of addresses


def address_faults(name, text, wikipedia=False):
    """O14, and O15 for a list of articles alone: one address a line with what it is after `#`, none twice."""
    seen = set()
    for number, address, note, line in prose.url_lines(text or ""):
        where = f"for the line {number}"
        if address is None:
            yield Fault(f"{name}: one address that starts `http`, with what it is after `#`, {where}", "O14")
            continue
        if not note:
            yield Fault(f"{name}: what the address is, after `#`, {where}", "O14")
        if address in seen:
            yield Fault(f"{name}: an address once, and it has {address} twice, {where}", "O14")
        seen.add(address)
        if wikipedia and not prose.WIKIPEDIA.fullmatch(address):
            yield Fault(
                f"{name}: an article of Wikipedia, `https://<language>.wikipedia.org/wiki/<title>`, {where}", "O15"
            )


def addresses(name, wikipedia):
    def rule(files):
        return address_faults(name, files.text(files.story / name), wikipedia)

    rule.__name__ = "addresses"
    return rule


validation(
    "wikipedia-urls",
    None,
    at_root("wikipedia.urls"),
    addresses("wikipedia.urls", True),
    says="the list of articles",
    unit="lines",
)
validation(
    "references-urls",
    None,
    at_root("references.urls"),
    addresses("references.urls", False),
    says="the list of references",
    unit="lines",
)


# the review of the list of articles


def answers_form(files):
    return lines(files.answers())


def listed_before(files):
    """The whole answer for a story of LISTED_BEFORE_REVIEW: nothing, since its list has no review."""
    return None if articles_reviewed(files.story) else []


def answers_are_of_the_list_as_it_stands(files):
    """O32: `read` is the fingerprint of the list and its articles now. Answers given on an earlier list, or on an
    article that was fetched again since, say nothing of this one."""
    answers = files.answers().value
    if answers is not None and answers.read != Articles(files.story, files.text).fingerprint():
        yield Fault(
            "articles.yaml: `read` as the first line of the file the first command writes now: a line of "
            "wikipedia.urls or a fetched article changed since these answers were given",
            "O32",
        )


def one_answer_for_each_line(files):
    """O33: each article of the list has exactly one entry, and no entry is of a title the list lacks."""
    answers = files.answers().value
    if answers is None:
        return
    titles, given = Articles(files.story, files.text).titles, list(answers.articles.written)
    for title in dict.fromkeys(titles):
        if given.count(title) != 1:
            yield Fault(
                f"articles.yaml: one entry for the article `{title}` of wikipedia.urls, and it has "
                f"{given.count(title)}",
                "O33",
            )
    for title in dict.fromkeys(given):
        if title not in titles:
            yield Fault(f"articles.yaml: no entry for `{title}`, which no line of wikipedia.urls names", "O33")


validation(
    "article-review",
    Answers,
    plan("articles.yaml"),
    answers_form,
    (answers_are_of_the_list_as_it_stands, one_answer_for_each_line),
    says="the review of the articles",
    unit="articles",
    stead=listed_before,
)


# the source map


def source_map_form(files):
    yield from lines(files.sources())
    if not files.written(files.plan / "sources.md"):
        yield Fault("sources.md is not written")


def a_key_for_each_section(files):
    """O17, and O27 for `dates`: `coverage`, `read` and `dates` each have a key for each section of the brief and
    no other. A story of UNDATED is not asked for `dates`."""
    sources, brief = files.sources().value, files.brief().value
    if sources is None or brief is None:
        return
    numbers = list(brief.sections.written)
    for part, rule in (("coverage", "O17"), ("read", "O17"), ("dates", "O27")):
        keys = getattr(sources, part)
        if keys is None:
            if files.story.name not in UNDATED:
                yield Fault(f"sources.yaml: {SourceMap.wants[part]}", rule)
            continue
        for number in numbers:
            if number not in keys:
                yield Fault(f"sources.yaml: an entry under `{part}` for the section {number}", rule)
        for key in keys:
            if key not in numbers:
                yield Fault(f"sources.yaml: no key {key} under `{part}`, which is no section of the brief", rule)


def read_files_have_rows(files):
    """O18, O19: each file of `read` is a fetched file with a row of one kind alone, and a section's `coverage` is
    the set of the kinds of its `read` files."""
    sources, rows = files.sources().value, files.works()
    if sources is None or rows is None:
        return
    fetched = files.fetched()
    for name, kind in rows.items():
        if kind not in prose.KINDS:
            yield Fault(
                f"sources.md: a kind alone in the Kind cell, one of {KINDS}, with nothing after it, for `{name}`", "O18"
            )
    for number, names in sources.read.items():
        whole = True
        for name in names:
            if name not in fetched:
                whole = False
                yield Fault(
                    f"sources.yaml: a fetched file, in place of `{name}`, under `read` for the section {number}", "O18"
                )
            elif name not in rows:
                whole = False
                yield Fault(f"sources.md: a row under `## Works` for `{name}`, which the section {number} reads", "O18")
            elif rows[name] not in prose.KINDS:
                whole = False
        kinds = {rows[name] for name in names} if whole else None
        if whole and number in sources.coverage and set(sources.coverage[number]) != kinds:
            yield Fault(
                f"sources.yaml: the kinds of its `read` files, {', '.join(sorted(kinds)) or 'none'}, under "
                f"`coverage` for the section {number}",
                "O19",
            )


def unread_is_told(files):
    """O22: `sources.md` has the heading `## Unread`."""
    text = files.text(files.plan / "sources.md")
    if text is not None and "Unread" not in prose.headings(text):
        yield Fault("sources.md: the heading `## Unread`", "O22")


def a_battle_entry_for_each_battle(files):
    """O23: `battles` has an entry for each battle id of the brief and no other, each of its files is fetched, and
    each battle id stands in backticks in a "Battles:" part of `sources.md`."""
    sources, brief = files.sources().value, files.brief().value
    if sources is None:
        return
    fetched, text = files.fetched(), files.text(files.plan / "sources.md")
    told = prose.ticked(prose.battle_parts(text)) if text is not None else None
    ids = [name for section in brief.sections for name in section.battles.written] if brief else None
    for name in ids or ():
        if name not in sources.battles:
            yield Fault(f"sources.yaml: an entry under `battles` for the battle `{name}` of the brief", "O23")
    for name, entry in sources.battles.items():
        if ids is not None and name not in ids:
            yield Fault(f"sources.yaml: no entry under `battles` for `{name}`, which is no battle of the brief", "O23")
        for file in entry.files:
            if file not in fetched:
                yield Fault(f"sources.yaml: a fetched file, in place of `{file}`, for the battle `{name}`", "O23")
        if told is not None and name not in told:
            yield Fault(f'sources.md: the battle id `{name}` in backticks in the "Battles:" part of its section', "O23")


def dates_are_read(files):
    """O28: each source of `dates` names a fetched file with a row in the Works table, and its quote has four words
    or more and stands in the file."""
    sources, rows = files.sources().value, files.works()
    if sources is None or rows is None or not sources.dates:
        return
    fetched, texts = files.fetched(), {}
    for number, entry in sources.dates.items():
        for key in ("first", "last"):
            where = f"under `dates` for the `{key}` of the section {number}"
            for source in getattr(entry, key).sources:
                name = source.file
                if name not in fetched:
                    yield Fault(f"sources.yaml: a fetched file, in place of `{name}`, {where}", "O28")
                elif prose.row_of(name, rows) not in rows:
                    yield Fault(
                        f"sources.yaml: a file with a row under `## Works` of sources.md, in place of `{name}`, "
                        f"{where}",
                        "O28",
                    )
                elif length(source.quote) < WORDS:
                    yield Fault(f"sources.yaml: a quote of {WORDS} words or more of `{name}`, {where}", "O28")
                else:
                    if name not in texts:
                        texts[name] = squash(files.fetched_text(name) or "")
                    if not holds(texts[name], source.quote):
                        yield Fault(f"sources.yaml: a quote that stands in `{name}`, {where}", "O28")


def a_point_for_each_other_date(files):
    """O29: an end of a section has a point `<number>-first` or `<number>-last` where a source gives another date
    than the brief, or where the brief gives a day that no source but Wikipedia gives. It asks one way only: a point
    may stay once the brief has taken the date, so a ruled point is never asked away (O25).

    A section that rests on Wikipedia alone is not asked for the second: `agree-coverage` rules on the whole of
    it, and a point there would have nothing to be ruled by. Nor is an end with a source whose kind is not known:
    the missing row (O28) or the Kind cell (O18) has its own line, and a second one would ask for a point that the
    kind may make needless."""
    sources, brief, rows = files.sources().value, files.brief().value, files.works()
    if sources is None or brief is None or rows is None or not sources.dates:
        return
    for section in brief.sections:
        entry, number = sources.dates.get(section.number), section.number
        for key in ("first", "last") if entry else ():
            told, given, point = getattr(section, key), getattr(entry, key).sources, f"{number}-{key}"
            if point in sources.points.written:
                continue
            asks = f"sources.yaml: a point `{point}` under `against-the-brief`, since"
            other = next((source for source in given if differ(source.when, told)), None)
            kinds = [rows.get(prose.row_of(source.file, rows)) for source in given]
            kinds = [kind if kind in prose.KINDS else None for kind in kinds]
            better = any(kind != "wikipedia" and len(moment(source.when)) == 3 for source, kind in zip(given, kinds))
            if other:
                yield Fault(
                    f"{asks} `{other.file}` gives {other.when} and the brief's `{key}` is {told}, for the section "
                    f"{number}",
                    "O29",
                )
            elif len(moment(told)) == 3 and number not in sources.thin and not better and None not in kinds:
                yield Fault(
                    f"{asks} no source that is not wikipedia gives the day of the brief's `{key}`, {told}, for the "
                    f"section {number}",
                    "O29",
                )


def ends_name_their_battle(files):
    """O30: each end of `dates` names under `battle` the battle its page carries, a battle of its section in the
    brief, or says `none`. `opens` is free text, which no rule can read: `battle` is all that tells code which page
    an end is, and O31 and P7 rest on it. A story of ENDS_UNNAMED is not asked for it."""
    sources, brief = files.sources().value, files.brief().value
    if sources is None or brief is None or not ends_judged(files.story, sources):
        return
    for number, key, end in sources.ends:
        section, where = brief.section(number), f"under `dates` for the `{key}` of the section {number}"
        if end.battle is None:
            yield Fault(
                f"sources.yaml: `battle`, the id of the battle the section's {key} page carries, or the word none, "
                f"{where}",
                "O30",
            )
        elif end.battle != NONE and section and end.battle not in section.battles.written:
            yield Fault(
                f"sources.yaml: a battle of its section in the brief, or the word none, in place of `{end.battle}`, "
                f"as the `battle` {where}",
                "O30",
            )


validation(
    "source-map",
    SourceMap,
    plan("sources.yaml"),
    source_map_form,
    (
        a_key_for_each_section,
        read_files_have_rows,
        unread_is_told,
        a_battle_entry_for_each_battle,
        dates_are_read,
        a_point_for_each_other_date,
        ends_name_their_battle,
    ),
    says="the source map",
    needs=lambda files: [files.plan / "brief.yaml"],
)


# the rulings


def rulings_form(files):
    return lines(files.rulings())


def phases_rest_on_positions(files):
    """O24: a battle has `phases: true` in the brief only where a file gives the positions of both sides, or a
    ruling `keep-phases` lets it go on. It speaks while `rulings.yaml` is not written too: a story has no ruling
    until its first, and the phases are judged before the brief is agreed."""
    brief, sources, rulings = files.brief().value, files.sources().value, files.rulings().value
    if brief is None or sources is None or rulings is None:
        return
    for name, battle in brief.battles.items():
        known = sources.battles.get(name)
        ruled = rulings.of_battle(name, "keep-phases") or rulings.of_battle(name, "no-phases")
        if battle.phases and known and not known.positions and not ruled:
            yield Fault(
                f"rulings.yaml: a ruling `keep-phases` under `battles`, or `phases: false` in the brief, since "
                f"sources.yaml names no file with the positions of both sides, for the battle `{name}`",
                "O24",
            )


def rulings_name_what_exists(files):
    """O25, its first half: an entry names a section, a point, a claim or a battle that exists."""
    rulings, brief, sources = files.rulings().value, files.brief().value, files.sources().value
    if rulings is None:
        return
    if brief is not None:
        for entry in rulings.coverage:
            if entry.section not in brief.sections.written:
                yield Fault(f"rulings.yaml: a section of the brief for the entry {entry.section} of `coverage`", "O25")
        ids = [name for section in brief.sections for name in section.battles.written]
        for entry in rulings.battles:
            told = brief.battles.get(entry.battle)
            if entry.battle not in ids:
                yield Fault(f"rulings.yaml: a battle of the brief for the entry `{entry.battle}` of `battles`", "O25")
            elif entry.ruling == "no-phases" and told and not told.phases:
                yield Fault(
                    f"rulings.yaml: no ruling `no-phases` for the battle `{entry.battle}`, which has "
                    "`phases: false` in the brief",
                    "O25",
                )
            elif entry.ruling == "no-phases" and any(
                rulings.of_battle(entry.battle, other) for other in ("keep-phases", "fewer-phases")
            ):
                yield Fault(
                    f"rulings.yaml: one ruling for the battle `{entry.battle}`: `no-phases` leaves it a card alone, "
                    "and it has a ruling that keeps phases too",
                    "O25",
                )
            elif entry.ruling == "fewer-phases" and told and entry.pages and entry.pages >= (told.phase_pages or 0):
                yield Fault(
                    f"rulings.yaml: `pages` under the brief's `phase_pages`, {told.phase_pages or 0}, since it is "
                    f"ruled `fewer-phases`, for the battle `{entry.battle}`",
                    "O25",
                )
    if sources is not None:
        for entry in rulings.points:
            if entry.point not in sources.points.written:
                yield Fault(
                    f"rulings.yaml: a point of sources.yaml for the entry `{entry.point}` of `against-the-brief`", "O25"
                )
    for entry in rulings.thin:
        claims, fault = files.data(files.claims_file(entry.claim[:3]))
        claims = claims.get("claims") if isinstance(claims, dict) else None
        if fault and not fault.line.endswith("is not written"):
            continue  # the claims do not parse: their own validation says so
        ids = [claim.get("id") for claim in claims if isinstance(claim, dict)] if isinstance(claims, list) else []
        if entry.claim not in ids:
            yield Fault(f"rulings.yaml: a claim of the story for the entry {entry.claim} of `thin-claims`", "O25")


def a_lead_page_has_its_day(files):
    """O31: where the page of an end of `dates` carries a battle with `phases: true`, the brief's `first` or `last`
    is a day one of the end's sources gives, and no more exact than that source: a source that names the month
    alone carries no day of the brief. A page list holds no phase page, so that
    end is the battle's lead page: a day of a phase page in the brief passes the outline and fails the page list
    (P6), and both workflows run again. It is no point, so `keep-brief` cannot pass it. An end with no source is not
    judged, nor a story of ENDS_UNNAMED."""
    brief, sources = files.brief().value, files.sources().value
    if brief is None or sources is None or not ends_judged(files.story, sources):
        return
    for number, key, end in sources.ends:
        section, battle = brief.section(number), brief.battles.get(end.battle)
        if not (section and battle and battle.phases and end.sources):
            continue
        told = getattr(section, key)
        exact = len(moment(told) or ())
        if not any(not differ(source.when, told) and len(moment(source.when) or ()) >= exact for source in end.sources):
            days = ", ".join(dict.fromkeys(source.when for source in end.sources))
            yield Fault(
                f"brief.yaml: a `{key}` that a source of the lead page of `{end.battle}` gives, one of {days}, in "
                f"place of {told}, for the section {number}",
                "O31",
            )


def an_end_has_the_day_of_its_battle(files):
    """O34: the battle the source map names for an end of a section opens on the brief's `first` or `last`. They are one
    page, and `pre-plan` holds it to both (P6, P9): with two days no page list could stand."""
    brief, sources = files.brief().value, files.sources().value
    if brief is None or sources is None:
        return
    for number, key, end in sources.ends:
        section, battle = brief.section(number), brief.battles.get(end.battle)
        if section and battle and battle.when and battle.when != getattr(section, key):
            yield Fault(
                f"brief.yaml: one day for the `{key}` and the `when` of `{end.battle}`, which are one page, and it has "
                f"{getattr(section, key)} and {battle.when}, for the section {number}",
                "O34",
            )


validation(
    "rulings",
    Rulings,
    plan("rulings.yaml"),
    rulings_form,
    (phases_rest_on_positions, rulings_name_what_exists, a_lead_page_has_its_day,
     an_end_has_the_day_of_its_battle),
    says="the rulings",
    unit="entries",
    optional=True,
)


# the rules


def rules_open_with_their_title(files):
    """O26: `rules.md` opens with `# Story rules`."""
    text = files.text(files.plan / "rules.md") or ""
    first = next((line.strip() for line in text.splitlines() if line.strip()), "")
    if first != "# Story rules":
        yield Fault("rules.md: `# Story rules` as its first line", "O26")


validation("rules", None, plan("rules.md"), rules_open_with_their_title, says="the story's rules")
