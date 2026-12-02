"""The fingerprints of the producers and the reading of a reviewer's last round, on a copy of a finished story.

Each edit of one file of the story must change the fingerprint of the producer whose work it is, and of no other
producer of the same workflow: else a change asks the wrong reviewers again, or none.
"""

import re
import shutil

import pytest
import yaml
from winslow.review import ReviewFolder

from story.battleplan import BattlePlan
from story.battles import BattlePages
from story.claims import Claims
from story.disk import CONTENT
from story.fullplan import FullPlan
from story.imagelist import SectionImages, index_text
from story.maps import SectionMaps
from story.pagelists import PageLists
from story.reviews import passed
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


def test_a_round_passes_the_work_it_read(tmp_path):
    folder = ReviewFolder(tmp_path / "check-texts-0000")
    assert not passed(folder, {"write-texts-1": "a"})
    folder.write_round({"write-texts-1": {"failures": [], "actioned": False, "fingerprint": "a"}})
    assert passed(folder, {"write-texts-1": "a"})
    assert not passed(folder, {"write-texts-1": "b"})
    assert not passed(folder, {"write-texts-1": "a", "write-texts-2": "a"})
    folder.write_round({"write-texts-1": {"failures": [{"says": "no"}], "actioned": False, "fingerprint": "a"}})
    assert not passed(folder, {"write-texts-1": "a"})


def test_the_index_quotes_every_name_and_leaves_ids_out(story):
    text = index_text(story, PageLists(story))
    entries = [line for line in text.splitlines() if not line.startswith("#")]
    assert entries and all(re.fullmatch(r'"[^"]+": "[^"]+"', line) for line in entries)
    names = yaml.safe_load(text)
    assert all(not re.search(r"-[0-9a-f]{6}$", name) for name in names)
