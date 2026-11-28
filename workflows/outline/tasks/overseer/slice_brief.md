# Cut the brief into its slices

Winslow cuts the brief: start the task with `run_tasks`. For each section of the brief it writes two files to
`content/<story>/.plan/brief/`: `<number>.md`, with the brief's title and opening, the section's own part, and
the rows of each table that are for the section, and `<number>.yaml`, the section's entry of `brief.yaml`. The
agents of a section read their slice and not the whole brief.

The context of the task's outcome lists under `sections` the numbers whose slice is not the one the brief gives
as it stands. Nobody edits a slice: a change goes into the brief, which is agreed again, and the task is started
again.

Its run can be repeated: it writes every slice anew from the brief. So after the brief has changed and is agreed,
start it with `{"force_run": true}`.
