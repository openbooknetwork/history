"""The fingerprints of the producers and the reading of a reviewer's last round, on a copy of a finished story.

Each edit of one file of the story must change the fingerprint of the producer whose work it is, and of no other
producer of the same workflow: else a change asks the wrong reviewers again, or none.
"""

import json
import os
import re
import shutil
from pathlib import Path
from types import SimpleNamespace

import pytest
import yaml
from winslow.review import ReviewFolder, ReviewState
from winslow.review.files import producer_edges
from winslow.review.state import carried_from, review_state

from story.battleplan import BattlePlan
from story.battles import BattlePages
from story.claims import Claims
from story.disk import CONTENT, ROOT
from story.fullplan import FullPlan
from story.imagelist import SectionImages, index_text
from story.maps import SectionMaps
from story.pagelists import PageLists
from story import changes, reviews, selfcheck
from story.constraints import SelfChecked
from story.texts import SectionTexts
from story.zones import Zones

STORY, SECTION, BATTLE = "expedition-of-the-thousand", "030", "palermo-1860"
BINARY = ("*.jpg", "*.jpeg", "*.png", "*.webp", "*.tif", "*.tiff", "*.gif", "*.svg")


@pytest.fixture(scope="module")
def story(tmp_path_factory):
    source = CONTENT / STORY
    if not source.is_dir():
        pytest.skip(f"{STORY} is not in content/")
    copy = tmp_path_factory.mktemp("content") / STORY
    shutil.copytree(source, copy, ignore=shutil.ignore_patterns(*BINARY, ".references", ".wikipedia"))
    return copy


def fingerprints(story):
    """The fingerprint of every producer of the section, by workflow and producer."""
    pages = PageLists(story).of(SECTION)
    return {
        ("pre-plan", "page list"): pages.fingerprint(),
        ("plan", "claims"): Claims(story, SECTION).fingerprint(),
        ("plan", "plan"): FullPlan(story, pages).fingerprint(),
        ("plan", "battle plan"): BattlePlan(story, pages, BATTLE).fingerprint(),
        ("build", "zones"): Zones(story).fingerprint(),
        ("build", "maps"): SectionMaps(story, pages).fingerprint(),
        ("build", "texts"): SectionTexts(story, pages).fingerprint(),
        ("build", "battle"): BattlePages(story, pages, BATTLE).fingerprint(),
        ("build", "images"): SectionImages(story, pages).fingerprint(),
    }


def changed_by(story, file, edit):
    """The producers whose fingerprint an edit of the file changes. The file is put back afterwards."""
    before, text = fingerprints(story), file.read_text()
    try:
        file.write_text(edit(text))
        after = fingerprints(story)
    finally:
        file.write_text(text)
    return {key for key in before if before[key] != after[key]}


def page_folder(story, phase):
    """A page folder of the section: a phase page of the battle, or a page that is no phase page."""
    pages = PageLists(story).of(SECTION)
    maps = SectionMaps(story, pages)
    page = next(p for p in pages.pages if (p.get("phase_of") == BATTLE) == phase)
    return maps.page_folder(page["id"])


def with_line(text):
    return text + "\n# an edit\n"


def set_pages(story, change):
    """An edit of pages.yaml: `change` takes the list of pages and alters it in place."""
    def edit(text):
        pages = yaml.safe_load(text)
        change(pages)
        return yaml.safe_dump(pages, sort_keys=False, allow_unicode=True)
    return edit


def test_a_text_is_the_writers(story):
    text = page_folder(story, phase=False) / "text" / "en.md"
    assert changed_by(story, text, with_line) == {("build", "texts")}


def test_a_translation_is_nobodys(story):
    folder = page_folder(story, phase=False) / "text"
    other = folder / "tr.md"
    other.write_text("Bir metin.\n")
    try:
        assert changed_by(story, other, with_line) == set()
    finally:
        other.unlink()


def test_the_sources_of_a_page_are_the_writers_and_the_rest_the_cartographers(story):
    page = page_folder(story, phase=False) / "page.yaml"
    sources = lambda text: text.replace("sources:\n", 'sources:\n  - "Another work."\n', 1)  # noqa: E731
    title = lambda text: re.sub(r"^title:.*$", 'title: "Another title"', text, count=1, flags=re.M)  # noqa: E731
    assert changed_by(story, page, sources) == {("build", "texts")}
    assert changed_by(story, page, title) == {("build", "maps")}


def test_markers_and_the_page_generator_are_the_cartographers(story):
    markers = page_folder(story, phase=False) / "markers.yaml"
    assert changed_by(story, markers, with_line) == {("build", "maps")}
    generator = story / ".plans" / f"pages{SECTION}.mjs"
    assert changed_by(story, generator, with_line) == {("build", "maps")}


def test_a_phase_page_is_the_implementors(story):
    folder = page_folder(story, phase=True)
    assert changed_by(story, folder / "page.yaml", with_line) == {("build", "battle")}
    assert changed_by(story, folder / "text" / "en.md", with_line) == {("build", "battle")}
    assert changed_by(story, story / ".plans" / f"{BATTLE}.mjs", with_line) == {("build", "battle")}


def test_the_list_of_images_is_the_finders(story):
    assert changed_by(story, story / ".plan" / "images" / f"{SECTION}.yaml", with_line) == {("build", "images")}


