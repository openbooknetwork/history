"""A battle card whose side names its forces, through every check that reads a side: the schemas, the plan classes, the
card, the names, the name keys and the card guard."""

import copy

import pytest
import yaml

from story.battleplan import BattlePlan
from story.cards import parties
from story.forms.base import read_data
from story.forms.battle import CardPart, Unit
from story.forms.plan import Battles
from story.fullplan import FullPlan, card_lacks, schema_lacks
from story.names import commanders
from story.tools import name_keys
from story.validators.card_guard import authors, card_guard
from story.validators.plan_check import Checker

ALLIES = {"name": "Allies", "family": "britain", "commanders": ["Ferdinand Foch"], "forces": [
    {"name": "British Fourth Army", "family": "britain", "commanders": ["Henry Rawlinson"], "strength": "Badsey: 14"},
    {"name": "French First Army", "family": "france", "commanders": ["Eugène Debeney"],
     "casualties": "Badsey: 24,000"},
]}
GERMANY = {"name": "Germany", "family": "germany", "commanders": ["Georg von der Marwitz"]}
BATTLE = {"id": "amiens-1918", "page": "amiens", "phases": False, "name": "Battle of Amiens", "date": "August 1918",
          "site": "Amiens", "sides": [ALLIES, GERMANY], "outcome": "Allied victory"}
COLOURS = {name: {"color": f"#{i}{i}{i}{i}{i}{i}", "color_dark": "#ffffff"}
           for i, name in enumerate(("britain", "france", "germany"))}
DESIGN = {"families": [{"id": name, **colours} for name, colours in COLOURS.items()]}


def card_of(sides):
    """The card an agent writes from the sides of a plan."""
    def told(party):
        out = {("color" if k == "family" else k): v for k, v in party.items() if k != "forces"}
        return {**out, "forces": [told(f) for f in party["forces"]]} if "forces" in party else out
    return {"name": BATTLE["name"], "date": BATTLE["date"], "result": BATTLE["outcome"], "families": COLOURS,
            "sides": [told(side) for side in sides]}


def bare(sides):
    """The sides of a card as the rule writes them: each figure without its author, a `*` at its end."""
    sides = copy.deepcopy(sides)
    for party in [side for side in sides] + [f for side in sides for f in side.get("forces", [])]:
        for field in ("strength", "casualties"):
            if field in party:
                party[field] = party[field].split(": ", 1)[1] + "*"
    return sides


def write_card(story, card):
    file = story / "shared" / "battles" / "amiens-1918" / "battle.yaml"
    file.parent.mkdir(parents=True, exist_ok=True)
    file.write_text(yaml.safe_dump(card, allow_unicode=True, sort_keys=False))


def changed(value, change):
    """A copy of a value after a change of it in place."""
    value = copy.deepcopy(value)
    change(value)
    return value


def phased(sides):
    """The plan of the battle with phases, its card with these sides."""
    units = [{"id": "guns", "type": "artillery", "strength": "unknown"}]
    return {"id": "amiens-1918", "name": BATTLE["name"], "date": BATTLE["date"],
            "sources": [{"file": "f", "gives": "g"}], "ground": {"field": "f", "front": "unknown"},
            "sides": [{"name": s["name"], "family": "britain", "units": units} for s in sides],
            "phases": [{"page": "p", "title": "t", "opens": "o", "moves": [], "decides": "d"}],
            "card": {"sides": sides, "outcome": "o"}}


def test_parties_gives_each_side_then_its_forces_with_haritas_keys():
    assert [(key, party["name"]) for key, party in parties([ALLIES, GERMANY])] == [
        ("sides.0", "Allies"), ("sides.0.forces.0", "British Fourth Army"), ("sides.0.forces.1", "French First Army"),
        ("sides.1", "Germany")]


@pytest.mark.parametrize("sides", [None, "x", 7, {}, ["x", None], [["a"]]], ids=str)
def test_parties_passes_over_what_is_no_side(sides):
    assert list(parties(sides)) == []


