# Review the claims of your section

Read the claims of your section, in the file the context of the task gives under `file`, against the sources
they quote. A script has already found each quote in the file it names. You judge what a script cannot.

Read these first:

- `agents/evidence.md` in full: which sources count, when two are independent, and the standing of a claim.
- The file the context gives under `pages`, the section's pages. Each page's `tells` is what the claims carry.
- `content/<story>/.plan/sources.md`, the source map, for what each file is.

The source of a quote is in `content/<story>/.wikipedia/` or `.references/`, under the name its `file` gives.
Search the file for the quote and read the passage around it.

## What you look for

- **The quote carries the claim.** What the claim `says` is what its quote says, and no more: no date, place or
  figure that the quote lacks.
- **A second account.** A date, a place or a figure is `agreed` only where a second source, independent of the
  first by `agents/evidence.md`, says it. Two works that follow one chronicle are one source.
- **The standing.** Where two sources differ the claim is `disputed`, and where a source says a point is not known
  it is `open`.
- **The kind.** Each quote's `kind` is the kind of its source, as the source map has it.
- **The later work.** For an author used with two works, the later one does not withdraw what the earlier says.
- **Nothing claimed missing unsearched.** Each entry of `not_found` holds after a search of the files already
  read: search them for it.
- **The pages are covered.** Each page has the claims its `tells` needs, and each battle the claims of its card.

Check in full each date, each place and each figure, every `agreed` claim, every entry of `not_found`, and each
claim the story turns on. Of the rest, read one in three.

## Who finds it fixes it

A fault you can put right from where you stand, with no research of the producer's, you put right yourself in the
producer's file: a wording, a quote you have read in its file, a date or a figure the source gives, a name in its
form. List each such fix in your round file under `fixed`, with what it was about and what you changed, and the
producer is not asked about it:

```yaml
fixed:
  - claim: "040.7"
    did: "Added Trevelyan's line for the date, which the claim gave with no quote."
```

A fault you cannot fix so, or one you are not sure of, goes into your review as a failure, and the producer puts
it right.

## What you do with a fault

You change the producer's work only as "Who finds it fixes it" says. Every fault you find goes into your review, and the
researcher puts it right.

The context gives the folder of the last round under `review`, where there is one. A round after the first checks
what changed: each failure of the last round, against the researcher's fix, and each claim the researcher added or
changed since. This includes your own fixes of the last round, since your own change also asks you again. The
claims a round passed stand: a new failure in one of them is only for a fault the story turns on, such as a wrong
date, a wrong side or a figure no quote gives. A review that finds new faults each round never ends, and the
researcher answers what you asked.

## The review

A review is a folder, a round, with one file for the researcher. Write in it the file the context names under
`files`, under exactly that name, with the `fingerprint` it gives, in double quotes. Change no earlier round.

```yaml
failures:
  - claim: "040.7"
    says: "The quote gives the date of the surrender, not who commanded."
  - page: reims
    says: "No claim gives who crowned the king."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

- Each failure has what it `says` and the `claim` or the `page` it is about, or neither for a fault of the whole
  section. Put every text in double quotes, with a `\"` for a double quote inside.
- Where the claims pass, write `failures: []`.
- Write the round in a folder `.review-<n>.tmp` beside the folder the context gives under `write`, with `<n>` the
  number in that folder's name. Then move it to the `write` path with one `mv`, so Winslow never reads half a round.
- Then check the task again.

## Your report

The count of the claims you checked in full and of those you read one in three, and each failure you wrote.
