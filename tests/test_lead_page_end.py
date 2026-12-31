"""The fault of section 040 of ww1-sea-and-colonies-1914-1918, end to end, on the story of tests/new_form_story.py.

There the source map described a phase page of Jutland as the section's last page, the overseer set the brief's
`last` to that page's day, `outline` ended well, and `pre-plan` stood on P6: a page list holds no phase page, so the
section ended with the battle's lead page, two days earlier. Both workflows ran twice.

The story here has its battle with phases, Tannenberg, on the first page of 020, so the fault is replayed on
`first`: the lead page opens on 26 August and the phase page, the ring, on 28 August. `outline` must not end while
the brief has the phase page's day (O30, O31), and with the lead page's day `pre-plan` has nothing to ask (P6, P7).
"""

import yaml

from story import rules
from story.brief import Brief
from tests import early
from tests.early import root  # noqa: F401 - the fixture
from tests.new_form_story import BATTLE, dated, dump
from tests.test_validation_workflows import ASKS, BLOCKED, checked, none_bad, passing

SOURCES, BRIEF, RULINGS = ".plan/sources.yaml", ".plan/brief.yaml", ".plan/rulings.yaml"
LEAD, RING = "1914-08-26", "1914-08-28"
OVERSEER = ("agree-coverage", "settle-brief", "agree-brief")
O30 = (
    "sources.yaml: `battle`, the id of the battle the section's first page carries, or the word none, under `dates` "
    "for the `first` of the section 020"
)
O31 = (
    f"brief.yaml: a `first` that a source of the lead page of `{BATTLE}` gives, one of {LEAD}, in place of {RING}, "
    "for the section 020"
)
POINT = {"id": "020-first", "section": "020", "says": f"The brief starts 020 on {RING}. The book has {LEAD}."}
RULING = {"point": "020-first", "ruling": "change-brief", "reason": "The book gives the day."}


def a_phase_page_as_the_end(files):
    """The source map as the run wrote it: the first page of 020 told as the ring, with that day's source, and
    nothing that says which page it is."""
    files[".references/book.txt"] += " The ring closed on 28 August."
    files[SOURCES]["dates"]["020"]["first"] = {
        "opens": "Tannenberg, the ring closes",
        "sources": [dated("book.txt", RING, "The ring closed on 28 August")],
    }


def the_briefs_day_is_the_phase_pages(files):
    """The source map put right, with the lead page and its day, and the brief as the overseer left it: its
    `first` on the day of the ring, by a ruling `change-brief`."""
    files[BRIEF]["sections"][1]["first"] = files[BRIEF]["sections"][1]["battles"][0]["when"] = RING
    files[SOURCES]["against-the-brief"].append(dict(POINT))
    files[RULINGS]["against-the-brief"].append(dict(RULING))


def rewrite(file, change):
    data = yaml.safe_load(file.read_text())
    change(data)
    file.write_text(dump(data))


def test_the_outline_does_not_end_on_the_day_of_a_phase_page(root, monkeypatch):  # noqa: F811
    # 1. an end without its battle: the research coordinator is asked, and the overseer's tasks wait
    early.build(root, a_phase_page_as_the_end)
    found = checked(root, monkeypatch, "outline")
    one = found["write-source-map"]
    assert one.status == ASKS and one.agent == "research-coordinator" and O30 in one.lacks
    assert {found[task].status for task in OVERSEER} == {BLOCKED}
    none_bad(found)

    # 2. the end is the lead page, and the brief has the day of the phase page: the overseer is asked, whatever
    # its ruling says, and the brief is not cut
    story = early.build(root, the_briefs_day_is_the_phase_pages)
    assert rules.run("source-map", story).lines == []
    # what the fault cost: the page list, which starts with the lead page, could not keep to this brief
    assert [(fault.rule, fault.key) for fault in rules.run("page-list", story, section="020").faults] == [
        ("P6", "P6 first")
    ]
    found = checked(root, monkeypatch, "outline")
    assert found["write-source-map"].status in early.PASSING
    for task in OVERSEER:
        assert found[task].status == ASKS and found[task].agent == "overseer" and found[task].lacks == [O31], task
    assert {found[task].status for task in ("write-rules", "slice-brief")} == {BLOCKED}
    none_bad(found)

    # 3. the launcher starts the overseer on that line; it sets the brief's `first` to the lead page's day and
    # agrees the brief again; the outline ends
    def overseer(live, name, sent):
        assert live.context(name)["lacks"] == [O31]
        def lead(brief):
            brief["sections"][1]["first"] = brief["sections"][1]["battles"][0]["when"] = LEAD

        rewrite(story / BRIEF, lead)
        rewrite(story / RULINGS, lambda rulings: rulings["brief"].update(agreed=Brief(story).digest))

    workflow = early.load("outline", early.STORY, monkeypatch, root / "content")
    early.passed(workflow)
    one = early.Live(workflow, monkeypatch, {"overseer": overseer}).go()
    assert one.names() == ["overseer"], one.started
    assert one.rounds[-1] is False
    left = {key: (o["status"], o["signal_message"]) for key, o in one.last.items() if "COMPLETED" not in o["status"]}
    assert left == {}
    assert yaml.safe_load((story / ".plan/brief/020.yaml").read_text())["first"] == LEAD
    assert not passing(checked(root, monkeypatch, "outline"))

    # 4. the page list that starts with the battle's lead page on that day stands, and pre-plan asks nobody
    early.settled(story)  # each section coordinator records the slice its list is built from
    first = yaml.safe_load((story / ".plan/020-the-battle/pages.yaml").read_text())[0]
    assert (first["when"], first["battles"]) == (LEAD, [{"id": BATTLE, "phases": True}])
    assert [rules.run("page-list", story, section=number).lines for number in ("010", "020")] == [[], []]
    assert not passing(checked(root, monkeypatch, "pre-plan"))


def test_a_false_none_is_caught_by_the_page_list(root, monkeypatch):  # noqa: F811
    """What the outline cannot see: the source map says `none` for an end whose page is a battle's lead page, so
    O31 judged nothing. The page list's validation has the line, and it is the overseer's to answer."""

    def none(files):
        files[SOURCES]["dates"]["020"]["first"]["battle"] = "none"

    early.build(root, none)
    assert not passing(checked(root, monkeypatch, "outline"))
    found = checked(root, monkeypatch, "pre-plan")
    one = found["write-page-list 020"]
    assert one.status == ASKS and one.agent == "section-coordinator-020"
    assert one.lacks == [
        "pages.yaml: no battle with phases on its first page but the one sources.yaml names for the brief's `first`, "
        f"which is none, and `tannenberg` has `{BATTLE}`"
    ]
    assert one.context["ask"]["lines"][0]["line"] == "P7 first"
    none_bad(found)
