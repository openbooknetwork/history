"""Runs `harita check` on a story and sets apart what is only an image placeholder that waits for its image.

Run from the repo root, where you would run the check:
    uv run python -m story.tools.placeholders <story> [page id ...]
Try: uv run python -m story.tools.placeholders alexander-the-great league-renewed

A plan names the images a page wants, in the `images` of its entry in text.yaml, each with a name such as
hydaspes-coin. Until the images' ids are put in their place, once every section is reviewed, that name stands in a
text as "@image hydaspes-coin", on a marker as "image: hydaspes-coin" and in a card's "images". The check lists each
as "waiting", and the page shows a hatched box with the name in it. A kitap before placeholders reports the name as
an unknown image, and a marker that holds one as an unknown marker. Those lines are no fault and nobody fixes them,
least of all by taking the placeholder out. The check cannot tell a placeholder from a mistyped id, and this can: a
name that waits and that no plan gives is a problem. It prints the problems, then each placeholder with the image
the image finder gave it, and ends with status 1 only where a problem is left.

Ported from scripts/placeholders.mjs."""

import os
import re
import subprocess
import sys

from story.validators.common import say, story_dir
from story.validators.images_place import as_text
from story.yamlread import YamlError, load, read as read_text

HARITA = os.path.join("node_modules", ".bin", "harita")


def read(file):
    """The data of a YAML file, or None where it is missing or is no YAML."""
    try:
        return load(read_text(file))
    except (OSError, YamlError):
        return None


def get(value, key, default=None):
    """The field of a mapping, default for a missing or null one or a value that is no mapping."""
    found = value.get(key) if isinstance(value, dict) else None
    return default if found is None else found


def planned(plan):
    """Each placeholder a plan names, by its name: its section, page, where it stands and the image it took."""
    names = {}
    for f in [n for n in sorted(os.listdir(plan)) if re.match(r"[0-9]{3}-", n)] if os.path.exists(plan) else []:
        pages = get(read(os.path.join(plan, f, "text.yaml")), "pages", {})
        for page, entry in pages.items() if isinstance(pages, dict) else []:
            images = get(entry, "images")
            for image in images if isinstance(images, list) else []:
                if get(image, "name"):
                    on = as_text(get(image, "on", "the text"))
                    names[as_text(image["name"])] = {"section": f[:3], "page": page, "on": on,
                                                     "took": "not searched for yet"}
        rows = read(os.path.join(plan, "images", f"{f[:3]}.yaml"))
        for row in rows if isinstance(rows, list) else []:
            if get(row, "placeholder") and as_text(row["placeholder"]) in names:
                names[as_text(row["placeholder"])]["took"] = as_text(get(row, "image", "none"))
    return names


def holding(folder, names, found):
    """The markers under a folder that hold a placeholder, by their id; folders whose name starts with a dot are
    left out."""
    with os.scandir(folder) as entries:
        entries = sorted(entries, key=lambda e: os.fsencode(e.name))
    for entry in entries:
        if entry.is_dir(follow_symlinks=False):
            if not entry.name.startswith("."):
                holding(entry.path, names, found)
        elif entry.name == "markers.yaml":
            markers = read(entry.path)
            for marker, m in markers.items() if isinstance(markers, dict) else []:
                if get(m, "image") is not None and as_text(m["image"]) in names:
                    found[marker] = as_text(m["image"])
    return found


def check(story, pages):
    """What `harita check` says of the story and its pages, stdout then stderr, as lines that are not blank."""
    try:
        run = subprocess.run([HARITA, "check", story, *pages], capture_output=True)
        said = run.stdout.decode("utf-8", "replace") + run.stderr.decode("utf-8", "replace")
    except OSError:
        said = ""
    return [line for line in said.split("\n") if line.strip()]


def main(argv):
    """Sorts the check's lines into problems, waiting placeholders and pages that wait for a text, and prints them.
    The exit status: 0, 1 where a problem is left, 2 for no story."""
    if not argv:
        say("err", "usage: uv run python -m story.tools.placeholders <story> [page id ...], from the repo root")
        return 2
    story, pages = argv[0], argv[1:]
    folder = story_dir(story)
    if not folder:
        say("err", f"no story folder is named {story}")
        return 2
    folder = str(folder)
    names = planned(os.path.join(folder, ".plan"))
    markers = holding(folder, names, {})

    waiting, real, texts = set(), [], set()
    for line in check(story, pages):
        # a kitap that knows placeholders says "waiting: image ...", and an older one "unknown image ..."
        # a page whose text is not written yet waits for it too: said as "waiting: text of ...", and by a kitap
        # before that as "text/en.md is missing"
        hit = re.match(r"waiting: text of (\S+?),", line) or re.match(r"(\S+): text/[a-z-]+\.md is missing", line)
        if hit:
            texts.add(hit[1])
            continue
        image = re.search(r'(?:unknown|^waiting:) image "([^"]+)"', line)
        marker = re.search(r'unknown marker "([^"]+)"', line)
        image, marker = image and image[1], marker and marker[1]
        if image and image in names:
            waiting.add(image)
        elif image and line.startswith("waiting:"):
            where = re.search(r" in (\S+?),", line)
            real.append(f"{where[1] if where else folder}: image \"{image}\" has no folder, and no plan names it as "
                        "an image a page wants")
        elif marker and marker in markers:
            waiting.add(markers[marker])
        elif not re.fullmatch(r"[0-9]+ problems?", line.strip()) and line.strip() != "ok":
            real.append(line)

    say("out", "\n".join(real) + f"\n{len(real)} {'problem' if len(real) == 1 else 'problems'}" if real else "ok")
    if waiting:
        say("out", f"\n{len(waiting)} image {'placeholder waits' if len(waiting) == 1 else 'placeholders wait'} for "
            "story.validators.images_place. They are no fault: leave each where it stands.")
        for name in sorted(waiting):
            p = names[name]
            say("out", f"  {name}: section {p['section']}, {p['page']}, on {p['on']}. Image: {p['took']}")
    if texts:
        listed = "\n".join(f"  {t}" for t in sorted(texts))
        say("out", f"\n{len(texts)} {'page waits' if len(texts) == 1 else 'pages wait'} for a text. That is no fault "
            f"before the section's texts are written: write no text to get past it.\n{listed}")
    return 1 if real else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
