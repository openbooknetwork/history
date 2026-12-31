"""The rules of a collection's plan (story/rules/collection.py), each with a file that breaks it, and what is made of
the plan: the cut of a story's events, the brief and the hand-over."""

import pytest
import yaml

from story import collection, rules
from story.forms.brief import Brief
from story.forms.files import Files
from story.quotes import length
from story.rules import collection as own
from story.tools import hand_over
from tests import a_collection as made

WEST, EAST = "stories/the-west/draft.yaml", "stories/the-east/draft.yaml"


def found(folder, *names):
    return [(fault.rule, fault.line) for name in names or rules.COLLECTION for one in rules.each(name, folder)
            for fault in one.faults]


def pages(files, story=WEST):
    return files[story]["sections"][0]["pages"]


def entry(files, name):
    return next(one for part in ("west", "east") for one in files[f"events/{part}.yaml"]["events"] if one["id"] == name)


def test_the_whole_collection_has_no_fault(tmp_path):
    folder = made.build(tmp_path)
    assert found(folder) == []
    assert all(one.unwritten is None for name in rules.COLLECTION for one in rules.each(name, folder)
               if name != "corrections")


def cases():
    """Each a rule, words of its line, and the change that breaks it."""
    def case(rule, name, says):
        return lambda change: CASES.append(pytest.param(rule, says, change, id=f"{rule}-{name}"))

    CASES = []

    @case("E1", "in-two-parts", "which the part `west` has already")
    def _(f): f["events/east.yaml"]["events"].append(made.event("town-1914", "1914-09-01", part="east"))

    @case("E1", "twice-in-a-part", "one event only")
    def _(f): f["events/west.yaml"]["events"].append(made.event("town-1914", "1914-09-01"))

    @case("E2", "outside-the-scope", "the years of the scope")
    def _(f): f["events/east.yaml"]["events"][2] = made.event("truce-1915", "1916-01-03", kind="politics", part="east")

    @case("E3", "a-day-with-no-proof", "a `proof` that gives `first`")
    def _(f): entry(f, "town-1914")["proof"][0]["when"] = "1914-09-02"

    @case("E4", "a-quote-that-is-not-there", "a quote that stands in")
    def _(f): entry(f, "town-1914")["proof"][0]["quote"] = "words that no source of this collection has"

    @case("E4", "a-file-of-no-list", "a file that west.urls fetches")
    def _(f): entry(f, "town-1914")["proof"][0]["file"] = "west/another.txt"

    @case("E4", "a-quote-of-two-passages", "in one passage")
    def _(f):
        file = made.source("west")
        f[f"sources/.west/{file.split('/')[1]}"] = made.TEXT + " and so on" * 60 + " until the last gun fell silent."
        entry(f, "town-1914")["proof"][0]["quote"] = "the fighting began … the last gun fell silent"

    @case("S1", "two-owners", "one owner for the event `town-1914`")
    def _(f): f["stories.yaml"]["stories"][1]["owns"].append({"event": "town-1914", "as": "page"})

    @case("S1", "no-owner", "an owner for the event `truce-1915`")
    def _(f): f["stories.yaml"]["stories"][1]["owns"].pop()

    @case("S2", "a-mention-of-its-own", "which it owns")
    def _(f): f["stories.yaml"]["stories"][0]["mentions"].append("town-1914")

    @case("S3", "phases-with-no-positions", "`as: page` for the event")
    def _(f): entry(f, "river-1914")["positions"] = False

    @case("S4", "too-many-pages", "4 pages at most")
    def _(f): f["scope.yaml"]["max_pages"] = 4

    @case("S5", "outside-its-years", "`years` that hold")
    def _(f): f["stories.yaml"]["stories"][1]["years"] = "1914"

    @case("D1", "two-pages", "three to eight pages")
    def _(f): f["scope.yaml"]["title"] = "A War"; f[EAST]["sections"][0]["pages"].pop(1)

    @case("D2", "a-step-back", "for the page 2 of the section 010")
    def _(f): pages(f).insert(0, pages(f).pop(1))

    @case("D2", "a-page-inside-the-phases-ahead", "when phase 2 on the page 2 of the section 010 opens")
    def _(f): pages(f)[1]["phases"][1].update(first="1914-09-02", last="1914-09-02")

    @case("D3", "an-event-untold", "a page that tells the event `border-1914`")
    def _(f): pages(f)[0].update(opens="town-1914", events=["town-1914"])

    @case("D3", "told-on-too-many-pages", "on 1 page at most, and it is on 2")
    def _(f): pages(f)[1]["events"] = ["river-1914", "border-1914"]

    @case("D3", "a-mention-that-is-not-the-storys", "which the story does not name")
    def _(f): pages(f)[1]["mentions"] = ["lakes-1914"]

    @case("D3", "an-event-of-another-story", "which the story does not own")
    def _(f): pages(f)[1]["events"].append("lakes-1914")

    @case("D3", "a-mention-left-out", "a page that mentions")
    def _(f): del pages(f)[2]["mentions"]

    @case("D4", "another-day-in-silence", "or `instead` with the reason")
    def _(f): pages(f)[2]["when"] = "1914-09-03"; pages(f)[2]["proof"]["when"] = "1914-09-03"

    @case("D5", "phases-that-overlap", "does not start before phase")
    def _(f): pages(f)[1]["phases"][1]["first"] = "1914-08-07"

    @case("D5", "a-phase-outside-its-battle", "inside the days of")
    def _(f): pages(f)[1]["phases"][1]["last"] = "1914-08-20"

    @case("D5", "more-phases-than-planned", "2 phases at most")
    def _(f): pages(f)[1]["phases"].append({"first": "1914-08-12", "last": "1914-08-12", "tells": "They rest."})

    @case("D6", "a-section-end-with-no-proof", "a `proof` of its day")
    def _(f): del pages(f)[2]["proof"]

    @case("D6", "a-proof-of-another-day", "the page's own day")
    def _(f): pages(f)[2]["proof"]["when"] = "1914-09-02"

    @case("D7", "an-older-list", "once the draft keeps")
    def _(f): f[WEST]["events"] = "0123456789abcdef"

    @case("D8", "a-lead-page-that-tells-the-end", "")
    def _(f): pages(f)[1]["tells"] = "They cross, and on 12 August 1914 they go back."

    @case("C1", "no-source", "the `file` and the `quote`")
    def _(f):
        f["stories/the-west/corrections.yaml"] = {"corrections": [
            {"kind": "date", "event": "town-1914", "says": "It was the day after."}]}

    @case("form", "a-day-no-calendar-has", "as a day the calendar has")
    def _(f): f["events/west.yaml"]["events"][2] = made.event("town-1914", "1914-02-31")

    @case("E4", "a-quote-too-short", "words or more from")
    def _(f): entry(f, "town-1914")["proof"][0]["quote"] = "this very day"

    @case("S1", "owned-and-left-out", "and not both")
    def _(f): f["stories.yaml"]["left_out"] = [{"event": "town-1914", "reason": "Small."}]

    @case("S1", "an-event-of-no-list", "which no list has")
    def _(f): f["stories.yaml"]["stories"][1]["owns"].append({"event": "ford-1914", "as": "page"})

    @case("S2", "a-mention-that-nobody-owns", "which no story owns")
    def _(f):
        f["events/east.yaml"]["events"].append(made.event("raid-1914", "1914-10-20", kind="raid", part="east"))
        f["stories.yaml"]["left_out"] = [{"event": "raid-1914", "reason": "Small."}]
        f["stories.yaml"]["stories"][0]["mentions"].append("raid-1914")

    @case("S4", "too-small-for-a-section", "3 pages or more")
    def _(f): f["stories.yaml"]["stories"][0]["owns"][0]["as"] = "line"

    @case("S6", "the-name-of-a-part", "no part of the scope")
    def _(f): f["stories.yaml"]["stories"][1]["id"] = "east"

    @case("D1", "a-section-number-twice", "no number twice")
    def _(f): f[WEST]["sections"].append({**f[WEST]["sections"][0], "id": "again"})

    @case("D1", "a-heading-in-the-opening", "no line that starts with")
    def _(f): f[WEST]["opening"] = "The war.\n### 030 extra, 1914\n"

    @case("D2", "a-month-behind-a-day", "it has 1914-08, for the page 2")
    def _(f):
        for page, when in zip(pages(f), ("1914-08-05", "1914-08", "1914-08-04")):
            page["when"] = when

    @case("D4", "a-reason-for-nothing", "no `instead`")
    def _(f): pages(f)[2]["instead"] = "A reason."

    @case("D5", "a-battle-that-is-none", "of `kind: battle`")
    def _(f): pages(f)[0]["battle"] = "border-1914"

    @case("D5", "phases-left-out", "`phases` for `river-1914`")
    def _(f): del pages(f)[1]["phases"]

    @case("D5", "a-battle-on-no-page", "under `battle` of a page")
    def _(f): del pages(f)[2]["battle"]

    @case("D6", "a-quote-that-is-not-there", "a quote that stands in")
    def _(f): pages(f)[2]["proof"]["quote"] = "words that no source of this collection has"

    @case("C2", "a-quote-that-is-not-there", "a quote that stands in")
    def _(f):
        f["stories/the-west/corrections.yaml"] = {"corrections": [
            {"kind": "date", "event": "town-1914", "says": "It was the day after.", "file": made.source("the-west"),
             "quote": "words that no source of this collection has"}]}

    return CASES


