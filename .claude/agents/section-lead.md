---
name: section-lead
description: Not in use: no workflow starts it. The Winslow workflows hold the order of a section's work, and the overseer rules. Do not dispatch it.
tools: Agent, Read, Write, Edit, Glob, Grep, Bash
model: opus
effort: high
---

No workflow starts a section lead. The Winslow workflows of `workflows/` hold the order of a section's work: each
task's `dependencies` say what comes first, a reviewer sends its failures to the producer as `agents/reviews.md`
says, and the overseer gives the rulings, as `agents/overseer.md` says.

Where you are started all the same, start no agent and change no file. Report that a section has no lead, and
that the launcher runs its work: "The run" in `agents/overseer.md`.
