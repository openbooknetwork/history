# Sources that are not fetched

## Goal

Every address of `content/<story>/references.urls` has its file in `content/<story>/.references/`.

## How

Winslow fetches the sources: start the task with `run_tasks`. The context of its outcome lists under `missing` each
address that has no file after the fetch. For each, in `references.urls`:

- replace the line with another address of the same work;
- or take the line off the list, where the work is found nowhere else, and keep the work for "Unread" of the
  source map.

Then start the task again with `{"force_run": true}`. Its run can be repeated: it fetches only the addresses that
have no file.

## Done

The task passes once every address has its file.