def test_parties_passes_over_forces_that_are_no_list_and_keeps_the_places():
    assert [key for key, _ in parties(["x", {"forces": "y"}, {"forces": [None, {}]}])] == [
        "sides.1", "sides.2", "sides.2.forces.1"]


FAULTS = {
    "one force alone": lambda s: s["forces"].pop(),
    "a force with no family": lambda s: s["forces"][0].pop("family"),
    "a force with no commanders": lambda s: s["forces"][0].pop("commanders"),
    "a force inside a force": lambda s: s["forces"][0].update(forces=[GERMANY, GERMANY]),
    "a side with forces and no family": lambda s: s.pop("family"),
}


@pytest.mark.parametrize("change", [None, *FAULTS.values()], ids=["whole", *FAULTS])
def test_both_schema_readers_and_both_schemas_judge_forces_alike(tmp_path, change):
    side = changed(ALLIES, change) if change else ALLIES
    for name, data in (("battles", [{**BATTLE, "sides": [side, GERMANY]}]), ("battle", phased([side, GERMANY]))):
        checker = Checker(str(tmp_path), [])
        checker.validate(data, checker.schema(name), "", "f")
        assert bool(schema_lacks(name, data)) == bool(checker.problems) == bool(change), name


LOSSES = {"casualties_cover": ["British Fourth Army"], "casualties_missing": {"French First Army": "No count."}}
LOSS_FAULTS = {
    "no formation covered": lambda s: s["forces"][0].update(casualties_cover=[]),
    "a formation that is no text": lambda s: s.update(casualties_cover=[7]),
    "no formation missing": lambda s: s.update(casualties_missing={}),
    "a list of the missing": lambda s: s["forces"][0].update(casualties_missing=["French First Army"]),
    "a reason that is no text": lambda s: s.update(casualties_missing={"French First Army": 7}),
}


@pytest.mark.parametrize("change", [None, *LOSS_FAULTS.values()], ids=["whole", *LOSS_FAULTS])
def test_both_schema_readers_and_the_forms_judge_the_losses_alike(tmp_path, change):
    side = changed(ALLIES, lambda s: [party.update(copy.deepcopy(LOSSES)) for party in (s, s["forces"][0])])
    side = changed(side, change) if change else side
    for name, kind, data in (("battles", Battles, [{**BATTLE, "sides": [side, GERMANY]}]),
                             ("battle", CardPart, phased([side, GERMANY])["card"])):
        whole = phased([side, GERMANY]) if name == "battle" else data
        checker = Checker(str(tmp_path), [])
        checker.validate(whole, checker.schema(name), "", "f")
        told = bool(read_data(kind, data, "f").faults)
        assert bool(schema_lacks(name, whole)) == bool(checker.problems) == told == bool(change), name


@pytest.mark.parametrize("formation", ["British Fourth Army", 7], ids=str)
def test_both_schema_readers_and_the_form_judge_a_formation_alike(tmp_path, formation):
    plan = phased([ALLIES, GERMANY])
    unit = plan["sides"][0]["units"][0] = {**plan["sides"][0]["units"][0], "formation": formation}
    checker = Checker(str(tmp_path), [])
    checker.validate(plan, checker.schema("battle"), "", "f")
    told = bool(read_data(Unit, unit, "f").faults)
    assert bool(schema_lacks("battle", plan)) == bool(checker.problems) == told == (formation == 7)


def test_a_card_with_the_forces_of_its_plan_is_whole(tmp_path):
    write_card(tmp_path, card_of(bare([ALLIES, GERMANY])))
    assert card_lacks(tmp_path, "amiens-1918", DESIGN, [ALLIES, GERMANY]) == []


