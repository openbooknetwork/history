"""This book's own of the glossary (story.glossary): the tasks on its base, and a fingerprint that keeps a snapshot,
so a reviewer's fix is typed. What a glossary is and how it is read from the disk is tested in sozluk."""

import sys

import pytest
import yaml
from sozluk import glossary as shared
from winslow.orchestrator import Orchestrator

from story import changes
from story.glossary import Entries, EntryImages, Terms

TERM = {"id": "corvus", "title": "Corvus", "what": "a boarding bridge", "page": "mylae", "word": "corvus",
        "entry": "new"}
TEXT = "The Romans sail to [Lipara](@lipara). They fit their ships with the corvus, a bridge.\n"


@pytest.fixture
def story(tmp_path, monkeypatch):
    """A story of one page, with its term listed, its entry written and its word bound."""
    monkeypatch.setattr(changes, "SNAPSHOTS", tmp_path / "snapshots")
    folder = tmp_path / "content" / "a-story"
    at = folder / "pages" / "010-sea" / "010-mylae"
    (at / "text").mkdir(parents=True)
    (at / "page.yaml").write_text("date: 260 BC\n")
    (at / "text" / "en.md").write_text(TEXT.replace("the corvus", "the [corvus](#corvus)"))
    (folder / ".plan" / "glossary").mkdir(parents=True)
    Terms(folder).file.write_text(yaml.safe_dump([TERM]))
    entry(folder)
    return folder


def entry(story, text="A boarding bridge.\n\n@image corvus-model\n"):
    folder = shared.entries_dir(story) / "corvus"
    (folder / "text").mkdir(parents=True, exist_ok=True)
    (folder / "entry.yaml").write_text(yaml.safe_dump({"title": "Corvus", "sources": ["Polybius 1.22"]}))
    (folder / "text" / "en.md").write_text(text)


def test_this_books_entries_are_sozluks_with_haritas_check_and_a_snapshot(story):
    assert issubclass(Entries, shared.Entries) and EntryImages.entries_kind is Entries
    assert Entries.check == ("./node_modules/.bin/harita", "check")
    assert Entries(story).lacks() == []
    value = Entries(story).fingerprint()
    assert (changes.SNAPSHOTS / f"{value}.json").is_file()


TERMS_TASKS = {"pick-terms": "glossary-picker", "write-entries": "glossary-writer",
               "find-entry-images": "glossary-image-finder", "place-entry-images": "glossary-image-finder",
               "review-entries": "glossary-reviewer"}
PEOPLE_TASKS = {"pick-people": "people-picker", "review-people-list": "people-reviewer",
                "name-people": "people-namer", "review-people-names": "people-name-reviewer",
                "write-people": "people-writer", "find-person-images": "people-image-finder",
                "review-people": "people-reviewer", "place-person-images": "people-image-finder",
                "retire-people-translations": "people-writer"}


def loaded(monkeypatch, *kinds, story="a"):
    monkeypatch.setattr(sys, "argv", ["winslow", "show", "--workflow", "glossary", "--initialize", "--story", story,
                                      *(["--kinds", *kinds] if kinds else [])])
    base, unknown = Orchestrator.parse_args()
    orchestrator = Orchestrator(base, unknown_args=unknown)
    orchestrator.workflow_registry.collect_classes(orchestrator.directory)
    orchestrator._collect_caches()
    kind = orchestrator.workflow_registry["glossary"]
    workflow = kind(orchestrator.orchestrator_config, orchestrator._parse_workflow_args(kind),
                    root_dir=orchestrator.directory)
    workflow.initialize_tasks()
    return workflow


def test_the_workflow_loads_the_tasks_of_the_terms_and_of_the_people(monkeypatch):
    workflow = loaded(monkeypatch, "terms", "people")
    agents = {task.get_name(): task.get_agent_name() for task in workflow.tasks}
    assert agents == {**TERMS_TASKS, **PEOPLE_TASKS}
    pick = next(task for task in workflow.tasks if task.get_name() == "pick-terms")
    context = pick.agent_context()
    # sozluk's instructions, then this book's own beside its task, and this book's rules
    assert context["instructions"].endswith("sozluk/agents/pick_terms.md")
    assert context["book_instructions"] == "workflows/glossary/tasks/glossary_picker/pick_terms.md"
    assert context["book_rules"] == "agents/glossary.md"


def test_a_reviewers_fix_of_an_entry_is_typed_from_its_two_versions(story):
    entry(story, text="The bridge is 11 metres long.\n\n@image corvus-model\n")
    first = Entries(story).fingerprint()
    entry(story, text="The bridge measures 11 metres.\n\n@image corvus-model\n")
    reworded = Entries(story).fingerprint()
    assert changes.computed(first, reworded) == ["wording"]
    entry(story, text="The bridge measures 36 feet.\n\n@image corvus-model\n")
    assert changes.computed(reworded, Entries(story).fingerprint()) == ["fact"]


