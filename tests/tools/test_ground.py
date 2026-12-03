"""Runs story/tools/ground.py, the port of scripts/ground.mjs, on wrong arguments, on a made-up Natural Earth and a
made-up answer of OpenStreetMap in a temporary folder, and on two boxes of the real cache, and asserts the same
exit code, stdout, stderr and written files as the script gave. What the script answered is kept under
expected/ground/, one JSON file a case, so that a normal run needs no node; where the environment sets
RECORD_NODE=1, the script is run again and its answer written over the file. The usage line and the `source` of a
written file name the port, and are compared with that changed.

No case asks a real server. OpenStreetMap's answer is put where the script keeps it, .cache/ground/, so neither
asks the servers; Natural Earth's files are downloaded from a server of the test's own. The asking of Overpass,
and a download that fails everywhere, are tested on the port alone, with its servers pointed at the test's."""

import hashlib
import http.server
import json
import math
import os
import subprocess
import sys
import threading
from pathlib import Path

import pytest

from story.tools import ground

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "ground.mjs"
MODULE = "story.tools.ground"
EXPECTED = Path(__file__).resolve().parent / "expected" / "ground"
RECORD = os.environ.get("RECORD_NODE") == "1"
CHANGED = [("usage: node scripts/ground.mjs", "usage: uv run python -m story.tools.ground"),
           ("by scripts/ground.mjs", "by story/tools/ground.py")]
BOX = [13.0, 38.0, 14.0, 38.5]


# --- a made-up Natural Earth ------------------------------------------------------------------------------------

def feature(properties, geometry):
    return {"type": "Feature", "properties": properties, "geometry": geometry}


def line(*points):
    return {"type": "LineString", "coordinates": [list(p) for p in points]}


def square(w, s, e, n):
    return [[w, s], [e, s], [e, n], [w, n], [w, s]]


def zigzag(x0, x1, y, count, height):
    """A line across of count points that goes up and down, for simplify to thin."""
    return [[x0 + (x1 - x0) * i / (count - 1), y + (height if i % 2 else 0) * (1 + (i % 7) / 10)]
            for i in range(count)]


NATURAL = {
    "ne_10m_rivers_lake_centerlines": [
        # across the whole box, cut at both sides, with points on one line that cleanCoords leaves out
        feature({"name": "Oreto", "name_en": "Oreto River", "featurecla": "River"},
                line([12.5, 38.2], [12.9, 38.21], [13.1, 38.22], [13.3, 38.23], [13.5, 38.24], [14.5, 38.3])),
        # in three pieces, one backwards, that join into one line; its names split at | and ;
        feature({"name": "Eleuterio|Eleutherus", "name_alt": "Fiume Eleuterio; Eleuterio ", "featurecla": "River"},
                {"type": "MultiLineString", "coordinates": [
                    [[13.4, 38.1], [13.45, 38.12]], [[13.5, 38.15], [13.45, 38.12]], [[13.5, 38.15], [13.6, 38.2]]]}),
        feature({"name": "Lago Line", "featurecla": "Lake Centerline"}, line([13.7, 38.4], [13.8, 38.45])),
        feature({"name": "İznik Çayı", "featurecla": "River"}, {"type": "LineString",
                                                              "coordinates": zigzag(13.1, 13.9, 38.05, 60, 0.002)}),
        feature({"name": "Outside", "featurecla": "River"}, line([20.0, 40.0], [21.0, 41.0])),
        feature({"name": "", "name_en": "  "}, line([13.2, 38.3], [13.3, 38.3])),
        feature({"name": "No geometry"}, None),
        # it leaves the box and comes back: two pieces
        feature({"name": "Wanderer", "featurecla": "River"},
                line([13.9, 38.1], [14.2, 38.15], [13.95, 38.2], [14.3, 38.25], [13.8, 38.3])),
    ],
    "ne_10m_rivers_europe": [feature({"name": "Tiny Brook", "featurecla": "River"},
                                     line([13.20001, 38.30001], [13.20002, 38.30002]))],
    "ne_10m_rivers_north_america": [],
    "ne_10m_lakes": [
        feature({"name": "Lago Inside", "featurecla": "Lake"},
                {"type": "Polygon", "coordinates": [square(13.2, 38.2, 13.3, 38.28), square(13.24, 38.22, 13.26, 38.24)]}),
        feature({"name": "Lago Cut"}, {"type": "Polygon", "coordinates": [square(13.9, 38.4, 14.2, 38.6)]}),
        feature({"name": "Lago Twin"}, {"type": "MultiPolygon", "coordinates": [
            [square(13.5, 38.3, 13.52, 38.32)], [square(13.6, 38.3, 13.63, 38.33)], [square(15, 39, 15.1, 39.1)]]}),
        # a ring of many points along its edges, which simplify thins and cleanCoords straightens
        feature({"name": "Lago Round"}, {"type": "Polygon", "coordinates": [
            [[13.0 + 0.6 + 0.05 * math.cos(i / 40 * 6.283185307179586),
              38.1 + 0.03 * math.sin(i / 40 * 6.283185307179586)] for i in range(40)]
            + [[13.65, 38.1]]]}),
    ],
    "ne_10m_lakes_europe": [feature({"name": "Lago Tiny"}, {"type": "Polygon",
                                                            "coordinates": [square(13.1, 38.1, 13.10001, 38.10001)]})],
    "ne_10m_lakes_north_america": [],
    "ne_10m_lakes_historic": [],
    "ne_10m_admin_1_states_provinces": [
        feature({"name": "Palermo", "name_local": "Palermu", "woe_name": "Palermo", "region": "Sicilia"},
                {"type": "Polygon", "coordinates": [square(12.8, 37.8, 13.6, 38.3)]}),
        feature({"name": "Trapani"}, {"type": "Polygon", "coordinates": [square(12.0, 37.5, 12.7, 38.2)]}),
    ],
    "ne_10m_geography_regions_polys": [
        feature({"name": "Madonie", "featurecla": "Range/mtn"},
                {"type": "Polygon", "coordinates": [square(13.8, 37.8, 14.3, 38.1)]}),
        feature({"NAME": "Altopiano", "FEATURECLA": "Plateau"},
                {"type": "Polygon", "coordinates": [square(13.1, 38.3, 13.4, 38.45)]}),
        feature({"name": "Plain Thing"}, {"type": "Polygon", "coordinates": [square(13.4, 38.3, 13.45, 38.32)]}),
    ],
}


