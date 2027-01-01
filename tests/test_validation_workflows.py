"""The validations of the early workflows as Winslow runs them: the constraints of story.constraints on the tasks of
`outline`, `pre-plan` and `plan`, checked by Winslow's headless runner on the story of tests/new_form_story.py, with
no agent. A producer's task asks for action with the lines of its file and is never failed; a reader waits; a line
that waits on an ask blocks its producer and asks the owner of the earlier file; a story of the old form is as it
was."""

import asyncio
import json
import sys
from pathlib import Path
from types import SimpleNamespace

import pytest
import yaml
from winslow import ConstraintType

import launcher
from story import asks, fingerprint, rules
from story.brief import Brief
from story.constraints import MarksHold, Stands, Validated, stands, validated
from story.disk import CONTENT
from story.forms.files import old_form
from story.maps import SectionMaps
from story.zones import Zones
from tests import early
from tests.early import root  # noqa: F401 - the fixture
from tests.new_form_story import BATTLE, NO_PHASES, card_alone, claim, dump, fresh, island, quote, unplanned
from tests.test_held_places import drawn

WORKFLOWS = ("outline", "pre-plan", "plan")
OLD = "expedition-of-the-thousand"
BAD = {"FAILED", "ERROR"}
ASKS, BLOCKED = "ACTION REQUIRED", "BLOCKED"

# What each task holds: the validations of the files it writes, and those of the files it reads.
HOLDS = {
    "outline": {
        "write-brief": ({"brief"}, set()),
        "find-articles": ({"wikipedia-urls"}, {"brief"}),
        "fetch-articles": (set(), {"wikipedia-urls"}),
        "review-articles": ({"article-review"}, {"wikipedia-urls"}),
        "find-references": ({"references-urls"}, {"brief", "wikipedia-urls", "article-review"}),
        "fetch-references": (set(), {"references-urls"}),
        "write-source-map": ({"source-map"}, {"brief", "wikipedia-urls", "references-urls", "article-review"}),
        "agree-coverage": ({"rulings"}, {"brief", "source-map"}),
        "settle-brief": ({"rulings"}, {"brief", "source-map"}),
        "agree-brief": ({"rulings"}, {"brief", "source-map"}),
        "write-rules": ({"rules"}, {"brief", "rulings"}),
        "slice-brief": (set(), {"brief", "rulings"}),
    },
    "pre-plan": {
        "write-page-list": ({"page-list"}, {"brief", "rules"}),
        "review-page-lists": (set(), {"brief", "page-list"}),
        "agree-page-lists": ({"rulings"}, {"brief", "page-list"}),
        "answer-brief-asks": (set(), set()),
        "rule-declined": (set(), set()),
    },
    "plan": {
        "write-claims": ({"claims"}, {"brief"}),
        "review-claims": (set(), {"brief", "claims"}),
        "agree-thin-claims": ({"rulings"}, {"brief", "claims"}),
        "decide-names": ({"names"}, {"brief", "claims", "rulings"}),
        "name-battle-people": ({"names"}, {"brief"}),
        "design-map": ({"map-design"}, {"brief", "claims", "names"}),
        "apply-map": (set(), {"brief", "map-design"}),
        "draw-rough-zones": ({"rough-zones"}, {"brief", "map-design"}),
        "write-plan": ({"plan"}, {"brief", "claims", "rulings", "names", "map-design", "rough-zones"}),
        "write-battle-plan": ({"battle-plan"}, {"brief", "rulings", "names", "map-design", "plan"}),
        "check-plan": (set(), {"brief", "rulings", "plan", "battle-plan"}),
        "check-design": (set(), {"brief", "claims", "map-design"}),
        "answer-brief-asks": ({"rulings"}, set()),
        "answer-names-asks": (set(), set()),
        "answer-design-asks": (set(), set()),
        "answer-rough-zones-asks": (set(), set()),
        "answer-plan-asks": (set(), set()),
        "rule-declined": (set(), set()),
    },
}

# `build` has one validation, of the drawn maps: the one task that holds it, and those that wait for it.
BUILD_HOLDS = {
    "draw-zones": ({"held-places"}, set()),
    "audit-maps": (set(), {"held-places"}),
    "edit-story": (set(), {"held-places"}),
}


def checked(root, monkeypatch, *names, mode="check"):  # noqa: F811
    """One batch over each workflow named, or all three, on the story under `root`, each review passed first."""
    out = {}
    for name in names or WORKFLOWS:
        workflow = early.load(name, early.STORY, monkeypatch, root / "content")
        early.passed(workflow)
        out[name] = early.batch(workflow, mode)
    return out if len(out) > 1 else out[names[0]]


def none_bad(*outcomes):
    for found in outcomes:
        bad = {label: (o.status, o.message) for label, o in found.items() if o.status in BAD}
        assert not bad, bad


def passing(found):
    return {label: (o.status, o.message) for label, o in found.items() if o.status not in early.PASSING}


def ask(story, name, line, to, answer=None, file="brief.yaml", entry="the section 020"):
    """Writes an asks file with one ask."""
    entry = {"line": line, "to": to, "file": file, "entry": entry, "says": "The earlier file is wrong here."}
    if answer:
        entry["answer"] = {"ruling": answer, "reason": "Its reason."}
    if answer == "outline":  # the overseer names the brief the answer is given on, as its context gives it
        entry["answer"]["brief"] = Brief(story).digest
    path = story / ".plan" / "asks" / f"{name}.yaml"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(dump({"asks": [entry]}))
    return path


# the changes that put one fault into the story


def no_lakes(files):
    """P3: the page list of 020 lacks a battle of the brief."""
    files[".plan/020-the-battle/pages.yaml"][2]["battles"] = []
    files[".plan/020-the-battle/battles.yaml"].pop()
    files[".plan/020-the-battle/text.yaml"]["pages"]["the-lakes"]["images"].pop(0)
    files["shared/battles/lakes-1914/battle.yaml"] = None


def late_first(files):
    """P6: the first page of 020 does not start on the brief's `first`."""
    files[".plan/020-the-battle/pages.yaml"][0]["when"] = "1914-08-27"


def late_until(files):
    """P4: a page of 010 ends before it starts."""
    files[".plan/010-the-march/pages.yaml"][1]["until"] = "1914-08-05"


def no_tally(files):
    """M5: a page of 010 has no tally, and the design sets one."""
    del files[".plan/010-the-march/map.yaml"]["the-road"]["tally"]


def no_place(files):
    """N3: a marker of 020 is named as no form of names.yaml has it."""
    files[".plan/020-the-battle/map.yaml"]["the-lakes"]["markers"]["allenstein"]["name"] = "Ortelsburg"


def no_introduction(files):
    """N6: the text plan of 020 introduces a name that names.yaml does not write."""
    files[".plan/020-the-battle/text.yaml"]["section"]["introduces"] = ["the Treaty of London"]


def two_phases(files):
    """B4: the brief gives Tannenberg two phase pages, and its plan has one phase."""
    brief = files[".plan/brief.yaml"]
    brief["sections"][1]["battles"][0]["phase_pages"] = 2
    brief["sections"][1]["battles"][0]["phase_days"] = ["1914-08-28", "1914-08-29"]
    brief["sections"][1]["pages"] = 6
    files[".plan/brief.md"] = files[".plan/brief.md"].replace("**Pages:** 5", "**Pages:** 6")


# the constraint, state by state


def test_a_class_of_the_factory_is_locked_to_its_list():
    assert validated("brief") is validated("brief") and stands("brief") is stands("brief")
    assert validated("brief").valid_types is ConstraintType.SUCCESS and issubclass(validated("brief"), Validated)
    assert stands("brief").valid_types is ConstraintType.CHECKABILITY and issubclass(stands("brief"), Stands)
    assert validated("page-list").validation == stands("page-list").validation == "page-list"
    with pytest.raises(KeyError):
        validated("no-such-file")


@pytest.mark.parametrize("mode", ["check", "run"])
def test_a_producer_without_run_in_each_state(root, monkeypatch, mode):  # noqa: F811
    """`write-page-list` of 020, a task without `run()` and a producer of a review: no file, a file with faults,
    every line held by an ask, a file that stands. A check batch and a run batch give the same."""
    task, file = "write-page-list 020", ".plan/020-the-battle/pages.yaml"

    # no file: the constraint passes, and the task's own check speaks
    early.build(root, lambda files: files.update({file: None}))
    found = checked(root, monkeypatch, "pre-plan", mode=mode)
    assert (found[task].status, found[task].message) == (
        ASKS,
        "the page list of the section 020 lacks: pages.yaml is not written",
    )
    assert found[task].context["instructions"].endswith("write_page_list.md")

    # two faults, one that may be asked of the overseer
    def two(files):
        no_lakes(files)
        files[file][3]["until"] = "1914-09-01"

    story = early.build(root, two)
    found = checked(root, monkeypatch, "pre-plan", mode=mode)
    one = found[task]
    assert (one.status, one.message) == (ASKS, "the page list of the section 020 has 2 faults")
    assert one.lacks == [
        "pages.yaml: an `until` that is not before its `when` for the page `after`",
        "pages.yaml: a page with the brief's battle `lakes-1914`",
    ]
    assert one.context["ask"] == {
        "file": str((story / ".plan/asks/page-list-020.yaml").relative_to(early.disk.ROOT)),
        "lines": [{"line": "P3 lakes-1914", "to": "overseer", "lacks": one.lacks[1]}],
    }
    assert one.context["instructions"].endswith("write_page_list.md") and one.context["section"] == "020"
    assert found["review-page-lists"].status == found["agree-page-lists"].status == BLOCKED
    assert found["agree-page-lists"].message == "the page list of the section 020 does not stand: 2 faults"
    # a reader is told the lines it waits for, though they are not its own to clear
    assert found["agree-page-lists"].context["lacks"] == one.lacks
    none_bad(found)

    # the one line left is held by an ask: the producer waits, and the overseer is asked
    story = early.build(root, no_lakes)
    ask(story, "page-list-020", "P3 lakes-1914", "overseer")
    found = checked(root, monkeypatch, "pre-plan", mode=mode)
    one = found[task]
    assert one.status == BLOCKED and one.message.startswith(
        "the page list of the section 020 waits on 1 ask to overseer, in "
    )
    assert one.message.endswith(".plan/asks/page-list-020.yaml") and one.context["waits"][0]["line"] == "P3 lakes-1914"
    assert found["answer-brief-asks"].status == ASKS and found["answer-brief-asks"].agent == "overseer"
    none_bad(found)

    # it stands
    early.build(root)
    found = checked(root, monkeypatch, "pre-plan", mode=mode)
    assert not passing(found)


@pytest.mark.parametrize("mode", ["check", "run"])
def test_a_plain_producer_in_each_state(root, monkeypatch, mode):  # noqa: F811
    """`write-brief`, a task without `run()` that is no producer of a review."""
    monkeypatch.setattr("requests.get", lambda *args, **more: pytest.fail("a test fetches nothing"))
    early.build(root, lambda files: files.update({".plan/brief.yaml": None}))
    found = checked(root, monkeypatch, "outline", mode=mode)
    assert found["write-brief"].status == ASKS and found["write-brief"].message.startswith("the brief lacks: ")
    none_bad(found)

    early.build(root, lambda files: files[".plan/brief.yaml"].update({"max_pages": 7}))
    found = checked(root, monkeypatch, "outline", mode=mode)
    one = found["write-brief"]
    assert (one.status, one.message) == (ASKS, "the brief has 1 fault")
    assert one.lacks == ["brief.yaml: 7 pages at most, its `max_pages`, and the sections have 8"]
    assert one.context["instructions"].endswith("write_brief.md") and "ask" not in one.context
    assert found["find-articles"].status == found["slice-brief"].status == BLOCKED
    assert found["slice-brief"].message == "the brief does not stand: 1 fault"
    assert found["slice-brief"].context["lacks"] == one.lacks
    none_bad(found)

    early.build(root)
    assert not passing(checked(root, monkeypatch, "outline", mode=mode))


def test_the_failures_of_a_review_carry_the_lines_of_the_validation(root, monkeypatch):  # noqa: F811
    """Winslow asks a producer for the failures of a review before its success constraints run. The signal of the
    failures then carries the validation's lines too, so one start of the agent answers both."""
    early.build(root, late_until)
    workflow = early.load("pre-plan", early.STORY, monkeypatch, root / "content")
    editor = next(task for task in workflow.tasks if task.get_name() == "review-page-lists")
    producer = next(task for task in workflow.tasks if task.get_name() == "write-page-list" and task.section == "010")
    prints = editor.get_fingerprints()
    editor.write_review({producer.identity_key: [{"says": "The page tells too much."}]}, prints)
    found = early.batch(workflow)
    one = found["write-page-list 010"]
    assert (one.status, one.message) == (ASKS, "the reviews have failures")
    assert one.context["failures"] and one.lacks == [
        "pages.yaml: an `until` that is not before its `when` for the page `the-road`"
    ]
    assert found["review-page-lists"].status == BLOCKED
    none_bad(found)


