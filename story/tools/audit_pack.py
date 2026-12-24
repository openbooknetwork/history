"""Runs every scripted check of one section and takes its captures, in one command, and prints one summary. Ported
from scripts/audit-pack.mjs; run from the repo root:

    python -m story.tools.audit_pack <story> <section number> [--out <dir>] [--no-shots] [--phone] [--battle <id>]
    python -m story.tools.audit_pack <story> all --pages <page id,page id,...> [--out <dir>]    a map keeper's pack
    python -m story.tools.audit_pack <story> all --zones <zone id,zone id,...> [--out <dir>]    the same, by zone

An agent's whole context is sent again on every turn, so eight checks and four captures run one a turn cost twelve
turns, and run here they cost one. It runs, in this order:

    placeholders   harita check on the section's pages, with waiting image placeholders set apart
    plan-check     the section's plan against its schemas, and land a page would leave bare on any screen
    rules-lint     the rules of agents/pages.md and agents/text.md a script can test
    names-check    names in the texts and in the words on the map
    card-guard     a card's figures against its plan's authors: none on the card, a * there, each in the page's notes
    points         which zone holds each marked place, and how near its edge
    route-surface  each route on its own surface, land or sea
    units          with --battle: blocks that stand on each other, a marker on a block, a block too small on a phone
    build          one build of the story into <out>/site, which the captures and zone-gaps read
    zone-gaps      land bare on a page and coloured on the pages around it, from the shapes the build drew
    shots          one capture of each page of the section at a laptop's size, into <out>/shots, and with --phone
                   one at a phone's size into <out>/shots-phone

Each check's whole output goes to <out>/<check>.txt. The summary gives each check as ok, as failing with its first
lines, or as a list to read, and ends with the captures' paths, to read together in one turn. --no-shots leaves the
captures out, for a maker that only wants its checks. <out> is .cache/audit/<story>-<section> unless given.

--battle <id> is the pack of a battle's builder and auditor: the pages are the battle's phase pages alone, as
`phase_of` in the section's pages.yaml names them, the captures are taken at a laptop's and a phone's size, one more
is taken of each phase with the mouse over the first unit of each side, into <out>/hover-<side>, and a check named
generator runs the battle's generator again and says whether any file changed. <out> is then
.cache/audit/<story>-<section>-<battle>.

`all` in place of a section number, with --pages <id,id,...>, is the pack of a map keeper, whose zones lie under
pages of many sections: the story's check, one build, zone-gaps and a capture of each page named. The checks that
read one section's plan are left out. <out> is then .cache/audit/<story>-all. With --zones it picks the pages
itself: the fewest that between them show every zone named, each zone once. A zone that many pages show is looked
at on one of them, and the summary says which page stands for which zones.

It judges nothing: what a check prints is for the agent that reads it. It ends with status 0.

Each check is the command CHECKS names: a module of story/validators/ or story/tools/, run with the repo's Python.
YAML is read with story/yamlread.py."""

import hashlib
import json
import os
import re
import socket
import subprocess
import sys
import time
from pathlib import Path

from story.validators.common import say, story_dir, write_text
from story.yamlread import YamlError, load, read

ROOT = Path(__file__).resolve().parents[2]
HERE = str(ROOT / "scripts")

# The command of each check, before its arguments, each run with the repo's own Python.
PYTHON = os.path.normpath(os.path.join(HERE, "..", ".venv", "bin", "python"))
CHECKS = {
    "placeholders": [PYTHON, "-m", "story.tools.placeholders"],
    "plan-check": [PYTHON, "-m", "story.validators.plan_check"],
    "units": [PYTHON, "-m", "story.validators.units_check"],
    "rules-lint": [PYTHON, "-m", "story.validators.rules_lint"],
    "names-check": [PYTHON, "-m", "story.validators.names_check"],
    "card-guard": [PYTHON, "-m", "story.validators.card_guard"],
    "points": [PYTHON, "-m", "story.validators.points"],
    "route-surface": [PYTHON, "-m", "story.validators.route_surface"],
    "zone-gaps": [PYTHON, "-m", "story.tools.zone_gaps"],
}
SCREENSHOT = [PYTHON, "-m", "story.tools.screenshot"]

