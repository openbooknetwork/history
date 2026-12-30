"""A small book of this repository's own workflow `glossary`, stand-ins for its agents, and a launcher's rounds. The
stand-ins are kept here, so a chain is driven also where no checkout of sozluk lies beside this one. Each writes what
its role writes, and no model is asked."""

import shutil
import stat
import sys
from pathlib import Path

import yaml
from winslow.conf import settings
from winslow.orchestrator import Orchestrator
from winslow.session import Session
from winslow.task.status import unsatisfied

import story.task
from story import changes, disk
from story.glossary import Agreement, EntryImages, People, PeopleNames, PersonEntries, PersonImages, Terms, pages

ROOT = Path(__file__).resolve().parents[1]
STORY = "a-story"
DONE = {"COMPLETED", "COMPLETED PREVIOUSLY"}
PAGES = {"010-court": "Selim rules the state. The galley and the anchor wait at the quay.\n",
         "020-war": "Selim marches. The ships carry the corvus.\n"}
CORVUS = {"id": "corvus", "title": "Corvus", "what": "a boarding bridge", "page": "war", "word": "corvus",
          "entry": "new"}
GALLEY = {"id": "galley", "title": "Galley", "what": "a warship with oars", "page": "court", "word": "galley",
          "entry": "new"}
LIFE = ("{0} matters to the state.\n\n@image {1}-portrait\n\nHe changed its laws.\n\nHe was born in a palace.\n\n"
        "He died in a tent.\n")


class Book:
    def __init__(self, tmp_path, monkeypatch, terms=(CORVUS, GALLEY)):
        self.root, self.monkeypatch, self.terms = tmp_path / "book", monkeypatch, [dict(term) for term in terms]
        shutil.copytree(ROOT / "workflows" / "glossary", self.root / "workflows" / "glossary",
                        ignore=shutil.ignore_patterns("__pycache__"))
        for page, text in PAGES.items():
            at = self.folder / "pages" / "010-part" / page
            (at / "text").mkdir(parents=True)
            (at / "page.yaml").write_text("date: 1512\n")
            (at / "text" / "en.md").write_text(text)
        (self.folder / ".plan" / "glossary").mkdir(parents=True)
        (self.folder / ".plan" / "names.yaml").write_text(
            yaml.safe_dump({"people": [{"name": "Selim", "who": "sultan"}]}))
        (self.folder / "story.yaml").write_text(f"id: {STORY}\nlanguages: [en]\n")
        self.entries.mkdir(parents=True)
        binary = self.root / "node_modules" / ".bin" / "harita"
        binary.parent.mkdir(parents=True)
        binary.write_text("#!/bin/sh\necho ok\n")
        binary.chmod(binary.stat().st_mode | stat.S_IXUSR)
        monkeypatch.chdir(self.root)
        for module in (story.task, disk):
            monkeypatch.setattr(module, "CONTENT", self.root / "content")
        monkeypatch.setattr(changes, "SNAPSHOTS", tmp_path / "snapshots")
        monkeypatch.setattr(settings, "REVIEWS_DIR", str(tmp_path / "reviews"))

    @property
    def folder(self):
        return self.root / "content" / STORY

    @property
    def entries(self):
        return self.root / "content" / "shared" / "glossary"

    @property
    def agreement(self):
        return Agreement(self.folder)

    def page(self, id):
        return pages(self.folder)[id] / "text" / "en.md"

    def list(self, *terms):
        Terms(self.folder).file.write_text(yaml.safe_dump(list(terms)))

    def agree(self, *terms, by="owner"):
        self.agreement.file.write_text(yaml.safe_dump(
            {term["id"]: {"what": term["what"], "by": by, "date": "2026-12-29"} for term in terms}))

    def bind(self, page, word, id):
        file = self.page(page)
        if f"](#{id})" not in file.read_text():
            file.write_text(file.read_text().replace(word, f"[{word}](#{id})", 1))

    def entry(self, id, text=None, **meta):
        (self.entries / id / "text").mkdir(parents=True, exist_ok=True)
        (self.entries / id / "entry.yaml").write_text(yaml.safe_dump({"title": id.title(), "sources": ["P"], **meta}))
        (self.entries / id / "text" / "en.md").write_text(text or f"A {id}.\n\n@image {id}-model\n")

    def rounds(self, *kinds, agents=None):
        """A new session on the same disk, as a launcher starts it."""
        monkeypatch = self.monkeypatch
        for name in [name for name in sys.modules if name == "workflows" or name.startswith("workflows.")]:
            monkeypatch.delitem(sys.modules, name)
        monkeypatch.setattr(sys, "argv", ["winslow", "show", "--workflow", "glossary", "--initialize", "--story",
                                          STORY, "--kinds", *kinds])
        base, unknown = Orchestrator.parse_args()
        orchestrator = Orchestrator(base, unknown_args=unknown)
        orchestrator.workflow_registry.collect_classes(orchestrator.directory)
        orchestrator._collect_caches()
        kind = orchestrator.workflow_registry["glossary"]
        workflow = kind(orchestrator.orchestrator_config, orchestrator._parse_workflow_args(kind),
                        root_dir=orchestrator.directory)
        workflow.initialize_tasks()
        Session(workflow)
        workflow.runner.check_eligibility(workflow.tasks)
        return Rounds(self, workflow, {**AGENTS, **(agents or {})})


