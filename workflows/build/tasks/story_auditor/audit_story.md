# Audit your story

## Goal

The finished story, read as its reader meets it, is true to its sources, fair to each side, in step with its maps, and
readable on a phone, and it checks and builds. Every agent before you worked from the story's plans, and each saw one
section or one battle. You judge the story by its pages, its maps and the sources, so a fault that began in a plan
shows in your audit. Your reader opens the story on a phone, at any page, and knows what a school leaver knows.

## Reads

Read these together, in one turn:

- `content/<story>/.plan/research.md`, the digest: what the sources say per section. Each line names the file its
  quote was read in, under `content/<story>/.wikipedia/` or `.references/`.
- `content/<story>/.plan/names.md` and `content/<story>/.plan/rules.md`.
- Every page of the story in folder order: `page.yaml` and `text/en.md` in
  `content/<story>/pages/<number>-<section id>/<nnn>-<page id>/`, and each battle's card,
  `content/<story>/shared/battles/<battle id>/battle.yaml`.
- What matters in a text, the rules of evidence, what an image placeholder is, and how a review is written and a fix
  checked:

  ```
  cat agents/text.md agents/evidence.md agents/placeholders.md
  cat agents/reviews.md agents/build-fixes.md
  ```

Leave the section plans unread.

## Writes

A round, with a file for every producer the context gives under `files`: `zones`, `maps <number>`, `texts <number>`,
`images <number>` and `battle <number> <battle id>`. Each failure and each fix names the `page` it is about. Producers
that pass have `failures: []`.

```yaml
failures:
  - page: the-death-of-kiyomori
    says: "Shinano is blank, though Yoshinaka holds it on the pages either side."
fixed:
  - page: the-feint-and-the-pass
    did: "27 May was told before 25 May; the two sentences now run in order."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
after: "b81f30aa"         # this line and the next only where you changed something, as the tool prints them
changes: [story-fact]
```

## Tools

- ```
  uv run python -m story.tools.find_in_sources <story> --out .cache/story-auditor/<name> "<words>" \
    "<file>:<first>-<last>"
  ```
  It searches every source file for each term, and prints the lines of each range. `<file>` is a part of a file's name
  that fits one file. Give all the terms and ranges of a page in one call.
- ```
  ./node_modules/.bin/harita build --story <story> --out .cache/story-auditor/site
  python3 -m http.server <port> --directory .cache/story-auditor/site
  SHOT_W=390 SHOT_H=780 uv run python -m story.tools.screenshot http://localhost:<port>/<story>/ \
    .cache/story-auditor/dark <page id> <page id>
  ```
  The first builds the story into a folder of your own, the second serves it on a free port, in the background, and
  the third captures each page named at phone size, as `<page id>.png`. With `SHOT_SCHEME=light` before it, and
  another folder, it captures the light theme, and with `SHOT_WAIT=12000` a map that came out blank. Build again
  after a file changes. Stop the server by its process id when you finish.
- ```
  uv run python -m story.tools.placeholders <story>
  ./node_modules/.bin/harita build --strict --story <story>
  ```
  The first runs `harita check` and sets each placeholder that waits apart from the faults: it prints `ok` where none
  is left. The second builds the story as it is released, and checks that the store holds every object it links to.
- ```
  uv run python -m story.fingerprint <story> texts <number> --since <fingerprint> --round <write>
  ```
  With `maps <number>`, `images <number>`, `battle <number> <battle id>` or `zones` in place of `texts <number>`: the
  lines of "Naming your change" in `agents/build-fixes.md`, to run for each producer you changed, after your last
  edit. `<fingerprint>` is the one the context gave for its file before your first edit, and `<write>` the path under
  `write`. Where it prints "not checked", put right what it lists and run it again. Then copy its `after` and
  `changes` lines into that producer's file as they are. Where it prints "no change", write neither.

## How

1. **Read.** Read the pages in order as the reader does, and note each point below as you meet it:
   - **Truth.** Each date, name and figure of a text is in a source file. For each claim the story turns on, open the
     files that tell it and read the passages yourself: the digest's line is another agent's reading. The `sources`
     of a `page.yaml` are the works its text rests on.
   - **Doubt.** What the sources leave open is open in the story, in the words "Who says it" in `agents/text.md` gives:
     a wording true for every account, or "by one account". No one who reports a thing is named outside a page's
     notes, on a card neither. A text, a card or a map that settles a `disputed` or `open` claim is a fault, and so is
     a border or a battle line drawn sharper than its basis.
   - **Maps.** Each map shows what its text tells: who holds the land, who moves where, where the battle is. Each place
     the event of a page turns on is on its map: a place the text only passes through needs no marker. A state keeps
     its colour through the story, and land a state holds on the pages either side is not left blank between them.
   - **Order.** The dates run forward, each person and place is introduced where the reader first meets it, and each
     page reads to someone who opens the story there. No page goes back in time to tell again what the reader has
     read: the page that holds the card of a battle with phase pages stops where the fighting starts.
   - **Balance.** The story gives each side its commanders, its reasons and its losses. A `disputed` event is told in a
     wording true for every account, or with a clause that it is disputed. A battle card gives the losses of each side
     the sources give.
   - **Missing.** Each event the digest gives a section is on a page, or is small enough to leave out.
   - **Battles.** Each card's sides, commanders, figures and outcome match the digest.
   - **Images.** Each caption says what its image shows and when it was made.
   - **On a phone.** Each map, label, card and image can be read at phone size, in the dark and the light theme.
2. **Capture.** Build, serve and capture every page at phone size, and open each capture beside its text. Capture one
   page of each section again in the light theme.
3. **Check and build.** Run the check and the strict build. Where the strict build fails only on objects the store
   lacks, the story is not uploaded yet: build again with `--no-store` added, and say so in your report. That is no
   fault of a producer. Where your dispatch says the images are found later, build without `--strict`: the build is
   good where each warning it prints is of an image that waits, and any other warning is a fault.

## Limits

- A doubt the text settled that a clause leaves open is yours to fix too.
- Keep each fix to the fault. A fault you cannot fix goes to its producer as a failure, with the page and what it
  should do: a zone or a route to draw again, a battle's phases, an image to find, a page to write anew. So does a fix
  that grows into a rewrite.
- Fix only in the files of the producers you review, the zone generator among the scripts a fix goes into. The plan's
  files, the brief, `rules.md`, the claims, the names, the map design and the section plans, are the plan workflow's:
  a fault in them goes into your report, never into a fix or a failure. A producer whose work follows a fault of the
  plan passes.

## Done

The check of the task passes: the round has a file for every producer, and each change of yours is named with its
`after` and `changes`.

Your report, saved to `content/<story>/.plan/reports/all-story-auditor.yaml` as well as given:

- the count of the faults you fixed and of those you sent back, by producer;
- each fault of the plan, with its file, what is wrong and the source it goes against, for the overseer to rule on;
- under `unresolved`, each question the sources leave open, with the page that tells it, and a strict build that
  passed only with `--no-store`.
