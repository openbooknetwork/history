"""Every image a story shows as a thumbnail in page order, labelled with its page id, so that two images that look
alike on nearby pages stand out. Ported from scripts/contact-sheet.mjs; run from the repository root:

    python -m story.images.contact_sheet <story id>

It reads each page's text, marker and battle card images, a placeholder through the story's image index or, where
the index does not hold it yet, the image finder's list in .plan/images/. A marker is the page's own, in its
markers.yaml, or a shared one the page switches on by id. It writes .cache/<story id>-images-<n>.png, 40
thumbnails a sheet, then prints each image the story shows in more than one place, a place being a page or a
battle's card.

The script draws with sharp, the port with Pillow: what is printed is the script's byte for byte, the sheets have
the script's size, tiles and labels, and their pixels differ a little, by the resampling and the font.
`contact_sheet()` returns the lines and the sheets' layout; it raises Crash for a file that is no YAML or a value
of the wrong kind.

The thumbnail and label helpers here serve the candidate sheets of story/images/fetch_candidates.py too."""

import io
import os
import re
import sys

from PIL import Image, ImageCms, ImageDraw, ImageFont

from story import yamlread
from story.validators.common import say, story_dir

USAGE = "usage: uv run python -m story.images.contact_sheet <story id>, from the repo root"
W, H, LABEL, COLS, PER = 180, 150, 20, 8, 40
BACKGROUND = (0xF4, 0xF2, 0xEC)
IMAGE_LINE = re.compile(r"(?:^|(?<=\r))@image\s+(\S+)", re.M)
# the five entities of XML and character references, which an SVG's text may hold; any other & breaks it
ENTITY = re.compile(r"&(?:(amp|lt|gt|quot|apos)|#([0-9]+)|#x([0-9a-fA-F]+));")
NAMED = {"amp": "&", "lt": "<", "gt": ">", "quot": '"', "apos": "'"}
SRGB = ImageCms.createProfile("sRGB")


class Crash(Exception):
    """A story the sheets cannot be made of: a file that is no YAML, or a value of the wrong kind."""


def load_file(file):
    """A YAML file's data. Raises Crash for one that is no YAML."""
    try:
        return yamlread.load(yamlread.read(file))
    except yamlread.YamlError as e:
        raise Crash(f"{file}: {e.line}") from None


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
    if not os.path.isdir(folder):
        return
    for name in sorted(os.listdir(folder)):
        full = os.path.join(folder, name)
        if not os.path.isdir(full) or os.path.islink(full):
            continue
        meta = os.path.join(full, "image.yaml")
        if os.path.exists(meta):
            data = load_file(meta)
            file = data.get("file") if isinstance(data, dict) else None
            if not isinstance(file, str):
                raise Crash(f"{meta}: its `file` is no text")
            files[name] = os.path.join(full, file)
        else:
            collect(full, files)


