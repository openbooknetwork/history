"""What the tasks read from the disk."""

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "content"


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
    """The sections a brief tells, each as `<number> <id>`: its headings `### 010 macedon-rising, ...`."""
    if not brief.is_file():
        return []
    return [f"{number} {name}" for number, name in re.findall(r"^### (\d{3}) ([a-z0-9-]+)", brief.read_text(), re.M)]

