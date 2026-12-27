"""The zones `build` adds to pages by rule (story/zonepatches.py): the file's form, the rule on the story of
tests/new_form_story.py, and the real `build` on a copy of ww1-sea-and-colonies-1914-1918 with its hand repair
undone. No file of `content/` is written: each story is a copy or is made for the test."""

import hashlib
import json
import shutil
import sys
from pathlib import Path
from types import SimpleNamespace

import pytest
import yaml
from winslow.exceptions import ConstraintRejection

from story import disk, rules, stages, zonepatches
from story.forms.base import read_text
from story.forms.files import PLANNED_BEFORE_M7, Files
from story.forms.plan import ZonePatches
from story.fullplan import FullPlan
from story.maps import SectionMaps
from story.pagelists import PageLists
from story.shapes import Shapes
from story.stages import Stages
from story.validators import points
from story.zones import Zones
from tests import early
from tests.early import root  # noqa: F401 - the fixture
from tests.new_form_story import dump, island, zone

REAL = disk.ROOT / "content"
DESIGN, ROUGH, MAP_020 = ".plan/map-design.yaml", ".plan/rough-zones.yaml", ".plan/020-the-battle/map.yaml"
FRAME = (17.5, 51.5, 22.5, 56.0)  # holds the frame of every page of the story, on each screen
FAR = (24.0, 50.5, 29.5, 59.5)  # in the frame of none
# the pages that do not list Germany, in the story's order, and each is given it by the design
UNLISTED = ["mobilisation", "the-border", "the-lakes", "after", "the-end"]


def drawing(west, south, east, north, family):
    ring = [[west, south], [east, south], [east, north], [west, north], [west, south]]
    return json.dumps({"type": "Feature", "properties": {"family": family},
                       "geometry": {"type": "Polygon", "coordinates": [ring]}})


def drawn(root, *changes):  # noqa: F811
    """The story with both zones drawn: Germany over every page's frame, Russia in none."""
    def change(files):
        files["shared/zones/germany-1914.geojson"] = drawing(*FRAME, "germany")
        files["shared/zones/russia-1914.geojson"] = drawing(*FAR, "russia")
        for one in changes:
            one(files)

    return early.build(root, change)


def rewrite(file, change):
    data = yaml.safe_load(file.read_text())
    change(data)
    file.write_text(dump(data))


def m7(story, section="020"):
    return sorted(fault.key for fault in rules.run("plan", story, section=section).faults if fault.rule == "M7")


def state(story):
    """Each file of the plan and of the shared map, but the digests of a run."""
    return {str(file.relative_to(story)): file.read_bytes() for part in (".plan", "shared")
            for file in sorted((story / part).rglob("*")) if file.is_file() and file.suffix != ".checked"}


def test_the_file_has_the_form_of_a_map_that_holds_zones_alone():
    """The lines are the forms' own: the patch shares the type of a page's zone list with `map.yaml`."""
    def lines(text):
        return [fault.line for fault in read_text(ZonePatches, text, zonepatches.FILE).faults]

    good = zonepatches.text({"heligoland-bight": ["austria-hungary-1914"]})
    assert good == ("# The zones build adds to pages, by the task stage-zones. Never by hand.\n"
                    '"heligoland-bight": {"zones": ["austria-hungary-1914"]}\n')
    read = read_text(ZonePatches, good, zonepatches.FILE)
    assert read.faults == () and read.value.of("heligoland-bight") == ("austria-hungary-1914",)
    assert read.value.of("another") == ()
    assert lines('p: {"zones": []}\n') == ["zone-patches.yaml: `zones` with 1 or more for the page `p`"]
    assert lines("p: {}\n") == ["zone-patches.yaml: `zones` for the page `p`"]
    assert lines('p: {"zones": ["a-b"], "bbox": [0, 0, 1, 1]}\n') == [
        "zone-patches.yaml: no part named bbox for the page `p`"]
    assert lines('p: {"zones": ["Austria"]}\n') == [
        "zone-patches.yaml: `zones[0]` in lower case with hyphens, and it has Austria for the page `p`"]
    assert zonepatches.text({}) == ""
    # a page named by its year: the file as it is written reads back
    year = read_text(ZonePatches, zonepatches.text({"1916": ["a-b"], "no": ["c-d"]}), zonepatches.FILE)
    assert year.faults == () and year.value.of("1916") == ("a-b",) and year.value.of("no") == ("c-d",)


