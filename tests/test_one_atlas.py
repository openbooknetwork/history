"""One atlas of countries, the map engine's. It joins some ground of Natural Earth to the country round it, so a
second reader of the atlas's files meets that ground as a country, and a clip by its name stops the build once the
pages are drawn. These tests hold that no code of the book reads those files, and, end to end, that a zone
generator needs no such name: what it draws loads as the build reads it, and what would not load reaches the agent
that drew it with the engine's own line."""

import json
import os
import subprocess
from pathlib import Path
from types import SimpleNamespace

import pytest
from shapely.geometry import Point, shape

from story import atlas, zones
from story.zones import EXEMPT, OLD_CODE, OWN_ATLAS, OWN_COUNTRIES, Zones

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
COUNTRIES = OWN_COUNTRIES  # the files no code of the book opens, by a name so that this file passes
CODE = (".mjs", ".cjs", ".js", ".ts", ".py", ".sh")
# no code of the book lies in these, or it is another package's
APART = {"node_modules", "dist", "sources", "__pycache__"}

pytestmark = pytest.mark.skipif(atlas.ask() is None, reason="the map engine does not list its countries")


def generators():
    return sorted(CONTENT.glob("**/.plans/zones.mjs"))


def test_the_list_of_old_generators_cannot_grow():
    """Eight generators were written before the library. A ninth name is a new generator that reads the atlas."""
    assert len(EXEMPT) <= 8 and len(OLD_CODE) <= 1
    for name in sorted(EXEMPT):
        generator = CONTENT / name / ".plans" / "zones.mjs"
        assert generator.is_file() and OWN_ATLAS in generator.read_text(), f"{name} is exempt for nothing: take it off"


def test_no_generator_of_the_book_but_the_old_ones_names_the_atlas():
    found = generators()
    assert len(found) > 20
    for generator in found:
        story = generator.parents[1]
        assert Zones(story).opens_atlas() == [], story.name
        if story.relative_to(CONTENT).as_posix() not in EXEMPT:
            assert OWN_ATLAS not in generator.read_text(), story.name
    # a story whose generator has another name, or that keeps other scripts, is read too
    scripted = sorted(folder.parent for folder in CONTENT.glob("**/.plans"))
    assert len(scripted) > len(found)
    for story in scripted:
        assert Zones(story).opens_atlas() == [], story.name


def test_no_other_code_of_the_book_opens_the_countries_of_the_atlas():
    """The land of the atlas holds no names and is read as it is: the countries are asked of the engine."""
    old = {f"content/{name}/.plans/zones.mjs" for name in EXEMPT} | {f"content/{name}" for name in OLD_CODE}
    found, read = set(), 0
    for folder, folders, names in os.walk(ROOT):
        folders[:] = [name for name in folders if name not in APART and not (name.startswith(".") and name != ".plans")]
        for name in names:
            if name.endswith(CODE):
                read += 1
                if COUNTRIES in Path(folder, name).read_text(errors="replace"):
                    found.add(Path(folder, name).relative_to(ROOT).as_posix())
    assert read > 300 and "scripts/zones-lib.mjs" not in found
    assert found - old == set(), "take the countries from the engine: story/atlas.py, or z.countries of zones-lib"
    assert old - found == set(), "exempt for nothing: take it off the list"


# ---- end to end: a book of one story in a folder of its own, with the book's packages

LIBRARY = (ROOT / "scripts" / "zones-lib.mjs").as_uri()
EMPIRE = ["Russia", "Kazakhstan", "Uzbekistan"]
COSMODROME = (63.4, 46.0)  # the ground the atlas draws as a country of its own, inside Kazakhstan
# a generator that names the ground of the Russian Empire the natural way, by the countries of today
NATURAL = f"""import {{ draw }} from '{LIBRARY}';
const z = draw('steppe');
const EMPIRE = {json.dumps(EMPIRE)};
if (!EMPIRE.every(n => z.countries().includes(n))) throw new Error('a name is no country of the map');
const BOX = [[58, 43], [70, 43], [70, 49], [58, 49], [58, 43.001]];
const box = z.region(z.est('a box round the cosmodrome, for a test', BOX));
z.zone('russia-1914', {{ family: 'russia', name: 'Russian Empire', clip: EMPIRE }},
  z.inter(box, z.union(...EMPIRE.map(n => z.country(n)))), {{ inside: {{ cosmodrome: {json.dumps(COSMODROME)} }} }});
z.write();
"""
# the habit the rule refuses: the generator opens the atlas itself
DRAW = "const z = draw('steppe');\n"
OWN = NATURAL.replace(DRAW, f"{DRAW}import {{ createRequire }} from 'module';\n"
                      f"const world = createRequire(import.meta.url)('{COUNTRIES}-10m.json');\n")


