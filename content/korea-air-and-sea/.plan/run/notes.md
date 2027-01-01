# Notes on the run

- 2027-01-01: the one build before the first launcher run, which `/build-story` asks for, ends with status 1 and "Cannot convert undefined or null to object". `story.yaml` has no `families` or `extent` yet and the story has no pages, which is the likely cause: the warm-up build can do nothing before `plan` and `build`.
- 2027-01-01: the coordinators wrote the spans of dates two ways, since the en dash rule of `agents/text.md` does not say which form two days of one month take. The editor put them right. An example in the rule would end it.
- 2027-01-01: three plan reviews found a figure in a source that no claim holds. The producer may not add a claim, so each went round as a declined failure to the overseer. A way from the plan's reviewer to the section's researcher is missing. Other stories' notes name the same block.
- 2027-01-01: `check_plan.md` expects a `reply` to such a failure, and `write_plan.md` does not tell the coordinator to write one: a round was lost in 060.
- 2027-01-01: the map design was written and reviewed while claims were still being added in 040 and 060, and had to be done again.
- 2027-01-01: the check that a disputed claim has two sources counts files and not works: Field and Cagle and Manson stand in one file, so a dispute between them fails it.
- 2027-01-01: the passages tool marks many short Chinese quotes "Not placed" though they stand in their files.
- 2027-01-01: `agents/declined.md` (uphold in doubt) and `agents/cloud.md` (drop what no strong source carries) do not say which wins where a real fault rests on Wikipedia alone. The overseer followed `cloud.md`.
- `build`: the launcher was cut at the 2-hour limit of a background command; run again with `--session build-20270101T213722-da801e4b`. Agents at work at the cut left an empty record in `.winslow/local/agents/`, so the cost sum of `total_cost_usd` must pass over empty files and misses what those agents spent.