def test_the_added_zones_follow_the_plans_own_in_one_order():
    assert zonepatches.joined(["a", "b"], ["c", "b", "d"]) == ["a", "b", "c", "d"]
    assert zonepatches.joined(["a"], None) == ["a"] and zonepatches.joined(None, ["c"]) == ["c"]
    assert zonepatches.joined(["a"], ()) == ["a"]


def test_a_zone_the_design_gives_is_added_and_one_named_bare_is_not(root):  # noqa: F811
    """The drawing shows Germany's land on five pages that do not list it. Each gets the zone by rule, but the
    page that names it under `bare`: the coordinator's word stands. Every reader of a page's list then has it."""
    def named_bare(files):
        files[MAP_020]["the-end"]["bare"] = {"germany-1914": "The page shows the lakes alone."}

    story = drawn(root, named_bare)
    assert m7(story) == ["M7 germany-1914 after", "M7 germany-1914 the-lakes"] and len(m7(story, "010")) == 2
    plans = {file: file.read_bytes() for file in (story / ".plan").glob("*/map.yaml")}
    made = Stages(story)
    assert made.stale() and made.settle() == [] and not made.stale()
    assert made.patches.read_text() == zonepatches.text({page: ["germany-1914"] for page in UNLISTED[:4]})
    assert zonepatches.recorded(story) == {page: ["germany-1914"] for page in UNLISTED[:4]}
    assert m7(story) == [] and m7(story, "010") == []
    assert {file: file.read_bytes() for file in plans} == plans
    assert made.pages()["the-lakes"] == ["germany-1914"] and "the-end" not in made.pages()
    assert made.pages()["tannenberg"] == ["germany-1914", "russia-1914"]
    listed = {page["id"]: page["zones"] for page in points._section_pages(str(story), "020")[0]}
    assert listed["the-lakes"] == ["germany-1914"] and listed["the-end"] == []
    assert listed["tannenberg"] == ["germany-1914", "russia-1914"]


def test_a_zone_the_design_does_not_give_is_not_added_and_its_line_stands(root):  # noqa: F811
    """The map architect alone gives a zone to a page: the rule adds nothing there, and `build` still stops."""
    def kept(files):
        files[DESIGN]["zones"][0]["pages"] = {"020": ["tannenberg"]}

    story = drawn(root, kept)
    before = m7(story)
    assert len(before) == 3
    assert Stages(story).settle() == []
    assert zonepatches.recorded(story) == {page: ["germany-1914"] for page in UNLISTED[:2]}
    assert m7(story) == before
    lines = [fault.line for fault in rules.run("plan", story, section="020").faults if fault.rule == "M7"]
    assert all("the map architect, who does not give it to this page" in line for line in lines)


def test_a_rough_shape_adds_nothing(root):  # noqa: F811
    """A rough shape is a guess of where the land lies: its line stays the zone planner's to answer."""
    def rough(files):
        files[ROUGH]["lines"]["germany-1914"] = island(*FRAME)

    story = early.build(root, rough)
    assert len(m7(story)) == 3 and zonepatches.added(Files(story)) == {}


def test_a_family_adds_one_zone_a_page(root):  # noqa: F811
    def second(files):
        files[DESIGN]["zones"].append(zone("germany-east-1914", "germany"))
        files["shared/zones/germany-east-1914.geojson"] = drawing(19.5, 53.2, 20.5, 54.2, "germany")

    story = drawn(root, second)
    assert zonepatches.added(Files(story)) == {page: ["germany-1914"] for page in UNLISTED}


