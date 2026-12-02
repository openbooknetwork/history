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

## Who finds it fixes it

A fault you can put right from where you stand, with no research of the producer's, you put right yourself in the
producer's file: a wording, a quote you have read in its file, a date or a figure the source gives, a name in its
form. List each such fix in your round file under `fixed`, with what it was about and what you changed, and the
producer is not asked about it:

```yaml
fixed:
  - page: jargeau
    did: "Split a sentence of three clauses into two."
```

A fault you cannot fix so, or one you are not sure of, goes into your review as a failure, and the producer puts
it right.

Fix only in the files of the producer you review. The plan's files, the claims, the names, the map design and the
section's plan, are the plan workflow's: a fault in them goes into your report, never into a fix.

Where a script writes the file, a page generator of `.plans/` or a battle's generator, the fix goes into the script,
and you run it: the file shows the change, and the next run keeps it. A file says it is written by a script in its
first line.

The texts have other reviewers, who do not see a fix of yours: fix only wording that changes no fact, and send a fix
that would touch a date, a figure, a name or a cause to the writer as a failure.

## The review

You change the producer's work only as "Who finds it fixes it" says. Each finding goes into your review, with the
sentence of the text and what it should do. A fault of the maps, such as a place a text names that its map lacks, goes
into your report. A review is a folder, a round. Write in it the file the context gives under `files`, with the
`fingerprint` it gives for that file in double quotes, also where the texts pass:

```yaml
failures:
  - page: jargeau
    says: "The second paragraph tells Suffolk's surrender before the assault that leads to it."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

- Each failure has what it `says` and the `page` it is about.
- Put every text in double quotes, with a `\"` for a double quote inside.
- Texts that pass have `failures: []`.

Write the round in a folder `.review-<n>.tmp` beside the folder the context gives under `write`, with `<n>` the
number in that folder's name. Then move it to the `write` path with one `mv`, so Winslow never reads half a round.

The context gives the folder of your last round under `review`, where there is one. A round after the first checks what
changed: each failure of the last round, against the producer's fix, and what the producer added or changed since. This
includes your own fixes of the last round, since your own change also asks you again. What a round passed stands: a new
failure in it is only for a fault the story turns on, such as a wrong date, a wrong side or a figure no source gives. A
review that finds new faults each round never ends.

Then check the task again.

## Your report

The ids of the pages with failures, each fault of the maps, and each point where the plan should change.
