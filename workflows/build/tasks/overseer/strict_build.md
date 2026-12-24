# See that your story passes the strict build

## Goal

`./node_modules/.bin/harita build --strict --story <story>` builds the finished story. Winslow runs the build
itself, once the story's audit and both revise seats have passed. You act only where it asks.

## The two things the task can say

- **`BLOCKED`, "passes but for the asset store's check".** The story is good, and as a rule its images and tiles
  are not in the store yet. That is no fault, and nothing here is yours: the upload is the user's, after the
  story is read. Never run `harita upload` or `kitap upload`, whatever a line of the build says. Leave the task
  as it is and name it in your report, with the command for the user:
  `./node_modules/.bin/harita upload --story <story>`. Where the lines under `lines` name an HTTP status other
  than 404, or say that the build did not end, the store did not answer this machine and no upload mends that:
  say so in your report.
- **`ACTION_REQUIRED`, "the strict build fails".** A check that only the strict build makes found a fault. The
  context gives the build's lines under `lines`.

## What you do on the ask

1. Read each line: it names a file or a page, and what is wrong with it.
2. Put right a fault in a file of your own, such as `story.yaml` or `site.yaml`.
3. A small fault in a producer's file, such as a string with no translation or a route with too many points, you
   correct yourself, and write the file, the fault and the change to `content/<story>/.plan/decisions.md`.
4. Leave any other fault, and give it in your report with its line: its producer's work is to be done again, and
   that is not decided on the run.

## Limits

Write no rule to `rules.md` for this task, and never build with `--no-store` to pass it: Winslow asks the store
itself and keeps the two cases apart.

## Done

Check the task again. It completes once the build passes and the store holds the story.