def zone(clip):
    return json.dumps({"type": "Feature", "properties": {"family": "russia", "name": "Steppe", "clip": clip},
                       "geometry": {"type": "Polygon", "coordinates": [[[60, 44], [66, 44], [66, 48], [60, 44]]]}})


@pytest.fixture
def story(tmp_path, monkeypatch):
    story = tmp_path / "content" / "steppe"
    for folder in (".plan", ".plans", "shared/zones"):
        (story / folder).mkdir(parents=True)
    (story / "story.yaml").write_text(json.dumps({
        "id": "steppe", "title": "The steppe", "span": "1914", "languages": ["en"], "default_language": "en",
        "extent": [50, 38, 80, 56], "land": EMPIRE, "countries": EMPIRE,
        "families": {"russia": {"priority": 1, "color": "#2e8b57", "color_dark": "#5fcf8f"}}}))
    # a design that names no zone: what the zones lack against a design is the matter of other tests
    (story / ".plan" / "map-design.yaml").write_text(json.dumps({"families": [{"id": "russia"}], "zones": []}))
    (tmp_path / "node_modules").symlink_to(ROOT / "node_modules")
    (tmp_path / "package.json").write_text("{}")
    monkeypatch.setattr(zones, "ROOT", tmp_path)
    monkeypatch.setattr(zones, "CONTENT", tmp_path / "content")
    monkeypatch.setattr(zones, "BOOK", tmp_path / "content" / "shared" / "zones")
    return story


def drawn(story, text):
    (story / ".plans" / "zones.mjs").write_text(text)
    return subprocess.run(["node", "content/steppe/.plans/zones.mjs"], cwd=story.parents[1], capture_output=True,
                          text=True, timeout=300)


def asked_of(story):
    """A task of the story as Winslow gives it to a check, and what the check asked its agent."""
    asked = []
    task = SimpleNamespace(story=story, require_action=lambda message, context=None: asked.append((message, context)))
    return task, asked


def test_a_generator_with_no_joined_name_draws_a_zone_that_loads_and_holds_the_joined_ground(story, monkeypatch):
    from workflows.build.tasks.map_keeper.tasks import DrawZones

    assert not set(atlas.ask()["joined"]) & set(NATURAL.replace("'", " ").replace('"', " ").split())
    run = drawn(story, NATURAL)
    assert run.returncode == 0, run.stderr
    file = story / "shared" / "zones" / "russia-1914.geojson"
    assert shape(json.loads(file.read_text())["geometry"]).contains(Point(*COSMODROME))
    held = Zones(story)
    assert held.opens_atlas() == [] and held.loads() == []
    task, asked = asked_of(story)
    assert DrawZones.check(task) is True and not asked
    # the answer is kept while nothing the engine read has changed: a task of a review cycle is checked in every batch
    runs = []
    real = subprocess.run
    monkeypatch.setattr(zones.subprocess, "run", lambda command, **more: runs.append(command) or real(command, **more))
    assert held.loads() == [] and not runs
    (story / "story.yaml").write_text((story / "story.yaml").read_text().replace('"Uzbekistan"]', '"Mongolia"]'))
    lines = held.loads()
    assert len(runs) == 1 and len(lines) == 1
    assert 'clip country "Uzbekistan" is not in the story\'s countries' in lines[0]


