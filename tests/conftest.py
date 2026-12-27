"""What every test rests on."""

import os

import pytest
import winslow.util
from lisan import doors
from lisan.cloudflare import TOKEN_VARIABLE

from pathlib import Path

from story import constraints, strictbuild
from story.zones import Zones

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"


class OneWalk:
    """Winslow's `os`, with a walk of the repository that is done once. Winslow walks the whole repository for each
    registry it fills, about twenty times for one workflow, and a test that loads a workflow paid four seconds for
    it. No test adds a module to the repository, so the first walk holds for the run. A folder outside the
    repository, such as a test's own, is walked each time.

    Winslow's one walk, in `iter_dir_module_names`, reads the `.py` files of each folder and nothing else. So the
    walk kept holds the folders with such a file alone, some fifty of thirteen thousand: to go through the others
    again was most of the time of each test that loads a workflow."""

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
                modules = tuple(name for name in files if name.endswith(".py"))
                # the top folder always: a walk that is not recursive ends at the first folder that is not the top
                if modules or root == top:
                    kept.append((root, tuple(dirs), modules))
            self.walks[top] = kept
        for root, dirs, files in self.walks[top]:
            yield root, list(dirs), list(files)


@pytest.fixture(autouse=True, scope="session")
def one_walk_of_the_repository():
    with pytest.MonkeyPatch.context() as patch:
        patch.setattr(winslow.util, "os", OneWalk())
        yield


@pytest.fixture(autouse=True, scope="session")
def one_build_of_a_story_that_is_no_story_of_the_book():
    """The task `strict-build` starts `harita build` twice in each batch over the build, half a second each. For
    the story of a test, which is not in `content/`, harita reads no file of the story: it says that the name is
    no story folder, and lists the stories of the book, which no test changes. So that answer is asked once for a
    command and given again. Any other answer, as for a story of the book, is never kept."""
    real, said = strictbuild.run, {}

    def run(command, timeout=900):
        # the folder the build writes to is a new one each time, and harita ends before it reads it
        key = tuple(part for at, part in enumerate(command) if not (at and command[at - 1] == "--out"))
        if key not in said:
            lines, passed = real(command, timeout)
            if passed or not any("is not a story folder" in line for line in lines):
                return lines, passed
            said[key] = (tuple(lines), passed)
        lines, passed = said[key]
        return list(lines), passed

    with pytest.MonkeyPatch.context() as patch:
        patch.setattr(strictbuild, "run", run)
        yield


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
