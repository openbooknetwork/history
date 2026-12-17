# Write the page list of your section

## Goal

Your section's pages are listed in `pages.yaml`, in the folder the context gives under `folder`, before the research
of the claims, so that the research runs on a settled list. Every event of your slice of the brief is on a page.

## Reads

`<number>` is the `section` of the context.

- `content/<story>/.plan/brief/<number>.md`, your slice of the brief: the story's strategy and your section's years,
  events and battles. Your section's lines are your limits. `<number>.yaml` beside it holds the count of pages the
  brief expects.
- `content/<story>/.plan/sources.md`, the source map: what covers your section, and which file gives the positions
  and movements of a battle. Each file it names is in `content/<story>/.wikipedia/` or `.references/`. Open one for
  the full account.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- What earns a page, which battles get phase pages, and the order of pages:
  `awk '/^## /{p=/Story size|Order/} p' agents/outline.md`
- How a text goes into YAML, and how you answer `lacks` and `failures`: `agents/making.md`.

## Writes

`pages.yaml`, a page in order of date for each change of the map, each with these seven parts and no `rests_on`,
which comes with the full plan:

```yaml
- id: the-danube               # lower case with hyphens, no two alike
  title: "To the Danube"
  date: "Spring 335 BC"        # as a reader sees it
  when: -0335-03               # a year, a year and a month, or a full date. A year BC has a minus
  tells: "Alexander beats the Triballi, crosses the Danube by night and scatters the Getae."
  markers: [danube, getic-town, peuce]
  battles: []                  # a battle is { id: thebes-335, phases: false }
```

`built-from.yaml` beside it, with the value the context gives under `brief`, which says which slice of the brief the
list was written from:

```yaml
brief: "<the value of `brief` in the context>"
```

## Tools

- ```
  uv run python -m story.validators.plan_check <story> <number>
  ```
  It checks the list against its schema and the other files of the plan. Fix each problem it prints.

## How

- Two events that change the map in the same place within a few years share a page.
- No page starts before the page ahead of it, the last page of the section before yours included.
- A page holds one battle at most: two battles get two pages, also where they share a place or a month. A battle's id
  is `<name>-<year>`, such as `issus-333`.
- Give a battle `phases: true` only where the source map names a file with the positions and the movements of both
  sides. A battle has five phase pages at most: one that needs more is told as several battles, one for each stage,
  each with its own page and id.
- Where the task asks again because your slice changed, read the slice again, change the list where the change asks
  for it, and write the new value to `built-from.yaml`.

## Done

The check of the task passes. The editor then reads every page list together; put each of its failures right in
`pages.yaml`.

Your report: the count of your pages beside the count the brief expected, and each battle you gave phases.
