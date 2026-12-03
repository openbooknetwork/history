"""story.tools.merge_parts against what scripts/merge-parts.mjs did on the same stories.

Each case builds a small content/ folder in a temporary one and runs the port there. What node answered on the same
case, its exit code, stdout, stderr and every file under content/ afterwards, is kept in expected/merge_parts/<case>
.json with the case's files, so the test needs no node. With RECORD_NODE=1 in the environment the test runs node first and writes the file
again. Where node threw, its stack names its own file and lines, so the stderr is not compared."""

import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
SCRIPT = REPO / "scripts" / "merge-parts.mjs"
EXPECTED = Path(__file__).resolve().parent / "expected" / "merge_parts"
RECORD = os.environ.get("RECORD_NODE") == "1"


def _write(root, files):
    """Writes each file of a {path: text} under root."""
    for name, text in files.items():
        path = root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(text.encode("utf-8"))


def _snapshot(root):
    """Every file under root/content, by its path, as text."""
    content = root / "content"
    return {str(p.relative_to(root)): p.read_bytes().decode("utf-8", "replace")
            for p in sorted(content.rglob("*")) if p.is_file()} if content.is_dir() else {}


def _run(command, root, files):
    """Builds the case afresh in root, runs command there and gives what it answered and left."""
    if root.exists():
        shutil.rmtree(root)
    root.mkdir(parents=True)
    _write(root, files)
    env = dict(os.environ, PYTHONPATH=str(REPO), UV_NO_SYNC="1")
    done = subprocess.run(command, cwd=root, env=env, capture_output=True, timeout=60)
    return {"status": done.returncode, "stdout": done.stdout.decode(), "stderr": done.stderr.decode(),
            "files": _snapshot(root)}


def _check(tmp_path, case, files, args):
    """Runs the port on a case and compares it with node's recorded answer, recording that first where asked."""
    expected_file = EXPECTED / f"{case}.json"
    if RECORD:
        node = _run(["node", str(SCRIPT), *args], tmp_path / "node", files)
        node["input"] = files
        EXPECTED.mkdir(parents=True, exist_ok=True)
        expected_file.write_text(json.dumps(node, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    expected = json.loads(expected_file.read_text(encoding="utf-8"))
    files = expected.pop("input")
    port = _run([sys.executable, "-m", "story.tools.merge_parts", *args], tmp_path / "port", files)
    if "\n    at " in expected["stderr"]:
        assert port["status"] == expected["status"] == 1
        assert port["stderr"]
        expected["stderr"] = port["stderr"] = ""
    assert port == expected


STORY = {"content/demo/story.yaml": "id: demo\n"}
PAGES = {
    "content/demo/pages/010-one/010-first/page.yaml": "title: First\nzones: [old]\nmap: x\n",
    "content/demo/pages/010-one/020-second/page.yaml": "title: Second\r\nzones: []\r\n",
    "content/demo/pages/020-two/010-third/page.yaml": "title: Third\n",
    "content/demo/pages/020-two/020-first/page.yaml": "title: Again\nzones: [a]\nzones: [b]\n",
    "content/demo/pages/030-loose.txt": "not a page\n",
}


def test_usage_without_arguments(tmp_path):
    _check(tmp_path, "usage-none", STORY, [])


def test_usage_with_a_bad_job(tmp_path):
    _check(tmp_path, "usage-job", {**STORY, **PAGES}, ["demo", "texts"])


def test_usage_for_a_missing_story(tmp_path):
    _check(tmp_path, "usage-story", STORY, ["nobody", "i18n"])


def test_story_without_pages(tmp_path):
    _check(tmp_path, "no-pages", STORY, ["demo", "i18n"])


def test_i18n_without_parts(tmp_path):
    _check(tmp_path, "i18n-none", {**STORY, **PAGES}, ["demo", "i18n"])


def test_i18n_merges_and_deletes(tmp_path):
    files = {**STORY, **PAGES,
             "content/demo/i18n/tr.yaml": "pages.first.title: \"Birinci\"\n12: twelve\nold: kept\n",
             "content/demo/.i18n-parts/b.tr.yaml": "pages.first.title: İlk\nnum: 1.50\nbool: true\nnull: ~\n"
                                                    "list: [a, ~, 3]\nobj: {a: 1}\n3: three\n",
             "content/demo/.i18n-parts/a.tr.yaml": "quote: 'say \"hi\"\\n'\nnl: \"two\\nlines\\ttab\\u0001\"\n"
                                                    "emoji: \"\U0001f600 ok\"\n",
             "content/demo/.i18n-parts/c.pt-BR.yaml": "pages.first.title: Primeiro\n",
             "content/demo/.i18n-parts/empty.de.yaml": "",
             "content/demo/.i18n-parts/notes.txt": "skip me\n"}
    _check(tmp_path, "i18n-merge", files, ["demo", "i18n"])


def test_i18n_stops_on_a_battle_key(tmp_path):
    files = {**STORY, **PAGES,
             "content/demo/.i18n-parts/a.de.yaml": "pages.first.title: Erste\n",
             "content/demo/.i18n-parts/b.tr.yaml": "pages.first.title: İlk\nbattles.x.name: X\n"}
    _check(tmp_path, "i18n-battle", files, ["demo", "i18n"])


def test_i18n_bad_yaml(tmp_path):
    files = {**STORY, **PAGES, "content/demo/.i18n-parts/a.tr.yaml": "a: [1\n"}
    _check(tmp_path, "i18n-bad-yaml", files, ["demo", "i18n"])


def test_zones_writes_each_page(tmp_path):
    files = {**STORY, **PAGES,
             "content/demo/.plans/zones.yaml": "first: [rome-264, Carthage, 'a,b', 12, x$&y]\nsecond: [b]\n"
                                               "third: [c]\nmissing: [d]\n0: []\n"}
    _check(tmp_path, "zones", files, ["demo", "zones"])


def test_zones_without_a_zones_file(tmp_path):
    _check(tmp_path, "zones-missing", {**STORY, **PAGES}, ["demo", "zones"])


def test_zones_of_a_real_story(tmp_path):
    """The Punic Wars' pages as they were when node ran, kept in the recorded file, since content/ changes."""
    story = REPO / "content" / "punic-wars"
    if not RECORD:
        _check(tmp_path, "zones-punic-wars", None, ["punic-wars", "zones"])
        return
    files = {"content/punic-wars/story.yaml": (story / "story.yaml").read_text(encoding="utf-8"),
             "content/punic-wars/.plans/zones.yaml": (story / ".plans/zones.yaml").read_text(encoding="utf-8")}
    for page in sorted((story / "pages").rglob("page.yaml")):
        files[str(page.relative_to(REPO))] = page.read_text(encoding="utf-8")
    _check(tmp_path, "zones-punic-wars", files, ["punic-wars", "zones"])


def test_i18n_merges_a_new_catalogue(tmp_path):
    files = {**STORY, **PAGES,
             "content/demo/.i18n-parts/a.tr.yaml": "pages.first.title: İlk\n",
             "content/demo/.i18n-parts/b.tr.yaml": "pages.first.title: Birinci\npages.second.title: İkinci\n"}
    _check(tmp_path, "i18n-new", files, ["demo", "i18n"])
