"""The launcher starts each agent from its role file alone: every role a workflow names has a file, the file gives
the agent the Winslow tools, a model and an effort, and the command loads the file and defines nothing of its own."""

import re
from pathlib import Path

import pytest

import launcher

ROOT = Path(__file__).resolve().parents[1]
WINSLOW = {f"mcp__winslow__{tool}" for tool in ("roster", "apply_filter", "check_tasks", "run_tasks", "batch")}


def workflow_roles():
    """Every role a task of a workflow names in `groups`."""
    found = set()
    for file in ROOT.glob("workflows/*/tasks/**/*.py"):
        found |= set(re.findall(r'^\s*groups\s*=\s*"([a-z-]+)"', file.read_text(), re.M))
    return sorted(found)


def test_roles_are_found():
    assert "reader" in workflow_roles() and "overseer" in workflow_roles()


@pytest.mark.parametrize("role", workflow_roles())
def test_role_file(role):
    file = ROOT / ".claude" / "agents" / f"{role}.md"
    assert file.is_file(), f"no role file for {role}"
    fields = launcher.front_matter(role)
    tools = {t.strip() for t in fields.get("tools", "").split(",")}
    assert WINSLOW <= tools, f"{role} lacks Winslow tools: {WINSLOW - tools}"
    assert "Agent" not in tools, f"{role} may start agents"
    assert fields.get("model"), f"{role} names no model"
    assert fields.get("effort"), f"{role} names no effort"
    assert file.read_text().split("---", 2)[2].strip(), f"{role} has no body"


@pytest.mark.parametrize("role", workflow_roles())
def test_command_loads_the_role_file(role):
    cmd = launcher.command(role, "story: x")
    assert cmd[cmd.index("--agent") + 1] == role
    assert "--agents" not in cmd, "the launcher defines a role of its own"
    tools = cmd[cmd.index("--allowedTools") + 1:]
    assert WINSLOW <= set(tools)


def test_unknown_role_stops():
    with pytest.raises(SystemExit):
        launcher.command("no-such-role", "story: x")
