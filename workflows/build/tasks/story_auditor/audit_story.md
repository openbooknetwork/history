# Audit your story

Read the finished story as its reader meets it, and check it against the sources. Every agent before you worked
from the story's plans, and each saw one section or one battle. You judge the story by its pages, its maps and the
sources, so a fault that began in a plan shows in your audit. Your reader opens the story on a phone, at any page,
and knows what a school leaver knows.

Read these first, together in one turn:

- `agents/text.md`, for what matters in a text, and `agents/evidence.md` in full.
- `content/<story>/.plan/research.md`: what the sources say per section. Each line names the file its quote was
  read in, under `content/<story>/.wikipedia/` or `.references/`.
- `content/<story>/.plan/names.md` and `content/<story>/.plan/rules.md`, the standing rules of this story.
- `agents/placeholders.md`, what an image's placeholder is and how to check past it.
- Every page of the story in folder order: `page.yaml` and `text/en.md`, and each battle's `battle.yaml`.

Leave the section plans unread.

## What you look for

- **Truth.** Each date, name and figure of a text is in a source file. For each claim the story turns on, open the files
  that tell it and read the passages yourself: the digest's line is another agent's reading. `uv run python -m
  story.tools.find_in_sources <story> --out <a file of your own> "<words>" "<file>:<first>-<last>"` finds every term and
  prints every range in one call. The `sources` of a `page.yaml` are the works its text rests on.
- **Doubt.** What the sources leave open is open in the story, in the words "Who says it" in `agents/text.md`
  gives: a wording true for every account, or "by one account". No one who reports a thing is named outside a
  page's notes, on a card neither ("Notes" in `agents/text.md`). A text, a card or a map that settles a `disputed`
  or `open` claim is a fault, and so is a border or a battle line drawn sharper than its basis.
- **Maps.** Each map shows what its text tells: who holds the land, who moves where, where the battle is. Each place the
  event of a page turns on is on its map: a place the text only passes through needs no marker. A state keeps its colour
  through the story, and land a state holds on the pages either side is not left blank between them.
- **Order.** The dates run forward, each person and place is introduced where the reader first meets it, and each
  page reads to someone who opens the story there. No page goes back in time to tell again what the reader has read:
  the page that holds the card of a battle with phase pages stops where the fighting starts.
- **Balance.** The story gives each side its commanders, its reasons and its losses. A `disputed` event is told in a
  wording true for every account, or with a clause that it is disputed. A battle card gives the losses of each side the
  sources give.
- **Missing.** Each event the digest gives a section is on a page, or is small enough to leave out.
- **Battles.** Each card's sides, commanders, figures and outcome match the digest.
- **Images.** Each caption says what its image shows and when it was made.
- **On a phone.** Each map, label, card and image can be read at phone size, in the dark and the light theme.

## Steps

1. **Read.** Read the pages in order as the reader does, and note each point of the list above as you meet it.
2. **Load.** Build the story into a folder of your own and serve it, as a static build, the way "Checking a story" of
   `agents/pages.md` says. Capture every page at phone size, `SHOT_W=390 SHOT_H=780`, and open each capture beside
   its text. Capture one page of each section again with `SHOT_SCHEME=light`. Stop your server when you finish.
3. **Build.** Run `./node_modules/.bin/harita check <story>` and
   `./node_modules/.bin/harita build --strict --story <story>`. Where the strict build fails only on objects the
   store lacks, the story is not uploaded yet: build again with `--no-store`, and say so in your report. That is
   no fault of a producer. Where your dispatch says the images are found later, build without `--strict`: the
   build is good where each warning it prints is of an image that waits, and any other warning is a fault.

## The review

Fix what you can and write each round as `agents/reviews.md` says, and check each change of yours as
`agents/build-fixes.md` says, with these changes for an audit of the whole story:

- A doubt the text settled that a clause leaves open is also yours to fix.
- A fault you cannot fix goes to its producer as a failure: a zone or a route to draw again, a battle's phases, an
  image to find, a page to write anew.
- Fix only in the files of the producers you review. The plan's files, the brief, `rules.md`, the claims, the
  names, the map design and the section plans, are the plan workflow's: a fault in them goes into your report,
  never into a fix or a failure. A producer whose work follows a fault of the plan passes.
- The zone generator is one of the scripts a fix goes into.
- Keep each fix to the fault: a fix that grows into a rewrite goes to the producer as a failure.

Each fault goes into the file of the producer that should change, with the page and what it should do. The
context gives under `files` the file of each producer: `zones`, `maps <section>`, `texts <section>`,
`images <section>` and `battle <section> <battle>`. Write a file for every one. Each failure names the `page` it is
about. Producers that pass have `failures: []`:

```yaml
failures:
  - page: the-death-of-kiyomori
    says: "Shinano is blank, though Yoshinaka holds it on the pages either side."
fixed:
  - page: the-feint-and-the-pass
    did: "27 May was told before 25 May; the two sentences now run in order."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

Write only your review files and your fixes.

## Your report

Save it to `content/<story>/.plan/reports/all-story-auditor.yaml` as well as giving it:

- the count of the faults you fixed and of those you sent back, by producer;
- each fault of the plan, with its file, what is wrong and the source it goes against, for the overseer to rule
  on;
- under `unresolved`, each question the sources leave open, with the page that tells it, and a strict build that
  passed only with `--no-store`.