def test_a_binding_moved_to_another_word_is_a_change_of_fact(story):
    first = Entries(story).fingerprint()
    text = shared.pages(story)["mylae"] / "text" / "en.md"
    text.write_text(TEXT.replace("a bridge", "a [bridge](#corvus)"))
    assert changes.computed(first, Entries(story).fingerprint()) == ["fact"]


def test_the_glossarys_producers_declare_the_types_the_command_names():
    from story import fingerprint
    assert fingerprint.PRODUCERS["entries"] == "write-entries" and fingerprint.PRODUCERS["entry-images"] == "find-entry-images"
    assert changes.declared("write-entries") == changes.declared("find-entry-images") == ("fact", "wording")
    assert fingerprint.parameters("entries") == {} and fingerprint.parameters("texts", "010") == {"section": "010"}


# The people of a glossary -------------------------------------------------------------------------------------------

def test_a_run_names_its_chains_and_the_other_chain_is_no_part_of_it(monkeypatch):
    for kinds, part in ((("people",), PEOPLE_TASKS), (("terms",), TERMS_TASKS)):
        workflow = loaded(monkeypatch, *kinds)
        eligible = {task.get_name() for task in workflow.tasks if task.is_eligible()}
        assert eligible == set(part), kinds
    # no default: a chain nobody asked for would start agents that write into a finished story's pages
    with pytest.raises((SystemExit, Exception)):
        loaded(monkeypatch)


def test_each_task_of_the_people_names_sozluks_file_this_books_own_and_the_peoples_rules(monkeypatch):
    workflow = loaded(monkeypatch, "people")
    folders = {"pick-people": "people_picker", "review-people-list": "people_reviewer", "name-people": "people_namer",
               "review-people-names": "people_name_reviewer", "write-people": "people_writer",
               "find-person-images": "people_image_finder", "review-people": "people_reviewer"}
    for task in workflow.tasks:
        name = task.get_name()
        if name not in folders:
            continue
        context, file = task.agent_context(), name.replace("-", "_") + ".md"
        assert context["instructions"].endswith(f"sozluk/agents/{file}"), name
        assert context["book_instructions"] == f"workflows/glossary/tasks/{folders[name]}/{file}"
        assert context["rules"].endswith("sozluk/agents/people.md") and context["book_rules"] == "agents/people.md"
    # the namer alone is asked to search the web, and it runs on the larger model
    import launcher
    fields = launcher.front_matter("people-namer")
    assert fields["model"] == "opus" and "WebSearch" in fields["tools"]


def test_this_books_people_are_sozluks_with_haritas_check_this_books_digest_and_its_quotes(story, tmp_path):
    from sozluk import people as shared_people

    from story.glossary import People, PeopleNames, PersonEntries, PersonImages
    assert issubclass(People, shared_people.People) and PeopleNames.people_kind is People
    assert PersonEntries.names_kind is PeopleNames and PersonImages.entries_kind is PersonEntries
    assert PersonEntries.check == ("./node_modules/.bin/harita", "check")
    People(story).file.write_text("[]\n")
    assert (changes.SNAPSHOTS / f"{People(story).fingerprint()}.json").is_file()
    # a quote is held against its file as every quote of this book: markup and case aside, its parts in order
    source = tmp_path / "a.wiki"
    source.write_text("'''Taira no Kiyomori''' was a [[samurai|military leader]] of the late Heian period.\n")
    names = PeopleNames(story)
    assert names.quote_stands(source, "Taira no Kiyomori was a military leader … Heian period")
    assert not names.quote_stands(source, "Taira no Kiyomori was a monk")


