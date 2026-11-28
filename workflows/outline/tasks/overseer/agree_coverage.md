# Rule on the sections that rest on Wikipedia alone

The context of the task lists under `sections` the numbers of the sections whose only kind of source is
`wikipedia`, as `content/<story>/.plan/sources.yaml` has them. A section goes on like that only by a ruling.

Read the section's part of `content/<story>/.plan/sources.md`: what it rests on and what no source covers.

Who rules:

- With the user present, the ruling is the user's. Show each section with its coverage, and ask.
- In a cloud run it is yours, as "Rulings" in `agents/cloud.md` says. Take the careful side.

Where `sources.md` gives the section other kinds of source than `sources.yaml` does, the two files disagree. They
are the research-coordinator's: say which section, and leave this task open until they agree.

A section that should not go on as it is needs more sources. That is the research-coordinator's work: say which
section and what is wanted, and leave this task open.

For each section that goes on, add an entry to `content/<story>/.plan/rulings.yaml`:

```yaml
coverage:
  - section: "060"
    reason: The trial record is the source here, and the articles only order it.
```

The reason says why the section can stand on what it has. Keep the entries that are already in the file.
