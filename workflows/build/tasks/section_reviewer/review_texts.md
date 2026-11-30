# Review the texts of your section

Read the texts of your section as the reader does, once the fact check has passed them as they stand: each page that
is no phase page, in the folder the context gives under `pages`. Readability, the notes and the length are yours, and
you do not read the sources again. The context gives the plan's folder under `plan`.

Read these in full first:

- `agents/text.md`. Its order of what matters is the order of your review.
- `pages.yaml` and `text.yaml` of the plan, and `content/<story>/.plan/names.yaml`.
- Each page of the section in folder order: `page.yaml`, `text/en.md`, and the `battle.yaml` of its card.
- `content/<story>/.plan/research/<number>.yaml`, the claims of your section.
- "Image folders" in `agents/images.md`, for where an image may show.
- `content/<story>/.plan/rules.md`, the standing rules of this story.

## What you look for

1. **Own words.** A sentence that follows an article's wording: `uv run python -m story.validators.close_wording
   <story> <number>` lists them.
2. **The map.** Take a capture of each page as "Checking a story" in `agents/pages.md` says. The text tells the
   change the map shows, and each place the text names is on the map. No sentence names the map, a page, a chapter
   or the book, or excuses a line as approximate. No body names a witness or a historian or reports speech in the
   past. A note stays only where the text would confuse a reader without it, has 25 words at most, and a page has
   two at most.
3. **The reader.** Read each page as someone who opens the story there: each event has its who, where, when and
   cause, and each person a few words on who they are. A vague word that the plan's `account` or the claims give a
   number, date or consequence for is a failure. Each contested event is told without the words of one side.
4. **Images.** Each `@image <name>` line stands where the text speaks of its subject.
5. **Read it aloud.** Read each text aloud in your head. A sentence that sounds translated, squeezed, or produced
   by a machine is a failure. Another possible wording of a good sentence is none.

## The review

You change no text: the texts are the writer's. Each finding goes into your review, with the sentence of the text
and what it should do. A fault of the maps, such as a place a text names that its map lacks, goes into your report.
A review is a folder, a round.
Make the folder the context gives under `write`, and write in it the file the context gives under `files`, with
the `seen` it gives for that file, also where the texts pass:

```yaml
failures:
  - page: jargeau
    says: "The second paragraph tells Suffolk's surrender before the assault that leads to it."
actioned: false
seen: 0              # the `seen` the context gives for this file
```

- Each failure has what it `says` and the `page` it is about.
- Put every text in double quotes, with a `\"` for a double quote inside.
- Texts that pass have `failures: []`.

The context gives the folder of your last round under `review`, where there is one. Where a failure has a `reply`,
the writer holds that the text is right. Accept it and leave it out, or keep it.

Then check the task again. While the texts have failures, for you or for the other reviewer, the task waits for the
writer, and asks you again once the writer has answered.

## Your report

The ids of the pages with failures, each fault of the maps, and each point where the plan should change.