def osm_answer():
    """An answer of Overpass: two ways of one stream, a pond, a lake with an island, a river's own surface and a
    district."""
    def geometry(*points):
        return [{"lat": y, "lon": x} for x, y in points]

    def ring(w, s, e, n):
        return geometry((w, s), (e, s), (e, n), (w, n), (w, s))

    return {"version": 0.6, "generator": "Overpass API", "elements": [
        {"type": "way", "id": 1, "tags": {"waterway": "stream", "name": "Fiume Oreto", "name:en": "Oreto"},
         "geometry": geometry((13.30, 38.10), (13.31, 38.11), (13.32, 38.115))},
        {"type": "way", "id": 2, "tags": {"waterway": "stream", "name": "Fiume Oreto", "alt_name": "Oreto;Orethus"},
         "geometry": geometry((13.34, 38.12), (13.33, 38.118), (13.32, 38.115))},
        {"type": "way", "id": 3, "tags": {"natural": "water", "name": "Laghetto", "water": "pond"},
         "geometry": ring(13.40, 38.20, 13.41, 38.205)},
        {"type": "relation", "id": 4, "tags": {"natural": "water", "name": "Lago Grande", "old_name": "Lacus"},
         "members": [
             {"type": "way", "role": "outer", "geometry": geometry((13.50, 38.20), (13.56, 38.20), (13.56, 38.25))},
             {"type": "way", "role": "outer", "geometry": geometry((13.50, 38.20), (13.50, 38.25), (13.56, 38.25))},
             {"type": "way", "role": "inner", "geometry": ring(13.52, 38.22, 13.53, 38.23)},
             {"type": "node", "role": "", "lat": 38.2, "lon": 13.5}]},
        {"type": "way", "id": 5, "tags": {"natural": "water", "water": "river", "name": "Fiume Oreto"},
         "geometry": ring(13.30, 38.10, 13.301, 38.101)},
        {"type": "way", "id": 6, "tags": {"natural": "water", "name": "Lago Fuori"},
         "geometry": ring(13.95, 38.45, 14.1, 38.6)},
    ]}


def osm_regions():
    return {"elements": [{"type": "relation", "id": 9, "tags": {"boundary": "administrative", "name": "Monreale",
                                                                 "admin_level": "8"},
                          "members": [{"type": "way", "role": "outer",
                                       "geometry": [{"lat": y, "lon": x} for x, y in square(13.2, 38.0, 13.3, 38.1)]}]}]}