@pytest.mark.parametrize("rule, says, change", cases())
def test_a_broken_rule_gives_its_line(tmp_path, rule, says, change):
    lines = found(made.build(tmp_path, change))
    assert [line for name, line in lines if name == rule and says in line], lines


@pytest.mark.parametrize("years, read", [
    ("1914", (1914, 1914)), ("1914 – 1915", (1914, 1915)), ("1914–15", (1914, 1915)), ("98 – 117", (98, 117)),
    ("October 1939 – January 1945", (1939, 1945)), ("the 1930s", None), ("44 BC", None),
    ("Winter 1914–15", (1914, 1915)),
    ("c. 98 – 117", None), ("1899–02", None), ("1939/40", (1939, 1940)), ("1939 — 1945", (1939, 1945)),
    ("1 September 1939 – 8 May 1945", (1939, 1945)), ("1939 – present", None), ("1939 to 45", (1939, 1945))])
def test_the_years_of_a_story_are_read_or_left(years, read):
    assert own.span(years) == read


def test_an_answered_correction_is_a_record(tmp_path):
    def change(files):
        files["stories/the-west/corrections.yaml"] = {"corrections": [
            {"kind": "date", "event": "town-1914", "says": "No source.", "answer": "stands", "reason": "None given."}]}
    assert found(made.build(tmp_path, change)) == []


