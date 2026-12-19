"""What every form of a plan file is made of: the base model, the field types, the entries that are judged one by
one, the faults, and `read`, which turns a file into its model and its lines.

A form is a pydantic model of one file. Its field types hold the rules of one value, and raise as pydantic does. Its
model validators hold the rules of two values of one entry or of two entries of one file; they `say` a fault to the
sink and never raise, so the model stands for the rules across files. Nothing here reads a second file.

A line is `<file>: <phrase> for <the entry>`, the form the lines of story/ have, so story.disk.tally folds them.
"""

import functools
import re
from contextlib import contextmanager
from dataclasses import dataclass, field
from typing import Annotated, Any, ClassVar, Generic, TypeVar, get_args

from pydantic import AfterValidator, BaseModel, BeforeValidator, ConfigDict, Field, TypeAdapter, ValidationError
from pydantic_core import PydanticCustomError, core_schema

from story.forms.strict import NoYaml, Unquoted, parse

T = TypeVar("T")


@dataclass(frozen=True)
class Fault:
    """One fault: its line, in the form of the lines of today, the rule of the spec, and the role an ask on it goes
    to, where the rule reads a file of another agent."""

    line: str
    rule: str = "form"
    ask: str | None = None
    key: str | None = None  # of a line that may be asked: its rule and its entry, which an ask names


@dataclass
class Sink:
    """Where the faults of one file go while it is validated. `where` is the entry being judged."""

    file: str
    faults: list = field(default_factory=list)
    where: list = field(default_factory=list)

    @contextmanager
    def at(self, label):
        self.where.append(label)
        try:
            yield
        finally:
            self.where.pop()

    def say(self, phrase, rule="form", entry=None):
        """A fault of the file: `<file>: <phrase> for <the entry>`."""
        entry = " of ".join(reversed(self.where)) if entry is None else entry
        self.faults.append(Fault(f"{self.file}: {phrase}{' for ' + entry if entry else ''}", rule))

    def take(self, error, kind=None):
        """The errors of pydantic, each as a line. The rule of a line is the one its field type names, F4 for a
        part the form does not name, or the one the form gives the field under `rule_of`."""
        rules, wants = getattr(kind, "rule_of", None) or {}, getattr(kind, "wants", None) or {}
        for each in error.errors(include_url=False, include_input=False):
            named = (each.get("ctx") or {}).get("rule")
            first, whole = (each["loc"][0] if each["loc"] else None), ".".join(str(part) for part in each["loc"])
            of_form = rules.get(whole, rules.get(first, "form"))
            # a field that is not there says what it holds, where its form says so: its name alone tells little
            said = wants.get(whole) if each["type"] == "missing" else None
            self.say(said or phrase(each), named or ("F4" if each["type"] == "extra_forbidden" else of_form))


def sink_of(info):
    """The sink of a validation, or one that is thrown away where a model is validated with no context."""
    return info.context if isinstance(info.context, Sink) else Sink("")


PHRASES = {  # pydantic's kind of error, as what follows the field's name
    "missing": "",
    "string_type": "as text in quotes",
    "int_type": "as a whole number, not in quotes",
    "bool_type": "as true or false, not in quotes",
    "float_type": "as a number, not in quotes",
    "list_type": "as a list",
    "dict_type": "as a mapping",
    "model_type": "as a mapping",
    "model_attributes_type": "as a mapping",
    "literal_error": "as one of {expected}",
    "too_short": "with {min_length} or more",
    "too_long": "with {max_length} at most",
    "greater_than_equal": "of {ge} or more",
    "less_than_equal": "of {le} or less",
    "greater_than": "above {gt}",
}


def path(loc):
    """A field's place in its entry: `markers[1]`, `coverage.010`."""
    out = ""
    for part in loc:
        if isinstance(part, str) and part.startswith("["):  # pydantic's mark of a mapping's key
            continue
        out += f"[{part}]" if isinstance(part, int) else f".{part}" if out else str(part)
    return out


def phrase(error):
    """One error of pydantic as the noun phrase of a line, without its file and its entry."""
    kind, where, ctx = error["type"], path(error["loc"]), error.get("ctx") or {}
    if kind == "extra_forbidden":
        return f"no part named {where}"
    if kind == "said":  # a custom error's message is the phrase
        said = error["msg"]
    elif kind in PHRASES:
        said = PHRASES[kind].format(**ctx)
    else:  # a kind this table does not know yet: pydantic's own words
        said = error["msg"][:1].lower() + error["msg"][1:]
    return f"`{where}` {said}".rstrip() if where else f"the whole of it {said}".rstrip()


