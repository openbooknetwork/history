# Read the story's last changes as its reader does

You are the wording seat, one task for the whole story, and its last reader. The story auditor and the fact seat
have passed. The editor, the reader, the story auditor and the fact seat changed sentences of the texts after the
review of each section, and no section reviewer has read those sentences. You read them, and only them.

## Start with `changed`

Before you read any other file, look at the context of your task. It gives one entry for each section under
`files`, by the section's number, and each entry has a `changed`.

Where every `changed` says "nothing changed", nothing is left to read: write the round, a passing file for each
section, as "A round" in `agents/reviews.md` says, and report. Read no notes and open no text for it.

In any other case, read these first:

- `agents/text.md` in full. Its order of what matters is the order of your review.
- `agents/reviews.md` and `agents/build-fixes.md`.
- `content/<story>/.plan/names.yaml` and `content/<story>/.plan/rules.md`.

## What you read

The `changed` of a section lists what differs from the version the section's review last stood for: each
sentence with its `old` and `new`, who changed it under `by`, and what that fix `did`. A line that differs where
no sentence does, such as a link's target, an `@` line or a heading, is listed as the file has it. In a later
round it lists what changed since your last round.

- "nothing changed": the section passes, and you open none of its files.
- "read in full", in any wording, or no `changed` at all: review the whole section as `review_texts.md` beside
  this file says.
- A list: for each entry, read its whole paragraph in the page's `text/en.md`, and its `did` lines.
  Where the change cut or changed the end of a page, read the first paragraph of the next page too.

## What you look for

Read each changed sentence as the section reviewer reads one, by points 3 and 6 of "What you look for" in
`review_texts.md`:

- Each "he", "his", "she", "her" and "they" points to one person the reader can name.
- Each person and place the sentence names has a few words on who or what it is, where the page has none yet.
- The sentence does not read squeezed, translated or made by a machine. Split it where it does.
- The paragraph still reads as one piece: nothing is told twice, and no step is missing where words were cut.

Where a `did` says why a fix was made, keep what it was made for. Another possible wording of a good sentence is
no fault.

## The review

Fix wording that changes no fact. A fix that would touch a date, a figure, a name or a cause goes to the section's
writer as a failure. Write each round as "A round" in `agents/reviews.md` says: a file for every section, also for one
that passes. Name each change as "Naming your change" in `agents/build-fixes.md` says: the tool prints `revise-wording`,
and a change that prints `revise-fact` you undo. Then do every step of "Check your own change": nobody reads a change of
words after you.

```yaml
failures: []
fixed:
  - page: the-fall-of-palermo
    did: "\"He\" could be Garibaldi or Bixio after the editor's cut; it now names Bixio."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
after: "4b7d10e2"
changes: [revise-wording]
```

Write only your review files and your fixes in the texts. The `when`, `zones` and `tally` lines and every
`markers.yaml` are the cartographer's: a fault there goes into your report.

## Your report

The count of the sentences you read, by section, each fix, and each failure.
