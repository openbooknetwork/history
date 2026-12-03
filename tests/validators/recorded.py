"""What the retired JavaScript validators answered, kept as files so that the tests of their ports need no node.

Each port of story/validators/ was written side by side with its script of scripts/ until the two agreed byte for
byte. The scripts are gone; what they answered on the made-up cases of the tests is kept under expected/<test
module>/, one JSON file a node run, and the tests compare the ports against it. `recorded()` reads the file, or,
where the environment sets RECORD_NODE=1 and the script is still there, runs it and writes the file.

A folder a case runs in is a temporary one, so its path is kept as <root0>, <root1>... and put back on reading."""

import base64
import hashlib
import json
import os
import re
from pathlib import Path

EXPECTED = Path(__file__).resolve().parent / "expected"
RECORD = os.environ.get("RECORD_NODE") == "1"
_calls = {}


def _case():
    """The test that runs, as pytest names it, and how many recorded runs it made before this one."""
    name = os.environ.get("PYTEST_CURRENT_TEST", "unknown").rsplit(" (", 1)[0]
    module, _, test = name.partition("::")
    count = _calls.get(name, 0)
    _calls[name] = count + 1
    return Path(module).stem, test + (f"#{count}" if count else "")


def _file(module, test):
    """The file of a case: its name made safe, cut and given a hash where it is long."""
    safe = re.sub(r"[^A-Za-z0-9._#-]", "_", test)
    if len(safe) > 100:
        safe = safe[:80] + "-" + hashlib.sha1(test.encode()).hexdigest()[:12]
    return EXPECTED / module / f"{safe}.json"


def _encode(value, roots):
    """A JSON form of a value of bytes, strings, numbers, lists, tuples and dicts, each root's path kept as a
    marker."""
    if isinstance(value, bytes):
        for i, root in enumerate(roots):
            value = value.replace(os.fsencode(root), f"<root{i}>".encode())
        try:
            return {"text": value.decode("utf-8")}
        except UnicodeDecodeError:
            return {"base64": base64.b64encode(value).decode()}
    if isinstance(value, str):
        for i, root in enumerate(roots):
            value = value.replace(str(root), f"<root{i}>")
        return value
    if isinstance(value, (list, tuple)):
        return [_encode(v, roots) for v in value]
    if isinstance(value, dict):
        return {"dict": [[_encode(k, roots), _encode(v, roots)] for k, v in value.items()]}
    return value


def _decode(value, roots, tuples):
    """The value _encode kept, with the roots of this run put back; lists come back as tuples where tuples is
    true, as the tests compare (status, stdout, stderr) tuples."""
    if isinstance(value, dict) and "text" in value:
        out = value["text"].encode("utf-8")
    elif isinstance(value, dict) and "base64" in value:
        out = base64.b64decode(value["base64"])
    elif isinstance(value, dict) and "dict" in value:
        return {_decode(k, roots, tuples): _decode(v, roots, tuples) for k, v in value["dict"]}
    elif isinstance(value, list):
        items = [_decode(v, roots, tuples) for v in value]
        return tuple(items) if tuples else items
    elif isinstance(value, str):
        for i, root in enumerate(roots):
            value = value.replace(f"<root{i}>", str(root))
        return value
    else:
        return value
    for i, root in enumerate(roots):
        out = out.replace(f"<root{i}>".encode(), os.fsencode(root))
    return out


def recorded(run, roots=(), tuples=True):
    """What the retired script answered in this case: run() is called to run it where RECORD_NODE=1, and its
    value, of bytes, strings, numbers, lists, tuples and dicts, is written; else the value is read back."""
    module, test = _case()
    file = _file(module, test)
    roots = [str(r) for r in roots]
    if RECORD:
        value = run()
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(json.dumps(_encode(value, roots), ensure_ascii=False, indent=1) + "\n")
        return value
    if not file.exists():
        raise AssertionError(f"{file} is missing: it was recorded from a script that is retired")
    return _decode(json.loads(file.read_text()), roots, tuples)


REPO = Path(__file__).resolve().parents[2]


def small_sections(count=2, folder="pages"):
    """The smallest sections of the stories of content/, by the files under their folder of pages/ (or .plan/):
    [(story name, section number)], for the smoke runs of the ports on real stories."""
    found = []
    for story in sorted((REPO / "content").glob("**/story.yaml")):
        root = story.parent
        if any(p.startswith(".") or p == "shared" for p in root.relative_to(REPO / "content").parts):
            continue
        where = root / folder
        if not where.is_dir():
            continue
        for d in where.iterdir():
            if d.is_dir() and d.name[:3].isdigit() and d.name[3:4] == "-":
                found.append((sum(1 for _ in d.rglob("*")), root.name, d.name[:3]))
    return [(name, number) for _, name, number in sorted(found)[:count]]


def assert_smoke(code, stderr):
    """A port's run on a real story: it ends with 0, 1 or 2 and no Python traceback."""
    assert code in (0, 1, 2), stderr.decode(errors="replace")
    assert b"Traceback (most recent call last)" not in stderr, stderr.decode(errors="replace")
