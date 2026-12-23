"""story/leadpage.py: the dates a lead page's plan names after its first phase opens. Run from the root:

    UV_NO_SYNC=1 uv run --with pytest python -m pytest tests/test_leadpage.py
"""

import datetime

import yaml

from story.battleplan import BattlePlan
from story.leadpage import accounts_of, day_of, early, first_day, late, named_days, opens
from story.pagelists import PageList

D = datetime.date
MEND = ("say what those days hold in the plan's `prelude`, or where they hold fighting of the battle open its first "
        "phase with it")
NEAR = D(1915, 4, 22)


def days(text, near=NEAR):
    return [d for d, _ in named_days(text, near)]


def test_forms():
    assert days("the Germans take it back on 5 May") == [D(1915, 5, 5)]
    assert days("from 8 to 13 May") == [D(1915, 5, 8), D(1915, 5, 13)]
    assert days("on 24 and 25 May, and the 8–13 May") == [D(1915, 5, 24), D(1915, 5, 25), D(1915, 5, 8), D(1915, 5, 13)]
    assert days("the night of 16/17 May") == [D(1915, 5, 16), D(1915, 5, 17)]
    assert days("on 20 or 21 March 1184", D(1184, 3, 20)) == [D(1184, 3, 20), D(1184, 3, 21)]
    assert days("26 September – 13 October") == [D(1915, 9, 26), D(1915, 10, 13)]
    assert days("through to mid-October, in early May and late June") == [D(1915, 10, 15), D(1915, 5, 1), D(1915, 6, 21)]
    assert named_days("on  5\nMay", NEAR) == [(D(1915, 5, 5), "5 May")]


def test_not_dates():
    assert days("They may attack in May, and 3,000 men by October; at 7.05 p.m. the mines; in 1916") == []
    assert days("In May 1200 men fell") == []
    assert days("the 31 February") == []
    assert days("in mid-may") == []


def test_year():
    assert days("on 25 September 1916") == [D(1916, 9, 25)]
    assert days("on 28 December", D(1517, 1, 22)) == [D(1516, 12, 28)]
    assert days("on 3 January", D(1914, 12, 20)) == [D(1915, 1, 3)]


def test_month_with_year():
    assert days("Vimy Ridge stays German until April 1917, and on 5 May 1915") == [D(1917, 4, 1), D(1915, 5, 5)]
    assert days("On 5 May 1200 men fell") == [D(1915, 5, 5)]


def test_day_of():
    assert day_of("1915-04-22") == D(1915, 4, 22)
    assert day_of(D(1915, 4, 22)) == D(1915, 4, 22)
    assert [day_of(w) for w in ("1915-04", "1915", 1429, "-0331-02-03", None, "1915-02-31")] == [None] * 6


def page(ident, when, tells="Something happens.", **more):
    return {"id": ident, "title": "T", "date": "D", "when": when, "tells": tells, "markers": [], "battles": [], **more}


def lead(tells, when="1915-04-22", battles=("big-1915",)):
    return [page("lead", "1915-04-17", tells, battles=[{"id": b, "phases": True} for b in battles]),
            page("one", when, phase_of="big-1915"), page("two", "1915-05-08", "On 24 May.", phase_of="big-1915")]


def test_late():
    line = 'the lead page `lead` tells "5 May", after its first phase `one` opens on 1915-04-22'
    assert late(lead("Mines on 17 April; gas on 22 April; orders for 23 April."), {}) == []
    assert late(lead("Taken back on 5 May."), {}) == [line]
    assert late(lead("Quiet."), {"lead": "Taken back on 5 May, and again on 5 May."}) == [line]
    assert late(lead("Taken back on 5 May."), {}, "big-1915") == [line]
    assert late(lead("Taken back on 5 May."), {}, "other-1915") == []
    assert late(lead("Taken back on 5 May.", when="1915-04"), {}) == []
    assert late(lead("Taken back on 5 May.", when=1915), {}) == []
    assert late([page("plain", "1915-04-17", "Until 5 May.")], {}) == []
    card = lead("Taken back on 5 May.")
    card[0]["battles"] = [{"id": "big-1915", "phases": False}]
    assert late(card, {}) == []


def test_two_battles():
    pages = lead("On 30 April.", battles=("big-1915", "small-1915")) + [page("three", "1915-05-20", phase_of="small-1915")]
    assert late(pages, {}) == ['the lead page `lead` tells "30 April", after its first phase `one` opens on 1915-04-22']
    assert late(pages, {}, "small-1915") == []


def test_odd_battles():
    """A battle with no id is no battle, and two battles that open on one day do not compare their pages' ids."""
    pages = lead("On 5 May.")
    pages[0]["battles"] = [{"phases": True}, {"id": 7, "phases": True}]
    assert late(pages, {}) == []
    pages = lead("On 5 May.", battles=("big-1915", "small-1915")) + [page(None, "1915-04-22", phase_of="small-1915")]
    assert len(late(pages, {})) == 1