def refuse(said, **ctx):
    return PydanticCustomError("said", said, ctx or None)


def quoted(value):
    """A text, and no value that a loader reads as something else (F1), and not blank (F5)."""
    if isinstance(value, Unquoted):
        raise refuse("in quotes: a loader reads {value} as a number, a date or a boolean", value=str(value), rule="F1")
    if not isinstance(value, str):
        raise refuse("as text in quotes", rule="F1")
    if not value.strip():
        raise refuse("that is not blank", rule="F5")
    return value


def plain(said):
    """A number or a boolean as JSON writes it: no Unquoted, which is a text that looks like one (F1)."""

    def check(value):
        if isinstance(value, Unquoted):
            raise refuse(said + ", and it has {value}", value=str(value), rule="F1")
        if isinstance(value, str):
            raise refuse(said, rule="F1")
        return value

    return BeforeValidator(check)


def formed(pattern, said):
    regex = re.compile(pattern)

    def check(value):
        if not regex.fullmatch(value):
            raise refuse(said + ", and it has {value}", value=value)
        return value

    return AfterValidator(check)


def no_bool(value):
    if isinstance(value, bool):
        raise refuse("as a number, not in quotes")
    return value


SLUG = r"[a-z0-9]+(?:-[a-z0-9]+)*"
Text = Annotated[str, BeforeValidator(quoted)]
Whole = Annotated[int, plain("as a whole number, not in quotes")]
Flag = Annotated[bool, plain("as true or false, not in quotes")]
Num = Annotated[float, BeforeValidator(no_bool), plain("as a number, not in quotes")]
Slug = Annotated[Text, formed(SLUG, "in lower case with hyphens")]
Number = Annotated[Text, formed(r"\d{2}0", "of three digits, in tens")]
When = Annotated[Text, formed(r"-?\d{4}(?:-\d{2})?(?:-\d{2})?", "as a year, a year and a month, or a full date")]
BattleId = Annotated[Text, formed(SLUG + r"-\d{1,4}", "as `<name>-<year>`")]
ClaimId = Annotated[Text, formed(r"\d{3}\.\d+", "as `<section number>.<n>`")]
Colour = Annotated[Text, formed(r"#[0-9a-fA-F]{6}", 'as "#rrggbb"')]
Kind = Annotated[
    Text, formed(r"wikipedia|scholarly|primary|institution", "as wikipedia, scholarly, primary or institution")
]
Basis = Annotated[Text, formed(r"sourced|reconstruction|unknown", "as sourced, reconstruction or unknown")]
Box = Annotated[list[Num], Field(min_length=4, max_length=4)]


def one_of(*words):
    """A text that is one of the words."""
    said = f"as {', '.join(words[:-1])} or {words[-1]}"
    return Annotated[Text, formed("|".join(map(re.escape, words)), said)]


class Form(BaseModel):
    """A mapping of a plan file. A field the form does not name is a fault (F4), and no value is coerced (F1)."""

    model_config = ConfigDict(extra="forbid", strict=True, frozen=True, arbitrary_types_allowed=True)

    # How a line names an entry of this kind, "the section 020"; the field that holds the entry's name; the
    # rule of the spec a fault of a field's type is of, by the field; and what a line asks for where a field is
    # not there, by the field, where its name alone does not say it.
    entry: ClassVar[str] = ""
    key: ClassVar[str] = "id"
    rule_of: ClassVar[dict] = {}
    wants: ClassVar[dict] = {}

    @classmethod
    def label_of(cls, raw, place):
        """The name of an entry as it is written, or its place in its list where it has no name to read."""
        value = raw.get(cls.key) if isinstance(raw, dict) else None
        if isinstance(value, str) and value.strip():
            return cls.entry.format(value)
        return cls.entry.format(f"number {place}").replace("`", "")


@functools.cache
def adapter(kind):
    return TypeAdapter(kind)