def kept(box, names=None, region=False):
    """The file of .cache/ground/ the script keeps an answer in."""
    key = "_".join(ground.number_text(x) for x in box) + ("_region" if region else "")
    if names:
        key += "_" + hashlib.sha1("|".join(sorted(ground.fold(x) for x in names)).encode()).hexdigest()[:12]
    return f".cache/ground/{key}.json"


def folder(root, files=True, answers=()):
    """A repo of the test's own: node's modules, Natural Earth's files (or none) and the kept answers given."""
    root.mkdir(parents=True)
    (root / "node_modules").symlink_to(REPO / "node_modules")
    (root / "package.json").write_text("{}\n")
    if files:
        ne = root / ".cache" / "natural-earth"
        ne.mkdir(parents=True)
        for name, features in NATURAL.items():
            (ne / f"{name}.geojson").write_text(json.dumps({"type": "FeatureCollection", "features": features}))
    for file, data in answers:
        (root / file).parent.mkdir(parents=True, exist_ok=True)
        (root / file).write_text(json.dumps(data))
    return root


# --- running and comparing --------------------------------------------------------------------------------------

def files_of(root):
    """The files of a made-up repo, by their paths; none of the real one, which a real box writes nothing to."""
    if root == REPO:
        return {}
    return {str(p.relative_to(root)): p.read_bytes() for p in sorted(root.rglob("*"))
            if p.is_file() and "node_modules" not in p.parts}


def normal(text, root):
    text = text.replace(str(root), "<root>")
    for old, new in CHANGED:
        text = text.replace(old, new)
    return text


def answer(command, root, args, env=None):
    """(exit code, stdout, stderr, files written or changed) of one run in root."""
    before = files_of(root)
    r = subprocess.run([*command, *args], cwd=root, capture_output=True, timeout=60,
                       env={**os.environ, "PYTHONPATH": str(REPO), **(env or {})})
    after = files_of(root)
    written = {k: normal(v.decode("utf-8"), root) for k, v in after.items() if before.get(k) != v}
    return {"code": r.returncode, "stdout": normal(r.stdout.decode("utf-8"), root),
            "stderr": normal(r.stderr.decode("utf-8"), root), "files": written}


def assert_same(name, make, args, env=None):
    """The port answers as the script did, as recorded under expected/ or, with RECORD_NODE=1, as it does now.
    make() gives a fresh folder for each run, as a run writes into it."""
    expected = EXPECTED / f"{name}.json"
    if RECORD:
        node = answer(["node", str(SCRIPT)], make("node"), args, env)
        expected.parent.mkdir(parents=True, exist_ok=True)
        expected.write_text(json.dumps(node, ensure_ascii=False, indent=1) + "\n")
    node = json.loads(expected.read_text())
    port = answer([sys.executable, "-m", MODULE], make("port"), args, env)
    assert port == node


BOX_TEXT = ",".join(ground.number_text(x) for x in BOX)

ARGUMENTS = {
    "none": [],
    "two-boxes": [BOX_TEXT, "1,2,3,4"],
    "three-numbers": ["1,2,3"],
    "not-numbers": ["a,b,c,d"],
    "backwards": ["14,38,13,39"],
    "kind": [BOX_TEXT, "--kind", "sea"],
    "out-dir-no-name": [BOX_TEXT, "--out-dir", "x"],
    "name-no-value": [BOX_TEXT, "--name"],
    "name-then-flag": [BOX_TEXT, "--name", "--osm"],
    "name-twice": [BOX_TEXT, "--name", "a", "--name", "b"],
    "rows-no-value": [BOX_TEXT, "--rows"],
}


@pytest.mark.parametrize("name", ARGUMENTS)
def test_arguments(tmp_path, name):
    assert_same(f"arguments-{name}", lambda who: folder(tmp_path / who), ARGUMENTS[name])


