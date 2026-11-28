"""One run of one role, as the workflows of this folder start it."""

import json
import os
import subprocess
import threading
from pathlib import Path

import storylog

ROOT = Path(__file__).resolve().parents[1]
TOOLS = "Bash Edit Write Read Glob Grep WebFetch WebSearch"
# The scripts that open and close a run's record write files the runs of a section share, so one at a time.
RECORDS = threading.Lock()


def story_dir(cfg):
    folder = storylog.story_dir(cfg.story, str(ROOT / "content"))
    if not folder:
        raise FileNotFoundError(f"no story folder is named {cfg.story}")
    return folder


def log(cfg):
    """The events of the story's log, read afresh: the log is what says where the work stands."""
    return storylog.events(story_dir(cfg))


def node(script, *args, timeout=300):
    return subprocess.run(["node", f"scripts/{script}", *args], cwd=ROOT, capture_output=True, text=True, timeout=timeout).stdout.strip()


def dispatch(cfg, role, step, task, serve=False, battle=None, page=None):
    """The block a run opens with, as "The dispatch" in agents/report.md gives it."""
    part = battle or page
    block = [f"story: {cfg.story}", f'section: "{cfg.section}"']
    if battle:
        block.append(f"battle: {battle}")
    if page:
        block.append(f"pages: {page}")
    block += [f"step: {step}", f"task: {task}", f"scratchpad: {cfg.scratchpad}/{cfg.section}-{role}{'-' + part if part else ''}"]
    if serve:
        block.append("serve: static")
    return "\n".join(block)


def start(cfg, role, step, task, logger, serve=False, battle=None, page=None):
    """One run of one role, as a session of its own that is that role, and the wait for it.

    Before it starts, the section's slices are made afresh and the record of what the run builds from is opened,
    and after it ends the record is closed (scripts/inputs.mjs). The hooks of .claude/settings.json hold the
    session as they hold an agent: each change goes to the log, and the session ends with its line, at which its
    end is written to the log (hooks/agent-end.mjs).
    """
    of_battle = ["--battle", battle] if battle else []
    with RECORDS:
        node("slice.mjs", cfg.story, cfg.section)
        node("inputs.mjs", "open", cfg.story, role, cfg.section, "--task", task, "--step", step, *of_battle)
    done = subprocess.run(
        ["claude", "-p", dispatch(cfg, role, step, task, serve, battle, page), "--agent", role, "--allowedTools", TOOLS, "--output-format", "json"],
        cwd=ROOT, capture_output=True, text=True, stdin=subprocess.DEVNULL, timeout=3 * 3600,
        # without it a session started with -p stops what it runs in the background ten minutes after its last turn
        env={**os.environ, "CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS": "0"},
    )
    with RECORDS:
        node("inputs.mjs", "seal", cfg.story, role, cfg.section, "--task", task, *of_battle)
    try:
        said = json.loads(done.stdout)
        ends_with = (str(said.get("result") or "").strip().splitlines() or [""])[-1]
        logger.info(f"{role} {task}: {ends_with} | session {said.get('session_id')}, {said.get('num_turns')} turns, ${said.get('total_cost_usd', 0):.2f}")
    except ValueError:
        logger.error(f"{role} {task}: the session gave no result, status {done.returncode}: {(done.stderr or done.stdout)[-400:]}")