@pytest.mark.parametrize("figure, lack", [
    ("Badsey: 24,000*", "Allies, French First Army, casualties, Badsey (the card names the author)"),
    ("24,000", "Allies, French First Army, casualties, no * (its plan gives Badsey)"),
], ids=["an author", "no star"])
def test_the_plans_check_of_a_card_wants_its_authors_in_the_notes(tmp_path, figure, lack):
    card = card_of(bare([ALLIES, GERMANY]))
    card["sides"][0]["forces"][1]["casualties"] = figure
    write_card(tmp_path, card)
    assert card_lacks(tmp_path, "amiens-1918", DESIGN, [ALLIES, GERMANY]) == [f"the card of `amiens-1918`: {lack}"]


def test_a_card_without_forces_may_name_its_sides_as_it_likes(tmp_path):
    write_card(tmp_path, card_of([{**ALLIES, "name": "The Allies", "forces": []}, GERMANY]))
    assert card_lacks(tmp_path, "amiens-1918", DESIGN, [GERMANY, GERMANY, GERMANY]) == []


def test_a_force_needs_a_colour_of_its_own(tmp_path):
    card = card_of(bare([ALLIES, GERMANY]))
    card["sides"][0]["forces"][0].pop("color")
    card["sides"][0]["forces"][1]["color"] = "portugal"
    write_card(tmp_path, card)
    lacks = card_lacks(tmp_path, "amiens-1918", DESIGN, [ALLIES, GERMANY])
    assert len(lacks) == 2 and "`British Fourth Army`" in lacks[0] and "`French First Army`" in lacks[1]


MERGED = {k: v for k, v in ALLIES.items() if k != "forces"}


@pytest.mark.parametrize("card, plan", [
    ([MERGED, GERMANY], [ALLIES, GERMANY]),
    ([ALLIES, GERMANY], [MERGED, GERMANY]),
    ([GERMANY, ALLIES], [ALLIES, GERMANY]),
    ([changed(ALLIES, lambda s: s["forces"].reverse()), GERMANY], [ALLIES, GERMANY]),
    ([changed(ALLIES, lambda s: s["forces"].append({**GERMANY, "name": "Australian Corps"})), GERMANY],
     [ALLIES, GERMANY]),
], ids=["merged on the card", "merged in the plan", "sides in another order", "forces in another order", "one more"])
def test_a_card_keeps_the_forces_of_its_plan(tmp_path, card, plan):
    write_card(tmp_path, card_of(card))
    lacks = card_lacks(tmp_path, "amiens-1918", DESIGN, plan)
    names = "none" if plan[0] is MERGED else "British Fourth Army, French First Army"
    assert lacks == ["the card of `amiens-1918`: the `forces` of each side, with the names and in the order of its "
                     f"plan: Allies: {names}; Germany: none"]


@pytest.mark.parametrize("wrong", [["britain"], {"light": "britain"}, 7, None], ids=str)
def test_a_colour_that_is_no_text_is_a_line_and_no_crash(tmp_path, wrong):
    card = card_of(bare([ALLIES, GERMANY]))
    card["sides"][0]["forces"][0]["color"] = card["sides"][1]["color"] = wrong
    write_card(tmp_path, card)
    assert len(card_lacks(tmp_path, "amiens-1918", DESIGN, [ALLIES, GERMANY])) == 2


def test_a_plan_with_no_sides_yet_asks_the_card_for_no_forces(tmp_path):
    write_card(tmp_path, card_of([ALLIES, GERMANY]))
    assert card_lacks(tmp_path, "amiens-1918", DESIGN, None) == []


class PageList:
    """A section's page list, as far as the plan classes read it."""

    def __init__(self, folder):
        self.folder, self.file, self.number = folder, folder / "pages.yaml", "010"
        self.battles, self.pages = [{"id": "amiens-1918", "phases": True}], [{"id": "p", "phase_of": "amiens-1918"}]