CASES = {
    "everything": [BOX_TEXT],
    "everything-few-rows": [BOX_TEXT, "--rows", "3"],
    "rows-not-a-number": [BOX_TEXT, "--rows", "x"],
    "rows-negative": [BOX_TEXT, "--rows", "-2.5"],
    "names": [BOX_TEXT, "--name", "oreto, eleutherus,iznik,LAGO,nowhere"],
    "names-found": [BOX_TEXT, "--name", "iznik cayi,lago twin"],
    "region": [BOX_TEXT, "--kind", "region"],
    "region-by-name": [BOX_TEXT, "--name", "palermu"],
    "range": [BOX_TEXT, "--kind", "range"],
    "lake": [BOX_TEXT, "--kind", "lake", "--tolerance", "0"],
    "river-tolerance": [BOX_TEXT, "--kind", "river", "--tolerance", "0.01"],
    "tolerance-not-a-number": [BOX_TEXT, "--name", "iznik,round", "--tolerance", "abc"],
    "nothing": ["0,0,1,1"],
    "nothing-by-name": ["0,0,1,1", "--name", "oreto", "--kind", "lake"],
    "negative-box": ["-1,-1,1,1", "--kind", "range"],
    "out": [BOX_TEXT, "--name", "oreto,lago", "--out", "deep/dir/ground.geojson"],
    "out-nothing": ["0,0,1,1", "--out", "none.geojson"],
    "out-dir": [BOX_TEXT, "--name", "Oreto,Lago Cut,İznik,???,nowhere", "--out-dir", "./plan//ground/"],
}


@pytest.mark.parametrize("name", CASES)
def test_cases(tmp_path, name):
    assert_same(name, lambda who: folder(tmp_path / who), CASES[name])


OSM_CASES = {
    "osm-everything": ([BOX_TEXT, "--osm"], [(kept(BOX), osm_answer())]),
    "osm-names": ([BOX_TEXT, "--osm", "--name", "oreto,lacus,laghetto,eleuterio,nowhere", "--out-dir", "g"],
                  [(kept(BOX, ["oreto", "lacus", "laghetto", "eleuterio", "nowhere"]), osm_answer())]),
    "osm-lake": ([BOX_TEXT, "--osm", "--kind", "lake", "--name", "lago"],
                 [(kept(BOX, ["lago"]), osm_answer())]),
    "osm-region": ([BOX_TEXT, "--osm", "--kind", "region"], [(kept(BOX, region=True), osm_regions())]),
    "osm-range": ([BOX_TEXT, "--osm", "--kind", "range", "--name", "madonie"], []),
}


@pytest.mark.parametrize("name", OSM_CASES)
def test_osm_kept(tmp_path, name):
    args, answers = OSM_CASES[name]
    assert_same(name, lambda who: folder(tmp_path / who, answers=answers), args)


