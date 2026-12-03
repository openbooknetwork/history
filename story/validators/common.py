"""What every validator shares: where a story is, how a command writes its lines."""

import sys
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


def number_text(x):
    """A number as a message or a file name writes it: 12 for 12.0, any other number as Python prints it."""
    return str(int(x)) if isinstance(x, float) and x.is_integer() else str(x)


def say(stream, text):
    """Writes a line of text to "out" (stdout) or "err" (stderr) as UTF-8, whatever the locale says."""
    stream = sys.stdout if stream == "out" else sys.stderr
    stream.flush()
    stream.buffer.write((text.encode("utf-8", "replace").decode("utf-8") + "\n").encode("utf-8", "replace"))
    stream.buffer.flush()


def write_text(path, text):
    """Writes a text file as UTF-8, a lone surrogate written as U+FFFD."""
    with open(path, "wb") as f:
        f.write(text.encode("utf-8", "replace"))