def test_a_brief_is_not_handed_over_once_the_lists_changed(tmp_path):
    folder = made.build(tmp_path / "home/collections/.plan")
    agreed(folder)
    file = folder / "events/west.yaml"
    file.write_text(file.read_text().replace("What happened.", "Another thing."))
    with pytest.raises(hand_over.Refused, match="lists changed"):
        hand_over.hand_over(tmp_path / "home", made.NAME, "the-west", tmp_path / "content")


def test_a_section_never_starts_or_ends_on_a_day_of_a_phase(tmp_path):
    """The fault of the hand-made briefs: the brief takes its dates from the pages alone."""
    def change(files):
        pages(files).pop()                      # the section now ends with the battle that has phases
        pages(files).insert(0, made.page("town-1914", "1914-08-01", events=["town-1914"]))
    folder = made.build(tmp_path, change)
    section = yaml.safe_load((folder / "stories/the-west/brief.yaml").read_text())["sections"][0]
    assert section["last"] == "1914-08-05"      # the day of the lead page, not 12 August


def test_a_section_end_moved_to_a_day_of_a_phase_needs_a_reason(tmp_path):
    def change(files):
        page = pages(files)[1]
        page["when"], page["proof"] = "1914-08-08", made.proved("the-west", "1914-08-08")
    assert "D4" in {rule for rule, _ in found(made.build(tmp_path, change), "draft")}


