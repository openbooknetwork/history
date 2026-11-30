"""Every image a story shows as a thumbnail in page order, labelled with its page id, so that two images that look
alike on nearby pages stand out. Ported from scripts/contact-sheet.mjs; run from the repository root:

    python -m story.images.contact_sheet <story id>

It reads each page's text, marker and battle card images. A marker is the page's own, in its markers.yaml, or a
shared one the page switches on by id. It writes .cache/<story id>-images-<n>.png, 40 thumbnails a sheet, then
prints each image the story shows in more than one place, a place being a page or a battle's card.

The script draws with sharp, the port with Pillow: what is printed is the script's byte for byte, the sheets have
the script's size, tiles and labels, and their pixels differ a little, by the resampling and the font.
`contact_sheet()` returns the lines and the sheets' layout; it raises Crash where node throws.

The thumbnail and label helpers here serve the candidate sheets of story/images/fetch_candidates.py too."""

import io
import os
import re
import sys

from PIL import Image, ImageCms, ImageDraw, ImageFont

from story.validators.common import story_dir
from story.validators.js_like import (UNDEFINED, YamlError, entries, js_get, js_iter, js_join, js_string, js_trim,
                                      js_truthy, load_yaml, locale_key, nullish, read_text)
from story.validators.plan_js import js_object, key, say

USAGE = "usage: node scripts/contact-sheet.mjs <story id>, from the repo root"
W, H, LABEL, COLS, PER = 180, 150, 20, 8, 40
BACKGROUND = (0xF4, 0xF2, 0xEC)
# the names a plain JavaScript object answers for without holding them, on which places[id].add throws
PROTOTYPE = {"constructor", "__defineGetter__", "__defineSetter__", "hasOwnProperty", "__lookupGetter__",
             "__lookupSetter__", "isPrototypeOf", "propertyIsEnumerable", "toString", "valueOf", "__proto__",
             "toLocaleString"}
# the start of a line, as ^ with the m flag finds it in JavaScript: after \n, \r, U+2028 or U+2029
JS_LINE_START = r"(?:(?<=[\n\r  ])|\A)"
JS_SPACE = "[\t\n\v\f\r    -     　﻿]"
IMAGE_LINE = re.compile(rf"{JS_LINE_START}@image{JS_SPACE}+((?:(?!{JS_SPACE}).)+)", re.S)
# the five entities of XML and character references, which an SVG's text may hold; any other & breaks it
ENTITY = re.compile(r"&(?:(amp|lt|gt|quot|apos)|#([0-9]+)|#x([0-9a-fA-F]+));")
NAMED = {"amp": "&", "lt": "<", "gt": ">", "quot": '"', "apos": "'"}
SRGB = ImageCms.createProfile("sRGB")


class Crash(Exception):
    """Where node throws: the line of its stack trace that names the error, which the command prints."""


def path_arg(value):
    """A value path.join takes, or node's TypeError for one that is no string."""
    if isinstance(value, str):
        return value
    if value is UNDEFINED or value is None:
        got = js_string(value)
    elif isinstance(value, bool):
        got = f"type boolean ({js_string(value)})"
    elif isinstance(value, (int, float)):
        got = f"type number ({js_string(value)})"
    else:
        got = f"an instance of {'Array' if isinstance(value, list) else 'Object'}"
    raise Crash(f'TypeError [ERR_INVALID_ARG_TYPE]: The "path" argument must be of type string. Received {got}')


def load_file(file):
    """yaml.load of a file as the script reads it, with node's error line where js-yaml throws."""
    try:
        return load_yaml(read_text(file))
    except YamlError as e:
        raise Crash(e.line) from None


def spread(value):
    """The own fields {...value} copies: a mapping's, a list's or a string's by index, none of anything else."""
    if isinstance(value, dict):
        return dict(value)
    if isinstance(value, (list, str)):
        return {str(i): v for i, v in enumerate(value)}
    return {}


def thumbnail(file, width, height):
    """sharp(file).resize(width, height, {fit: 'inside'}): the picture in sRGB, scaled to fit the box, up or down,
    with its transparency kept; None for a file Pillow cannot read, where sharp throws."""
    try:
        with Image.open(file) as image:
            # sharp has libjpeg read a JPEG at a fraction of its size; Pillow's draft does that too, and comes out
            # further from sharp's pixels than a resampling of the whole picture does
            size = thumbnail_size(image.width, image.height, width, height, image.format == "JPEG")
            image.load()
            alpha = image.mode in ("RGBA", "LA", "PA", "RGBa", "La") or "transparency" in image.info
            profile = image.info.get("icc_profile")
            image = image.convert("RGBA" if alpha else "RGB")
    except Exception:  # any file that is no picture Pillow reads: sharp's throw, which the script catches
        return None
    if profile:
        # sharp turns a picture with a colour profile into sRGB; without the profile's colours a photo in Adobe
        # RGB or Display P3 comes out paler or darker
        try:
            image = ImageCms.profileToProfile(image, ImageCms.ImageCmsProfile(io.BytesIO(profile)), SRGB,
                                              outputMode=image.mode)
        except (ImageCms.PyCMSError, OSError, ValueError):
            pass  # a profile LittleCMS does not read: the colours as they are
    return image.resize(size, Image.LANCZOS)