class Rounds:
    """One launcher on one session: each round checks every task, runs what is free to run, and starts an agent for
    each agent name with a task that asks."""

    def __init__(self, book, workflow, agents):
        self.book, self.workflow, self.agents = book, workflow, agents
        self.started, self.said, self.asked = [], {}, None
        self.tasks = {task.get_name(): task for task in workflow.tasks}

    def batch(self, mode, tasks):
        runner = type(self.workflow.runner)
        original = runner.set_status

        def set_status(inner, task, status, batch_uuid, *args, **more):
            self.said[task.get_name()] = more.get("message")
            return original(inner, task, status, batch_uuid, *args, **more)

        runner.set_status = set_status
        try:
            getattr(self.workflow.runner, mode)(tasks)
        finally:
            runner.set_status = original

    def check(self):
        self.said = {}
        self.batch("check", list(self.workflow.tasks))
        return {name: str(self.workflow.store[task]) for name, task in self.tasks.items()}

    def held(self, task):
        if unsatisfied(task.dependent_tasks, self.workflow.store):
            return True
        gates, can_run = self.workflow.runner.gate_results(task)
        return any(gate.passed is False for gate in (*gates, can_run))

    def round(self):
        """True where it ran a task or started an agent."""
        statuses = self.check()
        free = [self.tasks[name] for name, status in statuses.items()
                if status == "FAILED" and not self.held(self.tasks[name])]
        if free:
            self.batch("run", free)
            statuses = self.check()
        asks = {name: self.said.get(name) for name, status in statuses.items() if status == "ACTION REQUIRED"}
        if asks == self.asked:
            return bool(free)
        self.asked = asks
        for agent in dict.fromkeys(self.tasks[name].get_agent_name() for name in asks):
            self.started.append(agent)
            self.agents[agent](self.book, [self.tasks[n] for n in asks if self.tasks[n].get_agent_name() == agent])
        return bool(free or asks)

    def go(self, most=30):
        for _ in range(most):
            if not self.round():
                return self.check()
        raise AssertionError(f"the rounds do not end: {self.started[-6:]}")


# The agents ----------------------------------------------------------------------------------------------------------

def pick_terms(book, tasks):
    book.list(*book.terms)


def write_terms(book, tasks):
    for term in Terms(book.folder).read():
        book.entry(term["id"])
        book.bind(term["page"], term["word"], term["id"])


def find_term_images(book, tasks):
    images = EntryImages(book.folder)
    images.file.write_text(yaml.safe_dump([{"placeholder": name, "image": "none"} for name in images.asked()]))


def review(book, tasks):
    for task in tasks:
        task.write_review({}, task.get_fingerprints())


def pick_people(book, tasks):
    People(book.folder).file.write_text(yaml.safe_dump([
        {"name": "Selim", "who": "sultan", "why": "his war", "page": "court", "word": "Selim", "earlier": [],
         "later": {"page": "war", "word": "Selim"}}]))


def name_people(book, tasks):
    source = book.folder / ".names-people" / "a.txt"
    source.parent.mkdir(exist_ok=True)
    source.write_text("Selim I was sultan.\n")
    PeopleNames(book.folder).file.write_text(yaml.safe_dump([
        {"name": "Selim", "id": "selim-i", "title": "Selim I", "also": ["Selim"], "wikidata": "Q1", "entry": "new",
         "not_same": [], "native": "none", "native_why": "no source gives one",
         "sources": [{"file": str(source.relative_to(book.root)), "quote": "Selim I was"}]}]))


def write_people(book, tasks):
    for person in PersonEntries(book.folder).persons():
        book.entry(person["id"], LIFE.format(person["title"], person["id"]), kind="person", title=person["title"],
                   also=["Selim"], wikidata="Q1", born="1470", died="1520", role="Ottoman sultan", native="none")
        book.bind(person["page"], person["word"], person["id"])


def find_portraits(book, tasks):
    images = PersonImages(book.folder)
    images.file.write_text(yaml.safe_dump([{"placeholder": name, "image": "none", "tried": ["a", "b", "c"]}
                                           for name in images.asked()]))


AGENTS = {"glossary-picker": pick_terms, "glossary-writer": write_terms, "glossary-image-finder": find_term_images,
          "glossary-reviewer": review, "people-picker": pick_people, "people-reviewer": review,
          "people-namer": name_people, "people-name-reviewer": review, "people-writer": write_people,
          "people-image-finder": find_portraits}
