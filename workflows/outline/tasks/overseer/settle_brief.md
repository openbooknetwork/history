# Settle the points against the brief

The context of the task lists under `points` each point where the sources differ from the brief: its `id`, its
`section` and what it `says`. "Against the brief" of `content/<story>/.plan/sources.md` tells each one at length.

Each point gets one of two rulings:

- `change-brief`: the sources are right. Change the brief first, `brief.md` and where it holds the change also
  `brief.yaml`, then write the ruling.
- `keep-brief`: the brief stays as it is. The reason says why. Where the brief already tells what the point
  asks for, this is the ruling, and the reason names the place in the brief.

Who rules:

- With the user present, the ruling is the user's. Show each point, and ask.
- In a cloud run it is yours, as "Rulings" in `agents/cloud.md` says. Take the careful side.

Add an entry for each point to `content/<story>/.plan/rulings.yaml`:

```yaml
against-the-brief:
  - point: 010-bauge
    ruling: change-brief
    reason: Verneuil reads wrongly without the victory the Dauphin's army had won.
```

`point` is the point's `id`. Keep the entries that are already in the file.

A change to the sections of the brief, their numbers or their ids, makes the source map ask for its work again.
That work is the research-coordinator's.