def test_the_zones_are_the_map_keepers(story):
    assert changed_by(story, story / "shared" / "zones.yaml", with_line) == {("build", "zones")}


def test_the_claims_are_the_researchers(story):
    assert changed_by(story, Claims(story, SECTION).file, with_line) == {("plan", "claims")}


def test_pages_yaml_is_split_by_its_writers(story):
    file = PageLists(story).of(SECTION).file

    def rests_on(pages):
        own = next(p for p in pages if "phase_of" not in p)
        own["rests_on"] = [*(own.get("rests_on") or []), "999.1"]

    def title(pages):
        next(p for p in pages if "phase_of" not in p)["title"] = "Another title"

    def phase(pages):
        next(p for p in pages if p.get("phase_of") == BATTLE)["title"] = "Another title"

    assert changed_by(story, file, set_pages(story, rests_on)) == {("plan", "plan")}
    # the page list's parts are the coordinator's in the pre-plan, and a page of the plan's own in the plan
    assert changed_by(story, file, set_pages(story, title)) == {("pre-plan", "page list"), ("plan", "plan")}
    assert changed_by(story, file, set_pages(story, phase)) == {("plan", "battle plan")}


def test_the_index_quotes_every_name_and_leaves_ids_out(story):
    text = index_text(story, PageLists(story))
    entries = [line for line in text.splitlines() if not line.startswith("#")]
    assert entries and all(re.fullmatch(r'"[^"]+": "[^"]+"', line) for line in entries)
    names = yaml.safe_load(text)
    assert all(not re.search(r"-[0-9a-f]{6}$", name) for name in names)


# The check of a reviewer's own change (unchecked, SelfChecked) and what changed since its last round (changed), on
# a scratch story of one section with one claim and one source, and the folders of its reviewers.
PAGE = "content/a-story/pages/050-ichi-no-tani/022-the-cliff"
CLIFF, CARD = f"{PAGE}/text/en.md", "content/a-story/shared/battles/ichi-no-tani/battle.yaml"
V1 = "Yoshitsune rides down the cliff with 70 men. The Taira run to their boats.\n"
V2 = V1.replace("70", "30")                       # a figure: a fact
V3 = V2.replace("run to", "flee to")              # words alone
V4 = V3.replace("Yoshitsune rides", "In 1184 Yoshitsune rides")
# a text with a link, an `@` line and a heading, and three versions that differ in no sentence
L1 = "# The cliff\n\n@image the-cliff.jpg\n\nHe sails for [Nice](@nice) at dawn.\n"
L2 = L1.replace("(@nice)", "(@rome-1849)")
L3 = L2.replace("@image the-cliff.jpg", "@image the-boats.jpg")
L4 = L3.replace("\n\nHe sails", "\n\n\nHe sails")
VERSIONS = {"a": {CLIFF: V1}, "b": {CLIFF: V2}, "c": {CLIFF: V3}, "d": {CLIFF: V4},
            "p": {CLIFF: L1}, "q": {CLIFF: L2}, "r": {CLIFF: L3}, "s": {CLIFF: L4},
            "k": {CARD: "strength: 70 men\n"}, "l": {CARD: "strength: 30 men\n"}}


class Signal(Exception):
    pass


class Fake:
    """A reviewer of one producer, with a folder of rounds, that every review state passes."""

    def __init__(self, folder, producer):
        self.review_folder, self.producer = ReviewFolder(folder), producer
        self.identity_key, self.state, self.producers = folder.name, ReviewState.PASSED, [producer]

    def get_name(self):
        return self.identity_key.rsplit("-", 1)[0]

    def review_states(self):
        return [SimpleNamespace(producer=p.identity_key, state=self.state) for p in self.producers]

    def get_fingerprints(self):
        return {p.identity_key: p.review_fingerprint() for p in self.producers}

    def require_action(self, message, context=None):
        raise Signal(message, context)

    def write(self, number, **fields):
        path = self.review_folder.round_path(number) / f"{self.producer.identity_key}.yaml"
        path.parent.mkdir(parents=True)
        path.write_text(yaml.safe_dump({"failures": [], "actioned": False, **fields}))
        return str(path)


@pytest.fixture
def scratch(tmp_path, monkeypatch):
    """The producer of the texts, whose work stands at `now["at"]`, and its reviewers by name."""
    monkeypatch.setattr(changes, "SNAPSHOTS", tmp_path / "snapshots")
    changes.SNAPSHOTS.mkdir()
    for name, files in VERSIONS.items():
        (changes.SNAPSHOTS / f"{name}.json").write_text(json.dumps({"part": "{}", **files}))
    story = tmp_path / "a-story"
    (story / ".plan" / "research").mkdir(parents=True)
    (story / ".plan" / "research" / "050.yaml").write_text('claims:\n  - id: "050.3"\n    says: "30 men."\n')
    (story / ".references").mkdir()
    (story / ".references" / "heike.md").write_text("one\ntwo\nthree\n")
    now = {"at": "b"}
    producer = SimpleNamespace(identity_key="write-texts-1", get_name=lambda: "write-texts", story=story,
                               section="050", now=now, review_fingerprint=lambda: now["at"])
    producer.get_content_types = lambda: frozenset(changes.declared("write-texts", producer.story.name))

    def accepts(types, before, after):
        # as WriteTexts.accepts_change does, in a story with the wall
        author = reviews.author_of(producer, before, after)
        return bool(author) and changes.accepts(types, before, after, changes.TEXT_TYPES,
                                                changes.compartment(author, "write-texts"))

    producer.accepts_change = accepts
    made = {name: Fake(tmp_path / "reviews" / f"{name}-1", producer)
            for name in ("check-texts", "edit-story", "revise-facts", "revise-wording")}
    producer.reviewers = list(made.values())
    monkeypatch.setattr(reviews, "reviewed", lambda reviewer: reviewer.producers)
    monkeypatch.setattr(reviews, "_CHANGED", {})
    monkeypatch.setattr(reviews, "_UNCHECKED", {})
    monkeypatch.setattr(selfcheck, "reports", lambda story, section, files: [])
    return SimpleNamespace(producer=producer, now=now, **{name.replace("-", "_"): r for name, r in made.items()})


