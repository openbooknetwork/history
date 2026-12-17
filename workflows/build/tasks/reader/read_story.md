# Read your story

## Goal

The built story reads well as a story, from its first page to its last, on a phone, to someone who does not know the
history: no spoilers, no going back, no jumps. Each page is its text, its map, its card and its images with their
captions, seen together. Others judge whether the story is true and whether its sections agree.

## Reads

- What a text keeps to across pages:

  ```
  awk '/^## /{p=/What matters, in order|Across pages|The story moves forward/} p' agents/text.md
  ```
- `content/<story>/.plan/names.md` and `content/<story>/.plan/rules.md`.
- Every page in folder order: `page.yaml` and `text/en.md` in
  `content/<story>/pages/<number>-<section id>/<nnn>-<page id>/`, and the two captures of each that you take.
- How a review is written and a fix checked:

  ```
  cat agents/reviews.md agents/build-fixes.md
  ```

Leave the plans and the sources unread: the reader has only the pages.

## Writes

A round, with a file for every producer the context gives under `files`: `maps <number>`, `texts <number>`,
`images <number>` and `battle <number> <battle id>`. Each failure and each fix names the `page` it is about. Producers
that pass have `failures: []`.

```yaml
failures:
  - page: calatafimi
    says: "The map draws the Neapolitan retreat, which the last phase page tells."
fixed:
  - page: the-fall-of-palermo
    did: "The title named the city's fall, which the next page tells; it now names the march in."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
after: "4b7d10e2"         # this line and the next only where you changed something, as the tool prints them
changes: [story-wording]
```

## Tools

- ```
  ./node_modules/.bin/harita build --story <story> --out .cache/reader/site
  python3 -m http.server <port> --directory .cache/reader/site
  SHOT_W=390 SHOT_H=780 uv run python -m story.tools.screenshot http://localhost:<port>/<story>/ .cache/reader/open \
    <page id> <page id>
  SHOT_W=390 SHOT_H=780 SHOT_TEXT=1 uv run python -m story.tools.screenshot http://localhost:<port>/<story>/ \
    .cache/reader/text <page id> <page id>
  ```
  The first builds the story into a folder of your own, the second serves it on a free port, in the background, and
  the last two capture each page named at phone size, as `<page id>.png`: once as it opens, once with its text open.
  A map that came out blank gets `SHOT_WAIT=12000` too. Build again after a file changes. Stop the server by its
  process id when you finish.
- ```
  uv run python -m story.fingerprint <story> texts <number> --since <fingerprint> --round <write>
  uv run python -m story.fingerprint <story> maps <number> --since <fingerprint> --round <write>
  uv run python -m story.fingerprint <story> images <number> --since <fingerprint> --round <write>
  uv run python -m story.fingerprint <story> battle <number> <battle id> --since <fingerprint> --round <write>
  ```
  The lines of "Naming your change" in `agents/build-fixes.md`, to run for each producer you changed, after your last
  edit. `<fingerprint>` is the one the context gave for its file before your first edit, and `<write>` the path under
  `write`. Where it prints "not checked", put right what it lists and run it again. Then copy its `after` and
  `changes` lines into that producer's file as they are. Where it prints "no change", write neither.

## How

1. **Build and capture** every page, both ways.
2. **Read.** Go through the pages in order. For each, read `text/en.md` and its `page.yaml`, and open its two captures.
   Note each fault below as you meet it, with what the reader has seen so far:
   - **Spoilers.** A page that tells or shows what a later page tells: in its text, its title, its map, an image or a
     caption. A battle's card may give the result.
   - **Going back.** A page that tells again what the reader has read, or steps back in time.
   - **The battle rule.** The page holding the card of a battle with phase pages stops where the fighting starts.
   - **Flow.** A jump the reader cannot follow, a name used before the reader has met it, a page that drags or
     repeats, a missing step between two pages.
3. **Fix** a fault yourself where new words alone put it right, every date, figure, name, link and "not" kept: a
   "would later" cut, a title that names the end, a clause that tells an earlier page again, a missing link between
   two pages. Make the fix in the producer's file, or in the script that writes it where its first line says one does,
   and run the script. The producer is the one whose file changes: `texts` for a text or a title, `maps` for a map,
   `battle` for a phase page, `images` for an image or a caption.
4. **Send back** as a failure to its producer what new words cannot fix: a change of what the story claims or of what
   a map shows, a page to write again or split, an image to change, a retreat drawn before its battle.

In a later round, read again the pages your last round failed and the pages changed since. A spoiler or a step back in
time is a fault the story turns on, never a matter of taste.

## Limits

- Write only your review files and your wording fixes. A fix whose printed `changes` name more than `story-wording`
  for a text, or more than `wording` for any other work, is no wording fix: undo it and send it back as a failure.
- A fault of the plan, such as two pages that tell one event, goes into your report and not into a failure.
- A placeholder shows as a yellow hatched box until the images are placed: it is no fault. Where your dispatch says
  the images are found later, judge no page by an image it lacks.

## Done

The check of the task passes: the round has a file for every producer, and each change of yours is named with its
`after` and `changes`.

Your report, saved to `content/<story>/.plan/reports/all-reader.yaml` as well as given: the count of the faults you
fixed and of those you sent back, by producer, and each fault of the plan.