def battle_plan(folder, sides):
    """The plan of the battle with phases, written into a section's folder with its phase page."""
    (folder / "battles").mkdir()
    (folder / "pages.yaml").write_text(yaml.safe_dump([
        {"id": "p", "title": "T", "date": "D", "when": "1918-08", "tells": "t", "markers": [], "battles": [],
         "phase_of": "amiens-1918"}]))
    (folder / "battles" / "amiens-1918.yaml").write_text(yaml.safe_dump(phased(sides), allow_unicode=True))
    return BattlePlan(folder, PageList(folder), "amiens-1918")


@pytest.mark.parametrize("count, refused", [(5, False), (6, True)])
def test_a_battle_has_five_phases_at_most(tmp_path, count, refused):
    plan = changed(phased([ALLIES, GERMANY]), lambda p: p.update(phases=p["phases"] * count))
    checker = Checker(tmp_path, [])
    checker.validate(plan, checker.schema("battle"), "", "battle.yaml")
    assert schema_lacks("battle", plan) == (["battle.yaml: 6 entries, 5 at most, at `phases`"] if refused else [])
    assert checker.problems == (["battle.yaml: phases has 6 entries, more than 5"] if refused else [])


def test_the_plans_ask_for_a_forces_family_in_the_map_design(tmp_path):
    sides = [changed(ALLIES, lambda s: s["forces"][1].update(family="gaul")), GERMANY]
    full = FullPlan(tmp_path, PageList(tmp_path))
    assert full.map_lacks([], {}, [{**BATTLE, "sides": sides}], DESIGN) == [
        "battles.yaml: a family or an alias of the map design, not `gaul`"]
    write_card(tmp_path, card_of(bare([ALLIES, GERMANY])))
    assert battle_plan(tmp_path, sides).lacks([], set(), DESIGN) == [
        "a family or an alias of the map design, not `gaul`"]


def test_the_plans_hold_the_card_to_their_own_forces(tmp_path):
    write_card(tmp_path, card_of([MERGED, GERMANY]))
    full = FullPlan(tmp_path, PageList(tmp_path))
    full.design = DESIGN
    pages = [{"id": "amiens", "battles": [{"id": "amiens-1918", "phases": False}]}]
    alone = full.battle_lacks(pages, [BATTLE])
    assert len(alone) == 1 and "`forces`" in alone[0]
    assert battle_plan(tmp_path, [ALLIES, GERMANY]).lacks([], set(), DESIGN) == alone


def test_the_names_are_asked_for_the_commanders_of_forces():
    assert commanders({"sides": [], "card": {"sides": [ALLIES, GERMANY]}}) == [
        "Ferdinand Foch", "Henry Rawlinson", "Eugène Debeney", "Georg von der Marwitz"]


def test_name_keys_gives_a_forces_commander_haritas_key_in_a_group_folder_too(tmp_path, monkeypatch, capsys):
    story = tmp_path / "content" / "wars" / "west-1918"
    write_card(story, card_of([ALLIES, GERMANY]))
    (story / "story.yaml").write_text("title: West\n")
    monkeypatch.chdir(tmp_path)
    assert [(key, name) for _, key, name in name_keys.keys("west-1918")] == [
        ("battle.sides.0.commanders.0", "Ferdinand Foch"), ("battle.sides.0.forces.0.commanders.0", "Henry Rawlinson"),
        ("battle.sides.0.forces.1.commanders.0", "Eugène Debeney"),
        ("battle.sides.1.commanders.0", "Georg von der Marwitz")]
    catalogue = story / "shared" / "battles" / "amiens-1918" / "i18n" / "ja.yaml"
    catalogue.parent.mkdir()
    catalogue.write_text('battle.sides.0.forces.1.commanders.0: "ドゥブネ"\n')
    assert name_keys.main(["west-1918", "ja"]) == 1
    assert "Debeney" not in capsys.readouterr().out
    with pytest.raises(SystemExit):
        name_keys.keys("no-such-story")