def fix(did):
    return [{"page": "the-cliff", "did": did}]


def test_a_changed_fact_with_no_claim_and_no_source_is_refused(scratch):
    editor = scratch.edit_story
    path = editor.write(1, fingerprint="a", changes=["story-fact"], after="b",
                        fixed=fix("70 men; the source gives 30."))
    held = reviews.unchecked(editor)
    assert list(held) == [path] and len(held[path]) == 1
    assert held[path][0].startswith(f"{CLIFF}: a date, a figure or a name changed")
    # the line names each form that is accepted
    assert all(form in held[path][0] for form in ('"050.3"', '"heike.md, line 12"', '"heike.md:12"'))
    assert not reviews.reviewer_passed(editor)
    with pytest.raises(Signal) as signal:
        SelfChecked(None)(editor)
    message, context = signal.value.args
    assert message.startswith("1 files of the last round hold an unchecked change")
    assert context == {"unchecked": held}


@pytest.mark.parametrize("did, passes", [
    ("70 men; claim 050.3 gives 30.", True),
    ("70 men; the claim (050.3).", True),
    ("70 men; heike.md, line 2, gives 30.", True),
    ("70 men; heike.md:2 gives 30.", True),            # the file and the line, joined
    ("70 men; .references/heike.md:3.", True),
    ("70 men; 050.yaml:2 has the claim.", True),       # the claims file of the section
    ("70 men; heike.md:9 gives 30.", False),
    ("70 men; nobody.md:1 gives 30.", False),
    ("At 10:30 the 70 men; heike.md says so.", False),
    ("70 men; claim 123.4 gives 30.", False),          # no claim of the section
    ("70 men; line 1 gives 30.", False),               # a line of no file
    ("70 men; heike.md, line 9, gives 30.", False),    # the file has three lines
    ("70 men; nobody.md, line 1, gives 30.", False),   # no file of the story's sources
    ("70 men; heike.md gives 30.", False),             # a file and no line
])
def test_a_claim_of_the_section_or_a_sources_file_and_line_passes(scratch, did, passes):
    editor = scratch.edit_story
    editor.write(1, fingerprint="a", changes=["story-fact"], after="b", fixed=fix(did))
    assert (reviews.unchecked(editor) == {}) is passes
    assert reviews.reviewer_passed(editor) is passes


def test_the_answer_follows_the_round_file_as_the_agent_puts_it_right(scratch):
    editor = scratch.edit_story
    path = editor.write(1, fingerprint="a", changes=["story-fact"], after="b",
                        fixed=fix("70 men; the source gives 30."))
    assert reviews.unchecked(editor)
    Path = type(scratch.producer.story)
    Path(path).write_text(Path(path).read_text().replace("the source gives 30", "claim 050.3 gives 30"))
    assert reviews.unchecked(editor) == {} and SelfChecked(None)(editor)


def test_a_fix_of_another_page_does_not_ground_the_change(scratch):
    editor = scratch.edit_story
    editor.write(1, fingerprint="a", changes=["story-fact"], after="b",
                 fixed=[{"page": "the-march", "did": "A date; claim 050.3."}])
    assert reviews.unchecked(editor)


def test_a_change_of_words_alone_is_not_held(scratch):
    scratch.now["at"] = "c"
    editor = scratch.edit_story
    editor.write(1, fingerprint="b", changes=["story-wording"], after="c", fixed=fix("Flee reads better."))
    assert reviews.unchecked(editor) == {} and reviews.reviewer_passed(editor)


def test_the_reports_of_the_checks_refuse_while_the_work_stands_at_after(scratch, monkeypatch):
    asked = []
    monkeypatch.setattr(selfcheck, "reports", lambda story, section, files: asked.append((story, section, list(files)))
                        or [f'names-check: {CLIFF}: "the King" (line 1): name the king'])
    scratch.now["at"] = "c"
    editor = scratch.edit_story
    path = editor.write(1, fingerprint="b", changes=["story-wording"], after="c", fixed=fix("Flee reads better."))
    assert reviews.unchecked(editor) == {path: [f'names-check: {CLIFF}: "the King" (line 1): name the king']}
    assert asked == [("a-story", "050", [CLIFF])]
    # the checks read the disk, so they do not run once the work has moved on
    scratch.now["at"] = "d"
    assert reviews.unchecked(editor) == {} and len(asked) == 1