def test_accounts_of():
    assert accounts_of({"pages": {"a": {"account": "x"}, "b": {}, "c": "odd"}}) == {"a": "x"}
    assert accounts_of(None) == {} and accounts_of({"pages": []}) == {}


def test_battle_plan(tmp_path):
    """The battle plan's own line stands while the lead page tells the later day, and goes when the clause moves."""
    folder = tmp_path / ".plan" / "010-a"
    folder.mkdir(parents=True)
    pages = PageList(tmp_path, {"number": "010", "id": "a", "pages": 3})
    pages.file.write_text(yaml.safe_dump(lead("The mines are dug.")))
    (folder / "text.yaml").write_text(yaml.safe_dump({"pages": {"lead": {"account": "Lost again on 5 May."}}}))
    plan = BattlePlan(tmp_path, pages, "big-1915")
    assert plan.lead_lacks() == ['the lead page `lead` tells "5 May", after its first phase `one` opens on 1915-04-22']
    assert BattlePlan(tmp_path, pages, "other-1915").lead_lacks() == []
    (folder / "text.yaml").write_text(yaml.safe_dump({"pages": {"lead": {"account": "The mines."}}}))
    assert plan.lead_lacks() == []
    (folder / "text.yaml").unlink()
    assert plan.lead_lacks() == []


def test_plan_check_notes(tmp_path):
    """plan_check prints the line as a note, and the plan still passes."""
    from story.validators.plan_check import Checker
    folder = tmp_path / ".plan" / "010-a"
    folder.mkdir(parents=True)
    (folder / "text.yaml").write_text(yaml.safe_dump({"pages": {"lead": {"account": "The mines."}}}))
    (folder / "pages.yaml").write_text(yaml.safe_dump(lead("Taken back on 5 May.")))
    notes, _ = Checker(str(tmp_path), ()).run()
    assert [n for n in notes if "lead page" in n] == [
        f'note: {folder}/pages.yaml: the lead page `lead` tells "5 May", after its first phase `one` opens on 1915-04-22']
    (folder / "pages.yaml").write_text(yaml.safe_dump(lead("Mines on 17 April.")))
    assert not [n for n in Checker(str(tmp_path), ()).run()[0] if "lead page" in n]


def test_first_day():
    """Only a day with its month is a day: a month, a part of one and a month with its year are none."""
    near = D(1916, 9, 15)
    assert first_day("3–27 September 1916", near) == (D(1916, 9, 3), "3–27 September 1916")
    assert first_day("14 July – September 1916", near) == (D(1916, 7, 14), "14 July")
    assert first_day("28 December 1916 – 3 January 1917", D(1916, 12, 28))[0] == D(1916, 12, 28)
    assert first_day("August – 7 September 1566", D(1566, 8, 10))[0] == D(1566, 9, 7)
    assert first_day("20 or 21 March 1184", D(1184, 3, 21))[0] == D(1184, 3, 20)
    assert first_day("23 June 1565 (24 May by the register)", D(1565, 6, 23))[0] == D(1565, 6, 23)
    assert first_day("3 January – 20 December 1916", D(1916, 9, 1))[0] == D(1916, 1, 3)
    assert first_day("3 April 1815", D(1915, 4, 15))[0] == D(1815, 4, 3)
    assert first_day("31 February 1916", near) is None and first_day("2 August 216 BC", near) is not None
    for none in ("September 1916", "early July 1916", "March – May 1565", "1916", None, 1916):
        assert first_day(none, near) is None


def test_opens():
    """A phase that runs for weeks may hold its last day in `when`: it opens on the first day of its `date`."""
    assert opens({"when": "1565-06-23", "date": "24 May – 23 June 1565"}) == D(1565, 5, 24)
    assert opens({"when": "1916-09-15", "date": "15–22 September 1916"}) == D(1916, 9, 15)
    assert opens({"when": "1916-09-15", "date": "September 1916"}) == D(1916, 9, 15)
    assert opens({"when": "1916-09-15"}) == D(1916, 9, 15)
    assert opens({"when": "1916-09", "date": "15 September 1916"}) is None and opens({"when": "-0216-08-02"}) is None
    pages = lead("Fell on 1 June.", when="1565-06-23")
    pages[1]["date"] = "24 May – 23 June 1565"
    assert late(pages, {}) == ['the lead page `lead` tells "1 June", after its first phase `one` opens on 1565-05-24']