class _Story:
    """What a walk of a story's pages gathers: the tiles in page order and each image's places."""

    def __init__(self, story, files):
        self.story, self.files = story, files
        self.tiles, self.places = [], {}
        self.markers = {**spread(self.load("content/shared/markers.yaml")),
                        **spread(self.load(os.path.join(story, "shared/markers.yaml")))}
        # the image each name of a text, a marker or a card took, as the story's image index gives it
        self.index = {**self.listed(), **spread(self.load(os.path.join(story, "shared/images.yaml")))}

    def listed(self):
        """The image each placeholder took in the image finders' lists, .plan/images/<number>.yaml, which give the
        index only once every image check has passed: a list that is no YAML is passed over."""
        found, plan = {}, os.path.join(self.story, ".plan/images")
        for name in sorted(os.listdir(plan)) if os.path.isdir(plan) else []:
            try:
                entries = self.load(os.path.join(plan, name)) if name.endswith(".yaml") else None
            except Crash:
                continue
            for e in entries if isinstance(entries, list) else []:
                if isinstance(e, dict) and e.get("placeholder") and e.get("image") \
                        and str(e["placeholder"]) not in self.files:
                    found[str(e["placeholder"])] = str(e["image"])
        return found

    @staticmethod
    def read(file):
        """A file's text, '' where it is missing."""
        return yamlread.read(file) if os.path.exists(file) else ""

    def load(self, file):
        """A YAML file's value, None where it is missing or blank. Raises Crash for one that is no YAML."""
        text = self.read(file)
        if not text.strip():
            return None
        try:
            return yamlread.load(text)
        except yamlread.YamlError as e:
            raise Crash(f"{file}: {e.line}") from None

    def battle_dir(self, battle):
        """The folder of a battle with its battle.yaml, the story's before the shared one."""
        for folder in (os.path.join(self.story, "shared/battles", battle),
                       os.path.join("content/shared/battles", battle)):
            if os.path.exists(os.path.join(folder, "battle.yaml")):
                return folder
        return None

    def walk(self, folder):
        """Every page below a folder, its subfolders in the order of their names."""
        for name in sorted(os.listdir(folder), key=str.casefold):
            full = os.path.join(folder, name)
            if not os.path.isdir(full) or os.path.islink(full):
                continue
            page_file = os.path.join(full, "page.yaml")
            if not os.path.exists(page_file):
                self.walk(full)
                continue
            self.page(full, re.sub(r"^[0-9]+-", "", name), self.load(page_file))

    def page(self, full, page_id, page):
        """The images a page shows, each once, as tiles."""
        page = page if isinstance(page, dict) else {}
        ids = []

        def show(image, place):
            """An image the page shows, at a place: the image of the index where the place holds a name of it.
            A name the index gives `none` has no image, and the page shows nothing there."""
            image = self.index.get(str(image), image)
            if image == "none":
                return
            ids.append(image)
            self.places.setdefault(str(image), {})[place] = True
        for m in IMAGE_LINE.finditer(self.read(os.path.join(full, "text/en.md"))):
            show(m[1], f"page {page_id}")
        on = page.get("markers") or []
        if not isinstance(on, list):
            raise Crash(f"{full}/page.yaml: its `markers` is no list")
        own = self.load(os.path.join(full, "markers.yaml"))
        markers = list(spread(own).values())
        markers += [self.markers.get(str(i)) for i in on]
        for m in markers:
            if isinstance(m, dict) and m.get("image"):
                show(m["image"], f"page {page_id}")
        battle = page.get("battle")
        folder = isinstance(battle, str) and self.battle_dir(battle)
        if folder:
            card = self.load(os.path.join(folder, "battle.yaml"))
            images = (card.get("images") if isinstance(card, dict) else None) or []
            if not isinstance(images, list):
                raise Crash(f"{folder}/battle.yaml: its `images` is no list")
            for image in images:
                show(image, f"card of {battle}")
        seen = []
        for image in ids:
            if image not in seen:   # 123 and "123" are two images, as they are two values
                seen.append(image)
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
    collect(os.path.join(story, "shared/images"), files)
    collect("content/shared/images", files)
    walked = _Story(story, files)
    pages = os.path.join(story, "pages")
    if not os.path.isdir(pages):
        raise Crash(f"{pages}: no such folder")
    walked.walk(pages)
    tiles, lines, sheets, missing = walked.tiles, [], [], []
    os.makedirs(".cache", exist_ok=True)
    try:
        for s in range((len(tiles) + PER - 1) // PER):
            part = tiles[s * PER:(s + 1) * PER]
            sheet = new_sheet(COLS, (len(part) + COLS - 1) // COLS, W, H + LABEL)
            layout = []
            for i, t in enumerate(part):
                left, top = (i % COLS) * W, (i // COLS) * (H + LABEL)
                # an original in the asset store alone has its image.yaml and no file; a placeholder has no folder
                k = str(t["id"])
                listed, file = k in files, files.get(k)
                thumb = thumbnail(file, W - 8, H - 8) if file and os.path.exists(file) else None
                if thumb:
                    paste_thumb(sheet, thumb, left + 4, top + 4)
                else:
                    missing += [t["id"]] if t["id"] not in missing else []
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
    for image, at in walked.places.items():
        if len(at) > 1:
            lines.append(f"{image} shows {len(at)} times: {', '.join(at)}")
    return {"lines": lines, "sheets": sheets}


def main(argv):
    """The command line: the lines, status 2 for no story, 1 for a story whose files cannot be read."""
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