def test_a_file_with_fixed_and_no_after_is_refused_while_the_reviewer_is_in_review(scratch):
    editor = scratch.edit_story
    path = editor.write(1, fingerprint="a", fixed=fix("70 men; claim 050.3 gives 30."))
    editor.state = ReviewState.REVIEW
    held = reviews.unchecked(editor)
    assert list(held) == [path] and "run the command" in held[path][0] and "copy its lines" in held[path][0]
    assert not reviews.reviewer_passed(editor)


def test_a_fix_with_no_after_that_others_changes_carried_is_not_held(scratch):
    # the work moved on by the typed changes of others, and Winslow's state for this reviewer is passed: that the
    # fingerprint differs is no proof that this reviewer changed the work
    editor = scratch.edit_story
    editor.write(1, fingerprint="a", fixed=fix("A word."))
    assert scratch.now["at"] != "a" and editor.state is ReviewState.PASSED
    assert reviews.unchecked(editor) == {} and reviews.reviewer_passed(editor)


@pytest.mark.parametrize("name", reviews.BEFORE_SELF_CHECK)
def test_the_rounds_of_a_story_built_before_the_self_check_are_not_held(scratch, name):
    editor = scratch.edit_story
    editor.write(1, fingerprint="a", changes=["fact"], after="b", fixed=fix("70 men; the source gives 30."))
    assert reviews.unchecked(editor)
    scratch.producer.story = scratch.producer.story.rename(scratch.producer.story.with_name(name))
    assert reviews.unchecked(editor) == {} and reviews.reviewer_passed(editor)


def test_a_round_with_no_snapshot_of_its_base_is_not_held_and_the_others_read_in_full(scratch):
    # no run of the command can bring a snapshot back, so the round is not held for it
    checker, editor = scratch.check_texts, scratch.edit_story
    editor.write(1, fingerprint="gone", changes=list(changes.TEXT_TYPES), after="b", fixed=fix("A word."))
    assert reviews.unchecked(editor) == {} and reviews.reviewer_passed(editor)
    checker.write(1, fingerprint="gone")
    assert context_of(scratch, checker)["changed"] == "not known, read in full"


def test_only_the_last_round_and_a_round_with_no_fix_hold_nothing(scratch):
    editor = scratch.edit_story
    editor.write(1, fingerprint="a", changes=["story-fact"], after="b", fixed=fix("70 men; the source gives 30."))
    editor.write(2, fingerprint="b")
    assert reviews.unchecked(editor) == {} and SelfChecked(None)(editor)


def test_a_battle_fix_that_holds_a_number_is_never_held(scratch):
    # the editor waits for the battle auditor in its gate, and AuditBattle has no such constraint
    battle = SimpleNamespace(identity_key="build-battle-1", get_name=lambda: "build-battle",
                             review_fingerprint=lambda: "l", get_content_types=lambda: frozenset(changes.ALL))
    auditor = Fake(scratch.producer.story.parent / "reviews" / "audit-battle-1", battle)
    auditor.write(1, fingerprint="k", changes=["fact"], after="l", fixed=[{"page": "the-cliff", "did": "70; 30."}])
    assert reviews.unchecked(auditor) == {} and reviews.reviewer_passed(auditor)
    # a card of the writer's own is no `.md` file either
    for name in ("m", "n"):
        text = "strength: 70 men\n" if name == "m" else "strength: 30 men\n"
        (changes.SNAPSHOTS / f"{name}.json").write_text(json.dumps({"part": "{}", CARD: text, CLIFF: V1}))
    scratch.now["at"] = "n"
    scratch.edit_story.write(1, fingerprint="m", changes=["story-fact"], after="n", fixed=fix("70; 30."))
    assert reviews.unchecked(scratch.edit_story) == {}


def test_a_reviewer_that_has_not_passed_its_states_has_not_passed(scratch, monkeypatch):
    editor = scratch.edit_story
    assert reviews.reviewer_passed(editor)
    monkeypatch.setattr(editor, "review_states", lambda: [SimpleNamespace(state=ReviewState.REVIEW)])
    assert not reviews.reviewer_passed(editor)


def context_of(scratch, reviewer):
    return reviews.review_context(reviewer, lambda p: "texts")["files"]["texts"]


def test_changed_lists_a_fix_with_its_author_and_what_it_did(scratch):
    checker, editor = scratch.check_texts, scratch.edit_story
    checker.write(1, fingerprint="a")
    editor.write(1, fingerprint="a", changes=["story-fact"], after="b", fixed=[
        {"page": "the-cliff", "did": "70 men; claim 050.3 gives 30."}, {"page": "the-march", "did": "A date."}])
    entry = {"page": "the-cliff", "old": "Yoshitsune rides down the cliff with 70 men.",
             "new": "Yoshitsune rides down the cliff with 30 men.", "by": "edit-story-1, round 1",
             "did": ["70 men; claim 050.3 gives 30."]}
    assert reviews.changed(checker, scratch.producer) == [entry]
    assert context_of(scratch, checker) == {"file": "write-texts-1.yaml", "fingerprint": "b", "changed": [entry]}
    # the editor's own fix is not listed back to it: its file stands for `after`
    assert reviews.changed(editor, scratch.producer) == []
    assert "changed" not in context_of(scratch, editor)


