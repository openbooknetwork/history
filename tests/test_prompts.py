"""The prompts of the pipeline point at things that exist: each file a role, a task or a guide names, each section of a
guide it names, and each `story.` module a command runs. No line of them is longer than 120 characters."""

import re
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
PROMPTS = sorted({*ROOT.glob("agents/*.md"), *ROOT.glob(".claude/agents/*.md"), *ROOT.glob(".claude/commands/*.md"),
                  *ROOT.glob("workflows/*/tasks/*/*.md"), ROOT / "AGENTS.md", ROOT / "workflows" / "AGENTS.md"})
# the folders and files at the root that a prompt names by a path from there
ROOTS = ("agents/", "workflows/", "story/", "scripts/", "content/", ".claude/", "hooks/", "tests/", "node_modules/")
FILES = ("AGENTS.md", "README.md", "launcher.py")
CODE = re.compile(r"`([^`\n]+)`")
# a run of quoted names, then the guide they are in: "A", "B" and "C" in `agents/pages.md`
SECTIONS = re.compile(r'((?:"[^"\n]+"(?:,\s*|\s+and\s+|\s+)?)+)\s*(?:of|in)\s+`?(agents/[\w./-]+\.md)`?')
AWK = re.compile(r"awk '/\^## /\{p=!?/([^/]+)/\} p' (agents/[\w./-]+\.md)")
MODULE = re.compile(r"python -m (story(?:\.\w+)+)")


def prose(path):
    """The lines of a prompt, without its front matter: a role's description and tools are one line each."""
    lines = path.read_text().split("\n")
    if lines[0] == "---":
        end = lines.index("---", 1)
        return [""] * (end + 1) + lines[end + 1:]
    return lines


def ids(path):
    return [str(path.relative_to(ROOT))]


def named_paths(path):
    """Each path from the root that the prompt names in backticks, with the line it stands on."""
    for number, line in enumerate(prose(path), 1):
        for code in CODE.findall(line):
            for word in code.split():
                word = word.strip("\"',:;()")
                if word.startswith(ROOTS) or word in FILES:
                    yield number, word


def exists(word):
    """Whether a named path exists. A path with a placeholder, such as `content/<story>/.plan/rules.md`, exists where
    its part before the first placeholder does, since the rest is a story's own."""
    if "node_modules/" in word and not (ROOT / "node_modules").is_dir():
        return True
    cut = re.split(r"[<*${]", word, maxsplit=1)
    if len(cut) > 1:
        head = cut[0].rsplit("/", 1)[0]
        return (ROOT / head).exists()
    return (ROOT / word.rstrip("/")).exists()


@pytest.mark.parametrize("path", PROMPTS, ids=ids)
def test_every_named_path_exists(path):
    missing = [f"{number}: {word}" for number, word in named_paths(path) if not exists(word)]
    assert not missing, missing


def headings(guide):
    """The headings of a guide, and the bold words that open a paragraph or an item, such as **Ending a session.**"""
    text = (ROOT / guide).read_text()
    return ({re.sub(r"^#+\s*", "", line).strip() for line in text.split("\n") if line.startswith("#")}
            | set(re.findall(r"^(?:- )?\*\*([^*]+?)\.?\*\*", text, re.M)))


def found(name, have):
    """A heading may go on after the name it is named by: "Packs" names "Packs: work that moves between machines"."""
    return any(heading == name or heading.startswith(name + ":") for heading in have)


@pytest.mark.parametrize("path", PROMPTS, ids=ids)
def test_every_named_section_is_in_its_guide(path):
    text = "\n".join(prose(path))
    missing = []
    for names, guide in SECTIONS.findall(text.replace("\n", " ")):
        if not (ROOT / guide).exists():
            continue
        have = headings(guide)
        missing += [f"{name} in {guide}" for name in (re.sub(r"\s+", " ", n) for n in re.findall(r'"([^"]+)"', names))
                    if not found(name, have)]
    for pattern, guide in AWK.findall(text):
        lines = [line for line in (ROOT / guide).read_text().split("\n") if line.startswith("## ")]
        for part in pattern.split("|"):
            if not any(re.search(part, line) for line in lines):
                missing.append(f"/{part}/ in {guide}")
    assert not missing, missing


@pytest.mark.parametrize("path", PROMPTS, ids=ids)
def test_every_module_a_command_runs_exists(path):
    missing = []
    for module in MODULE.findall("\n".join(prose(path))):
        file = ROOT / module.replace(".", "/")
        if not (file.with_suffix(".py").exists() or (file / "__init__.py").exists() or (file / "__main__.py").exists()):
            missing.append(module)
    assert not missing, missing


@pytest.mark.parametrize("path", PROMPTS, ids=ids)
def test_no_line_is_longer_than_120(path):
    """A table's row cannot be wrapped, so a table is left out."""
    long = [number for number, line in enumerate(prose(path), 1) if len(line) > 120 and not line.startswith("|")]
    assert not long, long