USAGE = ("usage: python -m story.tools.audit_pack <story> <section number> [--out <dir>] [--no-shots] [--phone] "
         "[--battle <id>], or <story> all --pages <id,id,...>, or <story> all --zones <id,id,...>, from the repo root")
# the last test of the arguments says it without --zones, as the script did
USAGE_SHORT = ("usage: python -m story.tools.audit_pack <story> <section number> [--out <dir>] [--no-shots] [--phone] "
               "[--battle <id>], or <story> all --pages <id,id,...>, from the repo root")


class Stop(Exception):
    """What ends the run with status 2, and the words it ends with on stderr."""


NO_VALUE = object()  # a flag given last, with no value after it


def run(cmd, args, timeout, env=None):
    """spawnSync of a command: its status, None where it could not start or ran out of time, and its stdout and
    stderr as text, what it wrote before it stopped included."""
    try:
        r = subprocess.run([cmd, *args], capture_output=True, timeout=timeout / 1000, env=env)
        return r.returncode if r.returncode >= 0 else None, r.stdout, r.stderr
    except subprocess.TimeoutExpired as e:
        return None, e.stdout or b"", e.stderr or b""
    except OSError:
        return None, b"", b""


def decoded(b):
    """Bytes as Node's utf8 encoding reads them."""
    return b.decode("utf-8", "replace")


def parse_args(argv):
    """The options of the command line, as the script took them, or Stop with what is wrong."""
    args = list(argv)

    def flag(name):
        if f"--{name}" not in args:
            return False
        args.remove(f"--{name}")
        return True

    def value(name):
        # None where the flag is not given, NO_VALUE where it is given last and has no value
        if f"--{name}" not in args:
            return None
        i = args.index(f"--{name}")
        taken = args[i:i + 2]
        del args[i:i + 2]
        return taken[1] if len(taken) > 1 else NO_VALUE

    def ids(v):
        return None if v is None or v is NO_VALUE else [x for x in v.split(",") if x]

    no_shots = flag("no-shots")
    battle = value("battle")
    only = ids(value("pages"))
    zones = ids(value("zones"))
    phone = flag("phone") or bool(battle)
    out = value("out")
    story = args[0] if args else None
    section = args[1] if len(args) > 1 else None
    whole = section == "all"
    for name, v in (("battle", battle), ("out", out)):
        if v is NO_VALUE or (isinstance(v, str) and v.startswith("--")):
            raise Stop(f"--{name} takes a value\n{USAGE}")
    if "--pages" in argv and not only:
        raise Stop(f"--pages takes page ids\n{USAGE}")
    if "--zones" in argv and not zones:
        raise Stop(f"--zones takes zone ids\n{USAGE}")
    if zones is not None and (not whole or only is not None):
        raise Stop(f"--zones goes with `all`, and without --pages\n{USAGE}")
    if only is not None and not whole:
        raise Stop(f"--pages goes with `all` in place of a section number\n{USAGE}")
    stray = list(dict.fromkeys(args[2:] + [a for a in args if a.startswith("--")]))
    if stray:
        raise Stop(f"not understood: {' '.join(stray)}\n{USAGE}")
    fine = (bool(only) or bool(zones)) and not battle if whole else \
        re.fullmatch(r"[0-9]{3}", section or "") is not None
    if not story or not fine:
        raise Stop(USAGE_SHORT)
    return story, section, whole, no_shots, battle, only, zones, phone, out


def number(v):
    """A coordinate as a number: a bool or anything else that is no number is an error."""
    if isinstance(v, bool) or not isinstance(v, (int, float)):
        raise TypeError(f"{v!r} is no number")
    return v


def box(g):
    """The box of a GeoJSON geometry, [west, south, east, north]; raises where the geometry has no coordinates."""
    if not isinstance(g, dict):
        raise TypeError("no geometry")
    w, s, e, n = 180, 90, -180, -90

    def each(c):
        nonlocal w, s, e, n
        if isinstance(c, list) and c and isinstance(c[0], (int, float)) and not isinstance(c[0], bool):
            x, y = number(c[0]), number(c[1])
            w, e, s, n = min(w, x), max(e, x), min(s, y), max(n, y)
        elif isinstance(c, list):
            for item in c:
                each(item)
        else:
            raise TypeError(f"{c!r} is no list of coordinates")

    each(g.get("coordinates"))
    return [w, s, e, n]