def test_changed_lists_a_rewrite_with_no_round_file_as_the_writers_or_by_hand(scratch):
    checker, editor = scratch.check_texts, scratch.edit_story
    checker.write(1, fingerprint="a")
    editor.write(1, fingerprint="a", changes=["story-fact"], after="b", fixed=fix("70 men; claim 050.3 gives 30."))
    scratch.now["at"] = "d"     # then words and a date changed, and no round file records it
    found = reviews.changed(checker, scratch.producer)
    assert [(e["old"], e["new"], e["by"]) for e in found] == [
        ("Yoshitsune rides down the cliff with 70 men.", "In 1184 Yoshitsune rides down the cliff with 30 men.",
         "by the writer or by hand"),
        ("The Taira run to their boats.", "The Taira flee to their boats.", "by the writer or by hand")]
    assert all("did" not in e for e in found)
    # from a given base, the version the editor made: the same two sentences from there
    assert [e["old"] for e in reviews.changed(checker, scratch.producer, base="b")] == [
        "Yoshitsune rides down the cliff with 30 men.", "The Taira run to their boats."]


def test_changed_walks_the_recorded_changes_of_several_reviewers(scratch):
    checker, editor = scratch.check_texts, scratch.edit_story
    checker.write(1, fingerprint="a")
    editor.write(1, fingerprint="a", changes=["story-fact"], after="b", fixed=fix("70 men; claim 050.3 gives 30."))
    checker.write(2, fingerprint="b", changes=["section-wording"], after="c", fixed=fix("Flee reads better."))
    scratch.now["at"] = "c"
    found = reviews.changed(scratch.edit_story, scratch.producer)
    assert [(e["new"], e["by"], e["did"]) for e in found] == [
        ("The Taira flee to their boats.", "check-texts-1, round 2", ["Flee reads better."])]
    found = reviews.changed(checker, scratch.producer, base="a")
    assert [e["by"] for e in found] == ["edit-story-1, round 1", "check-texts-1, round 2"]


def test_changed_says_not_known_for_a_missing_snapshot(scratch):
    checker = scratch.check_texts
    checker.write(1, fingerprint="gone")
    assert reviews.changed(checker, scratch.producer) == "not known, read in full"
    assert context_of(scratch, checker)["changed"] == "not known, read in full"
    scratch.now["at"] = "missing"
    assert reviews.changed(checker, scratch.producer, base="a") == "not known, read in full"


def test_changed_is_empty_in_a_first_round_and_where_nothing_changed(scratch):
    checker = scratch.check_texts
    assert reviews.changed(checker, scratch.producer) == []
    assert context_of(scratch, checker) == {"file": "write-texts-1.yaml", "fingerprint": "b"}
    checker.write(1, fingerprint="b")
    assert reviews.changed(checker, scratch.producer) == []


def test_changed_follows_a_round_file_written_after_it_was_first_asked(scratch):
    # the launcher checks every task while a fixer works: the fixer's round file comes after the first answer
    checker, editor = scratch.check_texts, scratch.edit_story
    checker.write(1, fingerprint="a")
    assert [e["by"] for e in reviews.changed(checker, scratch.producer)] == ["by the writer or by hand"]
    editor.write(1, fingerprint="a", changes=["story-fact"], after="b", fixed=fix("70 men; claim 050.3 gives 30."))
    assert [(e["by"], e["did"]) for e in reviews.changed(checker, scratch.producer)] == [
        ("edit-story-1, round 1", ["70 men; claim 050.3 gives 30."])]


def test_changed_names_a_declared_change_of_a_producer_with_no_types(scratch):
    # a producer of the plan declares no type: its reviewer writes `after` and no `changes`
    plan = SimpleNamespace(identity_key="write-plan-1", get_name=lambda: "write-plan", review_fingerprint=lambda: "l",
                           get_content_types=frozenset, accepts_change=lambda types, before, after: True)
    folder = scratch.producer.story.parent / "reviews"
    checker, auditor = Fake(folder / "check-plan-1", plan), Fake(folder / "audit-plan-1", plan)
    plan.reviewers = [checker, auditor]
    auditor.write(1, fingerprint="k")
    assert [e["by"] for e in reviews.changed(auditor, plan)] == ["by the writer or by hand"]
    checker.write(1, fingerprint="k", after="l", fixed=[{"page": "ichi-no-tani", "did": "70 men; 050.3 gives 30."}])
    assert reviews.changed(auditor, plan) == [{"page": CARD, "old": "strength: 70 men", "new": "strength: 30 men",
                                               "by": "check-plan-1, round 1", "did": []}]
    # `after` with no `changes` is the whole line of such a change: nothing to retype, and the checker has passed
    assert reviews.wrong_changes(checker) == {} and reviews.reviewer_passed(checker)
    # the checker's own change is not listed back to it, and Winslow carries its review over it
    assert reviews.changed(checker, plan) == []
    (edge,) = producer_edges([checker.review_folder, auditor.review_folder], "write-plan-1", plan.accepts_change, ())
    assert (edge.author, edge.types, edge.accepted) == ("check-plan-1", frozenset(), True)
    states = {r.identity_key: review_state(r.review_folder.last_file("write-plan-1"), "l", lambda: False,
                                           carried_from([edge], r.identity_key, None, "k"))[0]
              for r in plan.reviewers}
    # so the checker passed and has no wait (story.constraints.Quiet), and the change asks the other reviewer
    assert states == {"check-plan-1": ReviewState.PASSED, "audit-plan-1": ReviewState.REVIEW}


