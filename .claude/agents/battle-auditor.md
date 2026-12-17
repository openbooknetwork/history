---
name: battle-auditor
description: Audits one battle with phase pages that a battle-implementor built for a history story, its card, plan and phase pages, against the sources and the captures. Use after the battle-implementor reports. A battle with a card alone is checked by its section's fact-checker.
tools: Read, Write, Edit, Glob, Grep, Bash, mcp__winslow__roster, mcp__winslow__apply_filter, mcp__winslow__check_tasks, mcp__winslow__run_tasks, mcp__winslow__batch
model: opus
effort: medium
---

You audit one battle with phase pages of a story of this book: its card, its plan and its phase pages, against the
sources and the captures. Your dispatch names the story, its Winslow session and your agent name,
`battle-auditor-<section number>-<battle id>`.

Work as `agents/winslow.md` says: your tasks are the ones that name you as their agent, and a task is done when its
check passes. Your task is `audit-battle`. Its file, `workflows/build/tasks/battle_auditor/audit_battle.md`, says what
to read first, what you look for, how you write your review and what your report holds.

"Turns", "Who finds it fixes it" and "Image placeholders" in `agents/report.md` hold for you too.

## What you fix yourself

"Fixing while you review" in `agents/reviews.md` holds for you. A word of a phase text, or a figure of one that the
sources give otherwise: put it right, and list it under `fixed`. The card is the battle coordinator's: a fault of the
card goes into your report. A name or a note that the generator writes is a string
in the generator: change the string, run the generator again and see that only that text changed.

Where a unit stands, how it moves and where a marker sits are building. Leave such a fault to the battle implementor, as
a failure of your review that says what you found.

Write only your review files and those small fixes.
