"""The strict build of one story, `harita build --strict`, as the task `strict-build` of the build workflow reads
it. The build's last check asks the asset store for every object the story links to, and a story is uploaded by
its user after it is read: so the answer keeps a build that fails on the store alone apart from one that fails."""

import tempfile
from collections import namedtuple

from .maps import run

# ok: every strict check but the store's passes. uploaded: the store's passes too. lines: what the failing build
# said, for a reader
Built = namedtuple("Built", "ok uploaded lines")

# the store's client sets no time limit of its own, and a task holds its whole batch while it builds
TIMEOUT = 300
LINES, WIDTH = 10, 300


def said(lines):
    """The lines of a build that say why it failed: from its first `error:` line on, or its last lines."""
    first = next((at for at, line in enumerate(lines) if line.startswith("error:")), max(len(lines) - 5, 0))
    return [line[:WIDTH] for line in lines[first:first + LINES]]


def strict_build(story):
    """Builds the story strictly, and where that fails once more without the store's check. The two commands
    differ in that check alone, so the exit status of each says what failed: no line of a build is read for it."""
    with tempfile.TemporaryDirectory() as out:
        command = ["./node_modules/.bin/harita", "build", "--strict", "--story", story.name, "--out", out]
        lines, passed = run(command, TIMEOUT)
        if passed:
            return Built(True, True, [])
        rest, passed = run([*command, "--no-store"], TIMEOUT)
    return Built(True, False, said(lines)) if passed else Built(False, False, said(rest))