# every task of the three workflows


@pytest.mark.parametrize("name", WORKFLOWS)
def test_each_task_holds_the_validations_of_its_files_in_the_right_list(root, monkeypatch, name):  # noqa: F811
    early.build(root)
    tasks = early.load(name, early.STORY, monkeypatch, root / "content").tasks
    assert {task.get_name() for task in tasks} == set(HOLDS[name])
    answered = {
        (task.role, validation) for task in tasks if getattr(task, "role", None) for validation in task.validations
    }
    for task in tasks:
        held = task._constraint_instances
        for kind, constraints in held.items():
            for constraint in constraints:
                # each class of the factory in its own list, and no gate in a list that only holds back a run
                assert not isinstance(constraint, Validated) or kind is ConstraintType.SUCCESS, task
                assert not isinstance(constraint, Stands) or kind is ConstraintType.CHECKABILITY, task
        assert not held.get(ConstraintType.RUNNABILITY), f"{task}: a gate that holds back a run alone"
        writes = {c.validation for c in held.get(ConstraintType.SUCCESS, ()) if isinstance(c, Validated)}
        reads = {c.validation for c in held.get(ConstraintType.CHECKABILITY, ()) if isinstance(c, Stands)}
        assert (writes, reads) == HOLDS[name][task.get_name()], task
        assert not writes & reads, f"{task} waits on the file it writes"
        if task.is_noop:
            # a task without run() that a success constraint rejects is FAILED, and the launcher starts nobody: these two only ask
            others = [c for c in held.get(ConstraintType.SUCCESS, ()) if not isinstance(c, (Validated, MarksHold))]
            assert not others, f"{task}: {others}"
        for validation in writes:
            assert task.get_agent_name(), task
            for role in asks.ASKED.get(validation, ()):
                assert (role, validation) in answered, f"no task of {name} answers an ask to {role} on {validation}"


def test_every_validation_has_a_producer():
    holds = (*HOLDS.values(), BUILD_HOLDS)
    written = {validation for tasks in holds for writes, _ in tasks.values() for validation in writes}
    assert written == set(rules.VALIDATIONS)
    assert set(asks.ASKED) <= set(rules.VALIDATIONS)


def test_the_tasks_of_the_build_hold_the_held_places_and_no_other_validation(root, monkeypatch):  # noqa: F811
    early.build(root)
    tasks = early.load("build", early.STORY, monkeypatch, root / "content").tasks
    held = {}
    for task in tasks:
        of = {kind: {one.validation for one in task._constraint_instances.get(kind, ()) if isinstance(one, base)}
              for kind, base in ((ConstraintType.SUCCESS, Validated), (ConstraintType.CHECKABILITY, Stands))}
        if any(of.values()):
            held[task.get_name()] = (of[ConstraintType.SUCCESS], of[ConstraintType.CHECKABILITY])
    assert held == BUILD_HOLDS
    answered = {(task.role, name) for task in tasks if getattr(task, "role", None) for name in task.validations}
    assert answered == {(role, "held-places") for role in asks.ASKED["held-places"]}


@pytest.mark.parametrize("name", ["pre-plan", "plan", "build"])
def test_an_ask_of_the_overseer_waits_for_who_gives_the_rulings(root, monkeypatch, name):  # noqa: F811
    early.build(root)
    tasks = early.load(name, early.STORY, monkeypatch, root / "content").tasks
    answers = {task.get_name() for task in tasks if getattr(task, "role", None) == "overseer"}
    assert answers and answers <= set(launcher.RULINGS)


# the asks, read alone


def test_an_ask_holds_its_line_and_nothing_else(root):  # noqa: F811
    story = early.build(root, no_lakes, settle=False)
    plain = rules.run("page-list", story, section="020")
    (line,) = plain.faults
    assert (line.key, line.ask, plain.held, plain.own) == ("P3 lakes-1914", "overseer", (), (line,))

    file = ask(story, "page-list-020", "P3 lakes-1914", "overseer")
    held = rules.run("page-list", story, section="020")
    assert held.held == (line,) and held.own == () and held.faults == (line,)
    assert asks.open_to(story, "overseer", ("page-list",)) == [
        {
            "asks": ".plan/asks/page-list-020.yaml",
            "line": "P3 lakes-1914",
            "to": "overseer",
            "lacks": [line.line],
            "file": "brief.yaml",
            "entry": "the section 020",
            "says": "The earlier file is wrong here.",
        }
    ]
    assert asks.open_to(story, "names", ("page-list",)) == [] and asks.open_to(story, "overseer", ("plan",)) == []

    # to the wrong role, on no line, and twice: each holds nothing and gives a line of its own
    for change, said in (
        ({"to": "names"}, "asks/page-list-020.yaml: `to: overseer`, who answers this line, and it has names, "),
        ({"line": "P1 the-lakes"}, "asks/page-list-020.yaml: the key of a line of now that may be asked, "),
    ):
        data = yaml.safe_load(file.read_text())
        file.write_text(dump({"asks": [{**data["asks"][0], **change}]}))
        found = rules.run("page-list", story, section="020")
        assert found.held == () and line in found.own and found.lines[1].startswith(said), found.lines
        assert asks.open_to(story, "overseer", ("page-list",)) == []
        file.write_text(dump(data))

    # an answer gives the line back, and a second ask of the line holds nothing
    answered = ask(story, "page-list-020", "P3 lakes-1914", "overseer", "stands")
    found = rules.run("page-list", story, section="020")
    assert found.held == () and found.own == (line,) and found.answers[0]["ruling"] == "stands"
    data = yaml.safe_load(answered.read_text())
    second = {key: value for key, value in data["asks"][0].items() if key != "answer"}
    answered.write_text(dump({"asks": [data["asks"][0], second]}))
    found = rules.run("page-list", story, section="020")
    assert found.held == () and "one ask only on a line" in found.lines[1]
    assert asks.open_to(story, "overseer", ("page-list",)) == []

    # an answer with a fault of form is the owner's: the line is held, and the owner is told
    data["asks"][0]["answer"] = {"ruling": "maybe", "reason": "Its reason."}
    answered.write_text(dump({"asks": data["asks"]}))
    found = rules.run("page-list", story, section="020")
    (waiting,) = asks.open_to(story, "overseer", ("page-list",))
    assert (
        found.held == (line,)
        and found.faults == (line,)
        and "`ruling` as stands, changed, outline or plan" in waiting["fault"][0]
    )

    # an asks file that is no YAML is a line, and never an exception
    answered.write_text("asks: [")
    found = rules.run("page-list", story, section="020")
    assert found.held == () and found.lines[1].startswith("asks/page-list-020.yaml is no YAML")


def test_only_the_overseer_rules_that_the_outline_runs_again(root):  # noqa: F811
    story = early.build(root, no_place, settle=False)
    (line,) = [fault for fault in rules.run("plan", story, section="020").faults if fault.rule == "N3"]
    ask(story, "plan-020", line.key, "names", "outline", file="names.yaml", entry="the place Ortelsburg")
    found = rules.run("plan", story, section="020")
    (waiting,) = asks.open_to(story, "names", ("plan",))
    assert line in found.held and "the overseer alone rules `outline`" in waiting["fault"][0]


def test_plan_is_a_ruling_on_the_held_places_alone(root):  # noqa: F811
    """In `plan` and before it, a plan that must change is changed there. So the ruling answers nothing in another asks
    file: the line stays with the owner, who is told."""
    story = early.build(root, no_lakes, settle=False)
    ask(story, "page-list-020", "P3 lakes-1914", "overseer", "plan")
    (waiting,) = asks.open_to(story, "overseer", ("page-list",))
    assert waiting["fault"] == [
        "asks/page-list-020.yaml: `ruling` as stands, changed or outline: `plan` answers a line of `build` alone for "
        "the answer to the ask on `P3 lakes-1914`"
    ]


# the road: each row of the spec's table


def road(root, monkeypatch, workflow, change, task, name, role, answers, line, **entry):  # noqa: F811
    """A fault that may be asked, step by step: the producer is asked, with the key; with the ask it waits and the
    owner's task asks; with the answer `stands` the line is the producer's again. Returns the story's folder."""
    story = early.build(root, change)
    found = checked(root, monkeypatch, workflow)
    one = found[task]
    assert one.status == ASKS and one.agent and any(line in lack for lack in one.lacks), (one.status, one.message)
    (may,) = [each for each in one.context["ask"]["lines"] if line in each["lacks"]]
    assert may["to"] == role and one.context["ask"]["file"].endswith(f".plan/asks/{name}.yaml")
    # the agent may write the file the line is in: it is under the folder its context names, or its own file
    assert found[answers].status in early.PASSING
    none_bad(found)

    ask(story, name, may["line"], role, **entry)
    found = checked(root, monkeypatch, workflow)
    assert found[task].status == BLOCKED and f"to {role}" in found[task].message, found[task].message
    owner = found[answers]
    assert owner.status == ASKS and (owner.agent == role or owner.agent.startswith(f"{role}-"))
    assert [each["line"] for each in owner.context["asks"]] == [may["line"]]
    assert owner.context["instructions"].endswith(f"{answers.split()[0].replace('-', '_')}.md")
    # nobody else is asked for the answer: the owner of another section, or another role
    others = [label for label, one in found.items() if label.startswith("answer-") and label != answers]
    assert all(found[label].status in early.PASSING for label in others), others
    none_bad(found)

    ask(story, name, may["line"], role, "stands", **entry)
    found = checked(root, monkeypatch, workflow)
    one = found[task]
    assert one.status == ASKS and any(line in lack for lack in one.lacks)
    assert [(each["line"], each["ruling"]) for each in one.context["answers"]] == [(may["line"], "stands")]
    assert all(line not in each["lacks"] for each in one.context.get("ask", {}).get("lines", []))
    assert found[answers].status in early.PASSING or found[answers].message != owner.message
    none_bad(found)
    return story, may["line"]


def test_row_1_a_battle_of_the_page_list_and_the_brief(root, monkeypatch):  # noqa: F811
    story, key = road(
        root,
        monkeypatch,
        "pre-plan",
        no_lakes,
        "write-page-list 020",
        "page-list-020",
        "overseer",
        "answer-brief-asks",
        "a page with the brief's battle `lakes-1914`",
    )
    # the brief is not changed here: the overseer rules that the outline runs again, and everything waits
    ask(story, "page-list-020", key, "overseer", "outline")
    found = checked(root, monkeypatch, "pre-plan")
    one = found["write-page-list 020"]
    assert one.status == BLOCKED and "waits for `outline` to run again" in one.message
    assert found["answer-brief-asks"].status in early.PASSING
    assert not [o for o in found.values() if o.status == ASKS]
    none_bad(found)


def test_an_answer_outline_holds_its_line_while_the_brief_is_the_one_it_names(root):  # noqa: F811
    """The overseer's answer `outline` names the brief it is given on. Once the outline has changed the brief and
    the line still stands, the line is the asker's own again, with the answer: nothing waits for ever."""
    story = early.build(root, no_lakes, settle=False)
    file = ask(story, "page-list-020", "P3 lakes-1914", "overseer", "outline")
    held = rules.run("page-list", story, section="020")
    (line,) = held.faults
    assert held.held == (line,) and held.own == () and held.waits[0]["ruling"] == "outline"
    assert asks.open_to(story, "overseer", ("page-list",)) == []

    # the outline ran: the brief is another one, and the line is still there
    brief = story / ".plan" / "brief.md"
    brief.write_text(brief.read_text().replace("What the story is.", "What the story is, said anew."))
    found = rules.run("page-list", story, section="020")
    assert found.held == () and found.own == (line,) and found.waits == ()
    (answer,) = found.answers
    assert answer["ruling"] == "outline" and answer["since"].startswith("The brief has changed since this answer")
    assert asks.open_to(story, "overseer", ("page-list",)) == []

    # an answer `outline` that names no brief has a fault of form, which is the overseer's: the line stays held
    data = yaml.safe_load(file.read_text())
    del data["asks"][0]["answer"]["brief"]
    file.write_text(dump(data))
    found = rules.run("page-list", story, section="020")
    (waiting,) = asks.open_to(story, "overseer", ("page-list",))
    assert found.held == (line,) and "`brief`, the digest of the brief as your context gives it" in waiting["fault"][0]


