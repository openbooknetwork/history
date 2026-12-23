# Settle the points against the brief

## Goal

Each point where the sources differ from the brief has a ruling, and each battle with phases has the count of phase
pages its sources carry. The context lists the points under `points`, each with its `id`, its `section` and what it
`says`.

## Reads

- "Against the brief" in `content/<story>/.plan/sources.md`, which tells each point at length.
- `battles` in `content/<story>/.plan/sources.yaml`: for each battle, whether a file gives the `positions` of both
  sides.
- `dates` in `sources.yaml`: for a point on a date, what the page `opens` with, and each file with the day it gives
  and its words.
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

A point whose id ends in `-first` or `-last` is on a date of the brief: a source gives another day for what the
section's first or last page opens with, or Wikipedia alone gives the brief's day. `change-brief`: set `first` or
`last` in `brief.yaml` to a day a source gives, or take the day out where none but Wikipedia gives one. Put the
same into the section's lines in `brief.md`, and into its `years` where they name it. Where the sources differ
from each other, take the day of the event the page opens with, and name the other days in the reason.
`keep-brief`: the date stays, and the reason says why, such as a page that opens with another event than the one
the source dates.

With the user present, show each point, and ask.

Then the battles. The `phase_pages` of the brief were a guess: set each from what the source map says of the battle.
A battle whose `positions` is false gets `phases: false`. Where the user wants its phase pages all the same, the
brief keeps them and `rulings.yaml` says so:

```yaml
battles:
  - battle: krbava-field-1493
    ruling: keep-phases
    reason: "The user asks for its phase pages."
```

Change `pages` and "Pages" with each count you change.

## Limits

A change to the sections of the brief, their numbers or their ids, makes the source map ask for its work again. That
work is the research coordinator's.

## Done

The check passes once every point has its entry and `rulings.yaml` stands. An entry that names nothing of the story,
or lacks its reason, is listed under `lacks`.
