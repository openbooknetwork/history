# Rule on the sections that rest on Wikipedia alone

## Goal

Each section whose only kind of source is `wikipedia` goes on by a ruling, or waits for more sources. The context
lists these sections under `sections`, as `content/<story>/.plan/sources.yaml` has them.

## Reads

- `content/<story>/.plan/sources.md`, the part of each listed section: what it rests on and what no source covers.

## Writes

For each section that goes on, an entry in `content/<story>/.plan/rulings.yaml`. Keep the entries already there.

```yaml
coverage:
  - section: "060"
    reason: "The trial record is the source here, and the articles only order it."
```

The reason says why the section can stand on what it has.

## How

With the user present, show each section with its coverage, and ask.

## Limits

The source map is the research coordinator's, and so is a search for more sources. Where `sources.md` gives a
section other kinds than `sources.yaml` does, or a section should not go on as it is, say which section and what is
wanted, and leave the task open.

## Done

The check passes once every listed section has its entry.
Where the context lists `lacks`, `rulings.yaml` has a fault: put each line right.
