# Articles that are not fetched

## Goal

Every address of `content/<story>/wikipedia.urls` has its file in `content/<story>/.wikipedia/`.

## How

Winslow fetches the articles: start the task with `run_tasks`. Where an address has no file after the fetch, the
task is blocked. Its message names each such address with the reason, and its context lists them under `missing` and
`failed`. Such an address has no article under that title. In `wikipedia.urls`, give the line the title the article
really has, or take the line off the list. A page that only lists several articles of one name is no article: give
the line the one that is meant.

A changed line is fetched by the next run of the task. To fetch an address again as it is, start the task with
`{"force_run": true}`. Its run can be repeated: it fetches only the addresses that have no file.

## Done

The task passes once every address has its file.
