"""What the tasks of the outline read from the disk."""

import hashlib
import re
from pathlib import Path

CONTENT = Path(__file__).resolve().parents[2] / "content"


def written(file):
    """True when the file exists and holds more than white space."""
    return file.is_file() and bool(file.read_text().strip())


def addresses(file):
    """The addresses of a `.urls` file: one a line, with `#` for comments."""
    if not file.is_file():
        return []
    lines = (re.sub(r"(^|\s)#.*", "", line).strip() for line in file.read_text().splitlines())
    return [line for line in lines if line.startswith("http")]


def sections(brief):
    """The sections a brief names, each as `<number> <id>`: its headings `### 010 macedon-rising, ...`."""
    if not brief.is_file():
        return []
    return [f"{number} {name}" for number, name in re.findall(r"^### (\d{3}) ([a-z0-9-]+)", brief.read_text(), re.M)]


def digest(file):
    """What stands for the file as it is now: it changes with any change of the file. Nothing where there is none."""
    return hashlib.sha256(file.read_bytes()).hexdigest() if file.is_file() else None