def test_a_generator_that_opens_the_atlas_itself_is_refused_before_it_runs(story, monkeypatch):
    from workflows.build.tasks.map_keeper.tasks import DrawZones

    (story / ".plans" / "zones.mjs").write_text(OWN)
    lines = Zones(story).opens_atlas()
    assert len(lines) == 1 and "at zones.mjs:4: take the countries from the library, with z.country" in lines[0]
    monkeypatch.setattr(Zones, "rerun", lambda self: pytest.fail("the generator ran"))
    task, asked = asked_of(story)
    assert DrawZones.check(task) is True
    assert asked == [("the zones lack: a zone generator that does not read the atlas itself, as it does at "
                      "zones.mjs:4: take the countries from the library, with z.country, z.countries, z.borders and z.border, "
                      "and land with z.landAt", {"lacks": lines})]
    # a file beside the generator, which it may load, is read too: there the land of the atlas is no fault
    (story / ".plans" / "zones.mjs").write_text(NATURAL)
    (story / ".plans" / "helper.cjs").write_text(f"// the land\nrequire('{OWN_ATLAS}/land-10m.json');\n")
    assert Zones(story).opens_atlas() == []
    (story / ".plans" / "helper.cjs").write_text(f"// the countries\nrequire('{COUNTRIES}-10m.json');\n")
    assert "as it does at helper.cjs:2: take" in Zones(story).opens_atlas()[0]
    monkeypatch.setattr(zones, "OLD_CODE", frozenset({"steppe/.plans/helper.cjs"}))
    assert Zones(story).opens_atlas() == []
    (story / ".plans" / "zones.mjs").write_text(OWN)
    # the old generators stay as they are, and the rule is no part of what blocks the readers of the zones
    monkeypatch.setattr(zones, "EXEMPT", frozenset({"steppe"}))
    assert Zones(story).opens_atlas() == [] and Zones(story).lacks() == []


def test_a_clip_by_a_joined_name_stops_the_generator_and_reaches_the_keeper_with_the_engines_line(story):
    from workflows.build.tasks.map_keeper.tasks import DrawZones

    (part, host), = list(atlas.ask()["joined"].items())[:1]
    # the library refuses the name when the generator runs
    run = drawn(story, NATURAL.replace("clip: EMPIRE", f"clip: [...EMPIRE, '{part}']"))
    assert run.returncode and f'zone russia-1914: clip: "{part}" is no country of the map' in run.stderr
    assert not list((story / "shared" / "zones").glob("*.geojson"))
    # and a zone file that holds it, however it was written, makes draw-zones ask its agent
    (story / ".plans" / "zones.mjs").unlink()
    (story / "shared" / "zones" / "steppe-1914.geojson").write_text(zone([host, part]))
    line = (f'content/steppe/shared/zones/steppe-1914.geojson: clip country "{part}" is not in the story\'s countries: '
            f'"{part}" is no country of the map: its ground is part of "{host}". Write "{host}", or leave the name '
            f'out where "{host}" stands already')
    assert Zones(story).loads() == [f"zones that load as the build reads them, not {line}"]
    task, asked = asked_of(story)
    assert DrawZones.check(task) is True and len(asked) == 1
    assert asked[0][0] == "the zones lack: zones that load as the build reads them, not"
    assert asked[0][1] == {"lacks": [f"zones that load as the build reads them, not {line}"]}
    (story / "shared" / "zones" / "steppe-1914.geojson").write_text(zone([host]))
    task, asked = asked_of(story)
    assert DrawZones.check(task) is True and not asked


def test_a_check_that_cannot_run_is_a_line_and_is_asked_again(story, monkeypatch):
    (story / "shared" / "zones" / "steppe-1914.geojson").write_text(zone(["Kazakhstan"]))
    real = subprocess.run

    def none(command, **more):
        raise FileNotFoundError(command[0])

    monkeypatch.setattr(zones.subprocess, "run", none)
    assert Zones(story).loads() == ["./node_modules/.bin/harita, to check that the zones load"]
    # what stops the check itself is on stderr, with no line of a zone: it is told, and not kept as the zones' answer
    monkeypatch.setattr(zones.subprocess, "run", lambda command, **more: real([*command[:-1], "no-such-story"], **more))
    lines = Zones(story).loads()
    assert len(lines) == 1 and "that ends well, not: error:" in lines[0]
    assert '"no-such-story" is not a story folder' in lines[0]
    assert not Zones(story).loaded.is_file()
    monkeypatch.setattr(zones.subprocess, "run", real)
    assert Zones(story).loads() == [] and Zones(story).loaded.is_file()