def test_early():
    pages = lead("From 3 to 12 April the village falls.", when="1915-04-15")
    mend = ": " + MEND
    line = ('the battle `big-1915` is dated from "3–27 April 1915", 12 days before its first phase `one` opens on '
            '1915-04-15, and its lead page `lead` tells "3 to 12 April", "9 April" of those days' + mend)
    assert early(pages, {"lead": "On 9 April the wood; on 20 April the end."}, "big-1915", "3–27 April 1915") == [line]
    assert early(pages, {}, "big-1915", "3–27 April 1915", "  ")[0].startswith("the battle `big-1915` is dated from")
    assert early(pages, {}, "big-1915", "3–27 April 1915", "Seven days of shelling; no infantry moves.") == []
    assert early(lead("Quiet."), {}, "big-1915", "17 April – 25 May 1915")[0].endswith("opens on 1915-04-22" + mend)
    told = ('the lead page `lead` of the battle `big-1915` tells "3 to 12 April", before its first phase `one` opens '
            "on 1915-04-15" + mend)
    for date in ("15–27 April 1915", "14 or 15 April 1915", "April 1915", "early April 1915", None, 1915):
        assert early(pages, {}, "big-1915", date) == []  # the lead page opens on 17 April, after those days
        early_lead = [dict(pages[0], when="1915-04-01"), *pages[1:]]
        assert early(early_lead, {}, "big-1915", date) == [told]
        assert early(early_lead, {}, "big-1915", date, "A march, no fighting before the 15th.") == []
        assert early(early_lead, {}, "big-1915", date, "None.") == [told]
    month = [dict(pages[0], when="1915-04"), *pages[1:]]  # a lead page dated by its month opens on its first day
    assert early(month, {}, "big-1915", "15–27 April 1915") == [told]
    assert early([dict(pages[0], when="1915-03"), *pages[1:]], {}, "big-1915", None) == [told]
    quiet = [dict(pages[0], when="1915-04-01", tells="On 14 April the orders; since 2 March the build-up."), *pages[1:]]
    assert early(quiet, {}, "big-1915", "15–27 April 1915") == []
    assert early(pages, {}, "other-1915", "3–27 April 1915") == []
    assert early(lead("Quiet.", when="1915-04"), {}, "big-1915", "3–27 April 1915") == []
    assert early([{"id": "one", "when": "1915-04-15", "phase_of": "big-1915"}, "odd"], {}, "big-1915", "3 April") != []
    odd = lead("On 5 April.", when="1915-04-15")
    odd[0]["id"] = ["x"]
    assert len(early(odd, {"a": "b"}, "big-1915", "3 April 1915")) == 1 and late(odd, {"a": "b"}) == []
    assert early(lead("Quiet.", when="-0216-08-02"), {}, "big-1915", "2 August 216 BC") == []
    assert opens({"when": "1571-10-07", "date": "7 October 1571 (27 September O.S.)"}) == D(1571, 10, 7)


def test_battle_plan_early(tmp_path):
    """The battle plan's own line stands while its lead page names days before its first phase or its `date` opens
    before it, and goes with a `prelude`."""
    folder = tmp_path / ".plan" / "010-a"
    (folder / "battles").mkdir(parents=True)
    pages = PageList(tmp_path, {"number": "010", "id": "a", "pages": 3})
    pages.file.write_text(yaml.safe_dump(lead("The guns open on 17 April.")))
    plan = BattlePlan(tmp_path, pages, "big-1915")
    assert len(plan.lead_lacks()) == 1 and "the lead page `lead` of the battle `big-1915`" in plan.lead_lacks()[0]
    plan.file.write_text(yaml.safe_dump({"id": "big-1915", "date": "10 April – 25 May 1915"}))
    assert len(plan.lead_lacks()) == 1 and '"17 April"' in plan.lead_lacks()[0]
    plan.file.write_text(yaml.safe_dump({"id": "big-1915", "date": "10 April – 25 May 1915", "prelude": "Seven days of shelling."}))
    assert plan.lead_lacks() == []
    plan.file.write_text("- odd")
    assert len(plan.lead_lacks()) == 1 and "of the battle" in plan.lead_lacks()[0]


def test_plan_check_early(tmp_path):
    """plan_check prints the battle's line as a note, takes `prelude` as a field of the plan, and still passes."""
    from story.validators.plan_check import Checker
    folder = tmp_path / ".plan" / "010-a"
    (folder / "battles").mkdir(parents=True)
    (folder / "text.yaml").write_text(yaml.safe_dump({"pages": {"lead": {"account": "The mines."}}}))
    (folder / "pages.yaml").write_text(yaml.safe_dump(lead("The guns open on 17 April.")))
    (folder / "map.yaml").write_text("pages: {}\n")
    (folder / "battles.yaml").write_text(yaml.safe_dump([{"id": "big-1915", "page": "lead", "phases": True}]))
    plan = folder / "battles" / "big-1915.yaml"
    plan.write_text(yaml.safe_dump({"id": "big-1915", "date": "10 April – 25 May 1915"}))
    notes, problems = Checker(str(tmp_path), ()).run()
    assert len([n for n in notes if "is dated from" in n and n.startswith("note: ")]) == 1
    assert not [p for p in problems if "is dated from" in p]
    plan.write_text(yaml.safe_dump({"id": "big-1915", "date": "10 April – 25 May 1915", "prelude": "Seven days of shelling."}))
    notes, problems = Checker(str(tmp_path), ()).run()
    assert not [n for n in notes if "is dated from" in n] and not [p for p in problems if "prelude" in p]