def test_the_overseer_is_given_the_brief_to_name_in_an_answer(root, monkeypatch):  # noqa: F811
    story = early.build(root, no_lakes)
    ask(story, "page-list-020", "P3 lakes-1914", "overseer")
    owner = checked(root, monkeypatch, "pre-plan")["answer-brief-asks"]
    assert owner.status == ASKS and owner.context["brief"] == Brief(story).digest


def test_row_2_the_dates_of_the_page_list_and_the_brief(root, monkeypatch):  # noqa: F811
    road(
        root,
        monkeypatch,
        "pre-plan",
        late_first,
        "write-page-list 020",
        "page-list-020",
        "overseer",
        "answer-brief-asks",
        "the brief's `first`, 1914-08-26, as the `when` of its first page",
    )


def test_the_asks_of_two_sections_reach_the_overseer_in_one_check(root, monkeypatch):  # noqa: F811
    """An asks file is of one section, and the overseer's task lists the asks of every section that wait: two dates
    of the brief that two page lists refuse are answered in one sitting."""

    def two(files):
        late_first(files)
        files[".plan/010-the-march/pages.yaml"][2]["when"] = "1914-08-19"

    story = early.build(root, two)
    ask(story, "page-list-010", "P6 last", "overseer", entry="the section 010")
    ask(story, "page-list-020", "P6 first", "overseer")
    found = checked(root, monkeypatch, "pre-plan")
    owner = found["answer-brief-asks"]
    assert owner.status == ASKS and owner.message == "2 asks wait for an answer"
    assert [(each["asks"], each["line"]) for each in owner.context["asks"]] == [
        (".plan/asks/page-list-010.yaml", "P6 last"),
        (".plan/asks/page-list-020.yaml", "P6 first"),
    ]
    assert {found[f"write-page-list {section}"].status for section in ("010", "020")} == {BLOCKED}
    none_bad(found)


def test_row_2_in_the_plan_the_same_line_is_the_plans(root, monkeypatch):  # noqa: F811
    road(
        root,
        monkeypatch,
        "plan",
        late_first,
        "write-plan 020",
        "plan-020",
        "overseer",
        "answer-brief-asks",
        "the brief's `first`, 1914-08-26, as the `when` of its first page",
    )


def test_row_3_a_source_with_no_row_is_the_researchers_own(root, monkeypatch):  # noqa: F811
    def no_row(files):
        files[".plan/sources.md"] = files[".plan/sources.md"].replace(
            '| `book.txt` | Showalter, "Tannenberg" | scholarly | all of it (010, 020) |\n', ""
        )
        files[".plan/sources.yaml"]["read"] = {"010": ["Tannenberg.wiki"], "020": ["Tannenberg.wiki"]}
        files[".plan/sources.yaml"]["coverage"] = {"010": ["wikipedia"], "020": ["wikipedia"]}
        files[".plan/sources.yaml"]["battles"]["lakes-1914"]["files"] = ["Tannenberg.wiki"]
        files[".plan/rulings.yaml"]["coverage"] = [
            {"section": number, "reason": "As it is."} for number in ("010", "020")
        ]

    story = early.build(root, no_row)
    found = checked(root, monkeypatch, "plan")
    one = found["write-claims 020"]
    assert one.status == ASKS and one.agent == "researcher-020" and "ask" not in one.context
    assert [line for line in one.lacks if "`book.txt`" in line and line.startswith("sources.md: a row")] == [
        "sources.md: a row under `## Works` for `book.txt`, which the claim 020.1 and 1 more quote"
    ]
    assert found["review-claims 020"].status == BLOCKED
    none_bad(found)
    # no ask goes anywhere: the line has no key, and an ask on it holds nothing
    ask(story, "claims-020", "L1 book.txt", "overseer", file="sources.md", entry="the row of book.txt")
    again = checked(root, monkeypatch, "plan")
    assert again["write-claims 020"].status == ASKS and len(again["write-claims 020"].lacks) == len(one.lacks) + 1
    assert all(again[task].status in early.PASSING for task in again if task.startswith("answer-"))
    # the researcher adds the row, with a kind that is no kind alone, and is told so
    (story / ".plan" / "asks" / "claims-020.yaml").unlink()
    text = story / ".plan" / "sources.md"
    row = '| `book.txt` | Showalter, "Tannenberg" | scholarly, in part | all of it |\n'
    text.write_text(text.read_text().replace("\n\n## 010 the-march", f"\n{row}\n## 010 the-march", 1))
    kind = checked(root, monkeypatch, "plan")["write-claims 020"]
    assert kind.status == ASKS and any("a kind alone in the Kind cell" in lack for lack in kind.lacks)
    text.write_text(text.read_text().replace("scholarly, in part", "scholarly"))
    assert checked(root, monkeypatch, "plan")["write-claims 020"].status in early.PASSING


def test_row_4_a_place_with_no_name(root, monkeypatch):  # noqa: F811
    story, key = road(
        root,
        monkeypatch,
        "plan",
        no_place,
        "write-plan 020",
        "plan-020",
        "names",
        "answer-names-asks",
        "a form of names.yaml, in place of `Ortelsburg`",
        file="names.yaml",
        entry="the places",
    )
    # the names agent adds the place and answers `changed`: the line is gone, and nothing waits
    names = story / ".plan" / "names.yaml"
    data = yaml.safe_load(names.read_text())
    data["places"].append({"name": "Ortelsburg", "today": "Szczytno, Poland", "years": "whole story", "section": "020"})
    names.write_text(dump(data))
    ask(story, "plan-020", key, "names", "changed", file="names.yaml", entry="the places")
    found = checked(root, monkeypatch, "plan")
    assert found["answer-names-asks"].status in early.PASSING and found["decide-names"].status in early.PASSING
    one = found["write-plan 020"]
    assert one.status in early.PASSING or not any("Ortelsburg" in lack for lack in one.lacks), one.lacks
    none_bad(found)


def test_row_11_an_introduction_with_no_name(root, monkeypatch):  # noqa: F811
    story, key = road(
        root,
        monkeypatch,
        "plan",
        no_introduction,
        "write-plan 020",
        "plan-020",
        "names",
        "answer-names-asks",
        "words that names.yaml writes, in place of `Treaty`, `London`",
        file="names.yaml",
        entry="the rules",
    )
    # the names agent writes the name into a rule and answers `changed`: the line is gone, and nothing waits
    names = story / ".plan" / "names.yaml"
    data = yaml.safe_load(names.read_text())
    data["rules"] = [*(data.get("rules") or []), "The agreement of 26 April 1915 is the Treaty of London."]
    names.write_text(dump(data))
    ask(story, "plan-020", key, "names", "changed", file="names.yaml", entry="the rules")
    found = checked(root, monkeypatch, "plan")
    assert found["answer-names-asks"].status in early.PASSING and found["decide-names"].status in early.PASSING
    one = found["write-plan 020"]
    assert one.status in early.PASSING or not any("Treaty" in lack for lack in one.lacks), one.lacks
    none_bad(found)


def test_row_5_a_commander_is_the_battle_plans_own_or_the_names_task(root, monkeypatch):  # noqa: F811
    def other_form(files):
        plan = files[".plan/020-the-battle/battles/tannenberg-1914.yaml"]
        plan["sides"][1]["units"][0]["commander"] = "Aleksandr Samsonov"

    early.build(root, other_form)
    found = checked(root, monkeypatch, "plan")
    one = found["write-battle-plan 020 tannenberg-1914"]
    assert one.status == ASKS and one.agent == "battle-coordinator-020-tannenberg-1914" and "ask" not in one.context
    assert any(
        "`Alexander Samsonov`, the `name` of names.yaml, in place of its other form" in lack for lack in one.lacks
    )
    assert found["check-plan 020"].status == BLOCKED
    none_bad(found)

    def unknown(files):
        plan = files[".plan/020-the-battle/battles/tannenberg-1914.yaml"]
        plan["sides"][1]["units"][0]["commander"] = "Vasily Artamonov"

    # a commander the names lack is asked of the names role by its own task, as before
    early.build(root, unknown)
    found = checked(root, monkeypatch, "plan")
    one = found["name-battle-people"]
    assert one.status == ASKS and one.agent == "names" and "Vasily Artamonov" in str(one.context["unnamed"])
    none_bad(found)


def test_row_6_a_zone_and_a_page(root, monkeypatch):  # noqa: F811
    _, key = road(
        root,
        monkeypatch,
        "plan",
        no_tally,
        "write-plan 010",
        "plan-010",
        "map-architect",
        "answer-design-asks",
        "its `tally`, since the map design sets one, for the page `the-road`",
        file="map-design.yaml",
        entry="tally",
    )
    assert key == "M5 the-road"


def test_row_6_a_zone_outside_the_days_of_its_page(root, monkeypatch):  # noqa: F811
    def later(files):
        files[".plan/map-design.yaml"]["zones"][1]["stands"] = [{"from": "1915"}]

    road(
        root,
        monkeypatch,
        "plan",
        later,
        "write-plan 020",
        "plan-020",
        "map-architect",
        "answer-design-asks",
        "no zone `russia-1914`, which stands 1915 to the end",
        file="map-design.yaml",
        entry="the zone russia-1914",
    )


def test_row_6_a_box_outside_the_extent_of_the_design(root, monkeypatch):  # noqa: F811
    """M4: the page's `bbox` is the section coordinator's and the `extent` the map architect's."""

    def wide(files):
        # so wide a box shows Germany's rough shape too, and the page lists the zone, as M7 asks
        files[".plan/020-the-battle/map.yaml"]["after"] |= {"bbox": [9.0, 53.0, 21.0, 54.5], "zones": ["germany-1914"]}

    _, key = road(
        root,
        monkeypatch,
        "plan",
        wide,
        "write-plan 020",
        "plan-020",
        "map-architect",
        "answer-design-asks",
        "a `bbox` inside the `extent` of the map design",
        file="map-design.yaml",
        entry="extent",
    )
    assert key == "M4 after"


FRAME = (17.5, 51.5, 22.5, 56.0)  # holds the frame of every page of the story, on each screen
ROUGH = ".plan/rough-zones.yaml"


def in_frame(files):
    """M7: Germany's rough shape lies in the frame of every page, and one page of 020 does not list Germany."""
    files[ROUGH]["lines"]["germany-1914"] = island(*FRAME)
    for page in ("the-lakes", "the-end"):
        files[".plan/020-the-battle/map.yaml"][page]["zones"] = ["germany-1914"]


def test_row_12_a_zone_with_land_in_the_frame_of_a_page(root, monkeypatch):  # noqa: F811
    """M7: `map.yaml` is the section coordinator's and the rough shape the zone planner's, who has a task that
    answers."""
    _, key = road(
        root,
        monkeypatch,
        "plan",
        in_frame,
        "write-plan 020",
        "plan-020",
        "zone-planner",
        "answer-rough-zones-asks",
        "its rough shape (a guess) holds 100.0% of a laptop, bare, for the page `after`",
        file="rough-zones.yaml",
        entry="the zone germany-1914",
    )
    assert key == "M7 germany-1914 after"


def test_the_rough_zones_are_drawn_before_a_section_is_planned(root, monkeypatch):  # noqa: F811
    """With no `rough-zones.yaml` the zone planner is asked for it, and no section is planned: a plan written
    without the shapes would pass M7 unjudged."""
    early.build(root, lambda files: files.update({ROUGH: None}))
    found = checked(root, monkeypatch, "plan")
    one = found["draw-rough-zones"]
    assert (one.status, one.message, one.agent) == (
        ASKS,
        "the rough zones are not drawn: rough-zones.yaml is not written",
        "zone-planner",
    )
    assert one.context["file"].endswith("content/a-story/.plan/rough-zones.yaml")
    assert one.context["instructions"].endswith("zone_planner/draw_rough_zones.md")
    for task in ("write-plan 010", "write-plan 020"):
        assert (found[task].status, found[task].message) == (BLOCKED, "the rough zones are not drawn")
    none_bad(found)


