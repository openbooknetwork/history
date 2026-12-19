"""What every test rests on."""

import pytest

from story import constraints


@pytest.fixture(autouse=True)
def no_wait(monkeypatch):
    """A review starts at once: no test waits five minutes for a work to be quiet. A test of the wait sets it."""
    monkeypatch.setattr(constraints, "QUIET", 0)