def guarded(tmp_path, monkeypatch, card, text="Body.\n\n### Notes\n\n\\* Figures: Badsey.\n", page=True):
    """What the card guard finds for the battle of Amiens with this card, shown by a page in a group folder whose
    text is the one given, or with no text where it is None, or by no page."""
    story = tmp_path / "content" / "west-1918"
    plan = story / ".plan" / "010-first"
    plan.mkdir(parents=True)
    (story / "story.yaml").write_text("title: West\n")
    (plan / "battles.yaml").write_text(yaml.safe_dump([BATTLE], allow_unicode=True))
    write_card(story, card)
    folder = story / "pages" / "010-first" / "020-amiens" / "010-amiens"
    if page:
        folder.mkdir(parents=True)
        (folder / "page.yaml").write_text("title: Amiens\nbattle: amiens-1918\n")
    if page and text is not None:
        (folder / "text").mkdir()
        (folder / "text" / "en.md").write_text(text)
    monkeypatch.chdir(tmp_path)
    return card_guard("west-1918")


@pytest.mark.parametrize("change, faults", [
    (lambda s: None, []),
    (lambda s: s["forces"][1].update(casualties="Badsey: 24,000*"),
     ["Allies, French First Army, casualties, Badsey (the card names the author)"]),
    (lambda s: s["forces"][1].update(casualties="24,000 (badsey)*"),
     ["Allies, French First Army, casualties, Badsey (the card names the author)"]),
    (lambda s: s["forces"][1].update(casualties="24,000"),
     ["Allies, French First Army, casualties, no * (its plan gives Badsey)"]),
    (lambda s: s["forces"][1].pop("casualties"),
     ["Allies, French First Army, casualties, no figure (its plan gives one, from Badsey)"]),
    # two forces of one family are told apart by their names
    (lambda s: [f.update(color="britain") for f in s["forces"]] and s["forces"].reverse(), []),
    (lambda s: s.pop("forces"), ["Allies, British Fourth Army, strength, Badsey (the card has no such force)",
                                 "Allies, French First Army, casualties, Badsey (the card has no such force)"]),
], ids=["whole", "an author kept", "an author kept in brackets", "no star", "no figure", "by name", "a merged card"])
def test_the_card_guard_reads_the_figures_of_forces(tmp_path, monkeypatch, change, faults):
    card = card_of(bare([ALLIES, GERMANY]))
    change(card["sides"][0])
    found = guarded(tmp_path, monkeypatch, card)
    assert [line.split("battle.yaml: ")[1] for line in found["faults"]] == faults
    assert (found["ok"] is None) == bool(faults)


@pytest.mark.parametrize("text, faults", [
    ("Body.\n\n### Notes\n\n\\* Figures: Badsey.\n", []),
    ("Body.\n\n### Notes\n\n\\* Her own words.\n", ["amiens-1918, Badsey (no note of the page names the author)"]),
    ("Badsey counts them.\n", ["amiens-1918, Badsey (no note of the page names the author)"]),
], ids=["named", "another note", "a body alone"])
def test_the_card_guard_wants_the_authors_in_the_notes_of_the_page(tmp_path, monkeypatch, text, faults):
    found = guarded(tmp_path, monkeypatch, card_of(bare([ALLIES, GERMANY])), text)
    assert [line.split("text/en.md: ")[1] for line in found["faults"]] == faults
    assert all("/pages/010-first/020-amiens/010-amiens/" in line for line in found["faults"])


@pytest.mark.parametrize("page, text, note", [
    (False, None, "no page shows amiens-1918 yet"),
    (True, None, "shows amiens-1918 and has no text yet"),
], ids=["no page", "no text"])
def test_a_card_whose_page_is_not_written_is_a_note(tmp_path, monkeypatch, page, text, note):
    found = guarded(tmp_path, monkeypatch, card_of(bare([ALLIES, GERMANY])), text, page)
    assert found["faults"] == [] and found["ok"]
    assert [line for line in found["notes"] if note in line]