def size(context):
    """The size of a context as Winslow measures it (winslow.exceptions.signal_context)."""
    return len(json.dumps(context, ensure_ascii=False).encode("utf-8"))


@pytest.fixture
def many(scratch):
    """The reader of twelve sections, each rewritten since its last round: about 7 KB of changes a section."""
    reader = Fake(scratch.producer.story.parent / "reviews" / "read-story-1", scratch.producer)
    reader.producers = []
    for number in range(12):
        key = f"write-texts-{number}"
        old = " ".join(f"Sentence {i} of section {number} tells what the Taira did at sea é." for i in range(40))
        new = old.replace("Taira", "Minamoto") if number else old.replace("at sea", "on land", 1)
        for name, text in ((f"old-{number}", old), (f"new-{number}", new)):
            file = f"content/a-story/pages/{number:03}-x/001-a-page/text/en.md"
            (changes.SNAPSHOTS / f"{name}.json").write_text(json.dumps({"part": "{}", file: text}))
        producer = SimpleNamespace(identity_key=key, get_name=lambda: "write-texts", reviewers=[reader],
                                   story=scratch.producer.story, section=f"{number:03}",
                                   get_content_types=lambda: frozenset({"fact", "wording"}),
                                   review_fingerprint=lambda number=number: f"new-{number}",
                                   accepts_change=lambda *args: True)
        reader.producers.append(producer)
    folder = reader.review_folder.round_path(1)
    folder.mkdir(parents=True)
    for number in range(12):
        (folder / f"write-texts-{number}.yaml").write_text(
            yaml.safe_dump({"failures": [], "actioned": False, "fingerprint": f"old-{number}"}))
    return reader


def test_the_changed_lists_of_one_context_fit_a_signal(many):
    from winslow.conf import settings
    from winslow.exceptions import signal_context

    alone = [reviews.changed(many, producer) for producer in many.producers]
    assert sum(map(size, alone)) > 2 * settings.SIGNAL_CONTEXT_SIZE_BYTES and isinstance(alone[1], list)
    context = reviews.review_context(many, lambda p: f"texts {p.section}")
    # Winslow refuses a context over its limit with an error of the task: this one leaves room for the other keys
    assert signal_context(context) and size(context) <= settings.SIGNAL_CONTEXT_SIZE_BYTES * 2 // 3
    files = context["files"]
    listed = [label for label, entry in files.items() if isinstance(entry["changed"], list)]
    # the small change is listed, some of the large ones too, and each that does not fit is read in full
    assert "texts 000" in listed and 1 < len(listed) < 12
    assert {entry["changed"] for entry in files.values() if isinstance(entry["changed"], str)} == {
        "too long to list here, read in full"}


def test_no_context_of_a_task_is_over_the_limit_of_a_signal(many):
    from winslow.conf import settings
    from winslow.exceptions import signal_context

    from story.task import StoryTask

    task = SimpleNamespace(agent_context=lambda: {
        "instructions": "workflows/build/tasks/reader/read_story.md", **reviews.review_context(many, str),
        "first_named": ["a line of the names check"] * 800})
    # a signal's own context, such as the producers to review, is kept whole
    own = {"tasks": [p.identity_key for p in many.producers]}
    context = StoryTask.with_agent_context(task, own)
    assert signal_context(context) and size(context) <= settings.SIGNAL_CONTEXT_SIZE_BYTES
    assert context["tasks"] == own["tasks"] and context["instructions"].endswith("read_story.md")
    assert "write" in context and "too long" in context["context_error"]
    # and a context no key of the task fits in is still a context
    task.agent_context = lambda: {"instructions": "x" * 40_000}
    context = StoryTask.with_agent_context(task, own)
    assert signal_context(context) and context["tasks"] == own["tasks"]


# The wall: a change of a text is named by the compartment of its author, and the two seats start from the
# section's own reviewers.
def test_the_author_of_a_change_is_the_one_reviewer_whose_file_holds_it(scratch):
    checker, editor = scratch.check_texts, scratch.edit_story
    assert reviews.author_of(scratch.producer, "a", "b") is None
    editor.write(1, fingerprint="a", changes=["story-fact"], after="b", fixed=fix("70 men; claim 050.3."))
    assert reviews.author_of(scratch.producer, "a", "b") == "edit-story"
    assert reviews.author_of(scratch.producer, "a", "c") is None
    # two authors of one change: refused
    checker.write(1, fingerprint="a", changes=["section-fact"], after="b", fixed=fix("70 men; claim 050.3."))
    assert reviews.author_of(scratch.producer, "a", "b") is None
    assert not scratch.producer.accepts_change(frozenset({"story-fact"}), "a", "b")


