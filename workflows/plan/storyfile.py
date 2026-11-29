"""The story's `story.yaml`, which the map engine reads. The map design gives its map fields. The file keeps its
other fields and its comments when the map fields are written into it."""

from ruamel.yaml import YAML
from ruamel.yaml.comments import CommentedMap, CommentedSeq

FIELDS = ("extent", "land", "countries", "smoothing", "max_zoom", "families", "tally")


def _yaml():
    yaml = YAML()
    yaml.preserve_quotes = True
    yaml.width = 4096
    return yaml


def merge(target, values, keys):
    """Sets the values into the mapping in place, key by key, so a comment beside a key that stays is kept. A key
    of `keys` that `values` lacks is removed."""
    for key in keys:
        if key not in values:
            target.pop(key, None)
        elif hasattr(target.get(key), "items") and hasattr(values[key], "items"):
            merge(target[key], values[key], list(dict.fromkeys([*target[key], *values[key]])))
        elif target.get(key) != values[key]:
            target[key] = flow(values[key])


def flow(value):
    """A new list or mapping written on one line, as story.yaml writes its own."""
    if isinstance(value, list):
        seq = CommentedSeq(flow(item) for item in value)
        seq.fa.set_flow_style()
        return seq
    if isinstance(value, dict):
        mapping = CommentedMap((key, flow(item)) for key, item in value.items())
        if not any(isinstance(item, (dict, CommentedMap)) for item in mapping.values()):
            mapping.fa.set_flow_style()
        return mapping
    return value


class StoryFile:
    def __init__(self, story):
        self.file = story / "story.yaml"

    def read(self):
        """The file as a mapping: an empty one where it is missing."""
        return _yaml().load(self.file.read_text()) if self.file.is_file() else {}

    def map_fields(self):
        """The map fields as plain values, for a comparison."""
        data = self.read() or {}
        plain = lambda value: {k: plain(v) for k, v in value.items()} if hasattr(value, "items") else (  # noqa: E731
            [plain(v) for v in value] if isinstance(value, list) else value)
        return {part: plain(data[part]) for part in FIELDS if part in data}

    def write(self, fields):
        """Writes the map fields into the file, and leaves the rest of it as it is."""
        data = self.read() or {}
        merge(data, {part: fields[part] for part in FIELDS if part in fields}, FIELDS)
        with self.file.open("w") as out:
            _yaml().dump(data, out)
