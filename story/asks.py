"""The asks of a story: what the producer of a later file asks the owner of an earlier one. No Winslow is in here.

A line of a validation that may be asked has a key, its rule and its entry (`P3 masurian-lakes-1914`), and names
the role that answers (story.forms.base.Fault). The producer writes an ask on the key into the asks file of its
validation, `.plan/asks/<validation>[-<section>[-<battle>]].yaml` (story/forms/asks.py has the form). Then:

- An ask with no answer, on a line that stands, to the role the line names: the line is **held**. It asks the
  producer for nothing, and the owner's task asks for the answer (`open_to`).
- An answer `stands` or `changed`: the line, where it still stands, is the producer's own again, with the answer.
- An answer `outline` names the brief it was given on, by its digest. The line stays held while the brief is that
  one. Once the outline has changed the brief, the line, where it still stands, is the producer's own again.
- An answer `plan`, on the held places of `build` alone, holds the line for as long as it stands: `plan` runs again and
  changes the word, and the line is gone. It needs no digest: the key names the word, so a line on the new word is the
  producer's own. An open ask in its place would ask the owner anew in every round.
- An ask that holds nothing gives a line of its own, in the producer's lines: an ask on no line of now, an ask to
  the wrong role, a second ask on one line. So an answered line is asked no second time.

Nothing is kept here: each call reads the asks file and the lines anew. Nothing here raises for any file.
"""

import hashlib
import re
from dataclasses import dataclass, replace
from pathlib import Path

from story.forms.asks import Answer, Asks
from story.forms.base import Fault, read_data, read_text
from story.forms.files import Files

FOLDER = "asks"
OUTLINE, PLAN = "outline", "plan"
RERUN = (OUTLINE, PLAN)  # the rulings that name a workflow that runs again: an answer, and the line is still held
REPLANNED = ("held-places",)  # the validations of `build`, whose lines alone can wait for `plan`
# The roles each validation's lines may be asked of. A workflow that holds the validation has an answer task for
# each (tests/test_validation_workflows.py).
ASKED = {
    "page-list": ("overseer",),
    "plan": ("overseer", "names", "map-architect", "zone-planner"),
    "battle-plan": ("overseer", "section-coordinator", "names"),
    "held-places": ("overseer",),
}


@dataclass(frozen=True)
class Asked:
    """One ask as it was read. `answer` is None while the owner has not answered, or its answer has a fault of
    form: `faults` then holds the lines of that fault, which are the owner's."""

    line: str
    to: str
    file: str
    about: str
    says: str
    answer: Answer | None = None
    faults: tuple = ()


def file_of(story, name, **params):
    """The asks file of a validation: `asks/page-list-020.yaml`, `asks/battle-plan-020-tannenberg-1914.yaml`."""
    parts = [name, *(str(params[key]) for key in ("section", "battle") if params.get(key))]
    return Path(story) / ".plan" / FOLDER / f"{'-'.join(parts)}.yaml"


def shown(file):
    """An asks file as a line names it."""
    return f"{FOLDER}/{file.name}"


def brief_digest(files):
    """What stands for the brief as it is now, as story.brief.Brief.digest gives it: the overseer writes it into
    an answer `outline`, and the answer holds its line while the brief is that one. Nothing where the brief is not
    whole on the disk."""
    both = [files.plan / name for name in ("brief.md", "brief.yaml")]
    if not all(files.written(file) for file in both):
        return None
    try:
        return hashlib.sha256(b"\0".join(file.read_bytes() for file in both)).hexdigest()
    except OSError:
        return None


def read_asks(file, text):
    """The asks of a file that stand in form, and the lines of the file's form: (asks, faults)."""
    found = read_text(Asks, text, shown(file))
    asks = []
    for ask in found.value.asks if found.value else ():
        answer, faults = None, []
        if ask.answer is not None:
            judged = read_data(Answer, ask.answer, shown(file))
            answer, faults = judged.value, [fault.line for fault in judged.faults]
            if answer and answer.ruling == OUTLINE and ask.to != "overseer":
                answer, faults = (
                    None,
                    [f"{shown(file)}: `ruling` as stands or changed: the overseer alone rules `outline`"],
                )
            elif answer and answer.ruling == OUTLINE and not answer.brief:
                answer, faults = (
                    None,
                    [f"{shown(file)}: `brief`, the digest of the brief as your context gives it, with `outline`"],
                )
            elif answer and answer.ruling == PLAN and file.stem not in REPLANNED:
                answer, faults = (
                    None,
                    [f"{shown(file)}: `ruling` as stands, changed or outline: `plan` answers a line of `build` alone"],
                )
            elif answer and answer.ruling != OUTLINE and answer.brief:
                answer, faults = None, [f"{shown(file)}: no `brief` but with the ruling `outline`"]
        faults = tuple(f"{line} for the answer to the ask on `{ask.line}`" for line in faults)
        asks.append(Asked(ask.line, ask.to, ask.file, ask.about, ask.says, answer, faults))
    return asks, found.faults