def test_no_file_where_nothing_is_added_and_one_that_empties_is_taken_away(root):  # noqa: F811
    story = early.build(root, lambda files: files.update({
        "shared/zones/germany-1914.geojson": drawing(10.5, 50.5, 16.0, 59.5, "germany"),
        "shared/zones/russia-1914.geojson": drawing(*FAR, "russia")}))
    made = Stages(story)
    assert made.settle() == [] and not made.patches.exists() and not made.stale()
    (story / "shared" / "zones" / "germany-1914.geojson").write_text(drawing(*FRAME, "germany"))
    assert made.stale() and made.settle() == [] and list(zonepatches.recorded(story)) == UNLISTED
    # the coordinators list the zone: each entry goes, and the file with the last of them
    for file in (story / ".plan").glob("*/map.yaml"):
        rewrite(file, lambda plan: [entry.update(zones=[*(entry.get("zones") or []), "germany-1914"])
                                    for page, entry in plan.items() if page in UNLISTED])
    assert made.stale() and made.settle() == [] and not made.patches.exists() and not made.stale()


def test_a_second_run_changes_no_file_and_a_hand_edit_is_stale_until_a_run(root):  # noqa: F811
    story = drawn(root)
    made = Stages(story)
    assert made.settle() == []
    before, right = state(story), made.patches.read_text()
    assert made.settle() == [] and state(story) == before
    for edit in (right.replace("the-lakes", "tannenberg"), right + 'the-road: {"zones": ["russia-1914"]}\n', ""):
        made.patches.write_text(edit)
        assert made.stale() and made.settle() == [] and made.patches.read_text() == right and not made.stale()
    made.patches.unlink()
    assert made.stale() and made.settle() == [] and state(story) == before


def test_an_added_zone_counts_in_plan_only_while_the_rule_would_add_it_again(root):  # noqa: F811
    """`plan` renews no patch. Germany's drawing and Russia's rough shape hold the same land: while Germany is
    added it colours that land, and Russia gets no line. Once the design takes Germany from the page, or moves
    its days past the page's `when`, or the page names it under `bare`, the entry of the file is as good as gone
    in that same run of `plan`, and Russia's line is back, though the file still names Germany."""
    def same_land(files):
        files["shared/zones/germany-1914.geojson"] = drawing(*FRAME, "germany")
        files[ROUGH]["lines"]["russia-1914"] = island(*FRAME)

    story = early.build(root, same_land)
    russia = [f"M7 russia-1914 {page}" for page in ("after", "the-end", "the-lakes")]
    assert m7(story) == sorted([*russia, *(line.replace("russia", "germany") for line in russia)])
    Stages(story).settle()  # the stages have no outline of Russia to read; the added zones are written before them
    patch = (story / ".plan" / zonepatches.FILE).read_text()
    assert list(zonepatches.recorded(story)) == UNLISTED and m7(story) == []

    design, plan = story / DESIGN, story / MAP_020
    kept = {file: file.read_text() for file in (design, plan)}

    def after(file, change):
        rewrite(file, change)
        found = m7(story)
        file.write_text(kept[file])
        assert (story / ".plan" / zonepatches.FILE).read_text() == patch and m7(story) == []
        return found

    taken = after(design, lambda data: data["zones"][0].update(pages={"020": ["tannenberg"]}))
    assert taken == sorted([*russia, *(line.replace("russia", "germany") for line in russia)])
    moved = after(design, lambda data: data["zones"][0].update(stands=[{"from": "1914-09-11"}]))
    assert moved == ["M7 russia-1914 after", "M7 russia-1914 the-lakes"]
    bare = after(plan, lambda data: data["after"].update(bare={"germany-1914": "The page shows the lakes alone."}))
    assert bare == ["M7 russia-1914 after"]