def test_a_page_may_start_on_another_day_with_its_reason_and_proof(tmp_path):
    def change(files):
        page = pages(files)[2]
        page["when"], page["instead"] = "1914-09-01", None
        entry(files, "town-1914").update(first="1914-08-20", last="1914-09-01", proof=[
            {"gives": end, "when": when, "file": made.source("west"), "quote": made.QUOTE}
            for end, when in (("first", "1914-08-20"), ("last", "1914-09-01"))])
        page["instead"] = "The town falls in the second week of its siege."
    folder = made.build(tmp_path, change)
    assert found(folder) == []
    assert len(own.instead(collection.Collection(folder).draft("the-west").value)) == 1


def test_a_quote_waits_until_its_list_is_fetched(tmp_path):
    def change(files):
        files[f"sources/.west/{made.source('west', 2).split('/')[1]}"] = None
        entry(files, "town-1914")["proof"][0]["quote"] = "words that no source of this collection has"
    assert found(made.build(tmp_path, change), "events") == []


def test_two_stories_in_the_same_months_are_no_fault(tmp_path):
    def change(files):
        files["events/east.yaml"]["events"][0] = made.event("march-1914", "1914-08-05", kind="movement", part="east")
        first = files[EAST]["sections"][0]["pages"][0]
        first["when"] = first["proof"]["when"] = "1914-08-05"
    assert found(made.build(tmp_path, change)) == []


def test_the_historian_is_shown_events_that_may_be_one(tmp_path):
    def change(files):
        files["events/east.yaml"]["events"].append(
            made.event("ford-1914", "1914-08-11", part="east", place="Place of River-1914"))
    events = collection.Collection(made.build(tmp_path, change)).events()
    (pair,) = own.close(events)
    assert "river-1914" in pair and "ford-1914" in pair
    # the day after: they are two
    events["ford-1914"] = events["ford-1914"].model_copy(update={"first": "1914-08-13", "last": "1914-08-13"})
    assert own.close(events) == []


def test_two_events_of_one_day_are_shown_under_any_spelling(tmp_path):
    def change(files):
        files["events/west.yaml"]["events"].append(made.event("ravine-1914", "1914-09-29", "1914-09-30", kind="crime"))
        files["events/east.yaml"]["events"].append(made.event("gully-1914", "1914-09-29", kind="crime", part="east"))
    events = collection.Collection(made.build(tmp_path, change)).events()
    of = {name: "east" if name == "gully-1914" else "west" for name in events}
    (pair,) = own.close(events, of)
    assert "ravine-1914" in pair and "gully-1914" in pair
    assert own.close(events, dict.fromkeys(events, "west")) == own.close(events) == []
    # a battle on that day is another matter
    assert own.close({**events, "gully-1914": events["gully-1914"].model_copy(update={"kind": "battle"})}, of) == []


def test_a_battle_of_two_parts_is_shown_where_they_share_a_name(tmp_path):
    def change(files):
        land = {**made.event("land-1914", "1914-09-10", "1914-09-20"), "name": "Tromsø taken"}
        files["events/west.yaml"]["events"].append(land)
        files["events/east.yaml"]["events"].append(
            {**made.event("sea-1914", "1914-09-18", part="east"), "name": "The ships at Tromso"})
        files["events/west.yaml"]["events"].append(
            made.event("ford-1914", "1914-08-11", place="Place of River-1914"))
    events = collection.Collection(made.build(tmp_path, change)).events()
    of = {name: "east" if name == "sea-1914" else "west" for name in events}
    across, within = own.close(events, of)
    assert "land-1914" in across and "sea-1914" in across       # the pairs of two parts stand first
    assert "river-1914" in within and "ford-1914" in within
    # days apart, or a word that many events have, is no sign
    later = {**events, "sea-1914": events["sea-1914"].model_copy(update={"first": "1914-09-21", "last": "1914-09-21"})}
    assert own.close(later, of) == [within]
    many = {**events, **{f"n{n}": events["land-1914"].model_copy(update={"id": f"n{n}", "place": f"P{n}",
                         "name": f"Tromsø {n}", "first": "1914-01-01", "last": "1914-01-01"}) for n in range(own.FEW)}}
    assert own.close(many, {**of, **dict.fromkeys(many.keys() - of.keys(), "west")})[0] != across


