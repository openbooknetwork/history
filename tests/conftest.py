"""What every test rests on."""

import pytest
from lisan import doors
from lisan.cloudflare import TOKEN_VARIABLE

from story import constraints


@pytest.fixture(autouse=True)
def no_wait(monkeypatch):
    """A review starts at once: no test waits five minutes for a work to be quiet. A test of the wait sets it."""
    monkeypatch.setattr(constraints, "QUIET", 0)


@pytest.fixture(autouse=True)
def no_token_and_no_call(monkeypatch):
    """No test reads the real token or reaches Cloudflare: the account is billed for a call.

    What keeps a test off the network is the variable taken out: every request of lisan reads the token first,
    and ends there without one. The stand-in for `doors.send` covers the draft's calls alone. The read of the
    day's figure does not pass through it: a `Budget` keeps the `send` it was made with, which is the real one
    unless a test gives its own, so a test that sets a token gives its `Budget` a `send` too."""
    def refuse(url, **more):
        raise AssertionError(f"a test sent a request to {url}")

    monkeypatch.delenv(TOKEN_VARIABLE, raising=False)
    # a made-up id: no test names a real account
    monkeypatch.setenv("CLOUDFLARE_ACCOUNT_ID", "0123456789abcdef0123456789abcdef")
    monkeypatch.setattr(doors, "send", refuse)
