"""Puts each image's id in place of its placeholder, once every section of a story is reviewed. Ported from
scripts/images-place.mjs, now retired (its header, in git history, says it all); run from the repository root:

    python -m story.validators.images_place <story> [--dry-run]

The image finder writes which placeholder took which image to content/<story>/.plan/images/<number>.yaml. The id
goes where the placeholder stands: "@image <name>" in a page's text/<lang>.md, "image: <name>" in a markers.yaml,
"- <name>" under "images:" in a battle.yaml or "images: [<name>, ...]" there, and a quoted '<name>' in a page
generator of .plans/. A placeholder whose image is none goes with its line or its item, and a generator that still
names one is listed, to take out by hand. A name is an image's id, and left alone, where an image folder has it.

Two behaviours of the script are fixed here, and the side-by-side tests expect them to differ: the script passes by
a card's flow list, and it takes every name that ends in "-" and six hex digits, such as reims-cathedral-facade,
for an image's id.

`place()` returns a Placed with the counts and the lists, and writes the files unless dry; it raises Unplaceable
where the script stops with status 2. The command ends with 1 where a placeholder is left in a file."""

import os
import re
import sys
from dataclasses import dataclass, field

from ..yamlread import YamlError, load, read as read_text
from .common import CONTENT, say, story_dir, write_text

USAGE = "usage: python -m story.validators.images_place <story> [--dry-run], from the repo root"
# a name: ASCII letters, digits, _ and -; a line's rest stops at a line end
_W = "[A-Za-z0-9_-]"
_DOT = r"[^\n\r\u2028\u2029]"
_S = r"\s"
TEXT_LINE = re.compile(rf"({_S}*@image{_S}+)({_W}+)({_DOT}*)\Z")
MARKER_LINE = re.compile(rf"({_S}*image:{_S}*)({_W}+)({_S}*)\Z")
ENTRY_LINE = re.compile(rf"({_S}*-{_S}*)({_W}+)({_S}*)\Z")
AN_ENTRY = re.compile(rf"{_S}*-{_S}")
IMAGES_KEY = re.compile(rf"{_S}*images:{_S}*\Z")
# a card's images as a flow list, "images: [a, b]", and one item of it
FLOW_LINE = re.compile(rf"({_S}*images:{_S}*\[)([^\]]*)(\]{_S}*)\Z")
FLOW_ITEM = re.compile(rf"({_S}*)({_W}+)({_S}*)\Z")
TEXT_NAME = re.compile(r"[a-z-]+\.md\Z")
GENERATOR = re.compile(r"\.[cm]?js\Z")


def entries(folder):
    """The (name, is a folder) of each entry of a folder, by name; [] for a folder that is not there."""
    if not os.path.isdir(folder):
        return []
    with os.scandir(folder) as it:
        return sorted((e.name, e.is_dir(follow_symlinks=False)) for e in it)


def as_text(value):
    """A value of YAML as the text that goes into a file: true or false for a boolean, a list's items joined by
    commas, null for none."""
    if value is None:
        return "null"
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, float) and value.is_integer():
        return str(int(value))
    if isinstance(value, list):
        return ",".join("" if v is None else as_text(v) for v in value)
    return str(value)


class Unplaceable(Exception):
    """The story is not there or an images file names a placeholder twice: the script prints the message to stderr
    and ends with status 2."""


@dataclass
class Placed:
    """What place() did: the placeholders switched for their image and taken out in the pages, the ones switched in
    the generators, the generators' placeholders with no image to take out by hand, the placeholders no images file
    names, and the folder of the images files."""

    lists: str
    switched: int = 0
    removed: int = 0
    in_generators: int = 0
    by_hand: list = field(default_factory=list)
    waiting: list = field(default_factory=list)


def placements(lists):
    """Each placeholder of the images files in lists and its image id, None for none, in the order they first
    come. A placeholder written as text that stands twice is an error; a number given twice keeps the last image."""
    placed = {}
    for name in sorted(n for n, _ in entries(lists) if n.endswith(".yaml")):
        doc = load(read_text(os.path.join(lists, name)))
        for e in doc if isinstance(doc, list) else []:
            placeholder = e.get("placeholder") if isinstance(e, dict) else None
            if not placeholder:
                continue
            if isinstance(placeholder, str) and placeholder in placed:
                raise Unplaceable(f"{os.path.join(lists, name)}: the placeholder {placeholder} stands twice")
            image = e.get("image")
            placed[as_text(placeholder)] = None if image is None or image == "none" else as_text(image)
    return placed


def image_ids(folder):
    """The names of the image folders a story can use: in shared/images/ of the story, of each group folder it is
    in, and of content/."""
    ids, here = set(), folder
    while True:
        ids.update(name for name, is_dir in entries(os.path.join(here, "shared", "images")) if is_dir)
        if here == str(CONTENT) or "/" not in here:
            return ids
        here = here.rsplit("/", 1)[0]


def files(folder, found=None):
    """The texts, markers.yaml and battle.yaml files under folder, by name, past folders and files
    whose name starts with a dot and every one named images."""
    found = [] if found is None else found
    for name, is_dir in entries(folder):
        if name.startswith(".") or name == "images":
            continue
        full = os.path.join(folder, name)
        if is_dir:
            files(full, found)
        elif name in ("markers.yaml", "battle.yaml") or (TEXT_NAME.match(name) and folder.rsplit("/", 1)[-1] == "text"):
            found.append(full)
    return found


