"""The countries of the map, asked of the engine that draws it: `harita countries --json`.

The engine is the one reader of the atlas of countries. It joins some ground of Natural Earth to the country round
it (harita docs/content.md, "Country names"), so a second reader here would have to copy each join, and a copy that
fell behind is what once stopped a build. The cost is a process of node, under a second, so the list of names is
kept for as long as the same engine and atlas are installed.

Nothing here raises: where the engine cannot be asked the answer is None, and the caller says so in its own words.
That is node or the engine not installed, an engine before 0.20, which has no such command, or a run that does not
end."""

import json
import subprocess
from typing import NamedTuple

from story.disk import ROOT

MODULES = ROOT / "node_modules"
HARITA = MODULES / ".bin" / "harita"
# the two installs an answer rests on: the engine, which joins, and the atlas it reads
PACKAGES = (MODULES / "@openbooknetwork" / "harita" / "package.json", MODULES / "world-atlas" / "package.json")
# what to say where the answer is None
ABSENT = ("the map engine, node_modules/@openbooknetwork/harita from 0.20, does not list its countries: `npm ci` "
          "installs it")
TIMEOUT = 60  # seconds: an answer takes under one, for a box of the whole world too


class Atlas(NamedTuple):
    """`names`: every name a design may write. `joined`: each name the engine joined to another, with that one."""

    names: frozenset
    joined: dict


def ask(*box):
    """The engine's answer as it prints it, for the whole atlas or for a box of west, south, east and north, or
    None."""
    try:
        run = subprocess.run([str(HARITA), "countries", *(repr(float(part)) for part in box), "--json"], cwd=ROOT,
                             capture_output=True, text=True, timeout=TIMEOUT)
        answer = None if run.returncode else json.loads(run.stdout)
    except (OSError, subprocess.SubprocessError, ValueError):
        return None
    return answer if isinstance(answer, dict) else None


_kept = {}


def countries(installed):
    """The names of the atlas and the joined names, or None. `installed` is the text of each file of PACKAGES: a
    new install is asked anew, in a server that runs for days too. An answer that failed is not kept, so the next
    call asks again."""
    if installed not in _kept:
        answer = ask() or {}
        names, joined = answer.get("names"), answer.get("joined")
        if not (isinstance(names, list) and names and isinstance(joined, dict)):
            return None
        _kept.clear()
        _kept[installed] = Atlas(frozenset(map(str, names)), {str(part): str(host) for part, host in joined.items()})
    return _kept[installed]