def field(value, name):
    """A field of a mapping, None for anything else."""
    return value.get(name) if isinstance(value, dict) else None


def load_or_empty(file):
    """A YAML file's data, {} where it is missing, empty or no YAML."""
    try:
        data = load(read(file))
    except (OSError, YamlError):
        return {}
    return {} if data is None else data


def pick_by_zones(dir_, story, pages, files, wanted):
    """The fewest pages that show every zone named, and a line for each page of which zones it stands for. A page
    shows a zone it lists, and the zone whose outline an entry of zones.yaml it lists is drawn on."""
    entries = load_or_empty(os.path.join(dir_, "shared", "zones.yaml"))
    zone_box = {}

    def drawn(z):
        """The zone whose outline an entry is drawn on, through each entry on the way: a stage of a zone that takes
        another's outline is two entries from its file. An id with no entry is its own."""
        seen = set()
        while z not in seen and field(field(entries, z), "zone") is not None:
            seen.add(z)
            z = field(field(entries, z), "zone")
        return z

    def box_of(z):
        id_ = drawn(z)
        if id_ not in zone_box:
            try:
                with open(os.path.join(dir_, "shared", "zones", f"{id_}.geojson"), encoding="utf-8") as f:
                    geo = json.load(f)
                zone_box[id_] = box(field(geo, "geometry"))
            except Exception:
                zone_box[id_] = None
        return zone_box[id_]

    # how much of a page's frame a zone fills, by the boxes of the two: a small land on a page of an empire is a
    # speck there, and that page shows nothing of its edge. A page stands for a zone that fills a fiftieth of it
    def fills(page_box, z):
        b = box_of(z)
        if not b or not isinstance(page_box, list) or len(page_box) < 4:
            return 0
        try:
            pb = [float(v) for v in page_box[:4]]
        except (TypeError, ValueError):
            return 0
        w = max(0, min(b[2], pb[2]) - max(b[0], pb[0]))
        h = max(0, min(b[3], pb[3]) - max(b[1], pb[1]))
        area = (pb[2] - pb[0]) * (pb[3] - pb[1])
        return w * h / area if area else 0

    shows = {}
    for p in pages:
        y = load_or_empty(files[p])
        listed = field(y, "zones")
        listed = [] if listed is None else listed
        if not isinstance(listed, list):
            raise TypeError(f"the zones of {files[p]} are no list")
        seen = {}
        for z in listed:
            for v in (z, field(field(entries, z), "zone") if isinstance(z, str) else None):
                if v and isinstance(v, str):
                    seen[v] = (v, fills(field(y, "bbox"), v))
        shows[p] = seen

    left, picked, stands = list(dict.fromkeys(wanted)), [], []
    for least in (0.02, 0):
        while left:
            # the page that shows the most of what is left, and among those the one they fill best
            scored = []
            for p in pages:
                own = [z for z in left if z in shows[p] and shows[p][z][1] >= least]
                scored.append((p, own, sum((shows[p][z][1] for z in own), 0)))
            best = min(scored, key=lambda s: (-len(s[1]), -s[2])) if scored else None
            if not best or not best[1]:
                break
            if best[0] not in picked:
                picked.append(best[0])
            stands.append(f"{best[0]} stands for {', '.join(best[1])}"
                          f"{'' if least else ', small on it: no page shows it larger'}")
            left = [z for z in left if z not in best[1]]
    if left:
        stands.append(f"no page shows {', '.join(left)}")
    if not picked:
        raise Stop(f"no page of {story} shows any of {', '.join(wanted)}")
    return [p for p in pages if p in picked], stands


def first_units(file):
    """The first unit of each side on a page, for the hover captures: each side with the place of its unit."""
    found = {}

    def look(v):
        if isinstance(v, list):
            for x in v:
                look(x)
        elif isinstance(v, dict):
            side = v.get("side")
            if side and isinstance(v.get("at"), list) and v.get("width") and str(side) not in found:
                found[str(side)] = v.get("at")
            for x in v.values():
                look(x)

    look(load(read(file)))
    return list(found.items())