def test_a_zone_the_design_changes_is_drawn_again_and_no_other_change_asks(root, monkeypatch):  # noqa: F811
    """A rerun, by itself. A zone whose `land` changed after the sections were planned asks the zone planner, with
    the digest to write, and every section waits meanwhile and asks nobody. A change of a zone's `pages` or of a
    colour moves no border: it asks nobody for a shape."""
    story = early.build(root)
    file = story / ".plan" / "map-design.yaml"

    def redesign(change):
        design = yaml.safe_load(file.read_text())
        change(design)
        file.write_text(dump(design))
        return checked(root, monkeypatch, "plan")

    def other(design):
        design["zones"][0]["pages"] = {"010": ["the-road"], "020": ["tannenberg"]}
        design["families"][1]["color"] = "#b03a2e"

    found = redesign(other)
    assert found["draw-rough-zones"].status in early.PASSING, found["draw-rough-zones"].message
    assert not [task for task, one in found.items() if one.agent == "zone-planner" and one.status == ASKS]

    found = redesign(lambda design: design["zones"][0].update({"land": "Its land after the war."}))
    one = found["draw-rough-zones"]
    assert (one.status, one.message, one.agent) == (ASKS, "the rough zones have 1 fault", "zone-planner")
    assert one.lacks[0].startswith("rough-zones.yaml: `germany-1914` drawn again from its `land` and `basis`")
    for task in ("write-plan 010", "write-plan 020"):
        assert found[task].status == BLOCKED and "the rough zones do not stand" in found[task].message
    # `apply-map` has the new colour to write into story.yaml, which is its own run and no agent's work
    none_bad({task: one for task, one in found.items() if task != "apply-map"})


def box(zone, *edges):
    """A zone's drawing: a box, of the family the zone's id opens with."""
    west, south, east, north = edges
    ring = [[west, south], [east, south], [east, north], [west, north], [west, south]]
    return json.dumps({"type": "Feature", "properties": {"family": zone.split("-")[0]},
                       "geometry": {"type": "Polygon", "coordinates": [ring]}})


OUT_OF_FRAME = {"germany-1914": (10.5, 50.5, 16.0, 59.5), "russia-1914": (24.0, 50.5, 29.5, 59.5)}


def kept_from_020(files):
    """The design gives Germany to one page of 020, which lists it, and to every page of 010. Each zone has a
    drawing, so the stages can be made."""
    files[".plan/map-design.yaml"]["zones"][0]["pages"] = {"020": ["tannenberg"]}
    for zone, edges in OUT_OF_FRAME.items():
        files[f"shared/zones/{zone}.geojson"] = box(zone, *edges)


def stage_zones(root, monkeypatch):  # noqa: F811
    """The run of the real task `stage-zones`, and the workflow it is of. Winslow runs it by itself once the
    keeper's zones stand, which takes a zone generator and an audit that this story does not have."""
    workflow = early.load("build", early.STORY, monkeypatch, root / "content")
    early.passed(workflow)
    next(task for task in workflow.tasks if task.get_name() == "stage-zones").run()
    return workflow


def test_the_maps_of_a_section_wait_where_a_drawing_leaves_land_bare(root, monkeypatch):  # noqa: F811
    """`build`: once the zones are drawn M7 reads the drawings, and a page can get a line it did not have in
    `plan`. For a zone the design does not give the page no rule can answer: the cartographer's task of that
    section then waits, with the lines, before a page of it is drawn."""

    def drawn(story):
        workflow = stage_zones(root, monkeypatch)
        (task,) = [one for one in workflow.tasks if one.get_name() == "draw-maps" and one.section == "020"]
        said, runner = {}, type(workflow.runner)
        original = runner.set_status

        def set_status(self, task, status, batch_uuid, *args, **more):
            said.update(message=more.get("message"), context=more.get("context"))
            return original(self, task, status, batch_uuid, *args, **more)

        runner.set_status = set_status
        try:
            workflow.runner.check([task])
        finally:
            runner.set_status = original
        return str(workflow.store[task]), said.get("message") or "", said.get("context") or {}

    status, message, _ = drawn(early.build(root, kept_from_020))
    assert "leaves land bare" not in message and "stage-zones" not in message, (status, message)

    def in_frame(files):
        kept_from_020(files)
        files["shared/zones/germany-1914.geojson"] = box("germany-1914", *FRAME)

    story = early.build(root, in_frame)
    status, message, context = drawn(story)
    assert status == BLOCKED, (status, message)
    assert message == (
        "the plan of the section 020 leaves land bare, by the zones as they are drawn: 3 lines; `plan` runs "
        "again, then `build`"
    )
    assert len(context["lacks"]) == 3
    assert all("`germany-1914` under `bare` with the reason, or an ask to the map architect, who does not give it "
               "to this page" in line for line in context["lacks"])


def test_a_held_place_goes_to_the_map_keeper_then_to_the_overseer(root, monkeypatch):  # noqa: F811
    """H3 in `build`: a drawn marker in the wrong zone asks the map keeper, with the line, and the audit of the maps and
    the editor wait. An ask blocks the keeper and asks the overseer. `plan` holds the line and asks nobody, until the
    word is changed in the plan. `changed` with the point put right leaves nothing."""
    for name in ("lacks", "opens_atlas", "rerun_wanted", "loads"):  # the test draws its zones, and runs no generator
        monkeypatch.setattr(Zones, name, lambda self: [])
    monkeypatch.setattr(Zones, "standing_pairs", lambda self, fresh=False: ([], None))  # nor the engine's report
    for name in ("lacks", "regenerate_wanted", "check_lacks"):  # nor the book's checks of the pages
        monkeypatch.setattr(SectionMaps, name, lambda self: [])
    key, place = "H3 allenstein tannenberg russia", "the marker `allenstein` in land of `russia`"
    waits = ("audit-maps 010", "audit-maps 020", "edit-story")

    def batch():
        workflow = early.load("build", early.STORY, monkeypatch, root / "content")
        for name in ("export-plan", "stage-zones"):  # Winslow's own work, which a check batch does not run
            next(task for task in workflow.tasks if task.get_name() == name).run()
        for kind in {type(task) for task in workflow.tasks if task.get_name() in ("write-texts", "build-battle")}:
            for gate in ("can_check", "check"):  # the editor is asked nothing before its producers stand
                monkeypatch.setattr(kind, gate, lambda self: True)
        early.passed(workflow)
        return early.batch(workflow)

    def says_it(found):
        return [label for label in waits if "held places" in (found[label].message or "")]

    story = early.build(root, lambda files: drawn(files, holder="russia"))
    found = batch()
    one = found["draw-zones"]
    assert (one.status, one.message, one.agent) == (ASKS, "the held places of the maps have 1 fault", "map-keeper")
    assert len(one.lacks) == 1 and place in one.lacks[0]
    assert one.context["instructions"].endswith("map_keeper/draw_zones.md")
    assert one.context["ask"]["file"].endswith(".plan/asks/held-places.yaml")
    assert one.context["ask"]["lines"] == [{"line": key, "to": "overseer", "lacks": one.lacks[0]}]
    for label in waits:
        assert (found[label].status, found[label].message) == (
            BLOCKED, "the held places of the maps do not stand: 1 fault"), label
    assert found["answer-holder-asks"].status in early.PASSING

    # the keeper finds its zone right: it waits, and the overseer is asked
    ask(story, "held-places", key, "overseer", file="map.yaml", entry="the marker `allenstein`")
    found = batch()
    one, owner = found["draw-zones"], found["answer-holder-asks"]
    assert one.status == BLOCKED and "wait on 1 ask to overseer" in one.message
    assert (owner.status, owner.agent) == (ASKS, "overseer")
    assert owner.context["instructions"].endswith("overseer/answer_holder_asks.md")
    assert [each["line"] for each in owner.context["asks"]] == [key]
    assert says_it(found) == list(waits)

    # the holder is wrong: nobody is asked, in this round and in the next
    ask(story, "held-places", key, "overseer", "plan", file="map.yaml", entry="the marker `allenstein`")
    for _ in range(2):
        found = batch()
        one = found["draw-zones"]
        assert one.status == BLOCKED and one.message.startswith(
            "the held places of the maps wait for `plan` to run again: the overseer answered that the plan must change"
        ), one.message
        assert found["answer-holder-asks"].status in early.PASSING and says_it(found) == list(waits)
    # a new word that the drawn zones do not show either is the keeper's line, with no answer on it
    (file,) = (story / ".plan").glob("020-*/map.yaml")
    word = file.read_text()
    file.write_text(word.replace("holder: russia", "holder: britain"))
    one = batch()["draw-zones"]
    assert one.status == ASKS and "in land of `britain`" in one.lacks[0] and "answers" not in one.context
    file.write_text(word)
    plan = yaml.safe_load(file.read_text())
    plan["tannenberg"]["markers"]["allenstein"]["holder"] = "germany"
    file.write_text(dump(plan))
    found = batch()
    assert found["draw-zones"].status in early.PASSING, found["draw-zones"].message
    assert found["answer-holder-asks"].status in early.PASSING and not says_it(found)

    # the point is wrong: the overseer puts it right
    story = early.build(root, lambda files: drawn(files, holder="russia"))
    ask(story, "held-places", key, "overseer", "changed", file="markers.yaml", entry="the marker `allenstein`")
    found = batch()
    assert found["draw-zones"].status == ASKS and found["draw-zones"].context["answers"][0]["ruling"] == "changed"
    (story / "shared/markers.yaml").write_text(dump({"allenstein": {"lnglat": [20.5, 53.5], "label": "Allenstein"}}))
    found = batch()
    assert found["draw-zones"].status in early.PASSING and not says_it(found)


def test_the_maps_wait_from_the_drawing_on_and_go_on_once_the_plan_is_put_right(root, monkeypatch):  # noqa: F811
    """One story through `plan`, `build`, `plan` and `build`, with no file changed by hand but the ones an agent
    writes. The rough shapes give no line, so `plan` passes and the maps do not wait. A drawing that shows no new
    land changes nothing. A drawing that does shows Germany's land on pages of both sections that do not list it.
    The design gives the zone to the pages of 010: `stage-zones` adds it there by rule, the maps of 010 do not
    wait, and `plan` asks nobody of 010 and leaves its plan as it was. The design does not give it to the pages
    of 020: the maps of 020 wait, and the same lines ask the section coordinator in `plan`, since the answer of
    the validation is not kept past a drawing that was not there when it was given. With each page put right the
    maps wait no longer, and nobody opened the gate."""
    from story.fullplan import FullPlan
    from story.pagelists import PageLists
    from story.zonepatches import FILE

    story = early.build(root, kept_from_020)

    def maps():
        found = early.batch(stage_zones(root, monkeypatch))
        return {label: (one.status, one.message) for label, one in found.items() if label.startswith("draw-maps")}

    def draw(*edges):
        (story / "shared" / "zones" / "germany-1914.geojson").write_text(box("germany-1914", *edges))

    def plan_of_010():
        (file,) = (story / ".plan").glob("010-*/map.yaml")
        return file.read_bytes(), FullPlan(story, PageLists(story).of("010")).fingerprint()

    assert not passing(checked(root, monkeypatch, "plan"))
    before, planned = maps(), plan_of_010()
    assert set(before) == {"draw-maps 010", "draw-maps 020"}
    assert "bare" not in str(before) and "stage-zones" not in str(before)
    draw(10.5, 51.0, 16.0, 59.0)
    assert maps() == before and not (story / ".plan" / FILE).exists()

    draw(*FRAME)
    held = maps()
    assert yaml.safe_load((story / ".plan" / FILE).read_text()) == {
        page: {"zones": ["germany-1914"]} for page in ("mobilisation", "the-border")
    }
    assert held["draw-maps 010"] == before["draw-maps 010"]
    assert held["draw-maps 020"][0] == BLOCKED
    assert "leaves land bare, by the zones as they are drawn" in held["draw-maps 020"][1]
    found = checked(root, monkeypatch, "plan")
    asked = {label: one for label, one in found.items() if one.status == ASKS}
    assert set(asked) == {"write-plan 020"} and plan_of_010() == planned
    (file,) = (story / ".plan").glob("020-*/map.yaml")
    plan = yaml.safe_load(file.read_text())
    for line in asked["write-plan 020"].lacks:
        assert "`germany-1914` under `bare` with the reason" in line and "an ask to the map architect" in line
        plan[line.rsplit("`", 2)[1]]["bare"] = {"germany-1914": "The page shows the lakes alone."}
    file.write_text(dump(plan))
    assert not passing(checked(root, monkeypatch, "plan"))
    assert maps() == before and plan_of_010() == planned

    # a line of another rule is the plan's own business: the gate holds the maps for M7 alone
    plan = yaml.safe_load(file.read_text())
    plan["tannenberg"]["routes"][0].pop("why")
    file.write_text(dump(plan))
    assert rules.run("plan", story, section="020").lines and "bare" not in str(maps())


