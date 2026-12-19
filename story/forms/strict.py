"""The one way a validation reads a YAML file: every value as each loader of `story/` would read it, or refused.

A plain value (one not in quotes) is read by four loaders in this repository: PyYAML's safe loader, the loader with
JSON's rules (story.disk), the base loader, and story.yamlread. This loader asks the first, the second and the last
for the tag each gives the value. Where they agree on a number, `true`, `false` or `null`, the value is that. Where
they agree on text, it is text. Where they differ (`010`, `-0335`, `060.4`, `1914-08-23`, `yes`), it is an
`Unquoted`: a text that remembers its line, which every field type of story.forms refuses with "in quotes". The base
loader reads every value as text, so a number or a boolean is right only in a field whose type is a number or a
boolean.

A key written twice in one mapping, an alias, and a text that is no YAML raise `NoYaml` with the line.
"""

import yaml

from story.disk import _JsonRules
from story.parsecache import memoise_errors, parsed
from story.yamlread import Loader as _Yamlread

STR = "tag:yaml.org,2002:str"
PLAIN = {
    "tag:yaml.org,2002:int": int,
    "tag:yaml.org,2002:float": float,
    "tag:yaml.org,2002:bool": lambda text: text == "true",
    "tag:yaml.org,2002:null": lambda text: None,
}
_READERS = [kind("") for kind in (yaml.SafeLoader, _JsonRules, _Yamlread)]


class NoYaml(Exception):
    """A text that is no YAML or has a key twice: the reason and its line, from 1."""

    def __init__(self, reason, line=None):
        super().__init__(reason)
        self.reason, self.line = reason, line

    def __str__(self):
        return f"line {self.line}: {self.reason}" if self.line else self.reason


class Unquoted(str):
    """A plain value that the loaders read in different ways: the text as written, and its line."""

    line = None

    def __new__(cls, text, line=None):
        value = super().__new__(cls, text)
        value.line = line
        return value


def tags(text):
    """The tag each loader gives a plain value."""
    return {reader.resolve(yaml.ScalarNode, text, (True, False)) for reader in _READERS}


class Strict(yaml.SafeLoader):
    """Every plain value by `tags`, every value in quotes as text, no alias and no key twice."""

    yaml_implicit_resolvers = {}  # noqa: RUF012 - PyYAML reads it of the class: no plain value takes a tag

    def construct_scalar(self, node):
        text = super().construct_scalar(node)
        if not isinstance(node, yaml.ScalarNode) or node.style is not None:
            return text
        if text == "":
            return None
        found = tags(text)
        if found == {STR}:
            return text
        (tag,) = found if len(found) == 1 else (None,)
        try:
            return PLAIN[tag](text) if tag in PLAIN else Unquoted(text, node.start_mark.line + 1)
        except ValueError:  # a number PyYAML's pattern takes and Python's does not
            return Unquoted(text, node.start_mark.line + 1)

    def compose_node(self, parent, index):
        if self.check_event(yaml.AliasEvent):
            raise NoYaml("an alias (`*name`): write the value out", self.peek_event().start_mark.line + 1)
        return super().compose_node(parent, index)

    def construct_mapping(self, node, deep=False):
        if isinstance(node, yaml.MappingNode):
            keys = [self.construct_object(key, deep=True) for key, _ in node.value]
            seen, others = set(), []  # a key that is a list has no hash: such keys are few, and are compared
            for index, key in enumerate(keys):
                try:
                    twice = key in seen or key in others
                    seen.add(key)
                except TypeError:
                    twice = key in others or any(key == one for one in seen)
                    others.append(key)
                if twice:
                    line = node.value[index][0].start_mark.line + 1
                    raise NoYaml(f"the key `{key}` stands twice in one mapping", line)
        return super().construct_mapping(node, deep=deep)


Strict.add_constructor(STR, Strict.construct_scalar)


memoise_errors(NoYaml)


def parse(text):
    """The data of a YAML text, parsed once a process (story.parsecache) and not to be changed. It raises NoYaml,
    and nothing else, for any text."""
    try:
        return parsed("strict", text, _parse, copy=False)
    except NoYaml:
        raise
    except Exception as error:  # noqa: BLE001 - a text that is no UTF-8: no text makes the loader raise
        raise NoYaml(f"{type(error).__name__}: {error}") from None


def _parse(text):
    try:
        return yaml.load(text, Loader=Strict)
    except NoYaml:
        raise
    except yaml.YAMLError as error:
        mark = getattr(error, "problem_mark", None)
        reason = getattr(error, "problem", None) or " ".join(str(error).split())
        raise NoYaml(reason, mark.line + 1 if mark else None) from None
    except Exception as error:  # noqa: BLE001 - an anchor that holds itself, a key no mapping can hold
        raise NoYaml(f"{type(error).__name__}: {error}") from None


def unquoted(data, found=None):
    """Every Unquoted of a parsed text, keys too."""
    found = [] if found is None else found
    if isinstance(data, Unquoted):
        found.append(data)
    elif isinstance(data, dict):
        for key, value in data.items():
            unquoted(key, found)
            unquoted(value, found)
    elif isinstance(data, list):
        for value in data:
            unquoted(value, found)
    return found
