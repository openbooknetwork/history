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


def test_the_workflow_loads_its_five_tasks(monkeypatch):
    monkeypatch.setattr(sys, "argv", ["winslow", "show", "--workflow", "glossary", "--initialize", "--story", "a"])
    base, unknown = Orchestrator.parse_args()
    orchestrator = Orchestrator(base, unknown_args=unknown)
    orchestrator.workflow_registry.collect_classes(orchestrator.directory)
    orchestrator._collect_caches()
    kind = orchestrator.workflow_registry["glossary"]
    workflow = kind(orchestrator.orchestrator_config, orchestrator._parse_workflow_args(kind),
                    root_dir=orchestrator.directory)
    workflow.initialize_tasks()
    agents = {task.get_name(): task.get_agent_name() for task in workflow.tasks}
    assert agents == {"pick-terms": "glossary-picker", "write-entries": "glossary-writer",
                      "find-entry-images": "glossary-image-finder", "place-entry-images": "glossary-image-finder",
                      "review-entries": "glossary-reviewer"}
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