def test_an_entry_does_not_outlive_its_reason_in_plan_or_in_build(root):  # noqa: F811
    """Each way an entry of the file can lose its reason, with the file left as the last run of `stage-zones`
    wrote it. `plan` gives with the old file the lines it gives with the file a run then writes, so it never passes
    what `build` stops on. `build` sees the stages as stale, and a run writes the file the story as it stands
    gives: without the entry, or no file where it was the last."""
    story = drawn(root)
    made, file = Stages(story), story / ".plan" / zonepatches.FILE
    assert made.settle() == [] and list(zonepatches.recorded(story)) == UNLISTED
    patch, kept = file.read_text(), state(story)

    def lost(change, left):
        """After the change: M7 of each section with the old file, held to M7 after a run, and what a run leaves."""
        change()
        with_file = (m7(story, "010"), m7(story))
        assert file.read_text() == patch and made.stale()
        assert made.settle() == [] and not made.stale()
        assert zonepatches.recorded(story) == {page: ["germany-1914"] for page in left}
        assert file.exists() == bool(left)
        assert (m7(story, "010"), m7(story)) == with_file
        found = with_file
        for name, data in kept.items():
            (story / name).parent.mkdir(parents=True, exist_ok=True)
            (story / name).write_bytes(data)
        assert made.settle() == [] and state(story) == kept
        return found

    # the plan lists the zone itself: the page shows it once, by the plan's word
    def listed():
        rewrite(story / MAP_020, lambda plan: plan["the-lakes"].update(zones=["germany-1914"]))
        assert made.pages()["the-lakes"] == ["germany-1914"]

    assert lost(listed, [page for page in UNLISTED if page != "the-lakes"]) == ([], [])
    # the keeper draws the zone anew, and its land has left every frame
    redrawn = lambda: (story / "shared" / "zones" / "germany-1914.geojson").write_text(  # noqa: E731
        drawing(10.5, 50.5, 16.0, 59.5, "germany"))
    assert lost(redrawn, []) == ([], [])
    # the map architect ends the zone's days before the days of two pages
    def day():
        rewrite(story / DESIGN, lambda data: data["zones"][0].update(stands=[{"from": "1914", "to": "1914-09-09"}]))

    assert lost(day, ["mobilisation", "the-border", "the-lakes"]) == ([], [])
    # a section goes, with its slice of the brief and its plan
    def section():
        (story / ".plan" / "brief" / "010.yaml").unlink()
        shutil.rmtree(story / ".plan" / "010-the-march")

    assert lost(section, UNLISTED[2:])[1] == []


def test_every_file_the_rule_reads_makes_the_stages_stale(root):  # noqa: F811
    """What `added` reads through `Files` is what `Stages.inputs` digests, or a change of it would leave a stale
    patch standing. But `shared/zones.yaml`: the inputs take it without the block the task itself writes."""
    story = drawn(root, lambda files: files.update({"shared/zones.yaml": "# the keeper's entries\n"}))
    files = Files(story)
    assert zonepatches.added(files)
    seen = {file for (kind, file), digest in files.seen.items() if kind == "text" and digest is not None}
    assert len(seen) > 8 and seen - set(Stages(story).read()) == {story / "shared" / "zones.yaml"}
    made = Stages(story)
    made.settle()
    for file in sorted(seen - {story / "shared" / "zones.yaml"}):
        text, marks = file.read_text(), made.inputs()
        file.write_text(text + " ")
        assert made.inputs() != marks, file
        file.write_text(text)


def test_the_gate_of_the_stages_speaks_before_the_gate_of_bare_land():
    """The first constraint to reject ends a check: before `stage-zones` has run, a zone it would add must read
    as "the stages wait", and never as land that only `plan` can answer."""
    from workflows.build.tasks.cartographer.tasks import DrawMaps

    order = [kind.__name__ for kind in DrawMaps.checkability_constraints]
    assert order.index("ZonesStaged") < order.index("NoLandBare")