def thumbnail_size(w, h, width, height, jpeg):
    """The size sharp gives a picture fitted inside a box. It has libjpeg read a JPEG at a half, a quarter or an
    eighth of its size where it shrinks by at least that much, libjpeg's sizes rounded down, and rounds the side
    that does not fill the box to the nearest pixel."""
    shrink = max(w / width, h / height)
    if jpeg:
        load = 8 if shrink >= 8 else 4 if shrink >= 4 else 2 if shrink >= 2 else 1
        # sharp steps down where the shrink is that whole number, for libjpeg's rounding
        load = load // 2 if load > 1 and int(shrink) == load else load
        w, h = w // load, h // load
        shrink = max(w / width, h / height)
    return max(1, int(w / shrink + 0.5)), max(1, int(h / shrink + 0.5))


def svg_text(text):
    """The text an SVG <text> element shows for markup text: its entities read, its white space collapsed as SVG
    does. None where the markup is no XML, on which sharp throws."""
    if "<" in text or "&" in ENTITY.sub("", text):
        return None

    def read(m):
        """One entity or character reference."""
        return NAMED[m[1]] if m[1] else chr(int(m[2]) if m[2] else int(m[3], 16))
    shown = ENTITY.sub(read, text).replace("\n", "").replace("\r", "").replace("\t", " ")
    return re.sub(" +", " ", shown).strip(" ")


def font(size):
    """Pillow's own sans-serif face at a size, standing in for the SVG's sans-serif."""
    return ImageFont.load_default(size)


def draw_label(sheet, left, top, width, text, fill, baseline, box=(0, 0, 0, 0)):
    """A label of a tile's width at a place of a sheet: the script's SVG text at x 4 on its baseline, on a box of
    colour where the script draws one. Raises Crash where sharp would throw on the label's markup."""
    shown = svg_text(text)
    if shown is None:
        raise Crash(f"Error: Input buffer has corrupt header: the label {text!r} is no SVG text")
    # a layer of the label's own size, which clips its text as the SVG's width does
    layer = Image.new("RGBA", (width, LABEL), box)
    ImageDraw.Draw(layer).text((4, baseline), shown, fill=fill, font=font(12), anchor="ls")
    sheet.paste(layer, (left, top), layer)


def new_sheet(cols, rows, width, height):
    """sharp({create: ...}): a sheet of the background colour for rows of tiles."""
    return Image.new("RGB", (cols * width, rows * height), BACKGROUND)


def paste_thumb(sheet, thumb, left, top):
    """A thumbnail composited on the sheet at a place, over the background where it is transparent."""
    sheet.paste(thumb, (left, top), thumb if thumb.mode == "RGBA" else None)


def collect(folder, files):
    """Each image folder's original by its id, below a folder and in its group folders."""
    if not os.path.exists(folder):
        return
    for name, is_dir in entries(folder):
        if not is_dir:
            continue
        full, meta = js_join(folder, name), js_join(folder, name, "image.yaml")
        if os.path.exists(meta):
            files[name] = js_join(full, path_arg(js_get(load_file(meta), "file")))
        else:
            collect(full, files)


