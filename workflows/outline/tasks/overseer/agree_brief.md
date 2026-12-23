# Agree the brief

## Goal

The brief, `brief.md` and `brief.yaml` in `content/<story>/.plan/`, is agreed as it stands now: its sections, what
each tells, its battles and its page counts. Every point against it is settled by now, the two dates of each section
among them, and each battle's `phase_pages` is set from the source map, as `settle_brief.md` says.

## Reads

- `content/<story>/.plan/brief.md` and `content/<story>/.plan/brief.yaml`.
- In a cloud run, `content/<story>/.plan/rulings.yaml`: each `change-brief` is in the brief.

## Writes

In `content/<story>/.plan/rulings.yaml`, the value the context gives under `brief`, which stands for the brief as it
is now. Keep the other parts of the file.

```yaml
brief:
  agreed: "<the value of `brief` in the context>"
```

## How

With the user present, show the brief with the page count of each section and the total, and ask.

## Done

The check passes while the value is the brief's. A change of either file after this asks for the agreement again.
Where the context lists `lacks`, `rulings.yaml` has a fault: put each line right first.