def test_a_story_planned_before_the_rule_needs_no_rough_zones(root, monkeypatch):  # noqa: F811
    """No built story is opened again: for a story of PLANNED_BEFORE_M7, which has no `rough-zones.yaml`, the zone
    planner is asked for nothing and each section's plan stands as it did."""
    early.build(root, lambda files: files.update({ROUGH: None}))
    # Each module took the list by name when it was loaded, a workflow's own among them. So the workflow is loaded
    # first: a module loaded after the change would take the changed list and keep it for every test after this.
    early.load("plan", early.STORY, monkeypatch, root / "content")
    for module in list(sys.modules.values()):
        if getattr(module, "PLANNED_BEFORE_M7", None) is not None:
            monkeypatch.setattr(module, "PLANNED_BEFORE_M7", (early.STORY,))
    assert not passing(checked(root, monkeypatch, "plan"))


def test_row_8_a_card_of_a_battle_with_phases_outside_the_box_of_its_page(root, monkeypatch):  # noqa: F811
    """S6: the card is the battle coordinator's and `map.yaml` the section coordinator's. The line is on the card,
    and may be asked of the coordinator of the battle's section, who has a task that answers."""
    task = "write-battle-plan 020 tannenberg-1914"

    def card_out(files):
        files["shared/battles/tannenberg-1914/battle.yaml"]["lnglat"] = [25.0, 58.0]

    story, key = road(
        root,
        monkeypatch,
        "plan",
        card_out,
        task,
        "battle-plan-020-tannenberg-1914",
        "section-coordinator",
        "answer-plan-asks 020",
        "the card of `tannenberg-1914`: an `lnglat` inside the `bbox` of its page `tannenberg` in map.yaml",
        file="map.yaml",
        entry="the page tannenberg",
    )
    assert key == "S6 tannenberg-1914"
    # the section coordinator finds its box at fault, widens it and answers `changed`: the line is gone
    plan = story / ".plan/020-the-battle/map.yaml"
    data = yaml.safe_load(plan.read_text())
    data["tannenberg"]["bbox"] = [19.0, 53.0, 26.0, 59.0]
    plan.write_text(dump(data))
    ask(story, "battle-plan-020-tannenberg-1914", key, "section-coordinator", "changed", file="map.yaml")
    found = checked(root, monkeypatch, "plan")
    assert found["answer-plan-asks 020"].status in early.PASSING
    assert rules.run("battle-plan", story, section="020", battle="tannenberg-1914").faults == ()
    assert not found[task].lacks or not any("lnglat" in lack for lack in found[task].lacks)
    none_bad(found)


def test_row_9_a_figure_on_a_claim_that_wikipedia_alone_gives(root, monkeypatch):  # noqa: F811
    """S4: a figure rests on a claim that Wikipedia alone gives and that has no ruling. The coordinator cites
    another claim or takes the figure out, or asks the overseer, who alone writes a ruling."""

    def unruled(files):
        claim = files[".plan/research/020.yaml"]["claims"][2]
        claim["type"] = "Event"  # no figure by its type, so it need not bear `thin` (L2), and nobody ruled on it
        del claim["thin"]
        files[".plan/rulings.yaml"]["thin-claims"] = []

    said = "a claim that Wikipedia alone does not give, or no figure, in place of 020.3"
    story, key = road(
        root,
        monkeypatch,
        "plan",
        unruled,
        "write-plan 020",
        "plan-020",
        "overseer",
        "answer-brief-asks",
        said,
        file="rulings.yaml",
        entry="thin-claims",
    )
    assert key == "S4 020.3"
    # the overseer rules that the story tells the figure with its doubt, and answers `changed`: the line is gone
    rulings = story / ".plan" / "rulings.yaml"
    data = yaml.safe_load(rulings.read_text())
    data["thin-claims"] = [{"claim": "020.3", "ruling": "doubt", "reason": "No book read gives the number."}]
    rulings.write_text(dump(data))
    ask(story, "plan-020", key, "overseer", "changed", file="rulings.yaml", entry="thin-claims")
    found = checked(root, monkeypatch, "plan")
    assert found["answer-brief-asks"].status in early.PASSING
    assert not any(said in line for line in rules.run("plan", story, section="020").lines)
    none_bad(found)


def test_row_7_fewer_phases_than_the_brief_gives(root, monkeypatch):  # noqa: F811
    task = "write-battle-plan 020 tannenberg-1914"
    story, key = road(
        root,
        monkeypatch,
        "plan",
        two_phases,
        task,
        "battle-plan-020-tannenberg-1914",
        "overseer",
        "answer-brief-asks",
        "2 phases, the brief's `phase_pages`, and it has 1",
    )
    # the overseer rules `fewer-phases`: the line is gone, and the section's count goes by the ruling
    rulings = story / ".plan" / "rulings.yaml"
    data = yaml.safe_load(rulings.read_text())
    data["battles"] = [{"battle": "tannenberg-1914", "ruling": "fewer-phases", "pages": 1, "reason": "One phase."}]
    rulings.write_text(dump(data))
    ask(story, "battle-plan-020-tannenberg-1914", key, "overseer", "changed")
    found = checked(root, monkeypatch, "plan")
    assert found["answer-brief-asks"].status in early.PASSING
    assert rules.run("battle-plan", story, section="020", battle="tannenberg-1914").faults == ()
    assert found[task].status in early.PASSING, (found[task].message, found[task].lacks)
    none_bad(found)
    # a ruling that does not count is the overseer's, on the task that answers the asks
    data["battles"][0]["ruling"] = "less"
    rulings.write_text(dump(data))
    found = checked(root, monkeypatch, "plan")
    one = found["answer-brief-asks"]
    assert one.status == ASKS and one.message == "the rulings have 1 fault" and "`ruling`" in one.lacks[0]
    assert found[task].status == BLOCKED
    none_bad(found)


def as_card_alone(story):
    """What the section coordinator does once the battle is ruled `no-phases`: the battle's entry of battles.yaml
    as a battle with a card alone, its card image in text.yaml, and its card."""
    files = fresh()
    early.surveyed(files)
    card_alone(files)
    for path in ("battles.yaml", "text.yaml"):
        (story / ".plan/020-the-battle" / path).write_text(dump(files[f".plan/020-the-battle/{path}"]))
    card = story / "shared" / "battles" / BATTLE / "battle.yaml"
    card.parent.mkdir(parents=True, exist_ok=True)
    card.write_text(dump(files[f"shared/battles/{BATTLE}/battle.yaml"]))


def rule_no_phases(story, **more):
    rulings = story / ".plan" / "rulings.yaml"
    data = yaml.safe_load(rulings.read_text())
    data["battles"] = [{**NO_PHASES, **more}]
    rulings.write_text(dump(data))


def test_row_10_a_battle_with_no_positions_keeps_a_card_alone(root, monkeypatch):  # noqa: F811
    """B7: where no file gives the positions of both sides the battle coordinator writes no plan and asks. The
    overseer rules `no-phases`; the battle coordinator's task is then done with no plan, and the section
    coordinator is asked for the battle as a battle with a card alone. The brief and the page list do not change."""
    task, section, stem = f"write-battle-plan 020 {BATTLE}", "write-plan 020", f"battle-plan-020-{BATTLE}"
    story, key = road(
        root,
        monkeypatch,
        "plan",
        unplanned,
        task,
        stem,
        "overseer",
        "answer-brief-asks",
        f"the plan of the battle `{BATTLE}`, or an ask where no file gives the positions of both sides",
        file="rulings.yaml",
        entry="battles",
    )
    assert key == f"B7 {BATTLE}"
    lists = (story / ".plan/020-the-battle/pages.yaml").read_bytes(), (story / ".plan/brief.yaml").read_bytes()

    # an answer `changed` with no ruling: the line is the battle coordinator's again, with the answer
    ask(story, stem, key, "overseer", "changed", file="rulings.yaml", entry="battles")
    found = checked(root, monkeypatch, "plan")
    assert found[task].status == ASKS and found[task].context["answers"][0]["ruling"] == "changed"
    # a ruling that does not count is the overseer's, on the task that answers the asks
    rule_no_phases(story, pages=1)
    found = checked(root, monkeypatch, "plan")
    one = found["answer-brief-asks"]
    assert one.status == ASKS and one.message == "the rulings have 1 fault" and "no `pages`" in one.lacks[0]
    assert found[task].status == BLOCKED
    none_bad(found)

    # the ruling: the battle's own validation is silent, and the section's plan is asked for the card alone
    rule_no_phases(story)
    found = checked(root, monkeypatch, "plan")
    assert found["answer-brief-asks"].status in early.PASSING
    assert rules.run("battle-plan", story, section="020", battle=BATTLE).faults == ()
    one = found[section]
    assert one.status == ASKS and one.agent == "section-coordinator-020", (one.status, one.message)
    assert any("which its ruling `no-phases` leaves a card alone" in lack for lack in one.lacks), one.lacks
    assert found[task].status == BLOCKED and "the plan of the section 020 is not whole" in found[task].message
    none_bad(found)

    # the section coordinator writes the battle as a card alone: every task of `plan` passes, with no battle plan
    as_card_alone(story)
    found = checked(root, monkeypatch, "plan")
    assert {label: (one.status, one.message) for label, one in found.items() if one.status not in early.PASSING} == {}
    assert not (story / f".plan/020-the-battle/battles/{BATTLE}.yaml").exists()
    assert lists == (
        (story / ".plan/020-the-battle/pages.yaml").read_bytes(),
        (story / ".plan/brief.yaml").read_bytes(),
    )
    # the card rules hold for the card, which is the section coordinator's now
    card = story / "shared" / "battles" / BATTLE / "battle.yaml"
    card.write_text(card.read_text().replace("lnglat:\n- 20.1", "lnglat:\n- 25.1"))
    found = checked(root, monkeypatch, "plan")
    assert found[section].status == ASKS and any(
        f"holds the card of `{BATTLE}`" in lack for lack in found[section].lacks
    )
    assert found[task].status == BLOCKED, "the line is the section coordinator's: the battle coordinator is not asked"
    none_bad(found)


def test_the_launcher_walks_a_battle_with_no_positions_to_a_card_alone(root, monkeypatch):  # noqa: F811
    """The same road with the real launcher: the battle coordinator asks, the overseer rules and answers, the
    section coordinator writes the card alone, the fact checker passes the plan, and the launcher ends with
    every task done and no battle plan."""
    story = early.build(root, unplanned)
    stem, key = f"battle-plan-020-{BATTLE}", f"B7 {BATTLE}"

    def battle_coordinator(live, name, sent):
        (line,) = [one["line"] for one in live.context(name)["ask"]["lines"]]
        ask(story, stem, line, "overseer", file="rulings.yaml", entry="battles")

    def overseer(live, name, sent):
        rule_no_phases(story)
        ask(story, stem, key, "overseer", "changed", file="rulings.yaml", entry="battles")

    agents = {
        "battle-coordinator": battle_coordinator,
        "overseer": overseer,
        "section-coordinator": lambda live, name, sent: as_card_alone(story),
        "fact-checker": lambda live, name, sent: early.passed(live.workflow),
    }
    one = live(root, monkeypatch, "plan", agents).go(12)
    assert one.names() == [
        f"battle-coordinator-020-{BATTLE}",
        "overseer",
        "section-coordinator-020",
        "fact-checker-020",
    ], one.started
    assert one.rounds[-1] is False
    left = {key: (o["status"], o["signal_message"]) for key, o in one.last.items() if "COMPLETED" not in o["status"]}
    assert left == {} and not (story / f".plan/020-the-battle/battles/{BATTLE}.yaml").exists()


def test_the_build_has_no_battle_task_for_a_battle_ruled_no_phases(root, monkeypatch):  # noqa: F811
    """`build` makes the battle implementor's and the battle auditor's tasks for each battle a page list gives
    phases: a battle that a ruling `no-phases` leaves a card alone gets none, though its page list says
    `phases: true`."""

    def of_battles(change):
        early.build(root, change)
        workflow = early.load("build", early.STORY, monkeypatch, root / "content")
        return sorted({(task.get_name(), task.battle) for task in workflow.tasks if getattr(task, "battle", None)})

    assert {battle for _, battle in of_battles(None)} == {BATTLE} and len(of_battles(None)) >= 2
    assert of_battles(card_alone) == []


# the review of the map design against the claims

REVIEW = "check-design"
NO_REVIEW = "the map design has no passed review"
WAITS = ("draw-rough-zones", "write-plan 010", "write-plan 020")