def hold(found, files):
    """What a validation found, with its asks read: `held`, `waits` and `answers` filled, and a line added for each
    ask that holds nothing. `files` are the story's files as the validation read them, or the story's folder."""
    files = files if isinstance(files, Files) else Files(files)
    file = file_of(files.story, found.name, **found.params)
    if found.unwritten or not files.written(file):
        return found
    asks, faults = read_asks(file, files.text(file))
    name, by_key = shown(file), {}
    for fault in found.faults:
        if fault.key and fault.ask:
            by_key.setdefault(fault.key, []).append(fault)
    held, more, waits, answers, seen = [], list(faults), [], [], set()
    for ask in asks:
        where, lines = f"for the ask on `{ask.line}`", by_key.get(ask.line)
        if ask.line in seen:
            more.append(
                Fault(f"{name}: one ask only on a line, and no second ask where one is answered, {where}", "ask")
            )
            continue
        seen.add(ask.line)
        if lines is None:
            if ask.answer is None:
                more.append(
                    Fault(
                        f"{name}: the key of a line of now that may be asked, as the context gives it under `ask`, "
                        f"or no such ask: every other line is yours to put right, {where}",
                        "ask",
                    )
                )
            continue
        if ask.to != lines[0].ask:
            more.append(
                Fault(f"{name}: `to: {lines[0].ask}`, who answers this line, and it has {ask.to}, {where}", "ask")
            )
            continue
        said = {"line": ask.line, "to": ask.to, "lacks": [fault.line for fault in lines]}
        if ask.answer is None:
            held += lines
            waits.append({**said, "file": ask.file, "entry": ask.about, "says": ask.says, "fault": list(ask.faults)})
        elif ask.answer.ruling == OUTLINE and ask.answer.brief == brief_digest(files):
            held += lines
            waits.append({**said, "ruling": OUTLINE, "reason": ask.answer.reason})
        elif ask.answer.ruling == PLAN:
            held += lines
            waits.append({**said, "ruling": PLAN, "reason": ask.answer.reason})
        elif ask.answer.ruling == OUTLINE:
            # the brief is no longer the one the answer was given on: the outline has run, and the line still stands
            since = "The brief has changed since this answer, and the line still stands."
            answers.append({**said, "ruling": OUTLINE, "reason": ask.answer.reason, "since": since})
        else:
            answers.append({**said, "ruling": ask.answer.ruling, "reason": ask.answer.reason})
    faults = tuple(dict.fromkeys((*found.faults, *more)))
    return replace(found, faults=faults, held=tuple(held), waits=tuple(waits), answers=tuple(answers))


def of_file(stem, names):
    """The validation and the parameters an asks file is of, by its name: (name, params), or (None, {}) for a file
    of no validation named."""
    from story import rules

    for name in sorted(names, key=len, reverse=True):
        match = re.fullmatch(rf"{re.escape(name)}(?:-(\d{{3}}))?(?:-(.+))?", stem)
        if match:
            params = {key: value for key, value in zip(("section", "battle"), match.groups()) if value}
            return (name, params) if set(params) == set(rules.VALIDATIONS[name].per) else (None, {})
    return None, {}


def open_to(story, role, names, section=None):
    """The asks to a role that wait for its answer, among the asks of the validations named: each with its asks
    file from the story's folder, the key and the lines it is on, and what the asker says. An ask whose answer has
    a fault of form waits too, with the fault under `fault`. With `section`, the asks of that section's files
    alone: a role that has one agent a section answers for its own."""
    from story import rules

    folder, out = Path(story) / ".plan" / FOLDER, []
    for file in sorted(folder.glob("*.yaml")) if folder.is_dir() else ():
        name, params = of_file(file.stem, names)
        if name is None or (section and params.get("section") != section):
            continue
        for wait in rules.run(name, story, **params).waits:
            if wait["to"] == role and wait.get("ruling") not in RERUN:
                out.append(
                    {"asks": f".plan/{shown(file)}", **{key: value for key, value in wait.items() if value != []}}
                )
    return out