@pytest.mark.parametrize("quote, when, named", [
    ("on the morning of 9 April", "1940-04-09", True), ("At 4.30 the ship opened fire", "1940-06-04", False),
    ("hyökkäys alkoi 6.12. kummassakin suunnassa", "1939-12-06", True), ("alkoi 30.11. aamulla", "1939-12-11", False),
    ("6 490 miehen tappiot", "1939-12-06", False), ("the war began in 1939", "1939-09-19", False),
    ("On 09/04/1940 they landed", "1940-04-09", True), ("on the twenty-first of March", "1918-03-21", True),
    ("昭和十六年十二月八日未明", "1941-12-08", True), ("十八日に始まる", "1941-12-08", False),
    ("٩ أبريل", "1940-04-09", True), ("anything at all", "1940-04", True), ("anything at all", "1940", True)])
def test_the_day_of_a_quote_is_read_in_its_usual_forms(quote, when, named):
    assert own.names_the_day(quote, when) is named


def test_a_reviewer_is_shown_the_quotes_that_look_wrong(tmp_path):
    text = "On 1 September the ships lay at Harwick. " + "It rained. " * 80
    text += "On 1 September the ships left Olden with 6 490 men."

    def change(files):
        file = made.source("west")
        files[f"sources/.west/{file.split('/')[1]}"] += " " + text
        town = entry(files, "town-1914")
        town.update(place="Olden", name="The harbour emptied", figures=[
            {"what": "men", "value": "6,490", "file": file, "quote": "left Olden with 6 490 men"},
            {"what": "ships", "value": "12", "file": file, "quote": "left Olden with 6 490 men"}])
        town["proof"][0]["quote"] = "On 1 September the ships"
        pages(files)[2]["proof"].update(file=file, quote="On 1 September the ships")
    folder = made.build(tmp_path, change)
    assert found(folder) == []                                  # none of it is a fault
    plan = collection.Collection(folder)
    odd = [line for line in own.odd_proofs(plan, "west") if line.startswith("town-1914")]
    assert odd == ["town-1914, first: stands 2 times in its file; neither it nor the text around it names the event or "
                   "its place", "town-1914, ships: does not give the value"]
    assert any("river-1914, first: does not give the day" in line for line in own.odd_proofs(plan, "west"))
    assert any("1914-09-01" in line and "stands 2 times" in line for line in own.odd_pages(plan, "the-west"))


def test_the_name_of_an_event_is_not_looked_for_in_another_script(tmp_path):
    event = collection.Collection(made.build(tmp_path)).events()["town-1914"]
    assert own.names_the_event(event, "город был взят утром") and not own.names_the_event(event, "a village was taken")
    assert own.names_the_event(event.model_copy(update={"name": "Blücher sunk"}), "the Blucher went down")


def test_the_lists_of_a_draft_go_to_its_reviewer(tmp_path):
    from story.tasks.collection import draft_lists, part_lists

    plan = collection.Collection(made.build(tmp_path))
    assert set(draft_lists(plan, "the-west")) == {"odd", "instead", "silent", "wikipedia-ends"}
    assert draft_lists(plan, "the-west")["odd"] and part_lists(plan, "west")["odd"]


def test_pairs_of_one_owner_are_left_out_of_those_two_stories_own(tmp_path):
    def change(files):
        files["events/east.yaml"]["events"].append(
            made.event("ford-1914", "1914-08-11", part="east", place="Place of River-1914"))
    events = collection.Collection(made.build(tmp_path, change)).events()
    of = dict.fromkeys(events, "the-west")
    assert own.close(events, of, apart=True) == []
    assert len(own.close(events, {**of, "ford-1914": "the-east"}, apart=True)) == 1


@pytest.mark.parametrize("quote, words", [
    ("the war began here", 4), ("the war … began", 3), ("中央军校第十四期学生", 5), ("八月八日", 2),
    ("1945年8月15日", 2), ("昭和二十年八月十五日に終戦の詔書", 8)])