def test_a_picked_person_is_one_of_the_storys_names_and_each_other_form_is_asked_about(story):
    from story.glossary import People
    people = People(story)
    assert people.book_names() is None and people.known_as("Kiyomori") == ["Kiyomori"]
    (story / ".plan" / "names.yaml").write_text(yaml.safe_dump({"people": [
        {"name": "Taira no Kiyomori", "who": "head of the Taira", "also": ["Kiyomori"],
         "forms": [{"name": "the Lay Priest", "years": "from 1168"}]},
        {"name": "Shirakawa", "who": "an emperor", "also": ["Emperor Shirakawa"]}]}))
    assert people.book_names() == ["Taira no Kiyomori", "Shirakawa"]
    assert people.known_as("Taira no Kiyomori") == ["Taira no Kiyomori", "Kiyomori", "the Lay Priest"]
    text = shared.pages(story)["mylae"] / "text" / "en.md"
    text.write_text("Kiyomori rules the court. Go-Shirakawa waits.\n")
    at = story / "pages" / "010-sea" / "020-later"
    (at / "text").mkdir(parents=True)
    (at / "page.yaml").write_text("date: 1160\n")
    (at / "text" / "en.md").write_text("Taira no Kiyomori and Shirakawa.\n")
    pick = {"who": "x", "why": "y", "page": "later", "earlier": [], "later": None}
    people.file.write_text(yaml.safe_dump([{**pick, "name": "Taira no Kiyomori", "word": "Taira no Kiyomori"},
                                           {**pick, "name": "Shirakawa", "word": "Shirakawa"},
                                           {**pick, "name": "Yoritomo", "word": "Shirakawa"}]))
    lacks = people.lacks()
    # the earlier page writes another form of the first, and only another emperor's name for the second
    assert any("the page `mylae` comes before `later` and writes `Kiyomori`" in line for line in lacks)
    assert not any("writes `Shirakawa`" in line for line in lacks)
    assert any("the person `Yoritomo`: a name of the book's list of people" in line for line in lacks)


def test_the_peoples_producers_declare_their_types_and_have_their_kinds():
    from story import fingerprint
    kinds = {"people": "pick-people", "people-names": "name-people", "person-entries": "write-people",
             "person-images": "find-person-images"}
    for kind, producer in kinds.items():
        assert fingerprint.PRODUCERS[kind] == producer and kind in fingerprint.WHOLE
        assert changes.declared(producer) == ("fact", "wording") and fingerprint.parameters(kind) == {}
    # a story built before the wall keeps its plain types for its texts, and the people's are the same there
    assert changes.declared("write-people", "genpei-war") == ("fact", "wording")


def test_a_reviewers_fix_of_a_persons_entry_is_typed_from_its_two_versions(story):
    from story.glossary import People, PeopleNames, PersonEntries
    People(story).file.write_text(yaml.safe_dump([{"name": "Selim", "who": "w", "why": "y", "page": "mylae",
                                                   "word": "Romans", "earlier": [], "later": None}]))
    PeopleNames(story).file.write_text(yaml.safe_dump([{"name": "Selim", "id": "selim-i", "title": "Selim I",
                                                        "also": ["Selim"], "wikidata": "Q1", "entry": "new"}]))
    folder = shared.entries_dir(story) / "selim-i"
    (folder / "text").mkdir(parents=True)
    (folder / "entry.yaml").write_text(yaml.safe_dump({"kind": "person", "title": "Selim I", "wikidata": "Q1"}))
    (folder / "text" / "en.md").write_text("He takes Cairo in 1517.\n")
    first = PersonEntries(story).fingerprint()
    (folder / "text" / "en.md").write_text("He takes Cairo in 1516.\n")
    assert changes.computed(first, PersonEntries(story).fingerprint()) == ["fact"]
    # and the terms' fingerprint does not read a person's binding or folder
    terms = Entries(story).fingerprint()
    text = shared.pages(story)["mylae"] / "text" / "en.md"
    text.write_text(text.read_text().replace("The Romans", "The [Romans](#selim-i)"))
    assert Entries(story).fingerprint() == terms and Entries(story).lacks() == []


# This book's own chain of the people, driven ------------------------------------------------------------------------

