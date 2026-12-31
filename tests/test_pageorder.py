"""One order of the pages goes through every adapter and through the book's own build: what the build refuses, no
workflow may pass. Each order is a list of pages, one with the days of its phase pages behind it."""

import json
import subprocess
from types import SimpleNamespace as Of

import pytest
import yaml
from winslow.exceptions import ConstraintRejection

from story.disk import ROOT
from story.pageorder import BriefOrder, DraftOrder, ListOrder, key

KITAP = ROOT / "node_modules/@openbooknetwork/kitap/src/build.mjs"
# name: (the sections, each a list of (when, days of its phase pages), does the build take it)
ORDERS = {
    "in-order": ([[("1950-08-01", ()), ("1950-08-05", ("1950-08-05", "1950-08-08")), ("1950-08-08", ())]], True),
    "a-day-back": ([[("1950-08-07", ()), ("1950-08-06", ())]], False),
    "behind-a-phase": ([[("1950-08-05", ("1950-08-08", "1950-08-14")), ("1950-08-07", ()), ("1950-08-20", ())]],
                       False),
    "over-a-section": ([[("1950-08-01", ()), ("1950-08-20", ())], [("1950-08-19", ()), ("1950-08-21", ())]], False),
    "phase-over-a-section": ([[("1950-08-01", ()), ("1950-08-18", ("1950-08-18", "1950-08-23"))],
                              [("1950-08-20", ()), ("1950-08-30", ())]], False),
    "a-phase-before-its-page": ([[("1950-08-05", ("1950-08-04",)), ("1950-08-06", ())]], False),
    "a-month-behind-its-day": ([[("1950-08-20", ()), ("1950-08", ())]], False),
    "a-month-ahead-of-its-day": ([[("1950-08", ()), ("1950-08-01", ()), ("1950-08", ())]], True),
    "a-year-behind-its-month": ([[("1950-02", ()), ("1950", ())]], False),
    "before-christ": ([[("-0335", ()), ("-0334-03", ()), ("-0334-05-02", ()), ("-0333", ())]], True),
    "before-christ-back": ([[("-0334", ()), ("-0335-12", ())]], False),
}
ASK = """
const [kitap, root, ...stories] = process.argv.slice(1);
const { checkStory } = await import(kitap);
console.log(JSON.stringify(Object.fromEntries(stories.map(s => [s, checkStory({ root, story: s, log: () => {} })]))));
"""


def whens(sections):
    return [[day for when, phases in section for day in (when, *phases)] for section in sections]


def write(root, story, sections):
    folder = root / "content" / story
    folder.mkdir(parents=True)
    (folder / "story.yaml").write_text(yaml.safe_dump({
        "id": story, "title": "S", "languages": ["en"], "extent": [0, 0, 9, 9], "land": ["South Korea"],
        "countries": ["South Korea"],
        "families": {}}))
    number = 0
    for place, days in enumerate(whens(sections), 1):
        group = folder / "pages" / f"{place:02}0-part-{place}"
        group.mkdir(parents=True)
        (group / "group.yaml").write_text("title: G\n")
        for at, day in enumerate(days, 1):
            number += 1
            page = group / f"{at:02}0-page-{number}"
            (page / "text").mkdir(parents=True)
            (page / "text/en.md").write_text("A text.\n")
            (page / "page.yaml").write_text(yaml.safe_dump(
                {"title": "P", "date": "D", "when": day, "sources": ["A book"], "bbox": [1, 2, 3, 4]}))


@pytest.fixture(scope="module")
def built(tmp_path_factory):
    """What the build says of the order of each story, asked in one process of node."""
    root = tmp_path_factory.mktemp("book")
    (root / "site.yaml").write_text("title: T\nengine: harita\nlanguages: [en]\n")
    (root / "node_modules").symlink_to(ROOT / "node_modules")
    for name, (sections, _) in ORDERS.items():
        write(root, name, sections)
    ran = subprocess.run(["node", "--input-type=module", "-e", ASK, KITAP.as_uri(), str(root), *ORDERS],
                         capture_output=True, text=True, timeout=60, check=True)
    found = json.loads(ran.stdout)
    # a story the build stops reading for another fault says nothing of its order
    assert [line for lines in found.values() for line in lines if " starts " not in line] == []
    return found


def draft(sections):
    return DraftOrder(Of(sections=[Of(number=f"{at:02}0", pages=[
        Of(when=when, battle="x-1950", phases=[Of(first=day) for day in phases]) for when, phases in section])
        for at, section in enumerate(sections, 1)]))


def brief(sections):
    """Every page carries a battle here, so the brief knows the day of each."""
    return BriefOrder(Of(sections=[Of(number=f"{at:02}0", first=section[0][0], last=section[-1][0], battles=[
        Of(id=f"x{at}{place}-1950", when=when, phase_days=list(phases) or None)
        for place, (when, phases) in enumerate(section)]) for at, section in enumerate(sections, 1)]))