class Entries(Generic[T]):  # noqa: UP046 - pydantic reads the schema of the class by its parameter
    """The entries of a list, each judged alone (F6): one with a fault in its form gives its lines to the sink and
    is left out, and the others stand. `written` holds the key of every entry as it is written, standing or not, so
    that a rule on ids does not call an id missing whose entry has a fault of its own."""

    def __init__(self, standing=(), written=(), count=0):
        self.standing, self.written, self.count = tuple(standing), tuple(written), count

    @property
    def whole(self):
        """True where every entry written stands: a rule that calls a thing missing waits for that."""
        return len(self.standing) == self.count

    def __iter__(self):
        return iter(self.standing)

    def __len__(self):
        return len(self.standing)

    def __getitem__(self, place):
        return self.standing[place]

    @classmethod
    def __get_pydantic_core_schema__(cls, source, handler):
        (kind,) = get_args(source)

        def judge(value, info):
            sink = sink_of(info)
            if not isinstance(value, list):
                raise refuse("as a list")
            standing = []
            for place, item in enumerate(value, 1):
                with sink.at(kind.label_of(item, place)):
                    try:
                        standing.append(adapter(kind).validate_python(item, context=sink))
                    except ValidationError as error:
                        sink.take(error, kind)
            keys = [item.get(kind.key) if isinstance(item, dict) else None for item in value]
            return cls(standing, [key for key in keys if isinstance(key, str)], len(value))

        return core_schema.with_info_plain_validator_function(judge)


class Keyed(Generic[T]):  # noqa: UP046 - as Entries
    """The entries of a mapping by id, each judged alone, as `Entries` judges a list: `map.yaml` by page id, the
    markers of a page by marker id."""

    def __init__(self, standing=None, written=(), count=0):
        self.standing, self.written, self.count = dict(standing or {}), tuple(written), count

    @property
    def whole(self):
        return len(self.standing) == self.count

    def __iter__(self):
        return iter(self.standing)

    def __len__(self):
        return len(self.standing)

    def __contains__(self, name):
        return name in self.standing

    def __getitem__(self, name):
        return self.standing[name]

    def get(self, name, default=None):
        return self.standing.get(name, default)

    def items(self):
        return self.standing.items()

    def values(self):
        return self.standing.values()

    @classmethod
    def __get_pydantic_core_schema__(cls, source, handler):
        (kind,) = get_args(source)

        def judge(value, info):
            sink = sink_of(info)
            if not isinstance(value, dict):
                raise refuse("as a mapping")
            standing, written = {}, []
            for name, item in value.items():
                if isinstance(name, Unquoted) or not isinstance(name, str):
                    sink.say(f"the key {name} in quotes: a loader reads it as a number, a date or a boolean", "F1")
                    continue
                written.append(name)
                with sink.at(kind.entry.format(name)):
                    try:
                        standing[name] = adapter(kind).validate_python(item, context=sink)
                    except ValidationError as error:
                        sink.take(error, kind)
            return cls(standing, written, len(value))

        return core_schema.with_info_plain_validator_function(judge)


@dataclass(frozen=True)
class Read:
    """A file as it was read: its model, or None where the file is missing, is no YAML or has no form at the top,
    and its lines."""

    value: Any
    faults: tuple = ()


def read_data(kind, data, name):
    """Parsed data as its form, with every fault of its form as a line."""
    sink = Sink(name)
    try:
        value = adapter(kind).validate_python(data, context=sink)
    except ValidationError as error:
        sink.take(error, kind)
        value = None
    return Read(value, tuple(sink.faults))


def parse_text(text, name):
    """A text of the plan as it parses, or the one line that says why it does not: (data, None) or (None, Fault).
    None for a file that is not written. It never raises (F7)."""
    if text is None:
        return None, Fault(f"{name} is not written")
    try:
        return parse(text), None  # F2, F3
    except NoYaml as error:
        return None, Fault(f"{name} is no YAML, {error}", "F2" if "stands twice" in error.reason else "F3")


def read_text(kind, text, name):
    """A text of the plan as its form, with every fault of its form as a line."""
    data, fault = parse_text(text, name)
    return Read(None, (fault,)) if fault else read_data(kind, data, name)


def read(kind, file, name=None):
    """A file of the plan as its form, with every fault of its form as a line."""
    try:
        text = file.read_text(errors="replace") if file.is_file() else None
    except OSError:
        text = None
    return read_text(kind, text, name or file.name)
