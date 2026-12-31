# Settle the points against the brief

## Goal

Each point where the sources differ from the brief has a ruling, and each battle with phases has the count of phase
pages its sources carry. The context lists the points under `points`, each with its `id`, its `section` and what it
`says`.

## Reads

- "Against the brief" in `content/<story>/.plan/sources.md`, which tells each point at length.
- `battles` in `content/<story>/.plan/sources.yaml`: for each battle, whether a file gives the `positions` of both
  sides.
- `dates` in `sources.yaml`: for a point on a date, the `battle` the page carries, what the page `opens` with, and
  each file with the day it gives and its words.
- `content/<story>/.plan/brief.md` and `content/<story>/.plan/brief.yaml`.

## Writes

For each point, an entry in `content/<story>/.plan/rulings.yaml`, with the point's `id` under `point`. Keep the
entries already there.

```yaml
against-the-brief:
  - point: 010-bauge
    ruling: change-brief
    reason: "Verneuil reads wrongly without the victory the Dauphin's army had won."
```

## How

- `change-brief`: the sources are right. Change `brief.md` first, and `brief.yaml` where it holds the change, then
  write the ruling.
- `keep-brief`: the brief stays as it is, and the reason says why. Where the brief already tells what the point asks
  for, this is the ruling, and the reason names the place in the brief.

Settle the battles before the dates: which page an end of a section is rests on which battles keep phases. The
`phase_pages` of the brief were a guess: set each from what the source map says of the battle. A battle whose
`positions` is false gets `phases: false`. Where the user wants its phase pages all the same, the brief keeps them
and `rulings.yaml` says so:

```yaml
battles:
  - battle: krbava-field-1493
    ruling: keep-phases
    reason: "The user asks for its phase pages."
```

Set `phase_days` with the count: the day each phase page opens, as the sources give it, and `when`, the day the
battle's own page opens. The check holds that all days of the brief run forward. Change `pages` and "Pages"
with each count you change.

Then the dates. A point whose id ends in `-first` or `-last` is on a date of the brief: a source gives another day
for what the section's first or last page opens with, or Wikipedia alone gives the brief's day. `change-brief`: set
`first` or `last` in `brief.yaml`, and the `when` of the battle on that page, to a day a source gives, or take the
day out where none but Wikipedia gives one. A month counts as its first day: where another day of the brief in that
month comes before it, keep the day, rule `keep-brief`, and say so in the reason.
Put the same into the section's lines in `brief.md`, and into its `years` where they name it. Where the sources
differ from each other, take the day of the event the page opens with, and name the other days in the reason.
`keep-brief`: the date stays, and the reason says why, such as a page that opens with another event than the one
the source dates.

An end is a page of the page list, which holds no phase page. So where the `battle` of an end in `dates` is a
battle with `phases: true`, the end is that battle's lead page: its one page in the page list, which tells how the
battle begins and comes before the phase pages. `first` or `last` is the day the lead page opens with, never a day
of a phase page. Jutland is fought on 31 May and 1 June 1916 and its lead page opens with the fleets putting to sea
on 30 May: the section's `last` is 30 May. The check holds this without a
point, and no ruling passes it: where it lists a `first` or a `last` under `lacks`, set it to one of the days the
line names. Where those days are not of the lead page, the `sources` of the end are wrong, and they are the research
coordinator's: say so in your report, and stop.

With the user present, show each point, and ask.

## Limits

A change to the sections of the brief, their numbers or their ids, makes the source map ask for its work again. That
work is the research coordinator's.

## Done

The check passes once every point has its entry, `rulings.yaml` stands, and each end that is a battle's lead page
has a day its sources give. An entry that names nothing of the story, or lacks its reason, is listed under `lacks`.
