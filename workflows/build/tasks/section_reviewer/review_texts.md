# Review the texts of your section

Read the texts of your section as the reader does, once the fact check has passed them as they stand: each page that
is no phase page, in the folder the context gives under `pages`. The context gives the plan's folder under `plan`.

Read these in full first:

- `agents/text.md`. Its order of what matters is the order of your review.
- `pages.yaml` and `text.yaml` of the plan, and `content/<story>/.plan/names.yaml`.
- Each page of the section in folder order: `page.yaml`, `text/en.md`, and the `battle.yaml` of its card.
- `content/<story>/.plan/research/<number>.yaml`, the claims of your section.
- "Image folders" in `agents/images.md`, for where an image may show.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- `agents/placeholders.md`, what an image's placeholder is and how to check past it.

## What you look for

1. **Own words.** A sentence that follows an article's wording:
   `uv run python -m story.validators.close_wording <story> <number>` lists them. Write it again from the fact and
   in another order of clauses.
2. **The map.** Take a capture of each page as "Checking a story" in `agents/pages.md` says. The text tells the
   change the map shows, and each place the event turns on is on the map. A place the text only passes through needs
   no marker. Each text keeps to "Only the story", "Who says
   it" and "Notes" in `agents/text.md`: rewrite or cut a sentence or a note that does not. Fix the text where the
   text is wrong.
3. **The reader.** Read each page as someone who opens the story there: each event has its who, where, when and
   cause, and each person a few words on who they are. A vague word that the plan's `account` or the claims give a
   number, date or consequence for is a failure. Each contested event is told without the words of one side.
4. **A battle with phases.** A page that holds the card of a battle with phase pages stops where the fighting
   starts. A sentence of it that tells how the fighting goes, who wins, the losses or the retreat is a failure:
   `agents/text.md`, A battle with phase pages.
5. **Images.** Each `@image <name>` line is a placeholder the writer placed, and stands where the text speaks of
   its subject: move the line where it does not. Where `content/<story>/.plan/images/<number>.yaml` offers an image
   no placeholder asked for and a text has a place for it, add its placeholder line. You change no other image
   line, and the images themselves are placed by a script after you.
6. **Read it aloud.** Read each text aloud in your head. A sentence that sounds translated, squeezed, or produced
   by a machine is a failure. Another possible wording of a good sentence is none.

## The review

Fix what you can and write each round as `agents/reviews.md` says, and check each change of yours as
`agents/build-fixes.md` says. The texts have other reviewers, who do not see a fix of yours: fix only wording that
changes no fact, and send a fix that would touch a date, a figure, a name or a cause to the writer as a failure.

Each finding you do not fix goes into your review, with the sentence of the text and what it should do. A fault of
the maps, such as a place a text names that its map lacks, goes into your report. Each failure has what it `says`
and the `page` it is about. Texts that pass have `failures: []`:

```yaml
failures:
  - page: jargeau
    says: "The second paragraph tells Suffolk's surrender before the assault that leads to it."
fixed:
  - page: jargeau
    did: "Split a sentence of three clauses into two."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

Write only your review files and your fixes in the texts. The `when`, `zones` and `tally` lines and every
`markers.yaml` are the cartographer's: a fault there goes into your report.

## Your report

The ids of the pages with failures, each fault of the maps, and each point where the plan should change.
