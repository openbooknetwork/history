# Articles that are not fetched

## Goal

Every address of `content/<story>/wikipedia.urls` has its file in `content/<story>/.wikipedia/`.

## How

Winslow fetches the articles: start the task with `run_tasks`. The context of its outcome lists under `missing` each
address that has no file after the fetch. Such an address has no article under that title. In `wikipedia.urls`, give
the line the title the article really has, or take the line off the list. A page that only lists several articles of
one name is no article: give the line the one that is meant.

Then start the task again with `{"force_run": true}`. Its run can be repeated: it fetches only the addresses that
have no file.

## Done

The task passes once every address has its file.