def test_the_words_of_a_quote_are_counted_without_spaces_too(quote, words):
    assert length(quote) == words


def test_the_days_no_phase_tells_are_shown(tmp_path):
    def change(files): pages(files)[1]["phases"][1]["first"] = "1914-08-11"
    folder = made.build(tmp_path, change)
    assert found(folder) == []
    assert "between 1914-08-08 and 1914-08-11" in own.silent(collection.Collection(folder).draft("the-west").value)[0]


def test_a_changed_event_changes_the_cut_of_each_story_that_has_it_alone(tmp_path):
    folder = made.build(tmp_path)
    before = {name: collection.Collection(folder).cut(name) for name in ("the-west", "the-east")}
    file = folder / "events/east.yaml"
    file.write_text(file.read_text().replace("1914-10-10", "1914-10-11"))
    after = collection.current(folder)
    assert after.cut("the-west") == before["the-west"] and after.cut("the-east") != before["the-east"]


def test_the_agreement_of_a_story_holds_its_events_and_no_date(tmp_path):
    folder = made.build(tmp_path)
    before = collection.Collection(folder).story_digest("the-east")
    file = folder / "events/east.yaml"
    file.write_text(file.read_text().replace("1914-10-10", "1914-10-11"))
    assert collection.Collection(folder).story_digest("the-east") == before
    stories = folder / "stories.yaml"
    stories.write_text(stories.read_text().replace("From October 1914.", "From autumn 1914."))
    assert collection.Collection(folder).story_digest("the-east") != before


def agreed(folder, story="the-west"):
    plan = collection.Collection(folder)
    made.write(folder, "agreed.yaml", {"briefs": {story: {"digest": plan.brief_digest(story), "by": "owner"}}})


def test_the_brief_that_is_handed_over_passes_the_outline(tmp_path):
    folder = made.build(tmp_path / "home/collections/.plan")
    agreed(folder)
    content = tmp_path / "content"
    hand_over.hand_over(tmp_path / "home", made.NAME, "the-west", content)
    story = content / "the-west"
    assert rules.run("brief", story).lines == []
    from story.brief import Brief as Whole
    assert Whole(story).lacks() == []
    brief = Files(story).form(Brief, story / ".plan/brief.yaml").value
    assert [(s.first, s.last, s.pages) for s in brief.sections] == [("1914-08-02", "1914-09-01", 5)]
    said = (story / ".plan/run/brief-sources.md").read_text()
    assert "https://example.net/the-west-1" in said and made.QUOTE in said and "1914-08-05" in said


def test_a_brief_that_is_not_agreed_is_not_handed_over(tmp_path):
    folder = made.build(tmp_path / "home/collections/.plan")
    with pytest.raises(hand_over.Refused):
        hand_over.hand_over(tmp_path / "home", made.NAME, "the-west", tmp_path / "content")
    agreed(folder)
    (folder / "stories/the-west/brief.md").write_text("changed")
    with pytest.raises(hand_over.Refused):
        hand_over.hand_over(tmp_path / "home", made.NAME, "the-west", tmp_path / "content")
    assert not (tmp_path / "content").exists()


def test_a_story_that_has_a_brief_keeps_it(tmp_path):
    agreed(made.build(tmp_path / "home/collections/.plan"))
    mine = tmp_path / "content/the-west/.plan/brief.md"
    mine.parent.mkdir(parents=True)
    mine.write_text("mine")
    with pytest.raises(hand_over.Refused):
        hand_over.hand_over(tmp_path / "home", made.NAME, "the-west", tmp_path / "content")
    assert mine.read_text() == "mine"


def test_a_quote_stands_in_a_text_that_a_print_broke_over_a_line(tmp_path):
    def change(files):
        entry(files, "town-1914")["proof"][0]["quote"] = "the evacuation began on this day"
        files[f"sources/.west/{made.source('west').split('/')[1]}"] += "\nThe evacua-\ntion began on this day."
    assert found(made.build(tmp_path, change), "events") == []
