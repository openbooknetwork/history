# Review the texts of your section

## Goal

Each text of your section reads well to someone who opens the story at its page: in the book's own words, in step with
its map, with each event's who, where, when and cause, and within the rules for a text. The fact check has passed the
texts as they stand: the facts are its, and you do not read the sources again.

## Reads

The context gives the folder of the section's pages under `pages` and the folder of its plan under `plan`.

- Each page of the section in folder order, each in a folder `<nnn>-<page id>/`: `page.yaml`, `text/en.md`, and for a
  page with `battle: <battle id>` its card, `content/<story>/shared/battles/<battle id>/battle.yaml`. A page with
  `phase_of` in the plan's `pages.yaml` is a phase page, which is not yours.
- `pages.yaml` and `text.yaml` of the plan, and `content/<story>/.plan/research/<number>.yaml`, the claims of your
  section, for the numbers, dates and consequences a vague word could give.
- `content/<story>/.plan/names.yaml` and `content/<story>/.plan/rules.md`.
- `content/<story>/.plan/images/<number>.yaml`, the image finder's list, where it stands yet: it may offer an image
  no placeholder asked for.
- How a text is written, in full: its order of what matters is the order of your review. And how a review is written:

  ```
  cat agents/text.md
  cat agents/reviews.md agents/build-fixes.md
  ```

## Writes

A round, with the one file the context gives under `files`. Each failure and each fix names the `page` it is about.
Texts that pass have `failures: []`.

```yaml
failures:
  - page: jargeau
    says: "The second paragraph tells Suffolk's surrender before the assault that leads to it."
fixed:
  - page: jargeau
    did: "Split a sentence of three clauses into two."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
after: "b81f30aa"         # this line and the next only where you changed something, as the tool prints them
changes: [section-wording]
```

## Tools

- ```
  uv run python -m story.validators.close_wording <story> <number>
  ```
  It lists each sentence that follows a passage closely: where to look first, and no verdict.
- ```
  ./node_modules/.bin/harita build --story <story> --out .cache/section-reviewer-<number>/site
  python3 -m http.server <port> --directory .cache/section-reviewer-<number>/site
  uv run python -m story.tools.screenshot http://localhost:<port>/<story>/ .cache/section-reviewer-<number>/shots \
    <page id> <page id>
  ```
  The first builds the story into a folder of your own, the second serves it on a free port, in the background, and
  the third captures each page named, as `<page id>.png`. A map that came out blank gets `SHOT_WAIT=12000` before
  the third. Build again after a file changes. Stop the server by its process id when you finish.
- ```
  uv run python -m story.fingerprint <story> texts <number> --since <fingerprint> --round <write>
  ```
  The line of "Naming your change" in `agents/build-fixes.md`, to run after your last edit. `<fingerprint>` is the one
  the context gave before your first edit, and `<write>` the path under `write`. Where it prints "not checked", put
  right what it lists and run it again. Then copy its `after` and `changes` lines into your file as they are. Where it
  prints "no change", write neither.

## How

1. **Own words.** Start from the list of `close_wording`. Write a sentence that follows an article's wording again
   from the fact, in another order of clauses.
2. **The map.** Take a capture of each page and read it beside its text. The text tells the change the map shows, and
   each place the event turns on is on the map. A place the text only passes through needs no marker. Fix the text
   where the text is wrong.
3. **The rules.** Each text keeps to "Only the story", "Who says it" and "Notes" in `agents/text.md`: rewrite or cut a
   sentence or a note that does not.
4. **The reader.** Read each page as someone who opens the story there: each event has its who, where, when and cause,
   and each person a few words on who they are. A vague word that the plan's `account` or the claims give a number,
   date or consequence for is a failure. Each contested event is told without the words of one side.
5. **A battle with phases.** A page that holds the card of a battle with phase pages stops where the fighting starts.
   A sentence of it that tells how the fighting goes, who wins, the losses or the retreat is a failure.
6. **Images.** Each `@image <name>` line is a placeholder the writer placed, and stands where the text speaks of its
   subject: move it where it does not. Where the image finder's list offers an image under `shows` and a text has a
   place for it, add its `@image` line. Change no other image line.
7. **Read it aloud.** Read each text aloud in your head. A sentence that sounds translated, squeezed or made by a
   machine is a fault: write it again yourself. Another possible wording of a good sentence is no reason to change it.

## Limits

- The texts have other reviewers, who do not see a fix of yours. Fix only wording that changes no fact. A fix that
  would touch a date, a figure, a name or a cause goes to the writer as a failure, with the sentence and what it
  should do.
- The `when`, `zones` and `tally` lines and every `markers.yaml` are the cartographer's: a fault of the maps, such as a
  place a text names that its map lacks, goes into your report.
- A placeholder shows as a yellow hatched box until the images are placed: it is no fault.

## Done

The check of the task passes: the round stands, and each change of yours is named with its `after` and `changes`.

Your report: the ids of the pages with failures, each fault of the maps, and each point where the plan should change.
