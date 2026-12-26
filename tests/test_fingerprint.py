"""The command a reviewer names its change with (story.fingerprint): it checks the change before it prints."""

import json

import pytest
import yaml

from story import changes, fingerprint, selfcheck
from story.battleplan import BattlePlan
from story.claims import Claims
from story.disk import CONTENT
from story.fullplan import FullPlan
from story.mapdesign import MapDesign
from story.pagelists import PageLists
from tests import new_form_story

CLIFF = "content/a-story/pages/050-ichi-no-tani/022-the-cliff/text/en.md"
ZONES = "content/a-story/shared/zones.yaml"
OLD = "Yoshitsune rides down the cliff with 70 men. The Taira run to their boats.\n"
NEW = "Yoshitsune rides down the cliff with 30 men. The Taira run to their boats.\n"
KEY = fingerprint.producer_key("write-texts", {"section": "050"})


@pytest.fixture
def local(tmp_path, monkeypatch):
    """Two versions of a text, `a` and `b`, the work standing at `b`, and the folders of two reviewers."""
    monkeypatch.setattr(changes, "SNAPSHOTS", tmp_path / "snapshots")
    changes.SNAPSHOTS.mkdir()
    for name, content in {"a": {CLIFF: OLD}, "b": {CLIFF: NEW}, "z": {ZONES: "a: 1\n"}, "y": {ZONES: "a: 2\n"}}.items():
        (changes.SNAPSHOTS / f"{name}.json").write_text(json.dumps({"part": "{}", **content}))
    monkeypatch.setattr(fingerprint, "fingerprint", lambda *args: "y" if args[1] == "zones" else "b")
    monkeypatch.setattr(selfcheck, "reports", lambda story, section, files: [])
    monkeypatch.setattr(selfcheck, "close", lambda story, section, pages, new: [f"close to a source: {new[0]}"])
    file = tmp_path / "reviews" / "check-texts-1" / "review-1" / f"{KEY}.yaml"
    file.parent.mkdir(parents=True)
    file.write_text(yaml.safe_dump({"failures": [], "fingerprint": "a",
                                    "fixed": [{"page": "the-cliff", "did": "Named the cliff."}]}))
    return tmp_path / "reviews" / "edit-story-1" / "review-2"


def run(local, *args):
    fingerprint.main(["a-story", "texts", "050", *args])


def test_it_prints_the_three_lists_then_after_and_changes(local, capsys):
    run(local, "--since", "a", "--round", str(local))
    assert capsys.readouterr().out.splitlines() == [
        "changed sentences, old then new:",
        f"  {CLIFF}:",
        "    old: Yoshitsune rides down the cliff with 70 men.",
        "    new: Yoshitsune rides down the cliff with 30 men.",
        "earlier fixes of the changed pages:",
        "  check-texts-1, round 1, the-cliff: Named the cliff.",
        "close wording of the new sentences:",
        "  close to a source: Yoshitsune rides down the cliff with 30 men.",
        'after: "b"',
        "changes: [story-fact]"]     # the round is the editor's: the story's compartment


def test_a_report_ends_with_status_1_and_no_after(local, capsys, monkeypatch):
    asked = []
    monkeypatch.setattr(selfcheck, "reports", lambda story, section, files: asked.append((story, section, files))
                        or [f'names-check: {CLIFF}: "the King" (line 1): name the king'])
    with pytest.raises(SystemExit) as stop:
        run(local, "--since", "a", "--round", str(local))
    out = capsys.readouterr().out
    assert stop.value.code == 1 and "after" not in out and "changes:" not in out
    assert out.splitlines() == [f'names-check: {CLIFF}: "the King" (line 1): name the king',
                                "not checked: put these right and run again"]
    # the checks ran on the files that differ, of the section
    assert asked == [("a-story", "050", [CLIFF])]


def test_since_without_round_and_round_without_since_end_with_the_usage(local, capsys):
    for args in (["--since", "a"], ["--round", str(local)], ["--since", "a", "--round"], ["--since"]):
        with pytest.raises(SystemExit) as stop:
            run(local, *args)
        assert stop.value.code == fingerprint.__doc__
    assert capsys.readouterr().out == ""


def test_without_since_it_prints_the_fingerprint_unchecked(local, capsys, monkeypatch):
    monkeypatch.setattr(selfcheck, "reports", lambda *args: ["a report"])
    run(local)
    assert capsys.readouterr().out == "b\n"


