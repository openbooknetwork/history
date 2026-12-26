# Articles that are not fetched

## Goal

Every address of `content/<story>/wikipedia.urls` has its file in `content/<story>/.wikipedia/`, and the folder holds
no article that no line names.

## How

Winslow fetches the articles: start the task with `run_tasks`. Where an address has no file after the fetch, the
task is blocked. Its message names each such address with the reason, and its context lists them under `missing` and
`failed`. Such an address has no article under that title. In `wikipedia.urls`, give the line the title the article
really has, or take the line off the list. A page that only lists several articles of one name is no article: give
the line the one that is meant.

Where the folder holds files of an article that no line names, the task has failed and its context lists them under
`left_over`. Its run takes them away: start it with `run_tasks`, and delete nothing yourself.

A changed line is fetched by the next run of the task. To fetch an address again as it is, start the task with
`{"force_run": true}`. Its run can be repeated: it fetches only the addresses that have no file.

## Done

The task passes once every address has its file.