def tree_hash(dir_):
    """A hash of every file of the story, tracked or not, by its content: a page written a moment ago is in no
    commit yet."""
    h = hashlib.sha1()

    def walk(d):
        for e in sorted(os.scandir(d), key=lambda e: e.name.casefold()):
            if e.name in (".references", ".wikipedia", ".candidates") or e.is_symlink():
                continue
            full = os.path.join(d, e.name)
            if e.is_dir(follow_symlinks=False):
                walk(full)
            else:
                h.update(full.encode("utf-8", "surrogateescape"))
                with open(full, "rb") as f:
                    h.update(f.read())

    walk(dir_)
    return h.hexdigest()


def free_port():
    """A port no one listens on."""
    with socket.socket() as s:
        s.bind(("", 0))
        return s.getsockname()[1]


def main(argv):
    """The pack, and the status it ends with."""
    try:
        return pack(argv)
    except Stop as stop:
        say("err", str(stop))
        return 2


def pack(argv):
    """main without the stop."""
    story, section, whole, no_shots, battle, only, zones, phone, out_arg = parse_args(argv)
    found = story_dir(story)
    if not found:
        raise Stop(f"no story folder is named {story}")
    dir_ = str(found)
    out = out_arg if out_arg is not None else os.path.join(".cache", "audit", f"{story}-{section}"
                                                           f"{f'-{battle}' if battle else ''}")
    os.makedirs(out, exist_ok=True)

    # the section's page ids, as its built pages give them
    pages_dir = os.path.join(dir_, "pages")
    folder = "" if whole else next((n for n in sorted(os.listdir(pages_dir)) if n.startswith(f"{section}-")), None) \
        if os.path.exists(pages_dir) else None
    pages, files = [], {}

    def walk(d):
        if not os.path.exists(d):
            return
        for e in sorted(os.scandir(d), key=lambda e: e.name.casefold()):
            if e.is_dir(follow_symlinks=False):
                full = os.path.join(d, e.name)
                if os.path.exists(os.path.join(full, "page.yaml")):
                    id_ = re.sub(r"^[0-9]+-", "", e.name)
                    pages.append(id_)
                    files[id_] = os.path.join(full, "page.yaml")
                else:
                    walk(full)

    if folder is not None and os.path.exists(pages_dir):
        walk(os.path.join(pages_dir, folder) if folder else pages_dir)
    stands = []
    if whole and zones:
        pages, stands = pick_by_zones(dir_, story, pages, files, zones)
    if whole and only:
        missing = [p for p in only if p not in pages]
        if missing:
            raise Stop(f"no page of {story} is named {', '.join(missing)}")
        pages = [p for p in pages if p in only]

    # a battle's pack keeps the battle's phase pages alone
    plan_root = os.path.join(dir_, ".plan")
    plan_dir = next((n for n in sorted(os.listdir(plan_root)) if n.startswith(f"{section}-")
                     and os.path.exists(os.path.join(plan_root, n, "pages.yaml"))), None) \
        if os.path.exists(plan_root) else None
    if battle:
        planned = load(read(os.path.join(plan_root, plan_dir, "pages.yaml"))) if plan_dir else None
        listed = planned if isinstance(planned, list) else field(planned, "pages")
        listed = [] if listed is None else listed
        if not isinstance(listed, list):
            raise TypeError("the pages of pages.yaml are no list")
        phases = [p.get("page") if p.get("id") is None else p.get("id")
                  for p in listed if isinstance(p, dict) and p.get("phase_of") == battle]
        if not phases:
            raise Stop(f"no page of section {section}'s pages.yaml has phase_of: {battle}")
        pages = [p for p in pages if p in phases]
        if not pages:
            raise Stop(f"the phase pages of {battle} are planned and none is built yet: "
                       f"{', '.join(str(p) for p in phases)}")

    lines = []

    def check(name, cmd, args, timeout=240000):
        t = time.time()
        status, stdout, stderr = run(cmd, args, timeout)
        text = (decoded(stdout) + decoded(stderr)).strip()
        file = os.path.join(out, f"{name}.txt")
        write_text(file, text + "\n")
        body = [line for line in text.split("\n") if line.strip()]
        # a list is always read: points, route-surface and zone-gaps end with status 0 and say what to look at
        is_list, clean = name in ("points", "route-surface", "zone-gaps"), status == 0
        if is_list:
            verdict = f"{len(body)} lines to read"
        elif clean:
            verdict = f"ok, with {len(body) - 1} lines of notes" if len(body) > 1 and name != "build" else "ok"
        else:
            verdict = f"FAILS, {len(body)} lines"
        lines.append(f"{name.ljust(14)} {verdict}  ({time.time() - t:.0f}s)  {file}")
        if not clean:
            lines.extend(f"{'':16}{line[:200]}" for line in body[:3])
        return status == 0

    def node(name, *args):
        return check(name, CHECKS[name][0], [*CHECKS[name][1:], *args])

    node("placeholders", story, *pages)
    if plan_dir:
        node("plan-check", story, section)
    if battle:
        gens = os.path.join(dir_, ".plans")
        gen = [os.path.join(gens, n) for n in (sorted(os.listdir(gens)) if os.path.exists(gens) else [])
               if re.search(r"\.(mjs|cjs)\Z", n) and not re.match(r"(pages[0-9]+|zones|lib|rivers|router)\.", n)
               and battle in read(os.path.join(gens, n))]
        if len(gen) != 1:
            told = f"{len(gen)} files of {gens} name {battle}: {', '.join(gen)}" if gen else \
                f"no file of {gens} names {battle}"
            lines.append(f"generator      {told}")
        else:
            before = tree_hash(dir_)
            if check("generator", "node", [gen[0]]):
                lines.append(f"{'':16}" + ("run again, it changes no file" if tree_hash(dir_) == before else
                                           "run again, it CHANGES a file of the story: a generator gives the same "
                                           "files on every run. What it wrote is left on disk"))
        node("units", story, section, *pages)
    if not whole:
        for name in ("rules-lint", "names-check", "card-guard", "points", "route-surface"):
            node(name, story, section)
    site = os.path.join(out, "site")
    built = check("build", os.path.join("node_modules", ".bin", "harita"), ["build", "--story", story, "--out", site], 900000)
    node("zone-gaps", story)

    shots = []
    if not no_shots and built and pages:
        port = free_port()
        server = subprocess.Popen(["python3", "-m", "http.server", str(port)], cwd=site,
                                  stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(1.5)
        url = f"http://localhost:{port}/{story}/"
        try:
            sizes = [("shots", {}, "shots")] + ([("shots-phone", {"SHOT_W": "390", "SHOT_H": "780"}, "shots-phone")]
                                                if phone else [])
            for name, env, sub in sizes:
                to = os.path.join(out, sub)
                _, stdout, stderr = run(SCREENSHOT[0], [*SCREENSHOT[1:], url, to, *pages], 600000,
                                        {**os.environ, **env})
                said = decoded(stdout) + decoded(stderr)
                errors = [line for line in said.split("\n") if line.strip() and not line.startswith("shot ")]
                write_text(os.path.join(out, f"{name}.txt"), said)
                taken = [f for f in (os.path.join(to, f"{p}.png") for p in pages) if os.path.exists(f)]
                shots.extend(taken)
                told = f", {len(errors)} lines of the pages' errors in {os.path.join(out, name + '.txt')}" if errors \
                    else ""
                lines.append(f"{name.ljust(14)} {len(taken)} of {len(pages)} pages{told}")
            if battle:
                for p in pages:
                    for side, at in first_units(files[p]):
                        to = os.path.join(out, f"hover-{side}")
                        run(SCREENSHOT[0], [*SCREENSHOT[1:], url, to, p], 300000,
                            {**os.environ, "SHOT_W": "390", "SHOT_H": "780", "SHOT_HOVER": ",".join(map(str, at))})
                        if os.path.exists(os.path.join(to, f"{p}.png")):
                            shots.append(os.path.join(to, f"{p}.png"))
        finally:
            server.terminate()

    say("out", f"{story} {section}: {len(pages)} pages ({', '.join(pages)})\n")
    say("out", "\n".join(lines))
    if stands:
        say("out", "\n" + "\n".join(stands))
    if shots:
        say("out", "\nRead the captures together, in one turn:\n" + "\n".join(f"  {s}" for s in shots))
    say("out", "\nA check that is not ok has its whole output in its file. Read the files you need together, in one "
               "turn.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