class _Story:
    """What a walk of a story's pages gathers: the tiles in page order and each image's places."""

    def __init__(self, story, files):
        self.story, self.files = story, files
        self.tiles, self.places = [], {}
        self.markers = {**spread(self.load("content/shared/markers.yaml")),
                        **spread(self.load(js_join(story, "shared/markers.yaml")))}

    @staticmethod
    def read(file):
        """A file's text, '' where it is missing."""
        return read_text(file) if os.path.exists(file) else ""

    def load(self, file):
        """A YAML file's value, null where it is missing or blank."""
        text = self.read(file)
        if not js_trim(text):
            return None
        try:
            return load_yaml(text)
        except YamlError as e:
            raise Crash(e.line) from None

    def battle_dir(self, battle):
        """The folder of a battle with its battle.yaml, the story's before the shared one."""
        for folder in (js_join(self.story, "shared/battles", battle), js_join("content/shared/battles", battle)):
            if os.path.exists(js_join(folder, "battle.yaml")):
                return folder
        return None

    def walk(self, folder):
        """Every page below a folder, its subfolders in localeCompare order."""
        for name, is_dir in sorted(entries(folder), key=lambda e: locale_key(e[0])):
            if not is_dir:
                continue
            full = js_join(folder, name)
            page_file = js_join(full, "page.yaml")
            if not os.path.exists(page_file):
                self.walk(full)
                continue
            self.page(full, re.sub(r"^[0-9]+-", "", name), self.load(page_file))

    def page(self, full, page_id, page):
        """The images a page shows, each once, as tiles."""
        page = {} if nullish(page) else page
        ids = []

        def show(image, place):
            """An image the page shows, at a place."""
            ids.append(image)
            k = js_string(image)
            if k in PROTOTYPE:
                raise Crash("TypeError: places[id].add is not a function")
            self.places.setdefault(k, {})[place] = True
        for m in IMAGE_LINE.finditer(self.read(js_join(full, "text/en.md"))):
            show(m[1], f"page {page_id}")
        on = js_get(page, "markers")
        on = [] if nullish(on) else on
        if not isinstance(on, list):
            raise Crash("TypeError: (page.markers ?? []).map is not a function or its return value is not iterable")
        own = self.load(js_join(full, "markers.yaml"))
        markers = list(spread({} if nullish(own) else own).values())
        markers += [self.markers.get(js_string(i), UNDEFINED) for i in on]
        for m in markers:
            if js_truthy(js_get(m, "image")):
                show(m["image"], f"page {page_id}")
        battle = js_get(page, "battle")
        folder = isinstance(battle, str) and self.battle_dir(battle)
        if folder:
            images = js_get(self.load(js_join(folder, "battle.yaml")), "images")
            images = [] if nullish(images) else images
            if not isinstance(images, (list, str)):
                kind = "object" if isinstance(images, dict) else \
                    f"{'boolean' if isinstance(images, bool) else 'number'} {js_string(images)}"
                raise Crash(f"TypeError: {kind} is not iterable (cannot read property Symbol(Symbol.iterator))")
            for image in js_iter(images):
                show(image, f"card of {battle}")
        seen = set()
        for image in ids:
            if key(image) not in seen:
                seen.add(key(image))
                self.tiles.append({"page": page_id, "id": image})


def contact_sheet(story_id):
    """The sheets of a story's images and what the script prints: {lines, sheets}, each sheet {file, tiles} with
    each tile's page, id, label and whether it has a picture. Writes the sheets into .cache/. None where the story
    is not found. A Crash carries the lines printed before it."""
    story = story_dir(story_id) if story_id else None
    if not story:
        return None
    story = str(story)
    files = {}
    collect(js_join(story, "shared/images"), files)
    collect("content/shared/images", files)
    walked = _Story(story, files)
    pages = js_join(story, "pages")
    if not os.path.isdir(pages):
        raise Crash(f"Error: ENOENT: no such file or directory, scandir '{pages}'")
    walked.walk(pages)
    tiles, lines, sheets, missing = walked.tiles, [], [], {}
    os.makedirs(".cache", exist_ok=True)
    try:
        for s in range((len(tiles) + PER - 1) // PER):
            part = tiles[s * PER:(s + 1) * PER]
            sheet = new_sheet(COLS, (len(part) + COLS - 1) // COLS, W, H + LABEL)
            layout = []
            for i, t in enumerate(part):
                left, top = (i % COLS) * W, (i // COLS) * (H + LABEL)
                # an original in the asset store alone has its image.yaml and no file; a placeholder has no folder
                k = js_string(t["id"])
                listed, file = k in files, files.get(k)
                thumb = thumbnail(file, W - 8, H - 8) if file and os.path.exists(file) else None
                if thumb:
                    paste_thumb(sheet, thumb, left + 4, top + 4)
                else:
                    missing[key(t["id"])] = True
                text = t["page"] if thumb else f"{t['page']}: {'no original here' if listed else 'placeholder'}"
                draw_label(sheet, left, top + H, W, text, (0x22, 0x22, 0x22), 14)
                layout.append({"page": t["page"], "id": t["id"], "label": text, "picture": thumb is not None})
            out = f".cache/{story_id}-images-{s + 1}.png"
            sheet.save(out)
            sheets.append({"file": out, "tiles": layout})
            lines.append(f"{out}: {len(part)} images, {part[0]['page']} to {part[-1]['page']}")
    except Crash as e:
        e.lines = lines
        raise
    if missing:
        lines.append(f"{len(missing)} images have no picture on this machine, an original that is in the store alone "
                     "or a placeholder: their tiles are labels.")
    for image, at in js_object(walked.places.items()).items():
        if len(at) > 1:
            lines.append(f"{image} shows {len(at)} times: {', '.join(at)}")
    return {"lines": lines, "sheets": sheets}


def main(argv):
    """The command line: the script's output, status 2 for no story, 1 where node throws."""
    story_id = argv[0] if argv else ""
    try:
        result = contact_sheet(story_id)
    except Crash as e:
        for line in getattr(e, "lines", []):
            say("out", line)
        say("err", str(e))
        return 1
    if result is None:
        say("err", USAGE)
        return 2
    for line in result["lines"]:
        say("out", line)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
