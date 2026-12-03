"""What a script wrote and a later edit left wrong: an image placeholder that still stands in a story, and a generated
file that is not what its generator writes. Ported from scripts/generated-check.mjs, now retired; run
from the repository root:

    python -m story.validators.generated_check <story> [--no-run]

A placeholder of .plan/images/*.yaml that took an image is reported on each line of pages/, shared/ or .plans/
where it stands as a word of its own, unless shared/images.yaml gives the name the same image. Then, unless
--no-run, each page generator .plans/pages<number>.*js is run with node, as the generators are JavaScript, and every
YAML and GeoJSON file under pages/ and shared/ it adds,
changes or removes is reported and put back as it was.

`check()` returns the problems, one line each; it raises Missing where the script stops with status 2. The command
ends with 1 where there is a problem."""

import os
import re
import subprocess
import sys

from ..yamlread import YamlError, load, read as read_text
from .common import say, story_dir
from .images_place import as_text

USAGE = "usage: python -m story.validators.generated_check <story> [--no-run], from the repo root"
TEXT = re.compile(r"\.(md|ya?ml|[cm]?js)\Z")
DATA = re.compile(r"\.(ya?ml|geojson)\Z")
PAGE_GENERATOR = re.compile(r"pages[0-9]{3}\.[cm]?js\Z")


class Missing(Exception):
    """No story folder has the name: the script prints the message to stderr and ends with status 2."""


class NotIterable(Exception):
    """An images file that holds a mapping, a number or a boolean in place of a list."""


def entries(folder):
    """The (name, is a folder) of each entry of a folder, by name; [] for a folder that is not there."""
    if not os.path.isdir(folder):
        return []
    with os.scandir(folder) as it:
        return sorted((e.name, e.is_dir(follow_symlinks=False)) for e in it)


def taken(lists):
    """Each placeholder of the images files in lists that took an image, and the image's id, by file name.
    Raises YamlError for a file that is no YAML, and NotIterable for one that holds no list."""
    found = {}
    for name, _ in entries(lists):
        if not name.endswith(".yaml"):
            continue
        file = os.path.join(lists, name)
        doc = load(read_text(file))
        if doc is None or isinstance(doc, str):
            continue
        if not isinstance(doc, list):
            raise NotIterable(f"{file} holds no list")
        for e in doc:
            if not isinstance(e, dict):
                continue
            placeholder, image = e.get("placeholder"), e.get("image")
            if placeholder and image and image != "none":
                found[as_text(placeholder)] = as_text(image)
    return found


def files(folder, test, found=None):
    """The files under folder whose name test takes, by name, past every folder named images."""
    found = [] if found is None else found
    for name, is_dir in entries(folder):
        full = os.path.join(folder, name)
        if is_dir:
            if name != "images":
                files(full, test, found)
        elif test.search(name):
            found.append(full)
    return found


def standing(folder, placeholders):
    """A line for each line of pages/, shared/ and .plans/ where a placeholder that took an image still stands."""
    problems = []
    words = [(p, image, re.compile(rf"(?:^|[^A-Za-z0-9_-]){re.escape(p)}(?![A-Za-z0-9_-])"))
             for p, image in placeholders.items()]
    for file in [f for part in ("pages", "shared", ".plans") for f in files(os.path.join(folder, part), TEXT)]:
        lines = read_text(file).split("\n")
        for placeholder, image, word in words:
            # the placeholder as a word of its own: not the start of its image's id, and not a part of a longer name
            problems += [f"{file}:{i + 1}: the placeholder {placeholder} still stands, and its image is {image}"
                         for i, line in enumerate(lines) if word.search(line)]
    return problems


def snapshot(folder, parts=("pages", "shared")):
    """The bytes of every YAML and GeoJSON file under pages/ and shared/, or under the given parts, by path."""
    found = {}
    for file in [f for part in parts for f in files(os.path.join(folder, part), DATA)]:
        with open(file, "rb") as f:
            found[file] = f.read()
    return found


def regenerated(folder, names=None, cwd=None, parts=("pages", "shared")):
    """A line for each file a page generator of .plans/ adds, changes or removes, and for a generator that fails.
    Each generator is run with node from the repository root, and every file is put back as it was. `names` takes
    those generators alone, run from `cwd`, and `parts` the folders compared."""
    problems = []
    gens = os.path.join(folder, ".plans")
    for name in sorted(n for n, _ in entries(gens) if PAGE_GENERATOR.match(n) and (names is None or n in names)):
        before = snapshot(folder, parts)
        run = subprocess.run(["node", os.path.join(gens, name)], stdin=subprocess.DEVNULL, capture_output=True,
                             cwd=cwd)
        after = snapshot(folder, parts)
        if run.returncode != 0:
            first = run.stderr.decode("utf-8", "replace").strip().split("\n")[0]
            problems.append(f"{os.path.join(gens, name)}: the generator fails: {first}")
        for file in after:
            if file not in before:
                problems.append(f"{file}: {name} writes this file, and it was not there")
                os.remove(file)
        for file, held in before.items():
            now = after.get(file)
            if now == held:
                continue
            gone = "" if now is not None else ", which removes it"
            problems.append(f"{file}: differs from what {name} writes{gone}")
            os.makedirs(os.path.dirname(file), exist_ok=True)
            with open(file, "wb") as f:     # put back as it was
                f.write(held)
    return problems


def check(story, run=True):
    """The problems of a story: placeholders left standing and, where run, generated files that differ from what
    their generator writes. Raises Missing, and YamlError and NotIterable as taken() does."""
    folder = story_dir(story)
    if not folder:
        raise Missing(f"no story folder is named {story}")
    folder = str(folder)
    placeholders = taken(os.path.join(folder, ".plan", "images"))
    # a story with an image index, shared/images.yaml, keeps its names: kitap gives each the image the index names
    index = os.path.join(folder, "shared", "images.yaml")
    indexed = load(read_text(index)) if os.path.exists(index) else None
    for name, image in (indexed.items() if isinstance(indexed, dict) else []):
        if placeholders.get(name) == as_text(image):
            del placeholders[name]
    problems = standing(folder, placeholders)
    return problems + regenerated(folder) if run else problems


def main(argv):
    """The command: the script's arguments, output and exit status."""
    run = "--no-run" not in argv
    story = next((a for a in argv if not a.startswith("--")), None)
    if not story:
        say("err", USAGE)
        return 2
    try:
        problems = check(story, run)
    except Missing as e:
        say("err", str(e))
        return 2
    except YamlError as e:      # an images file that is no YAML
        say("err", e.line)
        return 1
    except NotIterable as e:    # an images file that holds no list
        say("err", f"TypeError: {e}")
        return 1
    if not problems:
        tail = ", and every page generator writes what is on disk" if run else ""
        say("out", f"ok: no placeholder is left unplaced in {story}{tail}")
        return 0
    say("out", "\n".join(problems))
    return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
