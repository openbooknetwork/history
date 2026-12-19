# Sources that are not fetched

## Goal

Every address of `content/<story>/references.urls` has its file in `content/<story>/.references/`.

## How

Winslow fetches the sources: start the task with `run_tasks`. Where an address has no file after the fetch, the task
is blocked. Its message names each such address with the reason, and its context lists them under `missing` and
`failed`. For each, in `references.urls`:

- replace the line with another address of the same work;
- or take the line off the list, where the work is found nowhere else, and keep the work for "Unread" of the
  source map.

A page that is a bot check is no page: the site sends it to every script. Another address of the same work may
serve. Where there is none, a person saves the page from a browser as `<name>.html` in `.references/`, with the
name of the `.txt` the address would get; say so in your report, with the address.

A changed line is fetched by the next run of the task. To fetch an address again as it is, start the task with
`{"force_run": true}`. Its run can be repeated: it fetches only the addresses that have no file.

## Done

The task passes once every address has its file.
