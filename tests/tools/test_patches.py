"""story.tools.patches against scripts/patches.mjs, side by side. Each case builds a folder with patches/ and
node_modules/@openbooknetwork/ in tmp_path and runs the tool in it. With RECORD_NODE=1 the script is run too, its
exit code, output and the files it leaves are written to expected/patches/<case>.json, and the port must equal
them; without it the port is compared with those files alone, so no node is needed."""

import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
EXPECTED = Path(__file__).parent / "expected" / "patches"
RECORD = os.environ.get("RECORD_NODE") == "1"

OLD = "one\ntwo\nthree\n"
NEW = "one\n2\nthree\n"
DIFF = """diff --git a/src/a.txt b/src/a.txt
--- a/src/a.txt
+++ b/src/a.txt
@@ -1,3 +1,3 @@
 one
-two
+2
 three
"""


def package(base, name, version, text=OLD):
    at = base / "node_modules" / "@openbooknetwork" / name
    (at / "src").mkdir(parents=True)
    (at / "package.json").write_text(json.dumps({"name": f"@openbooknetwork/{name}", "version": version}))
    (at / "src" / "a.txt").write_text(text)


def patches(base, **files):
    (base / "patches").mkdir()
    for name, text in files.items():
        (base / "patches" / name).write_text(text)


def build_none(base):
    pass


def build_empty(base):
    (base / "patches").mkdir()
    (base / "patches" / "notes.txt").write_text("not a patch")


def build_no_package(base):
    patches(base, **{"kitap-1.0.0-fix.patch": DIFF, "Bad-name.patch": DIFF})


def build_other_version(base):
    package(base, "kitap", "1.0.1")
    patches(base, **{"kitap-1.0.0-fix.patch": DIFF})


def build_applies(base):
    package(base, "kitap", "1.0.0")
    package(base, "harita", "0.13.2")
    patches(base, **{"kitap-1.0.0-fix.patch": DIFF, "harita-0.13.2-fix.patch": DIFF})


def build_in_place(base):
    package(base, "kitap", "1.0.0", NEW)
    patches(base, **{"kitap-1.0.0-fix.patch": DIFF})


def build_does_not_apply(base):
    package(base, "kitap", "1.0.0", "something\nelse\n")
    package(base, "harita", "0.13.2")
    patches(base, **{"harita-0.13.2-fix.patch": DIFF, "kitap-1.0.0-fix.patch": DIFF})


def build_real_kitap(base):
    """The repository's own kitap patch on the file of kitap it changes, as the version the patch names."""
    real = ROOT / "patches" / "kitap-0.9.2-smaller-note-text.patch"
    src = ROOT / "node_modules" / "@openbooknetwork" / "kitap" / "src" / "app.html"
    if not RECORD and not (EXPECTED / "real_kitap.json").exists():
        pytest.skip("not recorded")
    at = base / "node_modules" / "@openbooknetwork" / "kitap"
    (at / "src").mkdir(parents=True)
    (at / "package.json").write_text('{"version": "0.9.2"}')
    if RECORD:
        shutil.copy(src, at / "src" / "app.html")
        shutil.copy(real, base / "patches.in")
    else:
        # the inputs are kept beside the expectation, so the case does not hang on what node_modules holds now
        inputs = json.loads((EXPECTED / "real_kitap.inputs.json").read_text())
        (at / "src" / "app.html").write_text(inputs["app.html"])
        (base / "patches.in").write_text(inputs["patch"])
    (base / "patches").mkdir()
    shutil.move(base / "patches.in", base / "patches" / real.name)


CASES = {
    "none": build_none,
    "empty": build_empty,
    "no_package": build_no_package,
    "other_version": build_other_version,
    "applies": build_applies,
    "in_place": build_in_place,
    "does_not_apply": build_does_not_apply,
    "real_kitap": build_real_kitap,
}


def snapshot(base):
    return {
        str(f.relative_to(base)): f.read_text()
        for f in sorted(base.rglob("*"))
        if f.is_file() and "patches" not in f.relative_to(base).parts[:1]
    }


def run(base, command):
    done = subprocess.run(command, cwd=base, capture_output=True, text=True, timeout=60)
    return {"code": done.returncode, "stdout": done.stdout, "stderr": done.stderr, "files": snapshot(base)}


@pytest.mark.parametrize("case", CASES)
def test_side_by_side(case, tmp_path):
    expected_file = EXPECTED / f"{case}.json"
    if RECORD:
        node = tmp_path / "node"
        node.mkdir()
        CASES[case](node)
        if case == "real_kitap":
            at = node / "node_modules" / "@openbooknetwork" / "kitap" / "src" / "app.html"
            inputs = {"app.html": at.read_text(), "patch": next((node / "patches").iterdir()).read_text()}
            EXPECTED.mkdir(parents=True, exist_ok=True)
            (EXPECTED / "real_kitap.inputs.json").write_text(json.dumps(inputs, indent=1) + "\n")
        expected = run(node, ["node", str(ROOT / "scripts" / "patches.mjs")])
        EXPECTED.mkdir(parents=True, exist_ok=True)
        expected_file.write_text(json.dumps(expected, indent=1, ensure_ascii=False) + "\n")
    else:
        expected = json.loads(expected_file.read_text())
    port = tmp_path / "port"
    port.mkdir()
    CASES[case](port)
    env = {**os.environ, "PYTHONPATH": str(ROOT)}
    done = subprocess.run([sys.executable, "-m", "story.tools.patches"], cwd=port, capture_output=True, text=True,
                          timeout=60, env=env)
    got = {"code": done.returncode, "stdout": done.stdout, "stderr": done.stderr, "files": snapshot(port)}
    assert got == expected
