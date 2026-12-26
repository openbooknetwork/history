"""What every test rests on."""

import pytest

from pathlib import Path

from story import constraints
from story.zones import Zones

CONTENT = Path(__file__).resolve().parent.parent / "content"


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
