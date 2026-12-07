"""The images of one section as its image finder lists them, `.plan/images/<number>.yaml`: for each placeholder of
the section, the id of the image folder that takes it, or `none`.

    - placeholder: jargeau-assault
      image: jargeau-assault-5aff80
    - placeholder: meung-bridge
      image: none
    - placeholder: syrmus-coin          # offered: no placeholder asked for it
      image: syrmus-coin-77b0e2
      shows: a coin of the Triballi, for the page the-danube

A placeholder is the name of an image in the plan's `text.yaml`, which the writer puts as `@image <name>` in a
text, the cartographer as `image: <name>` on a marker, and the card in its `images`."""

import re

import json

from .disk import CONTENT, load as mapping, read_json_yaml
# The image lists and image.yaml files are only read: the index, the lacks and the digests are built anew from
# them, so the memo's own data is handed out with copy=False.
from .maps import SectionMaps
from .reviews import digest

PARTS = ("caption", "credit", "file")


def load(file):
    """A file as it parses, or None where it is missing or does not."""
    data, problem = read_json_yaml(file, copy=False) if file.is_file() else (None, None)
    return None if problem else data


def image_folders(story):
    """Each image folder of the story and of the book, by its id."""
    roots = [story / "shared" / "images", CONTENT / "shared" / "images"]
    return {f.parent.name: f.parent for root in roots if root.is_dir() for f in root.rglob("image.yaml")}


def cover_lack(story):
    """What the story's cover lacks, as one line, or None: `cover` in `story.yaml` names the image of the story's
    card on the main page and of its link preview, and is the id of an image folder of the story or of the book."""
    named = mapping(story / "story.yaml").get("cover")
    if not named:
        return "story.yaml names no cover"
    return None if str(named) in image_folders(story) else f"the cover of story.yaml, {named}, is no image folder"


def cover_choices(story):
    """The ids a cover is chosen among: the story's own image folders, and those of the book its index names."""
    folders = image_folders(story)
    own = story / "shared" / "images"
    return sorted(id for id, folder in folders.items() if folder.is_relative_to(own) or id in index(story).values())


def index_file(story):
    """The story's image index, which kitap resolves a name through: `shared/images.yaml`."""
    return story / "shared" / "images.yaml"


def index(story):
    """The story's image index as it parses: each name and the id of its image folder, or `none`."""
    data = load(index_file(story))
    return {str(name): str(image) for name, image in data.items()} if isinstance(data, dict) else {}


def index_text(story, page_lists):
    """The image index the sections' lists give, as its file is written: each placeholder that took an image or
    `none`, and is no image folder's id, every name quoted."""
    held, entries = image_folders(story), {}
    for pages in page_lists.lists:
        for entry in load(SectionImages(story, pages).file) or []:
            name = str(entry.get("placeholder") or "") if isinstance(entry, dict) else ""
            image = str(entry.get("image") or "") if name else ""
            if name and image and name not in held:
                entries[name] = image
    head = "# The image of each name the texts, markers and cards hold. Written from .plan/images/; change it there.\n"
    return head + "".join(f"{json.dumps(name)}: {json.dumps(image)}\n" for name, image in sorted(entries.items()))


class SectionImages:
    """The images of one section. It holds no state: every answer is read from the story's folder."""

    def __init__(self, story, page_list):
        self.story, self.list = story, page_list
        self.maps = SectionMaps(story, page_list)
        self.file = story / ".plan" / "images" / f"{page_list.number}.yaml"

    @property
    def name(self):
        """The list's file as a message names it, from the story's folder."""
        return str(self.file.relative_to(self.story))

    def fingerprint(self):
        """The fingerprint of the finder's work: the list and each image folder it names."""
        data = load(self.file)
        held = image_folders(self.story)
        named = [str(e.get("image")) for e in data if isinstance(e, dict)] if isinstance(data, list) else []
        return digest(paths=[self.file, *(held[n] for n in dict.fromkeys(named) if n in held)])

    def placeholders(self):
        """The names of the images the section's plan asks for, and of every placeholder its texts, markers and cards
        hold that is no image folder's id."""
        plan = load(self.list.folder / "text.yaml")
        pages = plan.get("pages") if isinstance(plan, dict) and isinstance(plan.get("pages"), dict) else {}
        names = [i.get("name") for page in pages.values() if isinstance(page, dict)
                 for i in page.get("images") or [] if isinstance(i, dict) and i.get("name")]
        found = self.found()
        return list(dict.fromkeys(names + self.standing(found)))

    def found(self):
        """Every image name the section's texts, markers and cards hold, placeholder or image id."""
        found = []
        for folder in sorted(self.maps.folder.glob("*/")) if self.maps.folder.is_dir() else []:
            for text in sorted((folder / "text").glob("*.md")):
                found += re.findall(r"^\s*@image\s+([\w-]+)", text.read_text(), re.M)
            markers = load(folder / "markers.yaml")
            markers = markers.values() if isinstance(markers, dict) else []
            found += [m.get("image") for m in markers if isinstance(m, dict) and m.get("image")]
        for battle in load(self.list.folder / "battles.yaml") or []:
            card = load(self.story / "shared" / "battles" / str((battle or {}).get("id")) / "battle.yaml")
            images = card.get("images") if isinstance(card, dict) else None
            found += [i for i in images or [] if isinstance(i, str)]
        return found

    def standing(self, found=None):
        """The placeholders that still stand in the section's texts, markers and cards: each name there that is no
        image folder's id and has no entry in the story's image index. Nothing once the images are placed."""
        if found is None:
            found = self.found()
        held, named = image_folders(self.story), index(self.story)
        return list(dict.fromkeys(name for name in found if name not in held and name not in named))

    def lacks(self):
        """What the section's list of images lacks, a line each: nothing where every placeholder has its image or
        `none`, and each image folder its caption, credit and file."""
        if not self.file.is_file():
            return [f"{self.name} is not written"]
        data, problem = read_json_yaml(self.file, copy=False)
        if problem or not isinstance(data, list):
            return [f"{self.name} as a list{f', not: {problem}' if problem else ''}"]
        entries = {str(e.get("placeholder")): e for e in data if isinstance(e, dict) and e.get("placeholder")}
        held = image_folders(self.story)
        lacks = [f"an entry for the placeholder `{name}`" for name in self.placeholders() if name not in entries]
        # images-place takes each placeholder from one list: a name two sections list is one image's, or two names
        others = [f for f in self.file.parent.glob("*.yaml") if f != self.file]
        listed = {str(e.get("placeholder")) for f in others for e in load(f) or [] if isinstance(e, dict)}
        twice = [name for name in entries if name in listed]
        lacks += [f"the placeholder `{name}`: a name no other section's list names" for name in twice]
        for name, entry in entries.items():
            image = str(entry.get("image") or "")
            if image == "none":
                continue
            folder = held.get(image)
            if folder is None:
                lacks.append(f"the placeholder `{name}`: an image folder of its id, or `none`, not `{image}`")
                continue
            meta, _ = read_json_yaml(folder / "image.yaml", copy=False)
            meta = meta if isinstance(meta, dict) else {}
            lacks += [f"the image `{image}`: its `{part}` in image.yaml" for part in PARTS if not meta.get(part)]
            if meta.get("file") and not (folder / str(meta["file"])).is_file():
                lacks.append(f"the image `{image}`: its file `{meta['file']}`")
        return lacks


def standing(story, page_lists):
    """The placeholders that still stand in the story, by section: empty once every image is placed."""
    return {pages.number: left for pages in page_lists.lists if (left := SectionImages(story, pages).standing())}
