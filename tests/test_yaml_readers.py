"""A YAML file the book reads gives the same data with harita's js-yaml and with story/yamlread.py.

harita and kitap load each file with their own js-yaml 4.3.2, `yaml.load(text)` and no options. The checks of
`story/` load it with `yamlread.load`. A file on which the two disagree (a key `010:`, which PyYAML reads as octal
8 and js-yaml as 10; a word such as `972e0258`, which js-yaml reads as a number) would make a check see other data
than the book shows: quote the value in the file.

Node runs once, for all the files, and prints canonical JSON. A date that js-yaml makes a Date and yamlread keeps
as its text is compared by the date's ISO form, 1.0 equals 1 as in JavaScript, and an empty file (undefined for
js-yaml) equals None. Keys are compared as they are, so a key yamlread gives as no text is a difference.
"""

import datetime
import json
import math
import subprocess
from pathlib import Path

import pytest
import yaml

from story import yamlread

ROOT = Path(__file__).resolve().parents[1]
JS_YAML = ROOT / "node_modules" / "@openbooknetwork" / "harita" / "node_modules" / "js-yaml"

NODE = r"""
const fs = require('fs');
const yaml = require(process.argv[1]);
const canon = v => {
  if (v === null) return null;
  if (v === undefined) return { $undefined: true };
  if (v instanceof Date) return isNaN(v) ? { $date: 'invalid' } : { $date: v.toISOString() };
  if (typeof v === 'number') {
    if (Number.isNaN(v)) return { $num: 'NaN' };
    if (!Number.isFinite(v)) return { $num: v > 0 ? 'Infinity' : '-Infinity' };
    if (Object.is(v, -0)) return { $num: '-0' };
    return v;
  }
  if (Buffer.isBuffer(v) || v instanceof Uint8Array) return { $binary: Buffer.from(v).toString('base64') };
  if (Array.isArray(v)) return v.map(canon);
  if (typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, canon(x)]));
  return v;
};
const out = [];
for (const f of fs.readFileSync(0, 'utf8').split('\n').filter(Boolean)) {
  try { out.push({ v: canon(yaml.load(fs.readFileSync(f, 'utf8'))) }); }
  catch (e) { out.push({ err: String(e.message).split('\n')[0] }); }
}
process.stdout.write(JSON.stringify(out));
"""


# Two stories stand for the book, since the whole of it is 35,000 files and half a minute. One is of the new form,
# with every file of a plan and the slices of its brief; one is of the old form, with dates written bare.
STORIES = ("ww1-ottoman-1914-1918", "genpei-war")
# One language stands for the names of all: each file of i18n/names/ has the same form and the same writer.
NAMES = "tr.yaml"


def files():
    """The YAML files the test reads: the two stories with their dot folders but not .candidates/, what the stories
    share, site.yaml, the strings of every language and the names of one."""
    folders = [ROOT / "content" / story for story in STORIES] + [ROOT / "content" / "shared"]
    found = [p for folder in folders for suffix in ("*.yaml", "*.yml")
             for p in folder.rglob(suffix) if ".candidates" not in p.relative_to(ROOT).parts]
    found += [*(ROOT / "i18n").glob("*.yaml"), *(ROOT / "i18n").glob("*.yml")]
    found += [ROOT / "i18n" / "names" / NAMES, ROOT / "site.yaml"]
    return sorted(p.relative_to(ROOT).as_posix() for p in found if p.is_file())


def canon(v):
    """Python data in the form of the node script's JSON."""
    if v is None or isinstance(v, (bool, str)):
        return v
    if isinstance(v, (datetime.date, datetime.datetime)):
        return {"$date": _iso(v)}
    if isinstance(v, float):
        if math.isnan(v):
            return {"$num": "NaN"}
        if math.isinf(v):
            return {"$num": "Infinity" if v > 0 else "-Infinity"}
        if v == 0 and math.copysign(1, v) < 0:
            return {"$num": "-0"}
        return int(v) if v.is_integer() and abs(v) < 2 ** 53 else v
    if isinstance(v, int):
        return v if abs(v) < 2 ** 53 else float(v)
    if isinstance(v, bytes):
        import base64
        return {"$binary": base64.b64encode(v).decode()}
    if isinstance(v, (list, tuple)):
        return [canon(x) for x in v]
    if isinstance(v, dict):
        # keys as they are: a key yamlread gives as no text differs from js-yaml's, and the test names it
        return {k: canon(x) for k, x in v.items()}
    return {"$other": repr(v)}


def _iso(v):
    """A date or datetime as JavaScript's toISOString gives it."""
    if not isinstance(v, datetime.datetime):
        v = datetime.datetime(v.year, v.month, v.day)
    if v.tzinfo is None:
        v = v.replace(tzinfo=datetime.timezone.utc)
    return v.astimezone(datetime.timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


_TIMESTAMP = yaml.SafeLoader("")


def _as_date(text):
    """The ISO form of a text YAML reads as a timestamp, or None."""
    if not isinstance(text, str) or not any(r.match(text) for t, r in yaml.SafeLoader.yaml_implicit_resolvers.get(
            text[:1], []) if t == "tag:yaml.org,2002:timestamp"):
        return None
    return _iso(_TIMESTAMP.construct_yaml_timestamp(yaml.ScalarNode("tag:yaml.org,2002:timestamp", text)))


def differences(js, py, path, out):
    """Each (key path, js-yaml's value, yamlread's value) where the two differ."""
    if js == {"$undefined": True} and py is None:   # an empty file
        return out
    if isinstance(js, dict) and set(js) == {"$date"} and isinstance(py, str):
        if _as_date(py) != js["$date"]:
            out.append((path, js, py))
    elif isinstance(js, dict) and isinstance(py, dict):
        for k in js:
            if k in py:
                differences(js[k], py[k], path + [k], out)
            else:
                out.append((path + [k], js[k], "<missing>"))
        out.extend((path + [k], "<missing>", py[k]) for k in py if k not in js)
    elif isinstance(js, list) and isinstance(py, list) and len(js) == len(py):
        for i, (a, b) in enumerate(zip(js, py)):
            differences(a, b, path + [i], out)
    elif js != py or type(js) is not type(py):
        out.append((path, js, py))
    return out


def test_harita_and_yamlread_read_the_files_of_two_stories_alike():
    if not JS_YAML.is_dir():
        pytest.skip("harita's js-yaml is not installed: npm install")
    names = files()
    assert names, "no YAML file found"
    run = subprocess.run(["node", "-e", NODE, str(JS_YAML)], input="\n".join(names), capture_output=True,
                         text=True, cwd=ROOT, check=True)
    read = json.loads(run.stdout)
    assert len(read) == len(names)
    faults = []
    for name, js in zip(names, read):
        try:
            py = {"v": canon(yamlread.load(yamlread.read(ROOT / name),
                                           copy=False))}
        except yamlread.YamlError as error:
            py = {"err": error.reason}
        if "err" in js or "err" in py:
            if ("err" in js) != ("err" in py):
                faults.append(f"{name}: js-yaml {js.get('err', 'reads it')}, yamlread {py.get('err', 'reads it')}")
            continue
        for path, a, b in differences(js["v"], py["v"], [], []):
            faults.append(f"{name} {'.'.join(map(str, path)) or '<root>'}: js-yaml {a!r}, yamlread {b!r}")
    assert not faults, f"{len(faults)} values differ:\n" + "\n".join(faults[:200])