def page_list(sections, planned):
    lists, days = [], {}
    for at, section in enumerate(sections, 1):
        pages = []
        for place, (when, phases) in enumerate(section):
            battle = f"x{at}{place}-1950"
            pages.append({"id": f"p{at}{place}", "when": when, "battles": [{"id": battle, "phases": bool(phases)}]})
            pages += [{"id": f"p{at}{place}-{day}", "when": day, "phase_of": battle} for day in phases]
            days[battle] = phases
        lists.append((f"{at:02}0", pages))
    return ListOrder(lists, days if planned else None)


@pytest.mark.parametrize("name", ORDERS)
def test_no_file_passes_an_order_the_build_refuses(built, name):
    sections, taken = ORDERS[name]
    count = len(built[name])
    assert (count == 0) == taken, built[name]
    for order in (draft(sections), page_list(sections, True), page_list(sections, False)):
        assert len(order.back()) == count, order
        assert all(order.line(step, ahead) for step, ahead in order.back())
    assert (brief(sections).back() == []) == taken


def test_a_page_with_no_date_is_passed_over_and_hides_no_step_back():
    pages = [{"id": "a", "when": "1950-08-07"}, {"id": "b"}, {"id": "c", "when": "August"}, "no page",
             {"id": "d", "when": "1950-08-06"}]
    (found,) = ListOrder([("010", pages)]).back()
    assert (found[0].name, found[1].name) == ("`d`", "`a`") and key(None) is None


def test_the_draft_of_31_december_and_the_order_that_took_its_place():
    """korea-pusan-perimeter: `pre-plan` agreed the first, and the second is what it was changed to."""
    bulge, bowling = ("1950-08-05", "1950-08-08", "1950-08-14"), ("1950-08-18", "1950-08-21", "1950-08-23")
    first = [[("1950-08-05", bulge), ("1950-08-07", ())], [("1950-08-18", bowling)], [("1950-08-20", ())]]
    second = [[("1950-08-05", bulge), ("1950-08-14", ())], [("1950-08-18", bowling)], [("1950-08-23", ())]]
    assert [len(order(first).back()) for order in (draft, brief)] == [2, 2]
    assert [order(second).back() for order in (draft, brief)] == [[], []]


def test_a_battle_after_the_last_page_of_its_section_is_a_step_back():
    """No page list could keep to this brief: its last page is on the 18th, and a battle of it on the 25th."""
    order = brief([[("1950-08-01", ()), ("1950-08-18", ("1950-08-18", "1950-08-23")), ("1950-08-25", ())]])
    order.brief.sections[0].last = "1950-08-18"
    ((step, ahead),) = order.back()
    assert (step.name, ahead.when) == ("the `last` of the section 010", "1950-08-25")


def test_the_lead_page_that_ends_a_section_is_followed_by_its_phases():
    sections = [[("1950-08-01", ()), ("1950-08-18", ("1950-08-18", "1950-08-23"))], [("1950-08-23", ())]]
    assert brief(sections).back() == []


def test_the_build_waits_for_an_order_the_engine_takes():
    from workflows.build.constraints import PagesInOrder
    from workflows.build.tasks.battle_implementor.tasks import BuildBattle
    from workflows.build.tasks.cartographer.tasks import DrawMaps
    from workflows.build.tasks.map_keeper.tasks import DrawZones
    from workflows.build.tasks.overseer.tasks import ExportPlan

    # a dependency holds back only a run, so each task that starts work on the pages names the rule
    for task in (ExportPlan, DrawZones, DrawMaps, BuildBattle):
        assert "PagesInOrder" in [kind.__name__ for kind in task.checkability_constraints], task

    def lists(sections):
        found = [Of(number=number, pages=pages) for number, pages in page_list(sections, False).sections]
        return Of(page_lists=Of(lists=found))

    assert PagesInOrder(None).apply(lists(ORDERS["in-order"][0])) is True
    with pytest.raises(ConstraintRejection, match="1 page of the plan start"):
        PagesInOrder(None).apply(lists(ORDERS["phase-over-a-section"][0]))


@pytest.mark.parametrize("story", sorted(
    {file.parents[2].name for file in (ROOT / "content").glob("*/.plan/[0-9]*/pages.yaml")}))
def test_every_plan_of_the_book_is_in_order(story):
    files = sorted((ROOT / "content" / story / ".plan").glob("[0-9]*/pages.yaml"))
    lists = [(file.parent.name[:3], yaml.load(file.read_text(), yaml.BaseLoader)) for file in files]
    order = ListOrder(lists)
    assert len(list(order.steps())) == sum(len(pages) for _, pages in lists) and order.back() == []


def test_a_built_page_opens_on_its_day_of_the_plan(tmp_path, monkeypatch):
    from story import maps

    of = maps.SectionMaps.__new__(maps.SectionMaps)
    of.story = tmp_path / "a-story"
    page = {"id": "a", "when": "1950-08-05"}
    for built in ("1950-08-05", {"from": "1950-08-05", "to": "1950-08-14"}):
        assert of.day_lacks({"when": built}, page) == []
    assert of.day_lacks({"when": {"from": "1950-08-04"}}, page) == ["the `when` of pages.yaml, 1950-08-05"]
    monkeypatch.setattr(maps, "old_form", lambda story: True)
    assert of.day_lacks({"when": "1950-08-04"}, page) == []
