"""The validations of the workflows: for each file `outline`, `pre-plan` and `plan` write, its form and the rules
that read it with other files, and for `build` the drawn maps against the holders of the plan
(story/rules/build.py). No Winslow is in here: a constraint, a command and a test run the same code.

A validation is a name in `VALIDATIONS` with the model of its file, the path of the file, the lines of its form and
its rule functions. `run(name, story, **params)` composes them and gives a `Found`. A rule function takes the
story's `Files` and the validation's parameters and gives `Fault`s; it says nothing about a file whose form does
not stand, which that file's own validation says (F9). No rule raises (F7): `run` turns an exception into a line of
the rule `raised`, which a test of every validation holds to none.

For a story of the old form `run` gives an empty `Found`.

`run` keeps what a validation found, with the digest of each file it read and the names of each folder it listed,
and gives the same `Found` again for as long as the disk gives the same (story.forms.files.unchanged). One check
batch of a workflow asks for one validation many times, once for each task that writes or reads the file, and the
launcher asks for a batch every few seconds: an unchanged file costs its reading and no more. A file an agent
rewrote has another digest, so it is judged anew. `HISTORY_RULES_MEMO=0` turns this off.
"""

import collections
import os
import threading
from collections.abc import Callable
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from story.forms.base import Fault
from story.forms.files import Files, old_form, unchanged


def nothing(files, **params):
    return []


@dataclass(frozen=True)
class Validation:
    """One validation: `model` is the form of its file (None for a file that is no YAML), `path` gives the file from
    the story's folder and the parameters, `form` the lines of the form of the files it judges, and `rules` the
    rule functions. `needs` gives the earlier files it cannot speak without. `per` names its parameters. With
    `optional` the file may be missing: it then reads as an empty one, and the rules speak. `stead` gives, before
    anything is read, the whole answer of a case the file's rules do not judge, or None."""

    name: str
    model: Any
    path: Callable
    form: Callable
    rules: tuple = ()
    per: tuple = ()
    says: str = ""
    unit: str = "times"
    needs: Callable = nothing
    notes: Callable = nothing
    optional: bool = False
    stead: Callable | None = None


@dataclass(frozen=True)
class Found:
    """What a validation found. `faults` are its lines, in a fixed order. `unwritten` names the first file it needs
    that is not there: it then gives no line, and the task that writes the file says so. `held` are the faults that
    wait on an ask (story/asks.py fills it), `own` the others. `waits` are the asks that hold them, `answers` the
    answered asks whose line still stands. `notes` fail nothing."""

    name: str
    params: dict = field(default_factory=dict)
    says: str = ""
    unit: str = "times"
    faults: tuple = ()
    unwritten: str | None = None
    notes: tuple = ()
    held: tuple = ()
    waits: tuple = ()
    answers: tuple = ()

    @property
    def own(self):
        return tuple(fault for fault in self.faults if fault not in self.held)

    @property
    def lines(self):
        return [fault.line for fault in self.faults]

    @property
    def asked(self):
        """The roles the lines may be asked of, in order."""
        return list(dict.fromkeys(fault.ask for fault in self.faults if fault.ask))


VALIDATIONS = {}
# The validations of a collection's plan (story/rules/collection.py). They stand apart: every name of VALIDATIONS is
# a file of a story.
COLLECTION = {}


def validation(name, model, path, form, rules=(), of=VALIDATIONS, **more):
    of[name] = Validation(name, model, path, form, tuple(rules), **more)


def named(name):
    """The validation of a name, of a story or of a collection."""
    return VALIDATIONS[name] if name in VALIDATIONS else COLLECTION[name]


def safely(name, rule, files, params):
    """The faults of one rule, or one line where it raised."""
    try:
        return list(rule(files, **params))
    except Exception as error:  # noqa: BLE001 - F7: no rule raises; tests/test_rules.py holds this line to none
        return [Fault(f"{name}: the rule `{rule.__name__}` raised {type(error).__name__}: {error}", "raised")]


MOST = 2048  # the most answers kept: a story has some tens of them
_kept, _lock = collections.OrderedDict(), threading.Lock()
# One thread judges a validation of a story, and the others wait for its answer: a changed file would else be judged by
# every thread of every batch at once.
_judging = collections.defaultdict(threading.RLock)