def test_the_maps_check_names_an_added_zone_and_its_file(tmp_path):
    story = tmp_path / "content" / "a-new-story"
    folder = story / "pages" / "010-first" / "000-landing"
    (folder / "routes").mkdir(parents=True)
    (story / ".plan" / "010-first").mkdir(parents=True)
    page = {"title": "t", "date": "d", "when": "1914", "bbox": [30, 30, 40, 40], "sources": ["s"]}
    (folder / "page.yaml").write_text(json.dumps({**page, "zones": ["realm"]}))
    maps = SectionMaps(story, SimpleNamespace(number="010", name="first", pages=[{"id": "landing"}],
                                              folder=story / ".plan" / "010-first"))
    lacks = lambda: maps.page_lacks({"id": "landing"}, {"zones": ["realm"]}, {})  # noqa: E731
    assert lacks() == []
    (story / ".plan" / zonepatches.FILE).write_text(zonepatches.text({"landing": ["patch-1914", "realm"]}))
    assert lacks() == ["the `zones` of map.yaml, with `patch-1914` of .plan/zone-patches.yaml"]
    (folder / "page.yaml").write_text(json.dumps({**page, "zones": ["realm", "patch-1914"]}))
    assert lacks() == []


def test_no_story_built_before_the_rule_has_a_file_of_added_zones():
    assert not [name for name in stages.BEFORE_STAGES if (REAL / name / ".plan" / zonepatches.FILE).exists()]


def test_the_two_finders_of_an_outline_read_one_file():
    """The rule that adds a zone finds its outline by `Shapes.drawing`, and the rule that cuts it by
    `Stages.source`. For each zone of a design that M7 judges they read the same file, or a zone would be added
    by one outline and cut by another. Two of the three such stories are read: the sea story, which has an added
    zone, and the one that reads fastest of the other two."""
    judged = 0
    for folder in (REAL / name for name in (NAME, "ww1-east-1917-1918")):
        assert folder.name not in PLANNED_BEFORE_M7
        if not (folder / ".plan" / "map-design.yaml").is_file():
            continue
        files, made = Files(folder), Stages(folder)
        design, entries, own = files.design().value, made.entries(), made.files()
        for one in design.zones if design else ():
            shapes, read = Shapes(files, design), []
            original = shapes.read

            def reading(file, original=original, read=read):
                found = original(file)
                if found is not None:
                    read.append(file)
                return found

            shapes.read = reading
            if shapes.drawing(one.id) is not None:
                judged += 1
                assert read[0] == made.source(one.id, entries, own)[0], (folder.name, one.id)
    assert judged or not any((folder / ".plan" / "map-design.yaml").is_file() for folder in REAL.iterdir())


NAME = "ww1-sea-and-colonies-1914-1918"
SEA = REAL / NAME
PAGE, ZONE, PLAN_010 = "heligoland-bight", "austria-hungary-1914", ".plan/010-the-first-shots-overseas/map.yaml"
BARE = "the plan of the section 010 leaves land bare, by the zones as they are drawn: 1 line; `plan` runs again, " \
       "then `build`"


def copied(root):  # noqa: F811
    """The sea story under `root` as `build` reads it, with the hand repair undone: the page `heligoland-bight`
    of its plan does not list Austria-Hungary. An empty file stands for each fetched source, which git does not
    hold and the plan's gate asks only to be there."""
    story = root / "content" / NAME
    for part in (".plan", ".plans", "pages"):
        shutil.copytree(SEA / part, story / part)
    shutil.copytree(SEA / "shared", story / "shared", ignore=shutil.ignore_patterns("images"))
    shutil.copy(SEA / "story.yaml", story)
    shutil.copytree(REAL / "shared" / "zones", root / "content" / "shared" / "zones")
    for file in (story / ".plan").glob("*/text.yaml"):
        for page in yaml.safe_load(file.read_text())["pages"].values():
            for source in page.get("files") or []:
                (story / source["file"]).parent.mkdir(parents=True, exist_ok=True)
                (story / source["file"]).touch()
    plan = story / PLAN_010
    text = plan.read_text()
    at = text.index(f"{PAGE}:")
    undone = text[:at] + text[at:].replace(f", {ZONE}]", "]", 1)
    assert undone != text and ZONE not in yaml.safe_load(undone)[PAGE]["zones"]
    plan.write_text(undone)
    return story


