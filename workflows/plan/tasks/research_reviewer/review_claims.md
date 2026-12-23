# Review the claims of your section

## Goal

Each claim of your section, in the file the context gives under `file`, says what its quotes carry and no more, has
the standing its sources give it, and the pages have the claims their `tells` needs. A script has already found each
quote in its file, with four words or more. You judge what a script cannot.

## Reads

`<number>` is the `section` of the context.

- The passages of the claims, which the first tool below writes. Read them first.
- The file the context gives under `pages`, the section's pages. Each page's `tells` is what the claims carry.
- `content/<story>/.plan/sources.md`, the source map, for what each file is.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- Which sources count, when two are independent, the standing of a claim and the claims a story turns on, and how a
  review is written:

  ```
  awk '/^## /{p=!/basis of a drawing/} p' agents/evidence.md
  cat agents/reviews.md
  ```

## Writes

A round with one file, for the researcher. Each failure and each fix names the `claim` or the `page` it is about, or
neither for a fault of the whole section.

```yaml
failures:
  - claim: "040.7"
    says: "The quote gives the date of the surrender, not who commanded."
  - page: reims
    says: "No claim gives who crowned the king."
fixed:
  - claim: "040.7"
    did: "Added Trevelyan's line for the date, which the claim gave with no quote."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

## Tools

- ```
  uv run python -m story.validators.passages <story> <number>
  ```
  It writes, a file a page, each claim of the page, by the claim's `pages` or the page's `rests_on`, with the text
  around each of its quotes, and prints the paths. A claim of no page stands in the last file, `0-rest`, and a
  quote the tool cannot find is "Not placed".
- ```
  uv run python -m story.tools.find_in_sources <story> --out <a file of your own> "<words>" "<part>:<first>-<last>"
  ```
  It searches every source file for each term, and prints the lines of each range. `<part>` is a part of a file's
  name that fits one file. Give all your terms and ranges in one call. Use it for what the passages do not hold: a
  second account, an entry of `not_found`, a quote that is "Not placed".

## How

- **The quote carries the claim.** What the claim `says` is what its quote says, and no more: no date, place or
  figure that the quote lacks.
- **A second account.** A date, a place or a figure is `agreed` only where a second source, independent of the first,
  says it. Two works that follow one chronicle are one source.
- **The standing.** Where two sources differ the claim is `disputed`, and where a source says a point is not known it
  is `open`.
- **A man and his unit.** Where a claim gives a commander with his unit, search the sources for the man and for the
  unit with the second tool, and read every hit, an order of battle first. Where a file shows only its first hits,
  ask for the rest with `--hits <count>`. The claim's own quote can hold the fault. Where two passages differ, in
  one work or in two, the claim is `disputed`.
- **A thin claim.** A claim marked `thin` passes on its source: the user rules on it. It is a failure only where you
  can name the file, or the work, that gives it and that its search left out. A claim the story turns on that has
  `wikipedia` quotes alone and no mark is a failure: the researcher searches once, then marks it.
- **The kind.** Each quote's `kind` is the kind of its source, as the source map has it.
- **The later work.** For an author used with two works, the later one does not withdraw what the earlier says.
- **Nothing claimed missing unsearched.** Each entry of `not_found` holds after a search of the files already read.
- **The pointer finds its passage.** The file, and the heading, chapter or page, are precise enough that the next
  agent opens the passage and not the book.
- **Enough sources.** The section has the least number of `scholarly` sources the other sections have.
- **The pages are covered.** Each page has the claims its `tells` needs, and each battle the claims of its card.

Check in full each date, each place and each figure, each commander given with his unit, every `agreed` claim, every
entry of `not_found`, and each claim the story turns on. Of the rest, read one in three.

## Limits

- Fix in the claims file yourself a claim that says more than its quote, a wrong standing or a loose pointer. Add
  yourself a quote or a second account that you have read in its file: to send back "add this line" costs a round.
- A claim that needs the sources searched again, such as a second account to find, is a failure for the researcher,
  with what you found.
- The researcher may not change the source map. A fault of it goes into your report and is no failure, or it comes
  back each round.
- Change only the claims file and your round. For a fix of yours, do the steps of "Your own change in the plan and
  the pre-plan" in `agents/reviews.md`.

## Done

The check of the task passes.

Your report: the count of the claims you checked in full and of those you read one in three, and each failure you
wrote.