def run(name, story, even_old=False, **params):
    """What the validation `name` finds for a story: `run("page-list", story, section="020")`. Nothing for a story
    of the old form, but with `even_old`. The asks of the validation are read with it (story/asks.py). The answer
    is the one kept from the last call where no file it read has changed since: it is not to be changed."""
    chosen, story = named(name), Path(story)
    if old_form(story) and not even_old:
        return Found(name=name, params=params, says=chosen.says.format(**params), unit=chosen.unit)
    key = (name, str(story), tuple(sorted(params.items())))
    with _lock:
        judging = _judging[key]
    with judging:
        return _answer(chosen, story, params, key)


def _answer(chosen, story, params, key):
    """The answer kept for a key while its files stand, else a new one."""
    with _lock:
        kept = _kept.get(key)
    if kept and os.environ.get("HISTORY_RULES_MEMO", "1") != "0" and unchanged(kept[0]):
        return kept[1]
    files = Files(story)
    found = judged(chosen, files, params)
    # The fault `atlas` says the engine could not be asked, which no file shows: node off the path, or an ask that
    # did not end. Kept, it would stand once the engine answers again, until a file of the story changed.
    if any(fault.rule == "atlas" for fault in found.faults):
        return found
    with _lock:
        _kept[key] = (dict(files.seen), found)
        _kept.move_to_end(key)
        while len(_kept) > MOST:
            _kept.popitem(last=False)
    return found


def judged(chosen, files, params):
    """What a validation finds in the files as they are."""
    from story import asks

    name, story = chosen.name, files.story
    found = {"name": name, "params": params, "says": chosen.says.format(**params), "unit": chosen.unit}
    if chosen.stead:
        try:
            instead = chosen.stead(files, **params)
        except Exception as error:  # noqa: BLE001 - F7, as `safely`
            raised = f"{name}: the rule `{chosen.stead.__name__}` raised {type(error).__name__}: {error}"
            instead = [Fault(raised, "raised")]
        if instead is not None:
            return asks.hold(Found(**found, faults=tuple(dict.fromkeys(instead))), files)
    needed = (*safely(name, chosen.needs, files, params), *(() if chosen.optional else (chosen.path(story, **params),)))
    for file in needed:
        if isinstance(file, Fault) or not files.written(file):
            return Found(**found, unwritten=file.line if isinstance(file, Fault) else files.name(file))
    faults = [fault for rule in (chosen.form, *chosen.rules) for fault in safely(name, rule, files, params)]
    notes = [note.line if isinstance(note, Fault) else note for note in safely(name, chosen.notes, files, params)]
    return asks.hold(Found(**found, faults=tuple(dict.fromkeys(faults)), notes=tuple(notes)), files)


def each(name, story, section=None, even_old=False):
    """What a validation finds for one section, or for each section of the story where none is named; for a
    validation of the whole story, that one answer. A battle's validation runs for each battle with phases."""
    chosen, story = named(name), Path(story)
    for key in ("part", "member"):
        if key in chosen.per:
            from story.collection import Collection

            plan = Collection(story)
            ids = plan.parts if key == "part" else plan.members
            return [run(name, story, even_old=even_old, **{key: one}) for one in ids]
    if "section" not in chosen.per:
        return [run(name, story, even_old=even_old)]
    files, out = Files(story), []
    for number in [section] if section else files.sections():
        if "battle" not in chosen.per:
            out.append(run(name, story, even_old=even_old, section=number))
            continue
        data, _ = files.data(files.plan_file(number, "pages"))
        battles = (
            [
                one
                for page in data
                if isinstance(page, dict) and isinstance(page.get("battles"), list)
                for one in page["battles"]
            ]
            if isinstance(data, list)
            else []
        )
        for battle in battles:
            if isinstance(battle, dict) and battle.get("phases") is True and isinstance(battle.get("id"), str):
                out.append(run(name, story, even_old=even_old, section=number, battle=battle["id"]))
    return out


from story.rules import collection, outline, plan, pre_plan, build  # noqa: F401, I001  each adds its validations
