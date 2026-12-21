"""The command a reviewer names its change with (story.fingerprint): it checks the change before it prints."""

import json

import pytest
import yaml

from story import changes, fingerprint, selfcheck
from story.battleplan import BattlePlan
from story.claims import Claims
from story.disk import CONTENT
from story.fullplan import FullPlan
from story.pagelists import PageLists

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
            "battle-plan": BattlePlan(story, pages, BATTLE)}
    return made[kind].fingerprint()


@pytest.mark.parametrize("kind", sorted(fingerprint.UNTYPED))
def test_a_kind_of_the_plan_prints_its_producers_fingerprint(planned, capsys, kind):
    battle = [BATTLE] if kind == "battle-plan" else []
    fingerprint.main([STORY, kind, SECTION, *battle])
    assert capsys.readouterr().out == f"{producers_fingerprint(planned, kind)}\n"


def test_the_kinds_of_the_plan_are_four_works_of_one_section(planned):
    assert len({producers_fingerprint(planned, kind) for kind in fingerprint.UNTYPED}) == 4


@pytest.mark.parametrize("kind", sorted(fingerprint.UNTYPED))
def test_a_kind_of_the_plan_takes_no_since(planned, capsys, monkeypatch, kind):
    def never(*args):
        raise AssertionError("a kind of the plan has no check of its change")

    monkeypatch.setattr(fingerprint, "fingerprint", never)
    monkeypatch.setattr(fingerprint, "checked", never)
    battle = [BATTLE] if kind == "battle-plan" else []
    with pytest.raises(SystemExit) as stop:
        fingerprint.main([STORY, kind, SECTION, *battle, "--since", "a", "--round", "reviews/check-plan-1/review-2"])
    assert stop.value.code == fingerprint.NO_SINCE.format(kind=kind) and kind in stop.value.code
    assert stop.value.code != fingerprint.__doc__ and "no `changes`" in stop.value.code
    assert capsys.readouterr().out == ""


def test_a_battles_plan_with_no_battle_ends_with_the_usage(planned, capsys):
    with pytest.raises(SystemExit) as stop:
        fingerprint.main([STORY, "battle-plan", SECTION])
    assert stop.value.code == fingerprint.__doc__ and capsys.readouterr().out == ""