def digest(*paths):
    found = hashlib.sha256()
    for path in paths:
        for file in sorted(path.rglob("*")) if path.is_dir() else [path]:
            if file.is_file():
                found.update(str(file).encode() + file.read_bytes())
    return found.hexdigest()


def checked(workflow, name, section=None):
    """One task of the workflow after a check of it alone, as Winslow gives it: its status and its message."""
    (task,) = [one for one in workflow.tasks if one.get_name() == name and getattr(one, "section", None) == section]
    said, runner = {}, type(workflow.runner)
    original = runner.set_status

    def set_status(self, task, status, batch_uuid, *args, **more):
        said.update(message=more.get("message"))
        return original(self, task, status, batch_uuid, *args, **more)

    runner.set_status = set_status
    try:
        workflow.runner.check([task])
    finally:
        runner.set_status = original
    return str(workflow.store[task]), said.get("message")


def as_the_hand_repair(self):
    """Stands in for `Stages.compute` on the copy. The rule of the stages is a function of the pages' zones, the
    families, the keeper's entries and the outlines, and it takes twenty seconds on this story. So the test holds
    the copy to the same four as the real story, whose plan lists the zone by hand, and takes the real story's
    record for the answer. The rule itself is held on real outlines by tests/test_stages.py."""
    real = Stages(SEA)
    assert self.story != SEA and self.story.name == NAME
    pages, entries = self.pages(), self.entries()
    assert pages == real.pages(), "the pages of the copy show other zones than those of the hand repair"
    assert self.families() == real.families() and entries == real.entries()
    mine, there = self.files(), real.files()
    for one in sorted({one for zones in pages.values() for one in zones}):
        (file, *named), (other, *as_named) = self.source(one, entries, mine), real.source(one, entries, there)
        assert named == as_named and file.read_bytes() == other.read_bytes(), one
    return real.recorded()


def reads_the_patch(generator):
    """The page generator with the sentence of draw_maps.md done: a page lists the zones of map.yaml, then those of
    zone-patches.yaml that the list does not hold, and then swaps each for its stage."""
    script = generator.read_text()
    reads = "stages = read(`${STORY}/.plan/stages.yaml`);"
    lists = "zones: ${list(mp.zones.map(z => stageOf(z, p.id)))}"
    assert reads in script and lists in script
    file = "`${STORY}/.plan/zone-patches.yaml`"
    script = script.replace(reads, f"{reads}\nconst patches = fs.existsSync({file}) ? read({file}) : {{}};")
    joined = "[...mp.zones, ...(patches[p.id]?.zones ?? []).filter(z => !mp.zones.includes(z))]"
    generator.write_text(script.replace(lists, f"zones: ${{list({joined}.map(z => stageOf(z, p.id)))}}"))