def test_no_change_is_said_as_before(local, capsys, monkeypatch):
    monkeypatch.setattr(selfcheck, "reports", lambda *args: ["a report"])
    run(local, "--since", "b", "--round", str(local))
    assert capsys.readouterr().out.startswith("no change")


def test_a_missing_snapshot_checks_every_file_and_says_not_known(local, capsys, monkeypatch):
    asked = []
    monkeypatch.setattr(selfcheck, "reports", lambda story, section, files: asked.append(files) or [])
    run(local, "--since", "gone", "--round", str(local))
    out = capsys.readouterr().out
    assert asked == [[CLIFF]] and out.count("not known") == 3
    assert out.endswith(f'after: "b"\nchanges: [{", ".join(sorted(changes.TEXT_TYPES))}]\n')


def test_the_zones_are_listed_and_not_checked(local, capsys, monkeypatch):
    def never(*args):
        raise AssertionError("the zones have no section to check")

    monkeypatch.setattr(selfcheck, "reports", never)
    monkeypatch.setattr(selfcheck, "close", never)
    fingerprint.main(["a-story", "zones", "--since", "z", "--round", str(local)])
    out = capsys.readouterr().out
    assert f"  {ZONES}:\n    old: a: 1\n    new: a: 2\n" in out and out.endswith('after: "y"\nchanges: [fact]\n')


@pytest.mark.parametrize("story, fixer, expected", [
    ("a-story", "check-texts-1", "section-fact"),
    ("a-story", "review-texts-00a60bc3", "section-fact"),
    ("a-story", "audit-story-1", "story-fact"),
    ("a-story", "revise-wording-1", "revise-fact"),
    ("a-story", "audit-maps-1", "revise-fact, revise-wording"),   # no compartment: all six names, refused
    ("genpei-war", "edit-story-1", "fact"),                # a story built before the wall keeps the plain names
])
def test_a_change_of_a_text_is_printed_with_the_fixers_compartment(local, capsys, story, fixer, expected):
    fingerprint.main([story, "texts", "050", "--since", "a", "--round", str(local.parent.parent / fixer / "review-1")])
    assert f"changes: [{expected}" in capsys.readouterr().out.splitlines()[-1]


def test_a_change_of_a_map_is_printed_plain(local, capsys, monkeypatch):
    fingerprint.main(["a-story", "maps", "050", "--since", "a", "--round", str(local)])
    assert capsys.readouterr().out.endswith('after: "b"\nchanges: [fact]\n')


STORY, SECTION, BATTLE = "expedition-of-the-thousand", "030", "palermo-1860"


@pytest.fixture
def planned(tmp_path, monkeypatch):
    """A story with a plan, read where it lies, and its snapshots kept out of the repository's."""
    if not (CONTENT / STORY).is_dir():
        pytest.skip(f"{STORY} is not in content/")
    monkeypatch.setattr(changes, "SNAPSHOTS", tmp_path / "snapshots")
    return CONTENT / STORY


def producers_fingerprint(story, kind):
    """As the `review_fingerprint()` of the kind's producer in `pre-plan` and `plan` computes it."""
    pages = PageLists(story).of(SECTION)
    made = {"page-list": pages, "claims": Claims(story, SECTION), "plan": FullPlan(story, pages),
            "battle-plan": BattlePlan(story, pages, BATTLE), "map-design": MapDesign(story)}
    return made[kind].fingerprint()


def of_kind(kind):
    """The arguments that name the work of a kind: the map design is the story's, and has no section."""
    return [] if kind == "map-design" else [SECTION, *([BATTLE] if kind == "battle-plan" else [])]


@pytest.mark.parametrize("kind", sorted(fingerprint.UNTYPED))
def test_a_kind_of_the_plan_prints_its_producers_fingerprint(planned, capsys, kind):
    fingerprint.main([STORY, kind, *of_kind(kind)])
    assert capsys.readouterr().out == f"{producers_fingerprint(planned, kind)}\n"


def test_the_kinds_of_the_plan_are_five_works(planned):
    assert len({producers_fingerprint(planned, kind) for kind in fingerprint.UNTYPED}) == 5


