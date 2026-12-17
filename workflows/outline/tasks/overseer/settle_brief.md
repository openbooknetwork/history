# Settle the points against the brief

## Goal

Each point where the sources differ from the brief has a ruling. The context lists the points under `points`, each
with its `id`, its `section` and what it `says`.

## Reads

- "Against the brief" in `content/<story>/.plan/sources.md`, which tells each point at length.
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

With the user present, show each point, and ask.

## Limits

A change to the sections of the brief, their numbers or their ids, makes the source map ask for its work again. That
work is the research coordinator's.

## Done

The check passes once every point has its entry.
