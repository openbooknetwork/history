"""What every validator shares: where a story is, and the JavaScript arithmetic the scripts' answers rest on."""

import math
from pathlib import Path

CONTENT = Path("content")


def story_dir(name, folder=CONTENT):
    """The folder of a story by its folder name, in group folders such as content/ottoman/ too, as harita finds
    stories. Read from the root of the repository. None for a name no story folder has. Ported from
    scripts/story-dir.mjs."""
    for entry in sorted(folder.iterdir(), key=lambda p: p.name) if folder.is_dir() else []:
        if not entry.is_dir() or entry.name.startswith(".") or (folder == CONTENT and entry.name == "shared"):
            continue
        if (entry / "story.yaml").exists():
            if entry.name == name:
                return entry
            continue
        hit = story_dir(name, entry)
        if hit:
            return hit
    return None


def js_round(x):
    """Math.round of JavaScript: half rounds up, -0.5 to 0. Python's round() rounds half to even. Adding 0.5 first
    would round 0.49999999999999994 up, as Math.round does not."""
    whole = math.floor(x)
    return whole + 1 if x - whole >= 0.5 else whole