def unreviewed(root, monkeypatch):  # noqa: F811
    """The workflow `plan` on the story under `root`, each review passed but the review of the design."""
    workflow = early.load("plan", early.STORY, monkeypatch, root / "content")
    early.passed(workflow, but=(REVIEW,))
    return workflow


def of(workflow, name, section=None):
    return next(t for t in workflow.tasks if t.get_name() == name and getattr(t, "section", None) == section)


def test_no_zone_is_drawn_and_no_section_planned_before_the_design_is_reviewed(root, monkeypatch):  # noqa: F811
    """With no round of `check-design` the fact checker of the story is asked for one, with a file for the design
    and one for each section's claims. The zone planner and the section coordinators wait meanwhile. The map
    architect's own tasks do not: the design must be free to change."""
    early.build(root)
    workflow = unreviewed(root, monkeypatch)
    found = early.batch(workflow)
    one = found[REVIEW]
    assert (one.status, one.message, one.agent) == (ASKS, "the work is not reviewed as it stands", "fact-checker")
    assert one.context["instructions"].endswith("fact_checker/check_design.md")
    assert one.context["design"].endswith("content/a-story/.plan/map-design.yaml")
    assert one.context["claims"].endswith("content/a-story/.plan/research") and one.context["story"] == early.STORY
    assert set(one.context["files"]) == {"design", "010", "020"} and "review" not in one.context
    assert one.context["files"]["design"]["file"] == f"{of(workflow, 'design-map').identity_key}.yaml"
    assert one.context["files"]["020"]["file"] == f"{of(workflow, 'write-claims', '020').identity_key}.yaml"
    assert {task: (found[task].status, found[task].message) for task in WAITS} == dict.fromkeys(
        WAITS, (BLOCKED, NO_REVIEW)
    )
    assert passing(found).keys() == {REVIEW, *WAITS, "check-plan 010", "check-plan 020"}
    none_bad(found)

    # a round that passes: nothing waits
    early.passed(workflow)
    assert not passing(early.batch(workflow))
    # a second run of `plan` on the files as they stand asks nobody
    assert not passing(early.batch(unreviewed(root, monkeypatch)))


def test_a_changed_fact_of_a_zone_asks_for_the_review_again_and_a_colour_does_not(root, monkeypatch):  # noqa: F811
    """A rerun, by itself. A colour, or a zone given to one page more, is nothing the review reads: nobody is asked
    and nothing waits. A changed `land` asks the fact checker again, and no shape is drawn from it meanwhile."""
    story = early.build(root)
    file = story / ".plan" / "map-design.yaml"
    assert not passing(checked(root, monkeypatch, "plan"))

    def redesign(change):
        design = yaml.safe_load(file.read_text())
        change(design)
        file.write_text(dump(design))
        return early.batch(unreviewed(root, monkeypatch))

    def other(design):
        design["zones"][0]["pages"] = {"010": ["the-road"], "020": ["tannenberg"]}
        design["families"][1]["color"] = "#b03a2e"

    found = redesign(other)
    assert found[REVIEW].status in early.PASSING and found["draw-rough-zones"].status in early.PASSING
    assert not [task for task, one in found.items() if one.message == NO_REVIEW or one.agent == "fact-checker"
                and one.status == ASKS]

    found = redesign(lambda design: design["zones"][0].update({"land": "Its land after the war."}))
    one = found[REVIEW]
    assert (one.status, one.message, one.agent) == (ASKS, "the work is not reviewed as it stands", "fact-checker")
    assert one.context["tasks"] == [found["design-map"].task.identity_key]
    assert one.context["review"].endswith("review-1") and one.context["write"].endswith("review-2")
    # the claims files stand as they were read: their entries say nothing changed, by having no `changed`
    assert "changed" in one.context["files"]["design"] and "changed" not in one.context["files"]["020"]
    assert (found["draw-rough-zones"].status, found["draw-rough-zones"].message) == (BLOCKED, NO_REVIEW)
    for task in ("write-plan 010", "write-plan 020"):
        assert found[task].status == BLOCKED, found[task].message
    assert not [task for task, one in found.items() if one.status == ASKS and task != REVIEW]


def test_a_place_the_fact_checker_adds_to_a_land_asks_for_no_new_round(root, monkeypatch):  # noqa: F811
    """The reviewer's own fix, named with `after` as the command prints it: the round stands for the design as the
    fix left it, so nobody reviews it again. The zone planner draws the changed zone, since the review has passed."""
    story = early.build(root)
    workflow = unreviewed(root, monkeypatch)
    reviewer, design = of(workflow, REVIEW), of(workflow, "design-map")
    read = reviewer.get_fingerprints()
    file = story / ".plan" / "map-design.yaml"
    data = yaml.safe_load(file.read_text())
    data["zones"][0]["land"] = "Its land in 1914, with Berlin."
    file.write_text(dump(data))
    round_ = reviewer.write_review({}, read, changes={design.identity_key: []})
    written = yaml.safe_load((round_ / f"{design.identity_key}.yaml").read_text())
    assert written["fingerprint"] == read[design.identity_key] != written["after"]
    assert written["after"] == fingerprint.fingerprint(early.STORY, "map-design")
    found = early.batch(workflow)
    assert found[REVIEW].status in early.PASSING and found["design-map"].status in early.PASSING
    one = found["draw-rough-zones"]
    assert (one.status, one.message, one.agent) == (ASKS, "the rough zones have 1 fault", "zone-planner")
    assert not [task for task, each in found.items() if each.message == NO_REVIEW]
    none_bad(found)


def test_a_fault_of_the_claims_asks_its_researcher_and_not_the_architect(root, monkeypatch):  # noqa: F811
    """Each finding has an owner who may change the file: a failure in the file of a section's claims asks that
    section's researcher. The map architect is not started for it, and the review waits for the claims."""
    early.build(root)
    workflow = unreviewed(root, monkeypatch)
    reviewer, claims = of(workflow, REVIEW), of(workflow, "write-claims", "020")
    says = "020.1 has the battle near Allenstein, and no claim gives who held the town on 27 August 1914."
    failures = {claims.identity_key: [{"place": "Allenstein", "says": says}]}
    reviewer.write_review(failures, reviewer.get_fingerprints())
    found = early.batch(workflow)
    one = found["write-claims 020"]
    assert (one.status, one.message, one.agent) == (ASKS, "the reviews have failures", "researcher-020")
    assert one.context["failures"] == {reviewer.identity_key: failures[claims.identity_key]}
    assert one.context["instructions"].endswith("researcher/write_claims.md")
    assert found["design-map"].status in early.PASSING and found["write-claims 010"].status in early.PASSING
    assert [task for task, each in found.items() if each.status == ASKS] == ["write-claims 020"]
    assert found[REVIEW].status == BLOCKED and found[REVIEW].message.startswith("waiting for producers: write-claims")
    assert {task: (found[task].status, found[task].message) for task in WAITS} == dict.fromkeys(
        WAITS, (BLOCKED, NO_REVIEW)
    )
    none_bad(found)


def test_a_story_designed_before_the_review_is_not_asked_for_it(root, monkeypatch):  # noqa: F811
    """No built story is opened again: for a story of DESIGNED_BEFORE_REVIEW the review is no task, so with no
    round of it nobody is asked and nothing waits."""
    early.build(root)
    # Each module took the list by name when it was loaded, a workflow's own among them. So the workflow is loaded
    # first: a module loaded after the change would take the changed list and keep it for every test after this.
    early.load("plan", early.STORY, monkeypatch, root / "content")
    for module in list(sys.modules.values()):
        if getattr(module, "DESIGNED_BEFORE_REVIEW", None) is not None:
            monkeypatch.setattr(module, "DESIGNED_BEFORE_REVIEW", (early.STORY,))
    workflow = unreviewed(root, monkeypatch)
    assert not of(workflow, REVIEW)._check_eligibility()
    assert not of(workflow, "design-map").reviewers
    assert [r.get_name() for r in of(workflow, "write-claims", "020").reviewers] == ["review-claims"]
    assert passing(early.batch(workflow)) == {REVIEW: ("SKIPPED", None)}


def test_the_launcher_walks_a_zone_that_the_claims_refuse_back_to_the_architect(root, monkeypatch):  # noqa: F811
    """The fault of Mafia Island, with the real launcher: the design gives a side a town that a claim gives the
    other side. The fact checker of the story fails the design before a shape or a plan is made from it, the failure
    reaches the map architect, who changes the `land`, and a second round passes. Only then is the zone drawn
    again and the section planned, and the launcher ends with every task done and no file changed by hand."""

    def fault(files):
        files[".plan/map-design.yaml"]["zones"][0]["land"] = "East Prussia with Allenstein, in 1914."
        held = "Russian troops held Allenstein from 27 August 1914."
        files[".plan/research/020.yaml"]["claims"].append(
            claim("020.4", "Event", held, [quote("book.txt", "scholarly")], ["tannenberg"])
        )
        # work for a section coordinator, which must not start while the design has no passed review
        files[".plan/020-the-battle/map.yaml"]["tannenberg"]["routes"][0].pop("why")

    story = early.build(root, fault)
    plan = story / ".plan"
    failure = {"zone": "germany-1914", "claim": "020.4",
               "says": "020.4 has Russian troops hold Allenstein from 27 August 1914; the land gives it as German."}
    seen = {}

    def rewrite(file, change):
        data = yaml.safe_load(file.read_text())
        change(data)
        file.write_text(dump(data))

    def fact_checker(live, name, sent):
        reviewer = of(live.workflow, REVIEW)
        design = of(live.workflow, "design-map")
        failures = {} if reviewer.review_folder.last_round else {design.identity_key: [failure]}
        reviewer.write_review(failures, reviewer.get_fingerprints())

    def map_architect(live, name, sent):
        seen["context"] = live.context(name)
        seen["waits"] = {
            task: (str(live.workflow.store[of(live.workflow, *task)]), live.last[of(live.workflow, *task).identity_key])
            for task in (("draw-rough-zones",), ("write-plan", "020"))
        }
        rewrite(plan / "map-design.yaml", lambda data: data["zones"][0].update({"land": "East Prussia, in 1914."}))

    agents = {
        "fact-checker": fact_checker,
        "map-architect": map_architect,
        "zone-planner": lambda live, name, sent: rewrite(
            plan / "rough-zones.yaml", lambda data: early.drawn_from(plan / "map-design.yaml", data)
        ),
        "section-coordinator": lambda live, name, sent: rewrite(
            plan / "020-the-battle" / "map.yaml",
            lambda data: data["tannenberg"]["routes"][0].update({"why": "No source gives the road."}),
        ),
        "fact-checker-020": lambda live, name, sent: early.passed(live.workflow),
    }
    one = early.Live(unreviewed(root, monkeypatch), monkeypatch, agents).go(14)
    assert one.names() == [
        "fact-checker",
        "map-architect",
        "fact-checker",
        "zone-planner",
        "section-coordinator-020",
        "fact-checker-020",
    ], one.started
    # the failure reached the map architect, with the file that says how to answer it
    reviewer = of(one.workflow, REVIEW)
    assert seen["context"]["failures"] == {reviewer.identity_key: [failure]}
    assert seen["context"]["instructions"].endswith("map_architect/design_map.md")
    assert seen["context"]["file"].endswith("content/a-story/.plan/map-design.yaml")
    # while the failure stood, no shape was drawn and no section planned
    for status, last in seen["waits"].values():
        assert (status, last["status"], last["signal_message"]) == (BLOCKED, BLOCKED, NO_REVIEW)
    assert reviewer.review_folder.last_round == 2
    assert one.rounds[-1] is False
    left = {key: (o["status"], o["signal_message"]) for key, o in one.last.items() if "COMPLETED" not in o["status"]}
    assert left == {}


# end to end: the checks alone


def test_the_whole_story_passes_every_task(root, monkeypatch):  # noqa: F811
    monkeypatch.setattr("requests.get", lambda *args, **more: pytest.fail("a test fetches nothing"))
    story = early.build(root)
    assert not old_form(story)
    for name in rules.VALIDATIONS:
        assert not [line for found in rules.each(name, story) for line in found.lines], name
    for mode in ("check", "run"):
        found = checked(root, monkeypatch, mode=mode)
        assert not {name: passing(outcomes) for name, outcomes in found.items() if passing(outcomes)}


def put(path, change):
    return lambda files: change(files[path])


def text(path, old, new):
    def change(files):
        assert old in files[path]
        files[path] = files[path].replace(old, new, 1)

    return change


