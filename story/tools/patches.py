"""Applies the patches of patches/ to the packages they name, after an install, ported from scripts/patches.mjs and
giving its answer byte for byte. From the root of the repository:

    python -m story.tools.patches

A patch file is named <package>-<version>-<what>.patch, for a package of @openbooknetwork, and holds a unified diff
of the package's own files. It is applied only to the version it names, and only once: a patch that is in place
already is left alone, and one that no longer applies is reported, and the command ends with status 1. Each patch is
a fix that waits for a release of its package. Remove the file once package.json asks for a version that holds it.

Like the script, it reads patches/ and node_modules/ from the folder it is run in, and takes no arguments."""

import json
import re
import subprocess
import sys
from pathlib import Path

NAME = re.compile(r"^([a-z]+)-(\d+\.\d+\.\d+)-", re.ASCII)


def patch(file, at, *args):
    """Runs `patch` on a package's folder and returns its status. --forward keeps patch from turning a patch round by
    itself: without it a dry run "succeeds" either way."""
    command = ["patch", "-p1", "--batch", "--silent", "--forward", *args, "-i", str(file)]
    return subprocess.run(command, cwd=at, capture_output=True, text=True).returncode


def main():
    folder = Path("patches")
    names = sorted(n.name for n in folder.iterdir() if n.name.endswith(".patch")) if folder.exists() else []
    failed = False
    for name in names:
        found = NAME.match(name)
        at = found and Path("node_modules", "@openbooknetwork", found[1])
        if not at or not at.exists():
            print(f"{name}: no package to patch", flush=True)
            continue
        pkg, version = found[1], found[2]
        has = json.loads((at / "package.json").read_text()).get("version", "undefined")
        if has != version:
            print(f"{name}: {pkg} is {has}, and the patch is for {version}. Left out", flush=True)
            continue
        file = (folder / name).resolve()
        if patch(file, at, "--dry-run") != 0:
            # in place already where it would come out again cleanly
            reverse = ["patch", "-p1", "--batch", "--silent", "--reverse", "--dry-run", "-i", str(file)]
            if subprocess.run(reverse, cwd=at, capture_output=True, text=True).returncode == 0:
                print(f"{name}: in place", flush=True)
            else:
                print(f"{name}: does not apply to {pkg} {has}", flush=True)
                failed = True
            continue
        patch(file, at)
        print(f"{name}: applied to {pkg} {has}", flush=True)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
