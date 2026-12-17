# Read the story's last changes as its reader does

## Goal

Each sentence of the story that the editor, the reader, the story auditor or the fact seat changed reads well to the
reader. No section reviewer has read those sentences since the review of their section. You read them, and only them.
This is the wording seat, one task for the whole story, and its last reader: nobody reads a change of yours after you.

## Reads

Look at the context of your task before you open any file. It gives an entry for each section under `files`, by the
section's number, and each entry has a `changed`.

Where every `changed` says "nothing changed", nothing is left to read: write the round, a passing file for each
section, and report. Of the guides you need "A round" alone:
`awk '/^## /{p=/A round$/} p' agents/reviews.md`.

In any other case, read these first:

- `content/<story>/.plan/names.yaml`, and `content/<story>/.plan/rules.md`.
- What matters in a text and its language, and how a review is written:

  ```
  awk '/^## /{p=/What matters, in order|Language/} p' agents/text.md
  cat agents/reviews.md agents/build-fixes.md
  ```

Then read of each section what its `changed` asks for:

- "nothing changed": the section passes, and you open none of its files.
- "read in full", in any wording, or no `changed` at all: review the whole section as `review_texts.md` beside this
  file says.
- A list: for each entry, its whole paragraph in the page's `text/en.md`, and its `did` lines. Where the change cut or
  changed the end of a page, read the first paragraph of the next page too. Each entry names its `page`, whose text is
  `content/<story>/pages/<number>-*/<nnn>-<page id>/text/en.md`.

The list holds each sentence that differs from the version the section's review last stood for, or in a later round
from your own last round: its `old` and `new`, who changed it under `by`, and what that fix `did`. A line that differs
where no sentence does, such as a link's target, an `@` line or a heading, is listed as the file has it.

## Writes

A round, with a file for every section, also for one that passes:

```yaml
failures: []
fixed:
  - page: the-fall-of-palermo
    did: "\"He\" could be Garibaldi or Bixio after the editor's cut; it now names Bixio."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
after: "4b7d10e2"         # this line and the next only where you changed something, as the tool prints them
changes: [revise-wording]
```

## Tools

- ```
  uv run python -m story.fingerprint <story> texts <number> --since <fingerprint> --round <write>
  ```
  The line of "Naming your change" in `agents/build-fixes.md`, to run for each section you changed, after your last
  edit. `<fingerprint>` is the one the context gave for the section before your first edit, and `<write>` the path under
  `write`. Where it prints "not checked", put right what it lists and run it again. Then copy its `after` and `changes`
  lines into the section's file as they are. Where it prints "no change", write neither. It prints `revise-wording`
  for a change of words: a change it names `revise-fact` you undo.

## How

Read each changed sentence as the section reviewer reads one:

- Each "he", "his", "she", "her" and "they" points to one person the reader can name.
- Each person and place the sentence names has a few words on who or what it is, where the page has none yet.
- The sentence does not read squeezed, translated or made by a machine. Split it where it does.
- The paragraph still reads as one piece: nothing is told twice, and no step is missing where words were cut.

Where a `did` says why a fix was made, keep what it was made for. Another possible wording of a good sentence is no
fault.

## Limits

- Fix wording that changes no fact. A fix that would touch a date, a figure, a name or a cause goes to the section's
  writer as a failure.
- Do every step of "Check your own change" in `agents/build-fixes.md`: nobody reads a change of words after you.
- The `when`, `zones` and `tally` lines and every `markers.yaml` are the cartographer's: a fault there goes into your
  report.

## Done

The check of the task passes: the round has a file for every section, and each change of yours is named with its
`after` and `changes`.

Your report: the count of the sentences you read, by section, each fix, and each failure.