# A fault in each file in turn: the change, the rule's line, and for each workflow the tasks that ask for action.
# Every task that reads the file, by HOLDS, is then blocked.
FAULTS = {
    "brief": (
        put(".plan/brief.yaml", lambda brief: brief.update({"max_pages": 7})),
        "brief.yaml: 7 pages at most, its `max_pages`, and the sections have 8",
        {"outline": ["write-brief"]},
    ),
    "wikipedia-urls": (
        text("wikipedia.urls", "# Allenstein", ""),
        "wikipedia.urls: what the address is, after `#`, for the line 4",
        {"outline": ["find-articles"]},
    ),
    "references-urls": (
        text("references.urls", "volume-2 ", "volume-1 "),
        "references.urls: an address once, and it has https://example.org/books/volume-1 twice, for the line 2",
        {"outline": ["find-references"]},
    ),
    "source-map": (
        put(".plan/sources.yaml", lambda sources: sources["read"].pop("020")),
        "sources.yaml: an entry under `read` for the section 020",
        {"outline": ["write-source-map"]},
    ),
    "rulings": (
        put(".plan/rulings.yaml", lambda rulings: rulings["against-the-brief"][1].update({"note": "A note."})),
        "rulings.yaml: no part named note for the point `calendar`",
        {
            "outline": ["agree-coverage", "settle-brief", "agree-brief"],
            "pre-plan": ["agree-page-lists"],
            "plan": ["agree-thin-claims", "answer-brief-asks"],
        },
    ),
    "rules": (
        text(".plan/rules.md", "# Story rules", "# The rules"),
        "rules.md: `# Story rules` as its first line",
        {"outline": ["write-rules"]},
    ),
    "page-list": (
        late_until,
        "pages.yaml: an `until` that is not before its `when` for the page `the-road`",
        {"pre-plan": ["write-page-list 010"], "plan": ["write-plan 010"]},
    ),
    "claims": (
        put(".plan/research/020.yaml", lambda claims: claims["claims"][1]["quotes"][0].update({"kind": "primary"})),
        "research/020.yaml: the `kind` of its row in sources.md, scholarly, for the quote of `book.txt`",
        {"plan": ["write-claims 020"]},
    ),
    "names": (
        put(".plan/names.yaml", lambda names: names["places"][0].update({"also": ["Allenstein"]})),
        "names.yaml: ",
        {"plan": ["decide-names", "name-battle-people"]},
    ),
    "map-design": (
        put(".plan/map-design.yaml", lambda design: design["zones"][0].pop("stands")),
        "map-design.yaml: ",
        {"plan": ["design-map"]},
    ),
    "rough-zones": (
        put(".plan/rough-zones.yaml", lambda rough: rough["lines"]["russia-1914"]["points"].pop()),
        "rough-zones.yaml: a line that ends at [24.0, 50.5], where `russia-1914` ends and no other line of the part",
        {"plan": ["draw-rough-zones"]},
    ),
    "plan": (
        put(".plan/020-the-battle/map.yaml", lambda plan: plan["tannenberg"]["routes"][0].pop("why")),
        "map.yaml: ",
        {"plan": ["write-plan 020"]},
    ),
    "battle-plan": (
        put(
            ".plan/020-the-battle/battles/tannenberg-1914.yaml",
            lambda plan: plan["phases"][0]["moves"][0].update({"unit": "ninth-army"}),
        ),
        "battles/tannenberg-1914.yaml: ",
        {"plan": ["write-battle-plan 020 tannenberg-1914"]},
    ),
}


@pytest.mark.parametrize("name", FAULTS)
def test_a_fault_in_one_file_asks_its_producer_and_blocks_its_readers(root, monkeypatch, name):  # noqa: F811
    monkeypatch.setattr("requests.get", lambda *args, **more: pytest.fail("a test fetches nothing"))
    change, line, producers = FAULTS[name]
    story = early.build(root, change)
    lines = [each for found in rules.each(name, story) for each in found.lines]
    assert lines and any(each.startswith(line) for each in lines), lines
    section = next((found.params.get("section") for found in rules.each(name, story) if found.faults), None)
    found = checked(root, monkeypatch)
    none_bad(*found.values())
    for workflow, outcomes in found.items():
        for task in producers.get(workflow, ()):
            one = outcomes[task]
            assert one.status == ASKS and one.agent, (task, one.status, one.message)
            assert any(each.startswith(line) for each in one.lacks), (task, one.message, one.lacks)
            assert one.message.split(" ha")[-1] in (
                f"s {len(lines)} fault{'' if len(lines) == 1 else 's'}",
                f"ve {len(lines)} fault{'' if len(lines) == 1 else 's'}",
            ), one.message
        for task, one in outcomes.items():
            reads = HOLDS[workflow][one.task.get_name()][1]
            own = getattr(one.task, "section", None) in (None, section)
            if name in reads and own:
                assert one.status == BLOCKED, (workflow, task, one.status, one.message)
        # nobody else is asked for the validation's lines
        asked = [
            task
            for task, one in outcomes.items()
            if one.status == ASKS and any(each.startswith(line) for each in one.lacks)
        ]
        assert sorted(asked) == sorted(producers.get(workflow, ())), (workflow, asked)


def test_a_changed_brief_that_adds_a_battle_asks_for_the_source_map_again(root, monkeypatch):  # noqa: F811
    """A `change-brief` ruling adds a battle to the brief: `sources.yaml` then has no entry for it (O23), and the
    research coordinator is asked, with an agent to start."""

    def rawa(files):
        files[".plan/brief.yaml"]["sections"][1]["battles"].append({"id": "rawa-1914", "name": "Rawa",
                                                                   "when": "1914-09-10", "phases": False})
        files[".plan/brief.md"] = files[".plan/brief.md"].replace(
            "`lakes-1914` (card)", "`lakes-1914`, `rawa-1914` (card)"
        )
        files[".plan/rulings.yaml"]["against-the-brief"][0]["ruling"] = "change-brief"

    early.build(root, rawa)
    found = checked(root, monkeypatch, "outline")
    one = found["write-source-map"]
    assert one.status == ASKS and one.agent == "research-coordinator"
    assert "sources.yaml: an entry under `battles` for the battle `rawa-1914` of the brief" in one.lacks
    assert found["write-brief"].status in early.PASSING
    assert {found[task].status for task in ("agree-coverage", "settle-brief", "agree-brief")} == {BLOCKED}
    none_bad(found)


def test_a_date_against_the_brief_goes_to_the_coordinator_then_the_overseer(root, monkeypatch):  # noqa: F811
    """A source gives another day than the brief's `first` (O29): the research coordinator is asked for the point
    and the overseer's tasks wait; with the point the overseer is asked for its ruling; ruled, nobody is asked."""
    monkeypatch.setattr("requests.get", lambda *args, **more: pytest.fail("a test fetches nothing"))
    readers = ("agree-coverage", "settle-brief", "agree-brief")
    point = {"id": "020-first", "section": "020", "says": "The article opens the battle on 27 August."}

    def other(files):
        files[".plan/sources.yaml"]["dates"]["020"]["first"]["sources"].append(
            {"file": "Tannenberg.wiki", "when": "1914-08-27", "quote": "was fought from 26 to 30 August 1914"}
        )

    def raised(files):
        other(files)
        files[".plan/sources.yaml"]["against-the-brief"].append(point)

    def ruled(files):
        raised(files)
        files[".plan/rulings.yaml"]["against-the-brief"].append(
            {"point": "020-first", "ruling": "keep-brief", "reason": "The page opens with the first shots."}
        )

    early.build(root, other)
    found = checked(root, monkeypatch, "outline")
    one = found["write-source-map"]
    assert one.status == ASKS and one.agent == "research-coordinator"
    assert one.lacks == [
        (
            "sources.yaml: a point `020-first` under `against-the-brief`, since `Tannenberg.wiki` gives 1914-08-27 and "
            "the brief's `first` is 1914-08-26, for the section 020"
        )
    ]
    assert {found[task].status for task in readers} == {BLOCKED}
    none_bad(found)

    early.build(root, raised)
    found = checked(root, monkeypatch, "outline")
    one = found["settle-brief"]
    assert found["write-source-map"].status in early.PASSING
    assert one.status == ASKS and one.agent == "overseer" and one.context["points"] == [point]
    none_bad(found)

    early.build(root, ruled)
    assert not passing(checked(root, monkeypatch, "outline"))


def test_a_second_run_of_pre_plan_on_a_planned_story_asks_nobody(root, monkeypatch):  # noqa: F811
    """The planned story has `rests_on`, phase pages and the three files of each plan: the page list's validation
    judges the pages that are no phase pages, and P2 is over."""
    story = early.build(root)
    pages = yaml.safe_load((story / ".plan/020-the-battle/pages.yaml").read_text())
    assert any("phase_of" in page for page in pages) and all("rests_on" in page for page in pages)
    assert not passing(checked(root, monkeypatch, "pre-plan"))
    # without the plan's files the same list is a page list with `rests_on` before its plan
    for name in ("map", "text", "battles"):
        (story / f".plan/020-the-battle/{name}.yaml").unlink()
    found = checked(root, monkeypatch, "pre-plan")
    assert (
        found["write-page-list 020"].status == ASKS and "no `rests_on` while" in found["write-page-list 020"].lacks[0]
    )
    none_bad(found)


# a story of the old form


def test_every_constraint_of_the_factory_passes_for_a_story_of_the_old_form(monkeypatch):
    if not (CONTENT / OLD).is_dir():
        pytest.skip(f"{OLD} is not in content/")
    assert old_form(CONTENT / OLD)
    for name in WORKFLOWS:
        count = 0
        for task in early.load(name, OLD, monkeypatch).tasks:
            for constraints in task._constraint_instances.values():
                for constraint in constraints:
                    if isinstance(constraint, (Validated, Stands)):
                        assert constraint.apply(task) is True
                        count += 1
        assert count


PINNED = json.loads((Path(__file__).parent / "old_form_statuses.json").read_text())
# The one status of an old story that this work changes, and is meant to: `slice-brief` of a story whose brief is
# not agreed waits for the agreement, where it passed before on slices cut from a brief nobody had agreed.
MEANT = {("ww1-road-to-war", "outline", "slice-brief"): ["BLOCKED", "the brief as it stands is not agreed"]}


def as_recorded(story, name, monkeypatch, tmp_path):
    """The statuses and messages of a workflow's tasks for an old story now, and as tests/old_form_statuses.json
    records them from the commit this work started from, efdf79069, for a checkout with no fetched source and no
    round of any review. Skips where the checkout is another."""
    if not (CONTENT / story).is_dir():
        pytest.skip(f"{story} is not in content/")
    if any((CONTENT / story / folder).is_dir() for folder in (".wikipedia", ".references")):
        pytest.skip("the statuses were recorded with no fetched source, as a checkout has the story")
    assert old_form(CONTENT / story)
    monkeypatch.setattr(early.settings, "REVIEWS_DIR", str(tmp_path / "reviews"))
    # the engine's check of the zones keeps its answer in the story's folder, and these are stories of the book
    monkeypatch.setattr(Zones, "loads", lambda self: [])
    found = early.batch(early.load(name, story, monkeypatch))
    now = {one.task.identity_key: [one.status, one.message] for one in found.values()}
    before = dict(PINNED[story][name])
    for (of, workflow, task), meant in MEANT.items():
        (key,) = [key for key in before if key.rsplit("-", 1)[0] == task] if (of, workflow) == (story, name) else [None]
        if key:
            assert before[key] != meant and now[key] == meant, (key, before[key], now[key])
            before[key] = meant
    return now, before


# Two of the five stories pinned are read: the one whose status was meant to change, and the old story that the
# other tests of this file read. Each story more is three workflows loaded and checked for the same answer.
READ = ("ww1-road-to-war", OLD)


@pytest.mark.parametrize("story", READ)
def test_a_story_of_the_old_form_has_the_statuses_it_had(monkeypatch, tmp_path, story):
    """Each task of the three early workflows has, for two of the old stories, the status and the message it had
    before this work, but for the one in MEANT. The answer tasks are new, and pass. `draw-rough-zones` is new too:
    it rests on what `apply-map` rests on, so it waits where that waits, and asks nobody for an old story.
    `check-design` is new, and no task of a story designed before it: it is not eligible, and holds nothing. The
    same holds for `review-articles` and a story listed before it. `rule-declined` was added to the record with its
    task: with no round of any review nothing is declined, and it passes."""
    for name in WORKFLOWS:
        now, before = as_recorded(story, name, monkeypatch, tmp_path)
        new = {key: value for key, value in now.items() if key not in before}
        assert {key: value for key, value in now.items() if key in before} == before
        (applied,) = [value for key, value in now.items() if key.startswith("apply-map-")] or [None]
        drawn = {key: value for key, value in new.items() if key.startswith("draw-rough-zones-")}
        assert all(value == applied or value[0] in early.PASSING for value in drawn.values()), drawn
        assert all(value[0] != ASKS for value in drawn.values()), drawn
        review = {key: value for key, value in new.items() if key.startswith(("check-design-", "review-articles-"))}
        assert all(value == ["SKIPPED", None] for value in review.values()), review
        rest = {key: value for key, value in new.items() if key not in drawn and key not in review}
        assert all(key.startswith("answer-") and value[0] in early.PASSING for key, value in rest.items()), rest


