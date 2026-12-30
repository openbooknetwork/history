"""What the tests of the early workflows share: a workflow loaded as Winslow loads it, on a story of content/ or
on the story of tests/new_form_story.py, and one batch of Winslow's headless runner over its tasks, with no agent.

The story of the new form is written under `.cache/tests/` of the repository, since a task names its files from
the repository's root. `fixture` makes the folder and takes it away."""

import asyncio
import json
import shutil
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path
from types import SimpleNamespace

import pytest
import yaml
from winslow import Reviewer
from winslow.conf import settings
from winslow.orchestrator import Orchestrator
from winslow.review.state import ReviewState
from winslow.session import Session
from winslow.task.status import unsatisfied

from story import disk
from tests import new_form_story

STORY = "a-story"
REAL = disk.ROOT / "content"
HOME = disk.ROOT / ".cache" / "tests"
PASSING = {"COMPLETED", "COMPLETED PREVIOUSLY"}


@dataclass(frozen=True)
class Outcome:
    """One task after a batch, as `batch` gives it to an agent."""

    name: str
    status: str
    message: str | None
    context: dict | None
    agent: str | None
    task: object

    @property
    def lacks(self):
        return (self.context or {}).get("lacks") or []


@pytest.fixture
def root(tmp_path, monkeypatch):
    """A root with `content/` for a story of the new form, and no round of any review."""
    HOME.mkdir(parents=True, exist_ok=True)
    made = tempfile.mkdtemp(dir=HOME)
    monkeypatch.setattr(settings, "REVIEWS_DIR", str(tmp_path / "reviews"))
    try:
        yield Path(made)
    finally:
        point(REAL)
        shutil.rmtree(made, ignore_errors=True)


def point(content):
    """Sets the folder of the stories in every module that took `CONTENT` by name when it was loaded, the
    workflows' own among them. Winslow loads a workflow's modules anew for each workflow, so a module can take the
    name while it points at a test's folder: the fixture `root` points every one back."""
    for module in list(sys.modules.values()):
        value = getattr(module, "CONTENT", None)
        if isinstance(value, Path) and (value == REAL or HOME in value.parents):
            module.CONTENT = content


def load(name, story, monkeypatch, content=None, option="--story"):
    """The workflow of that name for the story, with its tasks, as `winslow show --initialize` builds it. `content`
    is the folder the story is in, where it is not `content/` of the repository."""
    monkeypatch.setattr(sys, "argv", ["winslow", "show", "--workflow", name, "--initialize", option, story])
    base, unknown = Orchestrator.parse_args()
    orchestrator = Orchestrator(base, unknown_args=unknown)
    orchestrator.workflow_registry.collect_classes(orchestrator.directory)
    orchestrator._collect_caches()
    point(content or REAL)
    kind = orchestrator.workflow_registry[name]
    workflow = kind(
        orchestrator.orchestrator_config, orchestrator._parse_workflow_args(kind), root_dir=orchestrator.directory
    )
    workflow.initialize_tasks()
    Session(workflow)
    workflow.runner.check_eligibility(workflow.tasks)
    return workflow


def batch(workflow, mode="check"):
    """One batch over every task of the workflow, a check or a run: each task's outcome, by its name and, for a
    task of a section or a battle, its parameters (`write-page-list 020`)."""
    said, runner = {}, type(workflow.runner)
    original = runner.set_status

    def set_status(self, task, status, batch_uuid, *args, **more):
        said[task.identity_key] = (more.get("message"), more.get("context"))
        return original(self, task, status, batch_uuid, *args, **more)

    runner.set_status = set_status
    try:
        getattr(workflow.runner, mode)(workflow.tasks)
    finally:
        runner.set_status = original
    out = {}
    for task in workflow.tasks:
        names = ("section", "battle", "part", "member")
        params = [str(getattr(task, key)) for key in names if getattr(task, key, None)]
        message, context = said.get(task.identity_key, (None, None))
        label = " ".join([task.get_name(), *params])
        out[label] = Outcome(
            label,
            str(workflow.store[task]),
            message,
            context,
            task.get_agent_name() if getattr(task, "agent_name", None) else None,
            task,
        )
    return out


ARTICLES = ("Tannenberg", "Paul_von_Hindenburg", "Alexander_Samsonov", "Allenstein", "East_Prussia")
BOOKS = tuple(f"https://example.org/books/volume-{number}" for number in range(1, 11))


def shown(party):
    """A side or a force of a plan as its card shows it: coloured by its family, each figure without its author
    and with the mark of a note."""
    figures = {part: party[part].split(" (")[0] + "*" for part in ("strength", "casualties") if party.get(part)}
    forces = {"forces": [shown(force) for force in party["forces"]]} if party.get("forces") else {}
    return {"name": party["name"], "color": party["family"], **figures, **forces}


