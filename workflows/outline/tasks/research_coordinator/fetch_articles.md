# Articles that are not fetched

Winslow fetches the articles: start the task with `run_tasks`. The context of its outcome lists under `missing`
the addresses of `wikipedia.urls` that have no file in `content/<story>/.wikipedia/` after the fetch.

An address that stays missing has no article under that title. In `content/<story>/wikipedia.urls`, give the
line the title the article really has, or take the line off the list. A page that only lists several articles
of one name is no article: give the line the one that is meant.

Then start the task again. Its run can be repeated: it fetches only the addresses that have no file, and does
nothing where every address has one. So after you change the list, start it with `{"force_run": true}`.

You read for coverage and write no claim. Write only the files this task names.