def in_images(lines, i):
    """Whether line i of a battle.yaml is an entry of its "images:" list."""
    for j in range(i - 1, -1, -1):
        if AN_ENTRY.match(lines[j]):
            continue
        return bool(IMAGES_KEY.match(lines[j]))
    return False


def place_in_flow(file, m, placed, ids, result):
    """A card's flow list of images with each placeholder in it switched or taken out, counted in result. The
    items keep their spacing unless one is taken out; then the rest are written ", " apart."""
    kept, dropped = [], False
    for item in m[2].split(","):
        name = FLOW_ITEM.match(item)
        if not name or name[2] in ids:
            kept.append(item)
        elif name[2] not in placed:
            result.waiting.append(f"{file}: {name[2]}")
            kept.append(item)
        elif placed[name[2]] is None:
            result.removed += 1
            dropped = True
        else:
            result.switched += 1
            kept.append(name[1] + placed[name[2]] + name[3])
    return m[1] + (", ".join(k.strip() for k in kept) if dropped else ",".join(kept)) + m[3]


def place_in_pages(file, placed, ids, result):
    """The text of a page file with each placeholder it names switched or taken out, counted in result; a name in
    ids is an image's already."""
    lines = read_text(file).split("\n")
    out = []
    i = 0
    while i < len(lines):
        line = lines[i]
        if file.endswith(".md"):
            m = TEXT_LINE.match(line)
        elif file.endswith("markers.yaml"):
            m = MARKER_LINE.match(line)
        elif FLOW_LINE.match(line):
            out.append(place_in_flow(file, FLOW_LINE.match(line), placed, ids, result))
            i += 1
            continue
        else:
            m = ENTRY_LINE.match(line) if in_images(lines, i) else None
        if not m or m[2] in ids:
            out.append(line)
        elif m[2] not in placed:
            result.waiting.append(f"{file}: {m[2]}")
            out.append(line)
        elif placed[m[2]] is None:
            result.removed += 1
            # a text's image line goes with the blank line after it
            if file.endswith(".md") and i + 1 < len(lines) and lines[i + 1] == "" and out and out[-1] == "":
                i += 1
        else:
            result.switched += 1
            out.append(m[1] + placed[m[2]] + m[3])
        i += 1
    return "\n".join(out)


def place_in_generator(file, placed, result):
    """The text of a generator with each placeholder that stands in it as a quoted word switched for its image; one
    with no image is listed in result instead."""
    text = read_text(file)
    for placeholder, image in placed.items():
        quoted = re.compile(rf"(['\"`]){re.escape(placeholder)}\1")
        if not quoted.search(text):
            continue
        if image is None:
            result.by_hand.append(f"{file}: {placeholder}")
            continue
        text, n = quoted.subn(lambda m, image=image: m[1] + image + m[1], text)
        result.in_generators += n
    return text


def place(story, dry=False):
    """Switches the placeholders of a story for their images, in its pages and in the generators of .plans/, and
    writes the files that change unless dry. Raises Unplaceable, and YamlError for an images file that is no
    YAML."""
    folder = story_dir(story)
    if not folder:
        raise Unplaceable(f"no story folder is named {story}")
    folder = str(folder)
    lists = os.path.join(folder, ".plan", "images")
    placed = placements(lists)
    result = Placed(lists)
    ids = image_ids(folder)
    for file in files(folder):
        before = read_text(file)
        after = place_in_pages(file, placed, ids, result)
        if after != before and not dry:
            write_text(file, after)
    gens = os.path.join(folder, ".plans")
    for name in sorted(n for n, _ in entries(gens) if GENERATOR.search(n)):
        file = os.path.join(gens, name)
        before = read_text(file)
        after = place_in_generator(file, placed, result)
        if after != before and not dry:
            write_text(file, after)
    return result


def report(result, dry):
    """The lines the script prints for what place() did."""
    lines = [f"{result.switched} placeholders {'to switch' if dry else 'switched'} for their images, "
             f"{result.removed} with no image {'to take out' if dry else 'taken out'}, {result.in_generators} "
             f"{'to switch' if dry else 'switched'} in the generators of .plans/."]
    if result.by_hand:
        lines.append(f"{len(result.by_hand)} placeholders with no image that a generator still names, to take out "
                     "by hand:\n" + "\n".join(result.by_hand))
    if result.waiting:
        lines.append(f"{len(result.waiting)} placeholders that no file of {result.lists} names:\n"
                     + "\n".join(result.waiting))
    return lines


def main(argv):
    """The command: the script's arguments, output and exit status."""
    dry = "--dry-run" in argv
    story = next((a for a in argv if not a.startswith("--")), None)
    if not story:
        say("err", USAGE)
        return 2
    try:
        result = place(story, dry)
    except Unplaceable as e:
        say("err", str(e))
        return 2
    except YamlError as e:      # an images file that is no YAML
        say("err", e.line)
        return 1
    for line in report(result, dry):
        say("out", line)
    return 1 if result.by_hand or result.waiting else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