def test_a_change_named_with_another_compartment_is_refused_and_retyped(scratch):
    editor = scratch.edit_story
    path = editor.write(1, fingerprint="a", changes=["section-fact"], after="b", fixed=fix("70 men; claim 050.3."))
    assert not scratch.producer.accepts_change(frozenset({"section-fact"}), "a", "b")
    assert scratch.producer.accepts_change(frozenset({"story-fact"}), "a", "b")
    assert reviews.wrong_changes(editor) == {path: 'after: "b"\nchanges: [story-fact]'}
    assert not reviews.reviewer_passed(editor)
    for name, wrong in (("revise_facts", "fact"), ("revise_wording", "story-fact")):
        seat = getattr(scratch, name)
        path = seat.write(1, fingerprint="a", changes=[wrong], after="b", fixed=fix("70 men; claim 050.3."))
        assert reviews.wrong_changes(seat) == {path: 'after: "b"\nchanges: [revise-fact]'}


def test_a_fix_of_a_battle_or_an_image_is_named_plain(scratch):
    battle = SimpleNamespace(identity_key="build-battle-1", get_name=lambda: "build-battle",
                             review_fingerprint=lambda: "l", get_content_types=lambda: frozenset(changes.ALL))
    editor = Fake(scratch.producer.story.parent / "reviews" / "edit-story-2", battle)
    path = editor.write(1, fingerprint="k", changes=["story-fact"], after="l")
    assert reviews.wrong_changes(editor) == {path: 'after: "l"\nchanges: [fact]'}
    assert reviews.compartment_of(editor, battle) is None
    # the fact checker's check of the images has no compartment, whatever it reviews
    images = SimpleNamespace(identity_key="find-images-1", get_name=lambda: "find-images",
                             review_fingerprint=lambda: "l", get_content_types=lambda: frozenset({"fact", "wording"}))
    checker = Fake(scratch.producer.story.parent / "reviews" / "check-images-1", images)
    checker.write(1, fingerprint="k", changes=["fact"], after="l")
    assert reviews.wrong_changes(checker) == {} and reviews.compartment_of(checker, images) is None


@pytest.fixture
def seat(scratch, monkeypatch):
    """The fact seat, in a workflow whose folders are those of the scratch reviewers, and the section's fact
    checker by the key Winslow gives it."""
    from winslow.conf import settings
    from winslow.util import identity_digest

    settings.ENV   # the settings load before one of them is set
    folder = scratch.producer.story.parent / "all"
    monkeypatch.setattr(settings, "REVIEWS_DIR", str(folder))
    seat = scratch.revise_facts
    seat.workflow_config = SimpleNamespace(cache_namespace="build-a-story")
    key = f"check-texts-{identity_digest('check-texts', {'section': '050'})}"
    seat.section_checker = Fake(folder / "build-a-story" / key, scratch.producer)
    return seat


def seat_context(scratch, seat):
    # as ReviseFacts.agent_context asks it
    context = reviews.review_context(seat, lambda p: p.section,
                                     lambda p: reviews.section_base(seat, "check-texts", p), reviews.SAME)
    return context["files"]["050"].get("changed")


def test_a_seats_first_round_starts_from_the_sections_last_file(scratch, seat):
    scratch.now["at"] = "d"
    # the section's fact check has no file: not known
    assert reviews.section_base(seat, "check-texts", scratch.producer) == "not known, read in full"
    assert seat_context(scratch, seat) == "not known, read in full"
    seat.section_checker.write(1, fingerprint="a")
    assert reviews.section_base(seat, "check-texts", scratch.producer) == "a"
    assert [e["old"] for e in seat_context(scratch, seat)] == [
        "Yoshitsune rides down the cliff with 70 men.", "The Taira run to their boats."]
    # a section file that records a change stands for its `after`
    seat.section_checker.write(2, fingerprint="a", changes=["section-fact"], after="b", fixed=fix("claim 050.3."))
    assert reviews.section_base(seat, "check-texts", scratch.producer) == "b"
    assert [e["old"] for e in seat_context(scratch, seat)] == [
        "Yoshitsune rides down the cliff with 30 men.", "The Taira run to their boats."]


def test_a_seats_later_round_starts_from_its_own_last_file(scratch, seat):
    scratch.now["at"] = "d"
    seat.section_checker.write(1, fingerprint="a")
    seat.write(1, fingerprint="b", changes=["revise-wording"], after="c", fixed=fix("Flee reads better."))
    assert [(e["old"], e["new"]) for e in seat_context(scratch, seat)] == [
        ("Yoshitsune rides down the cliff with 30 men.", "In 1184 Yoshitsune rides down the cliff with 30 men.")]
    # a section whose version is the one the seat last stood for says so: no key is left out for a seat
    scratch.now["at"] = "c"
    assert seat_context(scratch, seat) == "nothing changed"


def test_a_change_of_a_link_or_an_at_line_is_listed_by_its_lines(scratch, seat):
    # the editor changes where a link points, and the auditor an `@image` line: no sentence differs
    seat.section_checker.write(1, fingerprint="p")
    scratch.edit_story.write(1, fingerprint="p", changes=["story-fact"], after="q",
                             fixed=fix("The link named Nice; claim 050.3 has Rome."))
    scratch.now["at"] = "r"
    assert selfcheck.sentences(L1, L3) == []
    found = seat_context(scratch, seat)
    assert [(e["old"], e["new"]) for e in found] == [
        ("@image the-cliff.jpg", "@image the-boats.jpg"),
        ("He sails for [Nice](@nice) at dawn.", "He sails for [Nice](@rome-1849) at dawn.")]
    assert found[1]["by"] == "edit-story-1, round 1"
    assert found[1]["did"] == ["The link named Nice; claim 050.3 has Rome."]
    assert found[0]["by"] == "by the writer or by hand" and found[0]["page"] == "the-cliff"
    # a sentence that differs is listed as a sentence, and its line not again
    assert selfcheck.raw_lines(V1, V2) == [] and len(selfcheck.listed(V1, V2)) == 1
    assert selfcheck.raw_lines("a: 1\n", "a: 2\n", "map.yaml") == []


