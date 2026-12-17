# Sources that are not fetched

Winslow fetches the sources: start the task with `run_tasks`. The context of its outcome lists under `missing`
the addresses of `references.urls` that have no file in `content/<story>/.references/` after the fetch.

For each of them, do one of these in `content/<story>/references.urls`:

- Replace the line with another address of the same work.
- Take the line off the list, where the work is found nowhere else. Note the work for "Unread" of the source map.

Then start the task again. Its run can be repeated: it fetches only the addresses that have no file, and does
nothing where every address has one. So after you change the list, start it with `{"force_run": true}`.

The task is done when every address of the list has its file.

You read for coverage and write no claim. Write only the files this task names.