def test_this_books_people_chain_runs_to_its_end_and_a_second_run_starts_nobody(tmp_path, monkeypatch):
    """The tasks of `workflows/glossary/` on this book's base, with its typed reviews, its `reviewer_passed` and
    its snapshots, in a book of a temporary folder. The agents are stand-ins, the ones of sozluk's own tests,
    and so is harita: its check prints `ok`. What a model does, and what harita's real check says of a person's
    entry, is held by no test."""
    import shutil
    import stat
    from pathlib import Path

    import sozluk

    import story.task
    # sozluk's test harness is in its repository and not in its package: beside an editable install, or in a
    # checkout beside this book. With neither, as in a cloud run, there is nothing to drive the chain with.
    harnesses = [folder for folder in (Path(sozluk.__file__).parents[1] / "tests",
                                       Path(__file__).resolve().parents[2] / "sozluk" / "tests")
                 if (folder / "people.py").is_file()]
    if not harnesses:
        pytest.skip("sozluk's test harness is in no checkout beside this book")
    sys.path.insert(0, str(harnesses[0]))
    try:
        import people as harness
    finally:
        sys.path.pop(0)

    root = Path(__file__).resolve().parent.parent
    book = tmp_path / "book"
    shutil.copytree(root / "workflows" / "glossary", book / "workflows" / "glossary",
                    ignore=shutil.ignore_patterns("__pycache__"))
    folder = book / "content" / "a-story"
    for page, text in harness.PAGES.items():
        at = folder / "pages" / "010-part" / page
        (at / "text").mkdir(parents=True)
        (at / "page.yaml").write_text("date: 1512\n")
        (at / "text" / "en.md").write_text(text)
    (folder / ".plan" / "glossary").mkdir(parents=True)
    (folder / ".plan" / "names.yaml").write_text(yaml.safe_dump({"people": [
        {"name": "Selim", "who": "sultan"}, {"name": "Bayezid", "who": "his brother"}]}))
    (folder / "story.yaml").write_text("id: a-story\nlanguages: [en]\n")
    (book / "content" / "shared" / "glossary").mkdir(parents=True)
    binary = book / "node_modules" / ".bin" / "harita"
    binary.parent.mkdir(parents=True)
    binary.write_text("#!/bin/sh\necho ok\n")
    binary.chmod(binary.stat().st_mode | stat.S_IXUSR)
    monkeypatch.chdir(book)
    monkeypatch.setattr(story.task, "CONTENT", book / "content")
    monkeypatch.setattr(changes, "SNAPSHOTS", tmp_path / "snapshots")

    from story.glossary import PeopleNames, PersonEntries, PersonImages
    story_folder = folder

    class Stage:
        """What sozluk's stand-in agents ask of a book."""
        source, name_line = harness.Book.source, harness.Book.name_line
        write_entry, bind = harness.Book.write_entry, harness.Book.bind

        def __init__(self):
            self.root, self.entries, self.story = book, book / "content" / "shared" / "glossary", "a-story"
            self.picks, self.found = [dict(p) for p in harness.PICKS], dict(harness.FOUND)
            self.images, self.made, self.folder = {}, set(), story_folder

        def page(self, id):
            return shared.pages(story_folder)[id] / "text" / "en.md"

        def names(self):
            return PeopleNames(story_folder)

        def people_entries(self):
            return PersonEntries(story_folder)

    def find(stage, tasks):
        images = PersonImages(folder)
        images.file.write_text(yaml.safe_dump([{"placeholder": name, "image": "none", "tried": ["a", "b", "c"]}
                                               for name in images.asked()]))

    agents = {**harness.AGENTS, "people-image-finder": find}
    stage = Stage()
    first = harness.Rounds(stage, loaded(monkeypatch, "people", story="a-story"), agents)
    harness.Session(first.workflow)
    first.workflow.runner.check_eligibility(first.workflow.tasks)
    statuses = first.go()
    assert {statuses[name] for name in PEOPLE_TASKS} <= {"COMPLETED", "COMPLETED PREVIOUSLY"}, {
        n: first.last[n][:2] for n in PEOPLE_TASKS}
    assert {statuses[name] for name in TERMS_TASKS} == {"SKIPPED"}
    assert first.started == ["people-picker", "people-reviewer", "people-namer", "people-name-reviewer",
                             "people-writer", "people-image-finder", "people-reviewer"]
    assert "[Selim](#selim-i)" in stage.page("court").read_text()
    assert shared.names(folder) == {"selim-i-portrait": "none", "sehzade-bayezid-portrait": "none"}
    # each fingerprint of the people kept its snapshot, which a reviewer's typed fix is computed from
    assert (tmp_path / "snapshots" / f"{PersonEntries(folder).fingerprint()}.json").is_file()
    again = harness.Rounds(stage, loaded(monkeypatch, "people", story="a-story"), agents)
    harness.Session(again.workflow)
    again.workflow.runner.check_eligibility(again.workflow.tasks)
    assert set(again.go().values()) <= {"COMPLETED", "COMPLETED PREVIOUSLY", "SKIPPED"} and again.started == []
    # names settled in another checkout: the task names this book's command, and asks no namer
    (folder / "names-people.urls").write_text("https://example.org/a\n")
    shutil.rmtree(folder / ".names-people")
    line = PeopleNames(folder).fetch_line()
    assert PeopleNames(folder).unfetched() and "./node_modules/.bin/harita sources a-story" in line


def test_the_note_of_a_retire_is_in_a_folder_git_does_not_hold():
    """sozluk.retire keeps what a session noted, and the copies of what it took away, under `.cache/`: neither
    may reach a commit of the book."""
    from pathlib import Path

    from sozluk import retire
    ignored = (Path(__file__).resolve().parents[1] / ".gitignore").read_text().splitlines()
    assert ".cache/" in ignored
    assert retire.NOTES.parts[0] == ".cache" == retire.KEPT.parts[0]
