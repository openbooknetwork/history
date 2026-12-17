# Review the claims of your section

Read the claims of your section, in the file the context of the task gives under `file`, against the sources
they quote. A script has already found each quote in the file it names. You judge what a script cannot.

Read these first:

- `agents/evidence.md` in full: which sources count, when two are independent, and the standing of a claim.
- The file the context gives under `pages`, the section's pages. Each page's `tells` is what the claims carry.
- `content/<story>/.plan/sources.md`, the source map, for what each file is.
- `content/<story>/.plan/rules.md`, the standing rules of this story.

The source of a quote is in `content/<story>/.wikipedia/` or `.references/`, under the name its `file` gives.
`uv run python -m story.validators.passages <story> <number>` writes each claim with the text around its quotes, a
file a page, and prints the paths: read those first, and open a source only for what they lack.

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
- **The pointer finds its passage.** The file, and the heading, chapter or page, are precise enough that the next
  agent opens the passage and not the book.
- **Enough sources.** The section has the least number of `scholarly` sources the other sections have.
- **The pages are covered.** Each page has the claims its `tells` needs, and each battle the claims of its card.

Check in full each date, each place and each figure, every `agreed` claim, every entry of `not_found`, and each
claim the story turns on. Of the rest, read one in three.

## The review

A claim that says more than its quote, a wrong standing or a loose pointer you put right in the claims file
yourself. A claim that needs the sources searched again, such as a second account to find, is a failure for the
researcher, with what you found. Write only your review files and those fixes.

Fix what you can and write each round as `agents/reviews.md` says. Every fault you do not fix goes into your review, and
the researcher puts it right. A later round also checks each claim the researcher added or changed since. What a round
passed is not opened again for taste, but a fault you can show from a quote or a rule is never left, however small. The
researcher answers what you asked.

A review has one file, for the researcher. Change no earlier round. Each failure names the `claim` or the `page` it
is about, or neither for a fault of the whole section. Where the claims pass, write `failures: []`:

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

## Your report

The count of the claims you checked in full and of those you read one in three, and each failure you wrote.
