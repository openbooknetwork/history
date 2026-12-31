# Write the page list of your section

## Goal

Your section's pages are listed in `pages.yaml`, in the folder the context gives under `folder`, before the research
of the claims, so that the research runs on a settled list. Every event of your slice of the brief is on a page.

## Reads

`<number>` is the `section` of the context.

- `content/<story>/.plan/brief/<number>.md`, your slice of the brief: the story's strategy and your section's years,
  events and battles. Your section's lines are your limits. `<number>.yaml` beside it holds the count of pages the
  brief expects, its two dates, and its battles, each with its `id`, its `when`, its `phases`, its
  `phase_pages` and its `phase_days`.
- `content/<story>/.plan/sources.md`, the source map: what covers your section, and which file gives the positions
  and movements of a battle. Each file it names is in `content/<story>/.wikipedia/` or `.references/`. Open one for
  the full account.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- What earns a page, which battles get phase pages, and the order of pages:
  `awk '/^## /{p=/Story size|Order/} p' agents/outline.md`
- How a text goes into YAML, how you answer `lacks` and `failures`, and how you write an ask: `agents/making.md`.

## Writes

`pages.yaml`, a page in order of date for each change of the map, each with these seven parts and no `rests_on`,
which comes with the full plan. The list holds no phase page: the battle coordinator writes those with its plan. So
it has the `pages` of your slice less the `phase_pages` of its battles.

```yaml
- id: the-danube               # lower case with hyphens, no two alike
  title: "To the Danube"
  date: "Spring 335 BC"        # as a reader sees it
  when: "-0335-03"             # a year, a year and a month, or a full date, in quotes. A year BC has a minus
  until: "-0335-05"            # the last day the page tells, as a `when`. Left out for one day or one moment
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
  It checks the list against its schema and the other files of the plan. Fix each problem it prints, but for a battle
  plan that is not written: the battle coordinator writes it in `plan`.

## How

- Two events that change the map in the same place within a few years share a page.
- No page starts before the page ahead of it, the last page of the section before yours included.
- Your first page has the `when` your `<number>.yaml` gives as `first`, and your last page the one it gives as
  `last`, and the page of each battle the `when` of that battle, letter for letter: the brief's order was held on
  these days. Where the sources give the day and the brief a month, write an ask.
- Your first and your last page carry the battles the source map names for them: `battle` under `dates` of your
  section in `content/<story>/.plan/sources.yaml`, a battle id or `none`. The brief's two dates were set for those
  pages. A battle with phases has its lead page alone in your list, so where the section ends with such a battle,
  its lead page is your last page. Where the sources speak against this, write an ask.
- The phase pages of a battle will stand straight after its page, and the build counts them in the order of time. So no
  page after it starts before the last of the battle's `phase_days` in `<number>.yaml`. Such a page has as `when` a
  later day of its own span, and its `date` gives the true days; or it goes ahead of the battle.
- A marker id stands in one section only. Where another section marks the place too, give yours an ending, such as the
  month: `waegwan-september`.
- A page holds one battle at most: two battles get two pages, also where they share a place or a month.
- The battles of your list are the battles of your `<number>.yaml`, each by its `id` and with its `phases`. You add
  no battle, drop none, and neither give phases nor take them.
- Where the sources speak against the brief, a page outside the two dates, a battle the brief lacks, or phases for a
  battle with no file that gives the positions of both sides, the brief is at fault: write an ask, and change
  nothing of the brief yourself. An ask is taken only on a line of `ask.lines`, so write the list there as the
  sources have it: the check then gives that line with its key, and you ask on the key.
- Where the task asks again because your slice changed, read the slice again, change the list where the change asks
  for it, and write the new value to `built-from.yaml`.

## Done

The check of the task passes. The editor then reads every page list together; put each of its failures right in
`pages.yaml`.

Your report: the count of your pages beside the count the brief expected, and each battle you gave phases.
