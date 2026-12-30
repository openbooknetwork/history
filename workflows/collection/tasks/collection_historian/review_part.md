# Review the proofs of a part

## Goal

Every event of your part is rightly dated, and each proof shows what it is given for.

## Reads

`scope.yaml`, your part's `events/<part>.yaml`, the fetched files, and `agents/reviews.md`. The context names under
`odd` the quotes that look wrong to code, under `wikipedia-only` the events whose day rests on Wikipedia alone, and
under `disputed` those the surveyor doubts. Where a list ends with "and <n> more", find the rest in the file.

## Writes

A round with one file. Each failure and fix names its `event`.

```yaml
failures:
  - event: <id>
    says: "<what is wrong, and the line of the source that shows it>"
fixed:
  - event: <id>
    did: "<the old, the new, and the line that shows it>"
actioned: false
fingerprint: "<as the context gives it>"
```

## How

1. Run `uv run python -m story.tools.proofs <collection> <part>`. It prints every event with each of its quotes in the
   text around it, and marks with `!!` what looks odd. Run it again with the `--from` it ends with, until it says that
   all are shown.
2. Judge every entry, marked or not: most wrong proofs have no mark. Is the quote about this event, or about another
   thing on the same day? Is it about its beginning, or its end? Is the day that of the act that `name` tells, and not
   of a plan, an order or the news? Where the text shown is too short to tell, open the file.
3. Read each figure in the same way: does it count the same thing, in the same place and on the same days? Then read
   `says`: each claim stands in a file, or comes out.
4. For each event of `wikipedia-only` and `disputed`, look for a better source, first among the fetched files. Where
   you find it elsewhere, open it and write a failure with its address and its words: the surveyor adds it.
5. Is each event one event, as step 3 of `workflows/collection/tasks/surveyor/write_events.md` says?
6. Make your own edits last, in one go, when every entry is read.
7. Name each change of your own with `after`, as `agents/reviews.md` says. The line is `uv run python -m
   story.fingerprint --collection <collection> events <part>`.

In a later round read the events that changed, and those a failure of yours named.

## Limits

Never do one of these:

- Read a sample. Where you cannot finish the list, write no round that passes: say in a failure where you stopped.
- Judge what is missing from the list, or what another part has: `review-events` does.
- Fail an entry for its wording.

## Done

The check passes. Report how many events and proofs you read of how many there are, and each date you could not settle.