@pytest.mark.parametrize("figure, names", [
    ("British official history, in Wikipedia: about 20,000", ["British official history", "Wikipedia"]),
    ("Badsey: about 20,000", ["Badsey"]),
    ("about 20,000 (Badsey)", ["Badsey"]),
    ("About 239,000 (21 March to 4 April)", []),
    ("118,019 (118,019 French, 55,584 Piedmontese)", []),
    ("the Sixth and Fourth Armies: eight divisions", []),
    ("German Second Army: ten divisions", []),
    ("About 20,000 British for the battle", []),
    ("Aristobulus, in Plutarch: 34 killed", ["Aristobulus", "Plutarch"]),
    ("Arrian gives 30,000 foot", ["Arrian"]),
    ("Yoshinaka killed; Imai Kanehira took his own life", []),
], ids=lambda v: v if isinstance(v, str) else None)
def test_the_card_guard_finds_authors_and_no_more(figure, names):
    assert sorted(authors(figure)) == sorted(names)


def test_a_place_at_the_head_of_a_figure_is_no_author():
    assert authors("Saint-Loup: 114 killed") == ["Saint-Loup"]
    assert authors("Saint-Loup: 114 killed", {"saint-loup"}) == []
    assert authors("Menin Road: 20,255; Polygon Wood: 15,375", {"menin", "polygon wood"}) == []


@pytest.mark.parametrize("figure, names", [
    ("Differ: 85,000 (Foerster, the German official history), 100,000 (NAM)", ["Foerster", "German official history",
                                                                              "NAM"]),
    ("18 divisions on 30 November (AWM: twenty)", ["AWM"]),
], ids=["differ", "a colon in brackets"])
def test_the_card_guard_finds_authors_in_brackets(figure, names):
    assert sorted(authors(figure)) == sorted(names)


@pytest.mark.parametrize("note, faults", [
    ("\\* Figures: the Australian War Memorial for the 14.", []),
    ("\\* Figures: AWM for the 14.", ["amiens-1918, AWM (no note of the page names the author)"]),
    ("\\* Figures: the Army Museum for the 14.", ["amiens-1918, AWM (no note of the page names the author)"]),
], ids=["written out", "as initials", "another name"])
def test_initials_of_the_plan_are_written_out_in_the_note(tmp_path, monkeypatch, note, faults):
    allies = changed(ALLIES, lambda s: [f.update(strength="AWM: 14", casualties="AWM: 24,000") for f in s["forces"]])
    monkeypatch.setitem(BATTLE, "sides", [allies, GERMANY])
    found = guarded(tmp_path, monkeypatch, card_of(bare([allies, GERMANY])), f"Body.\n\n### Notes\n\n{note}\n")
    assert [line.split("text/en.md: ")[1] for line in found["faults"]] == faults


def test_a_card_in_the_new_form_with_british_on_it_passes(tmp_path, monkeypatch):
    german = {**GERMANY, "casualties": "British official history, in Wikipedia: about 20,000"}
    card = card_of(bare([ALLIES, GERMANY]))
    card["sides"][1]["casualties"] = "About 20,000 British for the battle*"
    text = "Body.\n\n### Notes\n\n\\* Figures: Badsey; British official history, Wikipedia for the German losses.\n"
    monkeypatch.setitem(BATTLE, "sides", [ALLIES, german])
    found = guarded(tmp_path, monkeypatch, card, text)
    assert found["faults"] == [] and found["ok"]
    card["sides"][1]["casualties"] = "About 20,000 (British official history)*"
    (tmp_path / "content" / "west-1918" / "shared" / "battles" / "amiens-1918" / "battle.yaml").write_text(
        yaml.safe_dump(card, allow_unicode=True))
    assert [line.split("battle.yaml: ")[1] for line in card_guard("west-1918")["faults"]] == [
        "Germany, casualties, British official history (the card names the author)"]