@pytest.mark.skipif(not SEA.is_dir(), reason=f"{NAME} is not in content/")
def test_build_adds_the_zone_a_hand_added_to_the_sea_story(root, monkeypatch):  # noqa: F811
    """The real case, on the real `build`. The drawings show Austria-Hungary's land on `heligoland-bight`, the
    design gives the page that zone and the locked plan does not list it. Without the rule the maps of 010 wait
    for a run of `plan`. With it `stage-zones` adds the zone, the stages are those the hand repair gave, and the
    maps go on to the next thing in their way, which is an agent's."""
    monkeypatch.setattr(Stages, "compute", as_the_hand_repair)
    real = digest(SEA / ".plan", SEA / "shared" / "zones.yaml")
    story = copied(root)
    # the engine's check of the zones is tested apart, and the copy has no image for it to read
    monkeypatch.setattr(Zones, "loads", lambda self: [])
    # the generator's check names its files from the repository's root
    monkeypatch.setattr("story.maps.ROOT", root)
    maps = SectionMaps(story, PageLists(story).of("010"))
    plan_010 = FullPlan(story, PageLists(story).of("010"))
    plans = {file: file.read_bytes() for file in (story / ".plan").glob("*/map.yaml")}
    fingerprint = plan_010.fingerprint()
    line = f"map.yaml: `{ZONE}` under `zones`, or under `bare` with the reason, or an ask to the map architect"

    workflow = early.load("build", NAME, monkeypatch, root / "content")
    task = lambda name, section=None: next(  # noqa: E731
        one for one in workflow.tasks if one.get_name() == name and getattr(one, "section", None) == section)
    draw = task("draw-maps", "010")
    no_land_bare = sys.modules[type(draw).__module__].NoLandBare

    with monkeypatch.context() as off:
        off.setattr(zonepatches, "added", lambda files: {})
        with pytest.raises(ConstraintRejection) as stopped:
            no_land_bare(None).apply(draw)
        assert str(stopped.value) == BARE
        (lack,) = [fault.line for fault in rules.run("plan", story, section="010").faults if fault.rule == "M7"]
        assert lack.startswith(line) and lack.endswith(f"for the page `{PAGE}`")
        (lack,) = maps.lacks()  # the built page lists the zone, as the hand repair left it
        assert lack.startswith(f"the page `{PAGE}`: the `zones` of map.yaml") and zonepatches.FILE not in lack
    # An answer of the rules is kept while the files it read stand, and the rule put back is no file: the answers
    # found without it go, as they go with the process that found them.
    rules._kept.clear()

    stage = task("stage-zones")
    stage.run()
    assert no_land_bare(None).apply(draw) is True
    assert checked(workflow, "stage-zones") in (("COMPLETED", None), ("COMPLETED PREVIOUSLY", None))
    assert (story / ".plan" / zonepatches.FILE).read_text() == zonepatches.text({PAGE: [ZONE]})
    # the rule gives what the hand repair gave
    assert (story / ".plan" / "stages.yaml").read_bytes() == (SEA / ".plan" / "stages.yaml").read_bytes()
    assert (story / "shared" / "zones.yaml").read_bytes() == (SEA / "shared" / "zones.yaml").read_bytes()
    sections = sorted(one.section for one in workflow.tasks if one.get_name() == "draw-maps")
    assert len(sections) == 7
    # the section of the page, and one that gains no zone: each section more is a second of the same reading
    for section in (sections[0], sections[-1]):
        assert checked(workflow, "draw-maps", section) == ("BLOCKED", "the zones have no passed audit"), section

    # the page generator, which no Python reads the list for
    assert maps.lacks() == []
    (differs,) = maps.regenerate()
    assert differs.startswith("page generator: ") and differs.endswith(
        f"{PAGE}/page.yaml: differs from what pages010.mjs writes")
    reads_the_patch(story / ".plans" / "pages010.mjs")
    assert maps.regenerate() == []
    # the cartographer's check holds a page to the added zone, and says where it comes from
    (page,) = (story / "pages").glob(f"010-*/*-{PAGE}/page.yaml")
    text = page.read_text()
    assert f", {ZONE}]" in text
    page.write_text(text.replace(f", {ZONE}]", "]", 1))
    (lack,) = maps.lacks()
    assert lack.startswith(
        f"the page `{PAGE}`: the `zones` of map.yaml, with `{ZONE}` of .plan/zone-patches.yaml, and with `")
    assert lack.endswith(", as .plan/stages.yaml gives")

    # `plan`, run after, asks nobody for the zone and no review of the plan is opened
    assert [fault for fault in rules.run("plan", story, section="010").faults if fault.rule == "M7"] == []
    assert {file: file.read_bytes() for file in plans} == plans and plan_010.fingerprint() == fingerprint
    assert digest(SEA / ".plan", SEA / "shared" / "zones.yaml") == real
    assert not (SEA / ".plan" / zonepatches.FILE).exists()