class Server:
    """A local HTTP server of the test's own: GET serves the files of a folder, POST gives the answers of a
    function, each request is counted."""

    def __init__(self, root=None, post=None):
        self.requests = []
        outer = self

        class Handler(http.server.BaseHTTPRequestHandler):
            def log_message(self, *args):
                pass

            def reply(self, status, body):
                self.send_response(status)
                self.send_header("content-length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

            def do_GET(self):
                outer.requests.append(("GET", self.path))
                file = root / self.path.split("/")[-1] if root else None
                self.reply(200, file.read_bytes()) if file and file.is_file() else self.reply(404, b"no")

            def do_POST(self):
                body = self.rfile.read(int(self.headers["content-length"])).decode()
                outer.requests.append(("POST", self.path, body))
                self.reply(*post(self.path, body))

        self.http = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.url = f"http://127.0.0.1:{self.http.server_address[1]}"
        threading.Thread(target=self.http.serve_forever, daemon=True).start()

    def close(self):
        self.http.shutdown()
        self.http.server_close()


def test_download(tmp_path):
    """Natural Earth's files missing: each is downloaded from GROUND_DATA_URL, written to .cache/natural-earth/
    and read."""
    source = folder(tmp_path / "source") / ".cache" / "natural-earth"
    server = Server(root=source)
    try:
        assert_same("download", lambda who: folder(tmp_path / who, files=False), [BOX_TEXT, "--name", "oreto,lago"],
                    env={"GROUND_DATA_URL": server.url + "/ne/"})
    finally:
        server.close()


# --- the port alone, on the network -----------------------------------------------------------------------------

def run_port(monkeypatch, capsys, root, args):
    monkeypatch.chdir(root)
    code = ground.main(args)
    got = capsys.readouterr()
    return code, got.out, got.err


def test_download_fails_everywhere(tmp_path, monkeypatch, capsys):
    server = Server()
    try:
        monkeypatch.setattr(ground, "GITHUB", server.url + "/github")
        monkeypatch.setenv("GROUND_DATA_URL", server.url + "/own")
        code, out, err = run_port(monkeypatch, capsys, folder(tmp_path / "a", files=False), [BOX_TEXT, "--kind", "lake"])
    finally:
        server.close()
    assert code == 0
    assert out == f"nothing named in {BOX_TEXT} as a lake\n"
    lines = err.splitlines()
    assert len(lines) == 7 and lines[0] == (
        f"Natural Earth's river file, ne_10m_rivers_lake_centerlines.geojson, could not be downloaded into "
        f".cache/natural-earth/ ({server.url}/own: 404; {server.url}/github: 404)")
    assert not (tmp_path / "a" / ".cache" / "natural-earth").exists()


def test_overpass_asked(tmp_path, monkeypatch, capsys):
    """No kept answer: the servers are asked, one fails, one answers, and the answer is kept as the script keeps
    it, then read as a kept one would be."""
    asked = []

    def post(path, body):
        asked.append(path)
        if path == "/a":
            return 500, b"busy"
        if path == "/b":
            return 200, json.dumps({"elements": [], "remark": "runtime error: out of memory"}).encode()
        return 200, json.dumps(osm_answer()).encode()

    server = Server(post=post)
    try:
        monkeypatch.setattr(ground, "SERVERS", [server.url + p for p in ("/a", "/b", "/c")])
        root = folder(tmp_path / "osm")
        code, out, err = run_port(monkeypatch, capsys, root, [BOX_TEXT, "--osm", "--name", "laghetto"])
    finally:
        server.close()
    assert (code, err) == (0, "")
    assert out.startswith("OSM  pond") and "Laghetto" in out
    assert sorted(asked) == ["/a", "/b", "/c"]
    query = server.requests[0][2]
    assert query.startswith("data=%5Bout%3Ajson%5D%5Btimeout%3A40%5D%3B(way%5B%22waterway%22")
    file = root / kept(BOX, ["laghetto"])
    assert file.read_text() == ground.compact_json(osm_answer())
    expected = json.loads(json.dumps(osm_answer()))
    assert json.loads(file.read_text()) == expected


def test_overpass_refused_and_silent(tmp_path, monkeypatch, capsys):
    """A server that refuses the query ends the asking at once; servers that only fail are asked twice."""
    server = Server(post=lambda path, body: (400, b"<p>Error: <b>bad</b>   query</p>") if path == "/bad"
                    else (503, b"busy"))
    try:
        monkeypatch.setattr(ground, "SERVERS", [server.url + "/bad", server.url + "/busy"])
        code, out, err = run_port(monkeypatch, capsys, folder(tmp_path / "r"), [BOX_TEXT, "--osm", "--name", "zzz"])
        assert code == 1
        assert err.splitlines()[-2] == "the query for zzz was refused, and no later try would differ"
        assert f"{server.url}/bad: Error: bad query" in err
        monkeypatch.setattr(ground, "SERVERS", [server.url + "/busy"])
        monkeypatch.setattr(ground.time, "sleep", lambda s: None)
        code, out, err = run_port(monkeypatch, capsys, folder(tmp_path / "s"), [BOX_TEXT, "--osm", "--name", "zzz"])
    finally:
        server.close()
    assert code == 1
    assert err.splitlines() == [
        f"OpenStreetMap, try 1 for zzz: {server.url}/busy: 503",
        f"OpenStreetMap, try 2 for zzz: {server.url}/busy: 503",
        "no Overpass server answered for zzz",
        "not found: zzz. Draw such a line as an estimate, and say so in your report."]
    assert not (tmp_path / "s" / ".cache" / "ground").exists()


# --- real boxes, on the real cache ------------------------------------------------------------------------------

REAL = {
    "danube": (["22.3,43.4,26.2,44.4", "--name", "danube"], ".cache/natural-earth/ne_10m_rivers_europe.geojson"),
    "palermo-osm": (["13.33,38.05,13.45,38.135", "--osm"], ".cache/ground/13.33_38.05_13.45_38.135.json"),
}


@pytest.mark.parametrize("name", REAL)
def test_real(name):
    args, needs = REAL[name]
    if not RECORD and not (REPO / needs).exists():
        pytest.skip(f"no {needs} in this checkout")
    assert_same(f"real-{name}", lambda who: REPO, args)