def surveyed(files):
    """The story's files with as many sources as the outline asks for: five articles and ten other sources, each
    fetched and with its row in the Works table. The story of tests/new_form_story.py lists one of each."""
    files["wikipedia.urls"] = "".join(f"https://en.wikipedia.org/wiki/{name}  # {name}\n" for name in ARTICLES)
    files["references.urls"] = "".join(f"{address}  # a book\n" for address in BOOKS)
    rows = ""
    for name in ARTICLES[1:]:
        files[f".wikipedia/{name}.wiki"] = "The article."
        rows += f'| `{name}.wiki` | Wikipedia, "{name}" | wikipedia | the men (020) |\n'
    for address in BOOKS:
        name = f"example.org-books-{address.rsplit('/', 1)[1]}.txt"
        files[f".references/{name}"] = "The book."
        rows += f"| `{name}` | A book | scholarly | the war (010) |\n"
    files[".plan/sources.md"] = files[".plan/sources.md"].replace("\n\n## 010 the-march", f"\n{rows}\n## 010 the-march")
    # each page has a claim, and each card the sides of its plan, as story.claims and story.fullplan ask
    files[".plan/research/010.yaml"]["claims"][0]["pages"] = ["mobilisation", "the-border"]
    files[".plan/research/020.yaml"]["claims"][0]["pages"] = ["tannenberg", "the-lakes", "after", "the-end"]
    design = {family["id"]: family for family in files[".plan/map-design.yaml"]["families"]}
    families = {name: {part: family[part] for part in ("color", "color_dark")} for name, family in design.items()}
    plans = {
        "lakes-1914": files[".plan/020-the-battle/battles.yaml"][1]["sides"],
        "tannenberg-1914": files[".plan/020-the-battle/battles/tannenberg-1914.yaml"]["card"]["sides"],
    }
    for battle, sides in plans.items():
        files[f"shared/battles/{battle}/battle.yaml"] |= {
            "families": families,
            "sides": [shown(side) for side in sides],
        }
    # a quote stands in the file it names, as story.claims reads it
    for path in (".wikipedia/Tannenberg.wiki", ".wikipedia/Tannenberg.infobox.txt", ".references/book.txt"):
        files[path] += "\nIt holds the words of the source that carry the claim.\n"


def build(root, change=None, settle=True):
    """The story of the new form under a root, as a story that has run the three workflows: surveyed, agreed and
    planned. `change` puts a fault into its files first. With `settle`, what an agent records last of a file that
    it read is recorded for the files as they then are: the agreements and each `read`."""

    def both(files):
        surveyed(files)
        if change:
            change(files)

    shutil.rmtree(root / "content", ignore_errors=True)  # a story built before, with its asks
    story = new_form_story.build(root, both)
    if settle:
        settled(story)
    return story


def settled(story):
    """Records, for the files as they are: the brief and the page lists agreed, each list built from its slice,
    the names and the design read from the claims, and the map fields of story.yaml."""
    from story.brief import Brief
    from story.claims import read_from
    from story.mapdesign import MapDesign
    from story.pagelists import PageLists

    plan = story / ".plan"

    def rewrite(file, change):
        try:
            data = yaml.safe_load(file.read_text())
        except (OSError, yaml.YAMLError):
            return
        if isinstance(data, dict):
            change(data)
            file.write_text(new_form_story.dump(data))

    brief = Brief(story)
    for entry in brief.cut:
        folder = plan / f"{entry['number']}-{entry['id']}"
        if folder.is_dir():
            (folder / "built-from.yaml").write_text(f"brief: {brief.slice_digest(str(entry['number']))}\n")
    rewrite(
        plan / "rulings.yaml",
        lambda data: data.update(
            {"brief": {"agreed": Brief(story).digest}, "page-lists": {"agreed": PageLists(story).digest}}
        ),
    )
    said, _ = read_from(story, [str(entry["number"]) for entry in brief.cut])
    for name in ("names.yaml", "map-design.yaml"):
        rewrite(plan / name, lambda data: data.update({"read": said}))
    rewrite(plan / "rough-zones.yaml", lambda data: drawn_from(plan / "map-design.yaml", data))
    try:
        fields = MapDesign(story).story_fields()
    except Exception:  # noqa: BLE001 - a design a test broke on purpose gives no fields
        return
    rewrite(story / "story.yaml", lambda data: data.update(fields))


def drawn_from(design, rough):
    """Records each rough zone as drawn from its zone of the design as it is now."""
    try:
        zones = {zone["id"]: zone for zone in yaml.safe_load(design.read_text())["zones"]}
        for name, entry in rough["zones"].items():
            entry["design"] = new_form_story.marked(zones[name])
    except Exception:  # noqa: BLE001 - a design or a file of rough zones that a test broke on purpose
        return