def test_a_version_that_differs_never_gives_an_empty_list(scratch, seat):
    # a blank line more: nothing to list, and the version is another
    seat.section_checker.write(1, fingerprint="r")
    scratch.now["at"] = "s"
    assert seat_context(scratch, seat) == "not known, read in full"
    assert reviews.changed(scratch.edit_story, scratch.producer, "r", "s") == "not known, read in full"
    # two versions with the same files in their snapshots
    (changes.SNAPSHOTS / "t.json").write_text((changes.SNAPSHOTS / "r.json").read_text())
    assert reviews.changed(scratch.edit_story, scratch.producer, "r", "t") == "not known, read in full"
    assert reviews.changed(scratch.edit_story, scratch.producer, "r", "r") == []


def test_a_round_file_put_right_is_read_again_only_when_it_is_moved_into_its_folder(scratch):
    """Winslow parses a round again only when the stamp of the round's folder changes: a file written in place
    leaves it, and a file moved into the folder changes it. So the two signals say to move the file in."""
    from story import constraints

    editor = scratch.edit_story
    path = Path(editor.write(1, fingerprint="a", changes=["story-wording"], after="b",
                             fixed=fix("70 men; the source gives 30.")))
    for kind, key in ((constraints.TypesComputed, "retype"), (constraints.SelfChecked, "unchecked")):
        with pytest.raises(Signal) as signal:
            kind(None)(editor)
        message, context = signal.value.args
        assert key in context and "`mv`" in message and "in place" in message
    assert "`mv`" in (ROOT / "agents" / "build-fixes.md").read_text().split("## Check your own change")[0].split(
        "`retype`")[1]
    # in place: the folder's stamp stays, and Winslow keeps the file it parsed for the edges of the producer
    folder, text = editor.review_folder, path.read_text().replace("story-wording", "story-fact")

    def edge():
        return [(file.changes, e.accepted) for file in folder.files("write-texts-1")
                for e in producer_edges([folder], "write-texts-1", scratch.producer.accepts_change, changes.TEXT_TYPES)]

    assert edge() == [(["story-wording"], False)]
    stamp = os.stat(path.parent).st_mtime_ns
    with path.open("r+") as file:
        file.write(text)
        file.truncate()
    assert os.stat(path.parent).st_mtime_ns == stamp
    assert edge() == [(["story-wording"], False)]
    # moved in: read again, and the change is accepted
    new = path.with_name(".new.yaml")
    new.write_text(text)
    new.rename(path)
    os.utime(path.parent, ns=(stamp + 10**9, stamp + 10**9))   # as a move a second later leaves it
    assert edge() == [(["story-fact"], True)]


def test_a_context_over_the_cap_keeps_nothing_changed_as_it_is():
    from story.task import fits, within_limit

    entry = {"old": "x" * 300, "new": "y" * 300}
    own = {"files": {"010": {"file": "a.yaml", "changed": reviews.SAME},
                     "020": {"file": "b.yaml", "changed": [entry] * 80}}}
    assert not fits(own)
    cut = within_limit(own, {"tasks": ["write-texts-1"]})
    assert cut["files"]["010"]["changed"] == "nothing changed"
    assert cut["files"]["020"]["changed"] == reviews.TOO_LONG and fits(cut)


@pytest.mark.parametrize("prompt", ["fact_checker/revise_facts.md", "section_reviewer/revise_wording.md"])
def test_a_seats_prompt_passes_a_section_only_where_changed_says_nothing_changed(prompt):
    text = (ROOT / "workflows" / "build" / "tasks" / prompt).read_text()
    # the empty round comes before the notes are read
    assert text.index('every `changed` says "nothing changed"') < text.index("read these first")
    assert f'- "{reviews.SAME}": the section passes' in text
    assert "no `changed`: nothing changed" not in text
    full = next(line for line in text.splitlines() if "no `changed` at all" in line)
    assert "whole section" in full and reviews.NOT_KNOWN.split(", ")[1] in full


def test_failures_too_long_for_a_signal_give_way_to_their_file():
    """In every workflow: a producer with more failures than a signal holds is asked for them by their file."""
    from story.task import fits, pointed
    short = {"instructions": "read this", "failures": {"check-texts-1": [{"says": "A date."}]}}
    assert pointed(short, {}) == short
    many = {**short, "failures": {**short["failures"], "edit-story-1": [{"says": "x" * 500}] * 90}}
    assert not fits(many)
    found = pointed(many, {"edit-story-1": "reviews/round-2.yaml"})
    assert fits(found) and found["failures"]["check-texts-1"] == [{"says": "A date."}]
    assert "reviews/round-2.yaml" in found["failures"]["edit-story-1"] and found["instructions"] == "read this"
