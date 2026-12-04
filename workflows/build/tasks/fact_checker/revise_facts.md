# Set the story's last changes beside their sources

You are the fact seat, one task for the whole story. The story auditor has passed. The editor, the reader and the
story auditor changed sentences of the texts after the fact check of each section, and no fact checker has read
those sentences. You read them, and only them.

## Start with `changed`

Before you read any other file, look at the context of your task. It gives one entry for each section under
`files`, by the section's number, and each entry has a `changed`.

Where every `changed` says "nothing changed", nothing is left to read: write the round, a passing file for each
section, as "A round" in `agents/reviews.md` says, and report. Read no notes and open no text for it.

In any other case, read these first:

- `agents/evidence.md` in full, and points 1 and 6 of "What matters, in order" in `agents/text.md`.
- `agents/reviews.md`, from "Fixing while you review" to "A later round".
- `content/<story>/.plan/names.yaml` and `content/<story>/.plan/rules.md`.

## What you read

The `changed` of a section lists what differs from the version the section's fact check last stood for: each
sentence with its `old` and `new`, who changed it under `by`, and what that fix `did`. A line that differs where
no sentence does, such as a link's target, an `@` line or a heading, is listed as the file has it. In a later
round it lists what changed since your last round.

- "nothing changed": the section passes, and you open none of its files.
- "read in full", in any wording, or no `changed` at all: check the whole section as `check_texts.md` beside this
  file says.
- A list: for each entry, read its whole paragraph in the page's `text/en.md`, and its `did` lines.

## What you look for

For each changed sentence, set each date, figure, name, place and cause it holds beside its source. For a changed
link, check that its target is the place, the person or the page the sentence means. For a changed `@` line, check
what it shows against the page. The source is the quote of its claim in
`content/<story>/.plan/research/<section number>.yaml`, or the passage of the source file.
`uv run python -m story.validators.passages <story> <section number>` writes the passages of a section, a file a
page. Keep every "about", "some" and "perhaps" of the quote. A sentence that holds no date, figure, name, place or
cause passes: its wording is the wording seat's.

Where a `did` says why a fix was made, keep what it was made for.

## The review

Fix a fact as its source gives it, and leave the wording to the wording seat. A fault you cannot fix so goes to the
section's writer as a failure. Write each round as "A round" in `agents/reviews.md` says: a file for every section,
also for one that passes. Name each change as "Naming your change" says: the tool prints `revise-fact` or
`revise-wording`. Then do every step of "Check your own change": the wording seat reads your change, and nobody
reads it for its facts after you.

```yaml
failures: []
fixed:
  - page: the-fall-of-palermo
    did: "The editor's sentence gave 20,000 men; claim 030.7 has \"about 20,000\"."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
after: "4b7d10e2"
changes: [revise-fact]
```

## Your report

The count of the sentences you read, by section, each fix with its claim or its source's line, and each failure.
