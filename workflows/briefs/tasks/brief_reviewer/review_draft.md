# Review a draft

## Goal

The brief is true to its sources, its dates above all, and tells its story whole and in order.

## Reads

`scope.yaml` with the owner's rules, `collections/.plan/<collection>/stories/<member>/draft.yaml`, `brief.md` as
Winslow made it, `events.yaml` with the story's `about`, the fetched files, and `agents/reviews.md`. In a later round,
first what is under `changed`: the draft's lines, and the events of the list that differ. The context gives under
`odd` the proofs that look wrong to code, under `instead` the pages that start on another day than their event, under
`silent` the days between two phases, and under `wikipedia-ends` the section ends that rest on Wikipedia.

## Writes

A round with one file. Each failure and fix names its `section`, and its `page` by the place it has in the section.

```yaml
failures:
  - section: "020"
    page: 3
    says: "<what is wrong, and the line of the source that shows it>"
fixed: []
actioned: false
fingerprint: "<as the context gives it>"
```

## How

1. Run `uv run python -m story.tools.proofs <collection> <member>`. It prints every page, and each proof in the text
   around it, and marks with `!!` what looks odd. Run it again with the `--from` it ends with, until it says that all
   are shown. Judge every page, marked or not: most wrong proofs have no mark.
2. **The ends of the sections first.** Is the quote about what this page opens with, or about another thing on the same
   day? Does it give this day? Is there a source in the folder that gives another? Search for a second source where the
   only one is Wikipedia.
3. **Each page of `instead`.** Is the reason true, or does it hide a wrong day? **Every other `when`**, and the days
   of every phase, against the files.
4. **The phases.** Do they follow the battle's real course? Is there heavy fighting in the days of `silent`? Do they
   name both sides?
5. **Each sentence of `tells`** that has a figure, a name or a claim of cause: find it in a file.
6. **The story.** Does each page tell only what has happened by its time? Is a turn of the story missing? Does
   anything lie outside `about`?
7. **Fairness.** Are both sides and the civilians there? Is a disputed point told as settled?

Put right what a line of a source shows, as `agents/reviews.md` says, last and in one go. Name each change of your own
with `after`: `uv run python -m story.fingerprint --collection <collection> draft <member>`. A fault of the event list
you do not change: write a failure, and the writer sends a correction.

## Limits

Never do one of these:

- Fail for style: the text is written later.
- Pass a date you did not look up.

## Done

The check passes. Report how many dates you checked, those with one source alone, and what you left to the owner.
