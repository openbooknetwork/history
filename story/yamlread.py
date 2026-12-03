"""The one way `story/` reads a YAML file as data: PyYAML's safe loader, with these changes.

- A key written twice in one mapping is an error, as it is for harita's js-yaml, where PyYAML keeps the last; and
  every key is text, as js-yaml makes it (`10:` gives "10", `010:` gives "8", so quote such a key).
- yes, no, on and off are text, as js-yaml reads them; only true and false (in three spellings) are booleans.
- A date stays the text the file wrote (`1184-09-25`, `when: 1185-03-24`): the checks compare, print and match dates as
  text, and harita reads them as dates, so the data is the same either way. `text(value)` gives the ISO text of a
  value that is a date or a datetime all the same.

`CSafeLoader` where libyaml is there, `SafeLoader` where it is missing. Each text is parsed once a process, by
`story/parsecache.py`.
"""

import datetime
import re

import yaml

from .parsecache import memoise_errors, parsed

_Base = getattr(yaml, "CSafeLoader", yaml.SafeLoader)
_TIMESTAMP = "tag:yaml.org,2002:timestamp"
_BOOL = "tag:yaml.org,2002:bool"


class YamlError(yaml.YAMLError):
    """A text that is no YAML, or one with a key twice: the reason, and the line and column (both from 1) where
    known."""

    def __init__(self, reason, mark=None):
        super().__init__(reason)
        self.reason, self.mark = reason, mark

    @property
    def line(self):
        """The reason with its place, as a command prints it."""
        return f"YAMLException: {self.reason}" + (f" ({self.mark[0]}:{self.mark[1]})" if self.mark else "")


memoise_errors(YamlError)


class Loader(_Base):
    """The safe loader without the timestamp resolver, which refuses a key twice in one mapping."""

    yaml_implicit_resolvers = {
        first: [(tag, pattern) for tag, pattern in resolvers if tag not in (_TIMESTAMP, _BOOL)]
        for first, resolvers in _Base.yaml_implicit_resolvers.items()
    }

    def construct_mapping(self, node, deep=False):
        """A mapping whose keys are text, as js-yaml's object makes them (`10:` gives "10"), with `<<` merged as
        PyYAML merges it; a key written twice, before the merge, is an error."""
        if isinstance(node, yaml.MappingNode):
            seen = set()
            for key_node, _ in node.value:
                if key_node.tag == "tag:yaml.org,2002:merge":
                    continue
                key = self.construct_object(key_node, deep=True)
                try:
                    key = key_text(key)
                except TypeError:   # a mapping or a list as a key, which the base refuses
                    break
                if key in seen:
                    mark = key_node.start_mark
                    raise YamlError(f"duplicated mapping key {key!r}", (mark.line + 1, mark.column + 1))
                seen.add(key)
        mapping = super().construct_mapping(node, deep=deep)
        return {key_text(k): v for k, v in mapping.items()}


# true and false as js-yaml reads them: yes, no, on and off stay text (`on: a marker`)
Loader.add_implicit_resolver(_BOOL, re.compile(r"^(?:true|True|TRUE|false|False|FALSE)$"), list("tTfF"))


def key_text(key):
    """A mapping key as text: true, false and null in lower case, a whole float without its .0."""
    if isinstance(key, str):
        return key
    if isinstance(key, bool):
        return "true" if key else "false"
    if key is None:
        return "null"
    if isinstance(key, float) and key.is_integer():
        return str(int(key))
    if isinstance(key, (int, float, datetime.date)):
        return str(key) if not isinstance(key, datetime.date) else key.isoformat()
    raise TypeError(f"a key of the type {type(key).__name__}")


def _load(text):
    try:
        return yaml.load(text, Loader=Loader)
    except YamlError:
        raise
    except yaml.MarkedYAMLError as error:
        mark = error.problem_mark
        raise YamlError(error.problem or str(error), (mark.line + 1, mark.column + 1) if mark else None) from None
    except yaml.YAMLError as error:
        raise YamlError(str(error)) from None


def load(text, copy=True):
    """The data of a YAML text: None for an empty one. Raises YamlError (a yaml.YAMLError). With copy False the
    data is the memo's own and must not be changed."""
    return parsed("yamlread", text, _load, copy=copy)


def read(path):
    """A file's text as the readers take it: UTF-8, a byte that is no UTF-8 read as U+FFFD, newlines kept."""
    with open(path, encoding="utf-8", errors="replace", newline="") as f:
        return f.read()


def load_file(path, copy=True):
    """A YAML file's data and what stops it from parsing: (data, None) or (None, the reason, with its line)."""
    try:
        return load(read(path), copy=copy), None
    except YamlError as error:
        return None, f"line {error.mark[0]}: {error.reason}" if error.mark else error.reason


def text(value):
    """The ISO text of a date or a datetime, and any other value as it is."""
    if isinstance(value, datetime.datetime):
        return value.isoformat()
    if isinstance(value, datetime.date):
        return value.isoformat()
    return value
