"""A battle card whose side names its forces, through every check that reads a side: the schemas, the plan classes, the
card, the names, the name keys and the card guard."""

import copy

import pytest
import yaml

from story.battleplan import BattlePlan
from story.cards import parties
from story.fullplan import FullPlan, card_lacks, schema_lacks
from story.names import commanders
from story.tools import name_keys
from story.validators.card_guard import card_guard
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


def test_a_card_with_the_forces_of_its_plan_is_whole(tmp_path):
    write_card(tmp_path, card_of([ALLIES, GERMANY]))
    assert card_lacks(tmp_path, "amiens-1918", DESIGN, [ALLIES, GERMANY]) == []


def test_a_card_without_forces_may_name_its_sides_as_it_likes(tmp_path):
    write_card(tmp_path, card_of([{**ALLIES, "name": "The Allies", "forces": []}, GERMANY]))
    assert card_lacks(tmp_path, "amiens-1918", DESIGN, [GERMANY, GERMANY, GERMANY]) == []


def test_a_force_needs_a_colour_of_its_own(tmp_path):
    card = card_of([ALLIES, GERMANY])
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
    card = card_of([ALLIES, GERMANY])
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
    write_card(tmp_path, card_of([ALLIES, GERMANY]))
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


@pytest.mark.parametrize("change, lost", [
    (lambda s: None, []),
    (lambda s: s["forces"][1].update(casualties="24,000"), ["Allies, French First Army, casualties, Badsey"]),
    # two forces of one family are told apart by their names
    (lambda s: [f.update(color="britain") for f in s["forces"]] and s["forces"].reverse(), []),
    (lambda s: s.pop("forces"), ["Allies, British Fourth Army, strength, Badsey (the card has no such force)",
                                 "Allies, French First Army, casualties, Badsey (the card has no such force)"]),
], ids=["whole", "an author lost", "by name", "a merged card"])
def test_the_card_guard_reads_the_figures_of_forces(tmp_path, monkeypatch, change, lost):
    story = tmp_path / "content" / "west-1918"
    plan = story / ".plan" / "010-first"
    plan.mkdir(parents=True)
    (story / "story.yaml").write_text("title: West\n")
    (plan / "battles.yaml").write_text(yaml.safe_dump([BATTLE], allow_unicode=True))
    card = card_of([ALLIES, GERMANY])
    change(card["sides"][0])
    write_card(story, card)
    monkeypatch.chdir(tmp_path)
    found = card_guard("west-1918")
    assert [line.split("battle.yaml: ")[1] for line in found["lost"]] == lost
    assert (found["ok"] is None) == bool(lost)
