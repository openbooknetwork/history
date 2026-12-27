"""What every test rests on."""

import os

import pytest
import winslow.util

from pathlib import Path

from story import constraints
from story.zones import Zones

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"


class OneWalk:
    """Winslow's `os`, with a walk of the repository that is done once. Winslow walks the whole repository for each
    registry it fills, about twenty times for one workflow, and a test that loads a workflow paid four seconds for
    it. No test adds a module to the repository, so the first walk holds for the run. A folder outside the
    repository, such as a test's own, is walked each time."""

    def __init__(self):
        self.walks = {}

    def __getattr__(self, name):
        return getattr(os, name)

    def walk(self, top, *args, **kwargs):
        if args or kwargs or not Path(top).resolve().is_relative_to(ROOT):
            yield from os.walk(top, *args, **kwargs)
            return
        if top not in self.walks:
            kept = []
            for root, dirs, files in os.walk(top):
                # as Winslow prunes: it never goes into a folder with such a name
                dirs[:] = [name for name in dirs if not name.startswith((".", "_"))]
                kept.append((root, tuple(dirs), tuple(files)))
            self.walks[top] = kept
        for root, dirs, files in self.walks[top]:
            yield root, list(dirs), list(files)


@pytest.fixture(autouse=True, scope="session")
def one_walk_of_the_repository():
    with pytest.MonkeyPatch.context() as patch:
        patch.setattr(winslow.util, "os", OneWalk())
        yield


@pytest.fixture(autouse=True)
def no_wait(monkeypatch):
    """A review starts at once: no test waits five minutes for a work to be quiet. A test of the wait sets it."""
    monkeypatch.setattr(constraints, "QUIET", 0)


@pytest.fixture(autouse=True)
def no_zones_check_of_a_story_of_the_book(monkeypatch):
    """`Zones.loads` keeps its answer in the story's `.plan/`: no test writes into a story of the book. A test that
    needs the engine's check of the zones has a story in a folder of its own, or replaces `loads`."""
    real = Zones.loads

    def loads(self):
        assert not Path(self.story).resolve().is_relative_to(CONTENT), (
            f"a test asked the engine to check the zones of {self.story.name}, a story of the book: give it a story "
            "in a temp folder, or replace Zones.loads")
        return real(self)

    monkeypatch.setattr(Zones, "loads", loads)
