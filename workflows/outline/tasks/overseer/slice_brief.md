# Cut the brief into its slices

## Goal

Each section has its slice of the agreed brief in `content/<story>/.plan/brief/`: `<number>.md`, with the brief's
title and opening, the section's own part and the rows of each table that are for it, and `<number>.yaml`, its
entry of `brief.yaml`. The agents of a section read their slice and not the whole brief.

## How

Winslow cuts the brief: start the task with `run_tasks`. Its run can be repeated, as it writes every slice anew. So
after the brief has changed and is agreed again, start it with `{"force_run": true}`.

## Limits

Nobody edits a slice: a change goes into the brief, which is agreed again.

## Done

The task passes once every slice is the one the brief gives. Where it fails, its context lists under `sections` the
numbers whose slice is not.