@pytest.mark.parametrize("kind", sorted(fingerprint.UNTYPED))
def test_a_kind_of_the_plan_takes_no_since(planned, capsys, monkeypatch, kind):
    def never(*args):
        raise AssertionError("a kind of the plan has no check of its change")

    monkeypatch.setattr(fingerprint, "fingerprint", never)
    monkeypatch.setattr(fingerprint, "checked", never)
    with pytest.raises(SystemExit) as stop:
        fingerprint.main([STORY, kind, *of_kind(kind), "--since", "a", "--round", "reviews/check-plan-1/review-2"])
    assert stop.value.code == fingerprint.NO_SINCE.format(kind=kind) and kind in stop.value.code
    assert stop.value.code != fingerprint.__doc__ and "no `changes`" in stop.value.code
    assert capsys.readouterr().out == ""


# the map design: what its review reads, and nothing else


@pytest.fixture
def designed(tmp_path, monkeypatch):
    """The story of tests/new_form_story.py, with a way to change its design and read the fingerprint after."""
    monkeypatch.setattr(changes, "SNAPSHOTS", tmp_path / "snapshots")
    file = new_form_story.build(tmp_path) / ".plan" / "map-design.yaml"
    design = MapDesign(file.parent.parent)

    def after(change):
        data = yaml.safe_load(file.read_text())
        change(data)
        file.write_text(new_form_story.dump(data))
        return design.fingerprint()

    return design, after


FACTS = {
    "land": lambda data: data["zones"][0].update({"land": "Its land, without Allenstein."}),
    "years": lambda data: data["zones"][0].update({"years": "August 1914"}),
    "stands": lambda data: data["zones"][0].update({"stands": [{"from": "1914-08"}]}),
    "basis": lambda data: data["zones"][0].update({"basis": "By the front of 27 August."}),
    "claims": lambda data: data["zones"][0].update({"claims": ["010.1", "020.1"]}),
    "reconstruction": lambda data: data["zones"][0].update({"reconstruction": True}),
    "same_as": lambda data: data["zones"].append({"id": "germany-1915", "family": "germany", "sections": ["020"],
                                                  "same_as": "germany-1914"}),
    "the family of a zone": lambda data: data["zones"][0].update({"family": "russia"}),
    "the state of a family": lambda data: data["families"][0].update({"state": "The German Empire and its allies."}),
}
NO_FACTS = {
    "a colour": lambda data: data["families"][1].update({"color": "#b03a2e", "color_dark": "#ef7b6b"}),
    "a pattern and a priority": lambda data: data["families"][1].update({"pattern": "hatch", "priority": 3}),
    "pages": lambda data: data["zones"][0].update({"pages": {"010": ["the-road"]}}),
    "sections": lambda data: data["zones"][0].update({"sections": ["020"]}),
    "the sections of a family": lambda data: data["families"][0].update({"sections": ["020"]}),
    "extent": lambda data: data.update({"extent": [9, 49, 31, 61]}),
    "read": lambda data: data.update({"read": {"010": "ccc", "020": "ddd"}}),
    "notes and a tally": lambda data: data.update({"notes": "How the zones fit.", "tally": {"label": "Lost"}}),
}


@pytest.mark.parametrize("part", FACTS)
def test_the_fingerprint_of_the_design_moves_with_each_fact_of_a_zone_and_a_family(designed, part):
    design, after = designed
    before = design.fingerprint()
    assert after(FACTS[part]) != before


@pytest.mark.parametrize("part", NO_FACTS)
def test_the_fingerprint_of_the_design_stays_for_what_its_review_does_not_read(designed, part):
    design, after = designed
    before = design.fingerprint()
    assert after(NO_FACTS[part]) == before


def test_the_fingerprint_of_a_design_that_does_not_parse_is_that_of_its_text_and_never_raises(designed):
    design, _ = designed
    whole, found = design.fingerprint(), set()
    broken = ("zones: [", "zones: [\n", "- a list\n", "families: none\nzones: []\n", "zones: [3, a]\nfamilies: [1]\n")
    for text in broken:
        design.file.write_text(text)
        found.add(design.fingerprint())
    design.file.unlink()
    found.add(design.fingerprint())
    assert len(found) == 6 and whole not in found and all(isinstance(value, str) for value in found)


def test_the_command_prints_the_fingerprint_of_the_design_with_no_section(planned, capsys):
    fingerprint.main([STORY, "map-design"])
    assert capsys.readouterr().out == f"{MapDesign(planned).fingerprint()}\n"


def test_a_battles_plan_with_no_battle_ends_with_the_usage(planned, capsys):
    with pytest.raises(SystemExit) as stop:
        fingerprint.main([STORY, "battle-plan", SECTION])
    assert stop.value.code == fingerprint.__doc__ and capsys.readouterr().out == ""