def passed(workflow, but=()):
    """Writes a round that passes for each reviewer of a workflow that has not passed the work as it stands. `but`
    names the reviewers that are left as they are, by the names of their tasks. The review of the list of articles
    passes by its answers alone, so for a story of the tests they are written first, `same` for each article as it
    is now, and the round is made from them by the reviewer's own tool."""
    from story.tools import articles

    for task in workflow.tasks:
        if task.get_name() in but:
            continue
        if task.get_name() == "review-articles":
            if HOME in task.story.parents and task._check_eligibility():
                new_form_story.answered(task.story)
                folder = task.review_folder
                articles.write_round(task.story, folder.round_path(folder.last_round + 1))
            continue
        if isinstance(task, Reviewer) and not all(r.state is ReviewState.PASSED for r in task.review_states()):
            task.write_review({}, task.get_fingerprints())


class Live:
    """The launcher itself on a live workflow: the real `Launcher.round` of launcher.py over check and run batches
    of one workflow object, as a Winslow session holds one, with no server and no process. `agents` gives, by
    agent name or by role, the function that stands for an agent's session: it is called with this object, the
    name and what the launcher sent. Each round's answer is in `rounds`, each start in `started`, and the last
    outcomes in `last`."""

    def __init__(self, workflow, monkeypatch, agents=None, story=STORY, **options):
        import launcher

        self.workflow, self.agents = workflow, agents or {}
        self.last, self.started, self.rounds = {}, [], []
        self.launcher = launcher.Launcher(self.call, workflow.get_name(), story, "s-1", False, None, **options)
        monkeypatch.setattr(self.launcher, "start", self.start)
        monkeypatch.setattr(self.launcher, "running", list)

    def outcomes(self, mode, keys):
        said, runner = {}, type(self.workflow.runner)
        original = runner.set_status

        def set_status(inner, task, status, batch_uuid, *args, **more):
            said[task.identity_key] = (more.get("message"), more.get("context"))
            return original(inner, task, status, batch_uuid, *args, **more)

        tasks = [task for task in self.workflow.tasks if task.identity_key in keys]
        runner.set_status = set_status
        try:
            getattr(self.workflow.runner, mode)(tasks)
        finally:
            runner.set_status = original
        out = {}
        for task in tasks:
            message, context = said.get(task.identity_key, (None, None))
            status = str(self.workflow.store[task]).replace(" ", "_")
            out[task.identity_key] = {"status": status, "signal_message": message, "signal_context": context}
        return out

    async def call(self, tool, **values):
        if tool == "roster":
            roster = [
                {
                    "key": task.identity_key,
                    "agent_name": task.get_agent_name() if getattr(task, "agent_name", None) else None,
                    "groups": [task.groups] if isinstance(task.groups, str) else list(task.groups or []),
                    "dependencies": [{"key": dep.identity_key} for dep in task.dependent_tasks],
                }
                for task in self.workflow.tasks
            ]
            return SimpleNamespace(content=[SimpleNamespace(text=json.dumps(one)) for one in roster])
        if tool == "runnability":
            # by Winslow's own rule for a dependency a run would meet; no gate is called, so a gate holds nothing
            task = next(one for one in self.workflow.tasks if one.identity_key == values["task_key"])
            current = self.workflow.store.current
            waited = unsatisfied(task.dependent_tasks, {dep: current[dep.identity_key] for dep in task.dependent_tasks})
            answer = {
                "dependencies": [
                    {"key": dep.identity_key, "label": str(dep), "status": current[dep.identity_key].name,
                     "active": False}
                    for dep in waited
                ],
                "constraints": [],
                "can_run": {"name": "can_run", "passed": None},
            }
        elif tool in ("check_tasks", "run_tasks"):
            self.last = self.outcomes("check" if tool == "check_tasks" else "run", set(values["keys"]))
            answer = {"batch_uuid": "b"}
        else:
            answer = {"status": "FINISHED", "tasks": json.loads(json.dumps(self.last, default=str))}
        return SimpleNamespace(content=[SimpleNamespace(text=json.dumps(answer))])

    def start(self, name, task, keys, sent, at):
        self.started.append((name, [(ask["key"], ask["message"]) for ask in sent]))
        role = (task.get("groups") or [name])[0]
        act = self.agents.get(name) or self.agents.get(role)
        if act:
            act(self, name, sent)

    def context(self, name):
        """The context of the first task that asks an agent, as the last check gave it."""
        keys = [
            task.identity_key
            for task in self.workflow.tasks
            if getattr(task, "agent_name", None) and task.get_agent_name() == name
        ]
        return next(
            self.last[key]["signal_context"]
            for key in keys
            if self.last.get(key, {}).get("status") == "ACTION_REQUIRED"
        )

    def go(self, most=12):
        """Rounds of the launcher until it ends, `most` at most."""
        for _ in range(most):
            self.rounds.append(asyncio.run(self.launcher.round()))
            if not self.rounds[-1]:
                break
        return self

    def names(self):
        return [name for name, _ in self.started]
