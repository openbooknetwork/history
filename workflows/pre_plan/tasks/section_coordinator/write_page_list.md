# Write the page list of your section

Write the list of your section's pages, `pages.yaml`, in the folder the context of the task gives under `folder`.
You write it before the research of the claims, so that the research runs on a settled list of pages.

Read these first. `<number>` is the `section` of the context:

- `content/<story>/.plan/brief/<number>.md`, your slice of the brief: the story's strategy and your section's
  years, events and battles. Your section's lines are your limits. `<number>.yaml` beside it holds the count of
  pages the brief expects.
- `content/<story>/.plan/sources.md`, the source map: what covers your section. Each file it names is under
  `content/<story>/.wikipedia/` or `.references/`. Open one for the full account.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- `agents/outline.md`, for what earns a page and which battles get phase pages.

## The pages

List the section's events in order of date, and give a page to each change of the map. Two events that change
the map in the same place within a few years share a page. No page starts before the page ahead of it, the last
page of the section before yours included, as "Order" in `agents/outline.md` says, and every page has its `when`.
Every event of your slice of the brief is on a page.

A page holds one battle at most: two battles get two pages, also where they share a place or a month. Give each
battle an id of the form `<name>-<year>`, such as `issus-333`.
Give a battle `phases: true` only where the source map names a file with the positions and the movements of both
sides. A battle has five phase pages at most: one that needs more is told as several battles, one for each stage,
each with its own page and id.

```yaml
- id: the-danube               # lower case with hyphens, no two alike
  title: "To the Danube"
  date: "Spring 335 BC"        # as a reader sees it
  when: -0335-03               # a year, a year and a month, or a full date. A year BC has a minus
  tells: Alexander beats the Triballi, crosses the Danube by night and scatters the Getae.
  markers: [danube, getic-town, peuce]
  battles: []                  # a battle is { id: thebes-335, phases: false }
```

A page has these seven parts and no `rests_on`, which comes with the full plan.
Run `uv run python -m story.validators.plan_check <story> <number>` and fix each problem it prints.

## The record

Write `built-from.yaml` beside `pages.yaml`, with the value the context gives under `brief`:

```yaml
brief: <the value of `brief` in the context>
```

It says which slice of the brief the list was written from. Where the task asks again because the slice changed,
read the slice again, change the list where the change asks for it, and write the new value.

Write only `pages.yaml` and `built-from.yaml`.

## The review

The editor reads every page list together and writes a review, with one file for each section. Answer the file of
your section as "When your work is reviewed" in `agents/reviews.md` says, and put each failure right in
`pages.yaml`.

## Your report

Give the count of your pages beside the count the brief expected, and each battle you gave phases.
