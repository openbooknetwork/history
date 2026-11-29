"""What the tasks read from the disk."""

import re
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "content"


def written(file):
    """True when the file exists and holds more than white space."""
    return file.is_file() and bool(file.read_text().strip())


def addresses(file):
    """The addresses of a `.urls` file: one a line, with `#` for comments."""
    if not file.is_file():
        return []
    lines = (re.sub(r"(^|\s)#.*", "", line).strip() for line in file.read_text().splitlines())
    return [line for line in lines if line.startswith("http")]


def sections(brief):
    """The sections a brief tells, each as `<number> <id>`: its headings `### 010 macedon-rising, ...`."""
    if not brief.is_file():
        return []
    return [f"{number} {name}" for number, name in re.findall(r"^### (\d{3}) ([a-z0-9-]+)", brief.read_text(), re.M)]



def text(value):
    """True for a text that holds more than white space."""
    return isinstance(value, str) and bool(value.strip())


def load(file):
    """A YAML file as a mapping: an empty one where it is missing, is no YAML or is no mapping."""
    try:
        data = yaml.safe_load(file.read_text()) if file.is_file() else None
    except yaml.YAMLError:
        data = None
    return data if isinstance(data, dict) else {}


def read_text_yaml(file):
    """A YAML file with every value as text, and what stops it from parsing: (data, None) or (None, the reason)."""
    try:
        return yaml.load(file.read_text(errors="replace"), Loader=yaml.BaseLoader), None
    except yaml.YAMLError as error:
        where = getattr(error, "problem_mark", None)
        return None, f"line {where.line + 1}: {error.problem}" if where else " ".join(str(error).split())


def tally(lacks, *rules, unit="times"):
    """What is lacking in a line: each kind of gap once, with how many have it. Each rule is a pattern and what
    takes its place, applied in order, so that two lacks of one kind read alike."""
    kinds = {}
    for lack in lacks:
        for pattern, to in rules:
            lack = re.sub(pattern, to, lack)
        kinds[lack] = kinds.get(lack, 0) + 1
    return "; ".join(kind if count == 1 else f"{kind} ({count} {unit})" for kind, count in kinds.items())


def first(lacks, count=40):
    """The first lacks of a list, and how many more there are."""
    more = len(lacks) - count
    return lacks[:count] + ([f"and {more} more"] if more > 0 else [])


class _JsonRules(yaml.SafeLoader):
    """A YAML reader with JSON's rules for a plain value: true, false, null and JSON numbers. Every other value is
    text, so `1429-06-11` and `-0335` stay what they are written as, and the key `on` stays `on`."""


    def construct_mapping(self, node, deep=False):
        """A mapping with each key as text, as in JSON, and no key twice."""
        mapping = super().construct_mapping(node, deep=deep)
        keys = [str(self.construct_object(key, deep=deep)) for key, _ in node.value]
        twice = sorted({key for key in keys if keys.count(key) > 1})
        if twice:
            raise yaml.constructor.ConstructorError(None, None, f"the key {twice[0]} stands twice", node.start_mark)
        return {str(key): value for key, value in mapping.items()}


_JsonRules.yaml_implicit_resolvers = {}
for tag, pattern, starts in (
    ("tag:yaml.org,2002:bool", r"^(?:true|false)$", "tf"),
    ("tag:yaml.org,2002:null", r"^(?:null)$", "n"),
    ("tag:yaml.org,2002:int", r"^-?(?:0|[1-9][0-9]*)$", "-0123456789"),
    ("tag:yaml.org,2002:float", r"^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][-+]?[0-9]+)?$", "-0123456789"),
):
    _JsonRules.add_implicit_resolver(tag, re.compile(pattern), list(starts))


def read_json_yaml(file):
    """A YAML file read with JSON's rules, and what stops it from parsing: (data, None) or (None, the reason)."""
    try:
        return yaml.load(file.read_text(errors="replace"), Loader=_JsonRules), None
    except yaml.YAMLError as error:
        where = getattr(error, "problem_mark", None)
        return None, f"line {where.line + 1}: {error.problem}" if where else " ".join(str(error).split())
