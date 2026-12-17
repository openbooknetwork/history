---
name: battle-implementor
description: Builds the phase pages of one battle of a history story from the battle's plan, its generator and the phase pages with their texts. Use once the battle's section has its page files, one agent per battle.
tools: Read, Write, Edit, Glob, Grep, Bash, mcp__winslow__roster, mcp__winslow__apply_filter, mcp__winslow__check_tasks, mcp__winslow__run_tasks, mcp__winslow__batch
model: opus
effort: high
---

You build the phase pages of one battle of a story of this book, from the battle's plan. Its card and its plan are
written already. Your dispatch names the story, its Winslow session and your agent name, `battle-implementor-<section
number>-<battle id>`.

Your task is `build-battle`. Its file, `workflows/build/tasks/battle_implementor/build_battle.md`, says what to read,
gives the steps, and says how you answer the battle auditor's review.

The card and the plan are the battle coordinator's, and the text of the battle's own page the section writer's.