@pytest.mark.parametrize("story", [story for story, workflows in PINNED.items() if "build" in workflows])
def test_the_build_of_a_story_of_the_old_form_has_the_statuses_it_had(monkeypatch, tmp_path, story):
    """The one validation of `build` passes for a story of the old form, and its tasks rest on story.task and
    story.constraints, which this work changed: every task of the build of two old stories has the status and the
    message it had. `answer-holder-asks` was added to the record with its task: nothing is asked, and it passes."""
    if not (early.disk.ROOT / "node_modules" / ".bin" / "harita").exists():
        pytest.skip("the statuses were recorded with the book's commands installed")
    now, before = as_recorded(story, "build", monkeypatch, tmp_path)
    assert now == before


# the launcher's stop rule


def test_the_launcher_starts_a_producer_again_while_its_lines_change_and_twice_for_the_same(root, monkeypatch):  # noqa: F811
    """A producer that clears some lines and not others is started again: its message and its `lacks` differ. One
    that changes nothing is started twice, and then the launcher ends and names it. The lines come in a fixed
    order and the context holds nothing that changes by itself, so the same file gives the same ask."""

    def two(files):
        no_lakes(files)
        late_until(files)
        files[".plan/020-the-battle/pages.yaml"][3]["until"] = "1914-09-01"

    def state(change):
        early.build(root, change)
        found = checked(root, monkeypatch, "pre-plan")
        return {
            one.task.identity_key: {
                "status": one.status.replace(" ", "_"),
                "signal_message": one.message,
                "signal_context": one.context,
                "agent": one.task.get_agent_name(),
                "groups": [one.task.groups],
            }
            for one in found.values()
        }

    first, second = state(two), state(no_lakes)
    assert state(no_lakes) == second, "the same file gives the same ask"
    states, started = [first, second, second, second, second], []
    place = {"round": -1, "tool": None}

    async def call(tool, **values):
        if tool == "roster":
            place["round"] += 1
            now = states[min(place["round"], len(states) - 1)]
            return SimpleNamespace(
                content=[
                    SimpleNamespace(text=json.dumps({"key": key, "agent_name": one["agent"], "groups": one["groups"]}))
                    for key, one in now.items()
                ]
            )
        now = states[min(place["round"], len(states) - 1)]
        answer = (
            {"batch_uuid": "b"}
            if tool != "batch"
            else {
                "status": "FINISHED",
                "tasks": {
                    key: {name: one[name] for name in ("status", "signal_message", "signal_context")}
                    for key, one in now.items()
                },
            }
        )
        return SimpleNamespace(content=[SimpleNamespace(text=json.dumps(answer))])

    one = launcher.Launcher(call, "pre-plan", early.STORY, "s-1", False, None)
    monkeypatch.setattr(
        one, "start", lambda name, task, keys, sent, at: started.append((name, [a["message"] for a in sent]))
    )
    monkeypatch.setattr(one, "running", list)
    went_on = [asyncio.run(one.round()) for _ in states]
    # 010 has its one fault in the first state alone; 020 keeps one of its two
    assert [name for name, _ in started] == [
        "section-coordinator-010",
        "section-coordinator-020",
        "section-coordinator-020",
        "section-coordinator-020",
    ]
    assert [said for name, said in started if name.endswith("020")] == [
        ["the page list of the section 020 has 2 faults"],
        ["the page list of the section 020 has 1 fault"],
        ["the page list of the section 020 has 1 fault"],
    ]
    assert went_on == [True, True, True, False, False]


def live(root, monkeypatch, name, agents=None, **options):  # noqa: F811
    """The real launcher on the story under `root`: tests/early.py, `Live`."""
    workflow = early.load(name, early.STORY, monkeypatch, root / "content")
    early.passed(workflow)
    return early.Live(workflow, monkeypatch, agents, **options)


@pytest.mark.parametrize("starts", [None, 3])
def test_the_launcher_ends_a_producer_that_trades_its_faults(root, monkeypatch, capsys, starts):  # noqa: F811
    """A coordinator that clears its line and makes a new one asks a new thing each time, so the rule of the same
    ask never ends it. The launcher starts an agent name six times for one task that still asks, or `--starts`
    times, and then no more: it ends, and names the agent."""
    story = early.build(root, late_first)
    file, turn = story / ".plan/020-the-battle/pages.yaml", {"n": 0}

    def trade(live, name, sent):
        turn["n"] += 1
        data = yaml.safe_load(file.read_text())
        if turn["n"] % 2:  # the first page put right, and a page that ends before it starts
            data[0]["when"], data[3]["until"] = "1914-08-26", "1914-09-01"
        else:  # the other way round
            data[0]["when"] = "1914-08-27"
            del data[3]["until"]
        file.write_text(dump(data))

    options = {"starts": starts} if starts else {}
    one = live(root, monkeypatch, "pre-plan", {"section-coordinator-020": trade}, **options).go(15)
    most = starts or launcher.STARTS
    assert most == (starts or 6) and one.names() == ["section-coordinator-020"] * most
    said = [message for _, sent in one.started for _, message in sent]
    assert len(set(said)) == 1, "the message is the same each time: the lines under `lacks` differ"
    assert one.rounds == [True] * most + [False]
    out = capsys.readouterr().out
    assert f"section-coordinator-020 still asks after {most} sessions for one task: " in out
    assert "the page list of the section 020 has 1 fault" in out.split("still asks after")[1]
    assert "asks the same after" not in out


def test_the_launcher_does_not_count_the_starts_for_other_tasks(root, monkeypatch):  # noqa: F811
    """The limit is on one task that still asks: an agent with many tasks, each done in its turn, is started as
    often as it has tasks."""
    one = launcher.Launcher(None, "outline", early.STORY, "s-1", False, None, starts=2)
    asks_of = lambda key: [(key, "a message", "{}")]
    for key in ("write-brief", "agree-coverage", "settle-brief", "agree-brief", "write-rules"):
        assert not one.capped("overseer", asks_of(key))
        one.begun.update([("overseer", key)])
    one.begun.update([("overseer", "write-rules")])
    assert one.capped("overseer", asks_of("write-rules")) and not one.capped("overseer", asks_of("slice-brief"))
    assert one.capped("overseer", [*asks_of("slice-brief"), *asks_of("write-rules")])


def walled(monkeypatch, fetched):
    """Every page a fetch asks for is a bot check, in each copy of the outline's `sources` module."""
    wall = "<html><body>" + "Making sure you are not a bot. Protected by Anubis. " * 12 + "</body></html>"
    for module in list(sys.modules.values()):
        if hasattr(module, "bot_wall") and hasattr(module, "page"):

            def page(address):
                fetched.append(address)
                return wall.encode(), "text/html"

            monkeypatch.setattr(module, "page", page)
            monkeypatch.setattr(module, "PAUSE", 0)


def test_the_launcher_ends_on_a_source_behind_a_bot_wall_and_names_it(root, monkeypatch, capsys):  # noqa: F811
    """O16: a page that is a bot check is no source. The fetch task fails once, is run once, and is then blocked
    with the address and the reason: the launcher fetches no second time, starts nobody, ends, and prints the
    address. Before, the task failed for ever and the launcher fetched every round."""
    story = early.build(root)
    address, file = early.BOOKS[2], story / ".references" / "example.org-books-volume-3.txt"
    file.unlink()
    one, fetched = live(root, monkeypatch, "outline"), []
    walled(monkeypatch, fetched)
    one.go(6)
    assert one.rounds == [True, False] and fetched == [address] and one.started == []
    (task,) = [one.last[key] for key in one.last if key.startswith("fetch-references")]
    assert task["status"] == "BLOCKED" and task["signal_message"] == (
        f"1 source of references.urls could not be fetched: {address}: the page is a bot check, by its mark "
        "`Anubis`, and not the page asked for"
    )
    assert task["signal_context"]["missing"] == [address] and address in task["signal_context"]["failed"]
    assert task["signal_context"]["instructions"].endswith("fetch_references.md")
    out = capsys.readouterr().out
    assert f"BLOCKED {next(key for key in one.last if key.startswith('fetch-references'))}: 1 source" in out
    assert address in out and "bot check" in out and "FAILED" not in out
    assert not [key for key, outcome in one.last.items() if outcome["status"] in ("FAILED", "ERROR")]

    # a person saves the page from a browser, beside the file the address gets: the next round reads it, and ends
    file.with_suffix(".html").write_text("<html><body>" + "The book, as a reader sees it. " * 30 + "</body></html>")
    again = early.Live(one.workflow, monkeypatch).go(6)
    assert again.rounds[-1] is False and len(fetched) == 1 and file.is_file()
    assert not [
        key for key, outcome in again.last.items() if outcome["status"] not in ("COMPLETED", "COMPLETED_PREVIOUSLY")
    ]


def test_a_changed_line_is_fetched_again_after_a_wall(root, monkeypatch):  # noqa: F811
    """The research coordinator replaces the line of a walled address: the new address was not tried, so the task
    fails again and the next run fetches it."""
    story = early.build(root)
    (story / ".references" / "example.org-books-volume-3.txt").unlink()
    one, fetched = live(root, monkeypatch, "outline"), []
    walled(monkeypatch, fetched)
    one.go(3)
    urls = story / "references.urls"
    urls.write_text(urls.read_text().replace("volume-3", "volume-33"))
    one.rounds.clear()
    one.go(1)
    assert fetched == [early.BOOKS[2], "https://example.org/books/volume-33"] and one.rounds == [True]


def test_the_phases_are_refused_before_the_brief_is_agreed_and_the_first_ruling(root, monkeypatch):  # noqa: F811
    """O24 with no `rulings.yaml`: a battle with phases and no file with the positions of both sides is the
    overseer's to rule on before `agree-brief` records its agreement, not after."""

    def no_positions(files):
        files[".plan/sources.yaml"]["battles"]["tannenberg-1914"]["positions"] = False
        files[".plan/rulings.yaml"] = None

    story = early.build(root, no_positions)
    assert not (story / ".plan" / "rulings.yaml").exists()
    found = checked(root, monkeypatch, "outline")
    asked = {label: one for label, one in found.items() if one.status == ASKS}
    assert asked and {one.agent for one in asked.values()} == {"overseer"}
    assert all(any("a ruling `keep-phases` under `battles`" in lack for lack in one.lacks) for one in asked.values())
    # the brief is not agreed while the line stands: the task that records the agreement waits
    assert {"agree-coverage", "settle-brief"} <= set(asked)
    assert found["agree-brief"].status == found["slice-brief"].status == BLOCKED
    none_bad(found)


def test_the_build_stops_at_an_order_the_engine_refuses(root, monkeypatch):  # noqa: F811
    """The gate on a story as it is loaded: a page that steps back blocks the first work, which names `plan`."""
    def back(files):
        files[".plan/020-the-battle/pages.yaml"][1]["when"] = "1914-09-20"

    for change, stopped in ((None, False), (back, True)):
        early.build(root, change)
        found = checked(root, monkeypatch, "build")
        one = found["export-plan"]
        assert ("start before the page ahead" in (one.message or "")) == stopped, (one.status, one.message)
        assert not stopped or (one.status == BLOCKED and "`plan` runs again" in one.message)


def test_the_fact_checker_gets_the_notes_of_both_plans(root, monkeypatch):  # noqa: F811
    """A division that a battle with a card alone leaves out is a note of `plan`: it fails nothing, so the fact
    checker is the one who reads it, before the notes of the battle plans."""

    def left_out(files):
        files[".plan/research/020.yaml"]["claims"][1].update(pages=["the-lakes"], says="The 24th Division of Germany.")

    early.build(root, left_out)
    workflow = early.load("plan", early.STORY, monkeypatch, root / "content")
    (task,) = [task for task in workflow.tasks if task.get_name() == "check-plan" and task.section == "020"]
    first, second = task.agent_context()["notes"]
    assert "the claims of the page `the-lakes` name the 24th Division" in first and "are reconstructions" in second
