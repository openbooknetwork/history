# Set the story's last changes beside their sources

## Goal

Each sentence of the story that the editor, the reader or the story auditor changed says what its source says. No fact
checker has read those sentences since the fact check of their section. You read them, and only them. This is the fact
seat, one task for the whole story.

## Reads

Look at the context of your task before you open any file. It gives an entry for each section under `files`, by the
section's number, and each entry has a `changed`.

Where every `changed` says "nothing changed", nothing is left to read: write the round, a passing file for each
section, and report. Of the guides you need "A round" alone:
`awk '/^## /{p=/A round$/} p' agents/reviews.md`.

In any other case, read these first:

- `content/<story>/.plan/names.yaml`, and `content/<story>/.plan/rules.md`, the standing rules of this story.
- What makes a source and a claim good, points 1 and 6 of what matters in a text, and how a review is written:

  ```
  awk '/^## /{p=!/basis of a drawing/} p' agents/evidence.md
  awk '/^## /{p=/What matters, in order/} p' agents/text.md
  cat agents/reviews.md agents/build-fixes.md
  ```

Then read of each section what its `changed` asks for:

- "nothing changed": the section passes, and you open none of its files.
- "read in full", in any wording, or no `changed` at all: check the whole section as `check_texts.md` beside this
  file says.
- A list: for each entry, its whole paragraph in the text of the entry's `page`, and its `did` lines. The text is
  `content/<story>/pages/<number>-*/<nnn>-<page id>/text/en.md`.

The list holds each sentence that differs from the version the section's fact check last stood for, or in a later round
from your own last round: its `old` and `new`, who changed it under `by`, and what that fix `did`. A line that differs
where no sentence does, such as a link's target, an `@` line or a heading, is listed as the file has it.

## Writes

A round, with a file for every section, also for one that passes:

```yaml
failures: []
fixed:
  - page: the-fall-of-palermo
    did: "The editor's sentence gave 20,000 men; claim 030.7 has \"about 20,000\"."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
after: "4b7d10e2"         # this line and the next only where you changed something, as the tool prints them
changes: [revise-fact]
```

## Tools

- ```
  uv run python -m story.validators.passages <story> <number>
  ```
  It writes, a file a page, each claim the page rests on with the text around each of its quotes, and prints the paths.
  The last file, `0-rest`, holds the claims no page rests on.
- ```
  uv run python -m story.tools.find_in_sources <story> --out <a file of your own> "<words>" "<file>:<first>-<last>"
  ```
  It searches every source file for each term, and prints the lines of each range. `<file>` is a part of a file's name
  that fits one file. Give all your terms and ranges in one call.
- ```
  uv run python -m story.fingerprint <story> texts <number> --since <fingerprint> --round <write>
  ```
  The line of "Naming your change" in `agents/build-fixes.md`, to run for each section you changed, after your last
  edit. `<fingerprint>` is the one the context gave for the section before your first edit, and `<write>` the path under
  `write`. Where it prints "not checked", put right what it lists and run it again. Then copy its `after` and `changes`
  lines into the section's file as they are. Where it prints "no change", write neither.

## How

- For each changed sentence, set each date, figure, name, place and cause it holds beside the quote of its claim or the
  passage of the source file. Keep every "about", "some" and "perhaps" of the quote.
- A sentence that holds no date, figure, name, place or cause passes: its wording is the wording seat's.
- For a changed link, check that its target is the place, the person or the page the sentence means. For a changed `@`
  line, check what it shows against the page.
- Where a `did` says why a fix was made, keep what it was made for.

## Limits

- Fix a fact as its source gives it, in the book's own words, and leave the wording to the wording seat. A fault you
  cannot fix so goes to the section's writer as a failure.
- Do every step of "Check your own change" in `agents/build-fixes.md`: the wording seat reads your change, and nobody
  reads it for its facts after you.

## Done

The check of the task passes: each date, figure or name you changed has its claim's id, or its file and line, in `did`.

Your report: the count of the sentences you read, by section, each fix with its claim or its source's line, and each
failure.
