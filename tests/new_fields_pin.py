"""The values tests/test_new_fields.py pins for two real stories, each as a short digest: `Brief.stale` and the
slices, `PageLists.digest`, `PageList.fingerprint`, `FullPlan.fingerprint`, `BattlePlan.fingerprint`, `Claims.said`,
and each `lacks()` the build calls.

To write the pin again, after a change of a story's files and never to make a failing test pass:
    uv run -q python -m tests.new_fields_pin
"""

import hashlib
import json
from pathlib import Path

from story.battleplan import BattlePlan
from story.brief import Brief
from story.claims import Claims, read_from
from story.fullplan import FullPlan, section_list_lacks, section_plan_lacks
from story.mapdesign import MapDesign
from story.names import Names, unnamed_commanders
from story.pagelists import PageLists

PIN = Path(__file__).with_name("new_fields_pin.json")
STORIES = ("texas-revolution", "ww1-road-to-war")


def sha(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, ensure_ascii=False, default=str).encode()).hexdigest()[:16]


def values(story):
    brief, lists = Brief(story), PageLists(story)
    numbers = [pages.number for pages in lists.lists]
    said, ids = read_from(story, numbers)
    design = MapDesign(story).read()[0] if MapDesign(story).file.is_file() else {}
    pages_of = {pages.number: [page.get("id") for page in pages.pages] for pages in lists.lists}
    found = {
        "Brief.stale": brief.stale(),
        "Brief.slices": {n: {file.name: text for file, text in brief.slices(n).items()} for n in brief.numbers},
        "Brief.lacks": brief.lacks(),
        "PageLists.digest": lists.digest,
        "PageList.fingerprint": {pages.number: pages.fingerprint() for pages in lists.lists},
        "Claims.said": said,
        "FullPlan.fingerprint": {pages.number: FullPlan(story, pages).fingerprint() for pages in lists.lists},
        "PageLists.lacks": {number: lists.lacks(number) for number in numbers},
        "Names.lacks": Names(story).lacks(ids, said),
        "MapDesign.lacks": MapDesign(story).lacks(ids, said, pages_of),
        "unnamed_commanders": unnamed_commanders(story, lists)[0],
        "Claims.lacks": {},
        "section_plan_lacks": {},
        "BattlePlan.fingerprint": {},
        "BattlePlan.lacks": {},
    }
    for pages in lists.lists:
        number, claims = pages.number, Claims(story, pages.number)
        found["Claims.lacks"][number] = claims.lacks([page.get("id") for page in pages.pages if "phase_of" not in page])
        found["section_plan_lacks"][number] = section_plan_lacks(story, lists, claims, number, ids)
        for battle in pages.battles:
            if battle.get("phases") in (True, "true"):
                plan = BattlePlan(story, pages, battle.get("id"))
                found["BattlePlan.fingerprint"][battle["id"]] = plan.fingerprint()
                found["BattlePlan.lacks"][battle["id"]] = plan.lacks(section_list_lacks(lists, number), ids, design)
    return {key: sha(value) for key, value in found.items()}


def write(content, pin=PIN):
    import tempfile

    from story import changes

    changes.SNAPSHOTS = Path(tempfile.mkdtemp())
    pin.write_text(json.dumps({story: values(Path(content) / story) for story in STORIES}, indent=1) + "\n")


if __name__ == "__main__":
    write(Path(__file__).parent.parent / "content")
