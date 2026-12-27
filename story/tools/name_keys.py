"""Lists the name keys of a story that no catalogue lists: its marker labels and its battles' commanders.

Run from the repo root:
    uv run python -m story.tools.name_keys <story> [<lang>]
Try: uv run python -m story.tools.name_keys napoleonic-wars ja

harita writes a marker's label (`markers.<id>.label`) and a battle's commander (`battle.sides.<i>.commanders.<j>`,
or `battle.sides.<i>.forces.<k>.commanders.<j>` for one force of a side) into a catalogue only once the key holds a
value, and shows the English until then. So a translator who fills what the catalogue lists leaves every label on the
map and every commander of a battle card in English, which a reader of Arabic or Japanese cannot read. This prints
each such key as a line of three fields with a tab between them: the catalogue file the key belongs in, the key, and
its English text. With a language it prints only the keys that language's catalogue does not hold yet, and ends with
status 1 where one is left.

A name with the same form in the language as in English needs no key. Write a key at the end of its file as
`key: "value"`, and the next `harita i18n <lang>` moves it under its heading."""

import glob
import os
import re
import sys

import yaml

from ..cards import parties
from ..validators.common import story_dir


def keys(story):
    """Each marker label and battle commander of the story: (catalogue file with {lang}, key, English text)."""
    folder = story_dir(story)
    if folder is None:
        sys.exit(f"no story folder is named {story}")
    return keys_in(folder)


def keys_in(folder):
    """The same for a story's folder, for a caller that has found the folder itself (story.translation)."""
    root = str(folder)
    rows = []
    for file in sorted(glob.glob(os.path.join(root, "**", "markers.yaml"), recursive=True)):
        for own, marker in (parsed(file) or {}).items():
            label = (marker or {}).get("label")
            if isinstance(label, str) and label.strip():
                rows.append((os.path.join(root, "i18n", "{lang}.yaml"), f"markers.{own}.label", label))
    for file in sorted(glob.glob(os.path.join(root, "shared", "battles", "*", "battle.yaml"))):
        battle = parsed(file) or {}
        for key, party in parties(battle.get("sides")):
            for j, commander in enumerate(party.get("commanders") or []):
                if isinstance(commander, str):
                    rows.append((os.path.join(os.path.dirname(file), "i18n", "{lang}.yaml"),
                                 f"battle.{key}.commanders.{j}", commander))
    return rows


def parsed(file):
    """A YAML file as it parses. One that does not parse raises a ValueError that names the file: a task of the
    translation turns that into a line a person can act on, where a YAML error would end the task as ERROR."""
    try:
        with open(file, encoding="utf-8") as text:
            return yaml.safe_load(text)
    except yaml.YAMLError as error:
        raise ValueError(f"{file} cannot be read as YAML: {' '.join(str(error).split())[:200]}") from None


def held(file):
    """The keys a catalogue file holds with a value."""
    if not os.path.exists(file):
        return set()
    return set(re.findall(r'^([A-Za-z0-9_.\-]+): *"(?!")', open(file, encoding="utf-8").read(), re.M))


def main(argv):
    if not 1 <= len(argv) <= 2:
        print(__doc__)
        return 2
    story, lang = argv[0], argv[1] if len(argv) == 2 else None
    left, seen = 0, {}
    for file, key, text in keys(story):
        file = file.format(lang=lang) if lang else file
        if lang:
            if file not in seen:
                seen[file] = held(file)
            if key in seen[file]:
                continue
            left += 1
        print(f"{file}\t{key}\t{text}")
    return 1 if left else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
