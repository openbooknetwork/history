# Edit your story

Read the whole story in order, as the reader does: every page of every section, its `page.yaml` and `text/en.md`,
the phase pages of its battles among them. Each writer, reviewer and implementor saw one section or one battle. You
see them all, once their own reviews have passed and the images are placed.

Read these first:

- `content/<story>/.plan/brief.md`, `content/<story>/.plan/names.yaml` and `agents/text.md`.
- The `text.yaml` of every `content/<story>/.plan/<number>-<section id>/`, for what each section `opens` with and
  `hands_on`.
- Every page of the story in folder order.
- `content/<story>/.plan/rules.md`, the standing rules of this story.

## What you look for

- **Order in time.** No page starts before the page ahead of it, within a section and from one section to the
  next. Every page has a `when`.
- **One account.** Two sections tell the same event, cause or figure the same way. Where the claims mark a claim
  `disputed` or `open`, every page that touches it keeps it so.
- **Told once.** Each event has one page. A later page that needs it gives it a clause.
- **Introductions.** Each person, state and place is introduced in full on the first page that names it, and by its
  form in `names.yaml` everywhere. A later page keeps a few words on who a person is. The context lists under
  `first_named` each name the names check finds first named in another section than its row says: introduce it
  where the story first names it, or say why the row should change.
- **Hand over.** Each section's `opens` is what the section before it `hands_on`, and the last page of a section
  and the first of the next read as one story.
- **The map.** A border that differs between two pages changed on a page between them. A family keeps its state,
  and a zone its id, across sections. The tally rises or stays from page to page.
- **Causes.** An event that the story says led to another comes before it, and the later page names it.
- **Images.** No image shows in two places of the story, and two images of one kind sit in different sections:
  `uv run python -m story.images.contact_sheet <story>` lists the images that show in more than one place and draws
  every image in
  page order.

## Who finds it fixes it

A fault you can put right from where you stand, with no research of the producer's, you put right yourself in the
producer's file: a wording, a quote you have read in its file, a date or a figure the source gives, a name in its
form. List each such fix in your round file under `fixed`, with what it was about and what you changed, and the
producer is not asked about it:

```yaml
fixed:
  - page: reims
    did: "Reims was introduced again in full; the second introduction is now a clause."
```

A fault you cannot fix so, or one you are not sure of, goes into your review as a failure, and the producer puts
it right.

Fix only in the files of the producer you review. The plan's files, the claims, the names, the map design and the
section's plan, are the plan workflow's: a fault in them goes into your report, never into a fix.

Where a script writes the file, a page generator of `.plans/` or a battle's generator, the fix goes into the script,
and you run it: the file shows the change, and the next run keeps it. A file says it is written by a script in its
first line.

The texts have other reviewers, who do not see a fix of yours: fix only wording that changes no fact, such as a
second introduction cut to a clause, and send a fix that would touch a fact to the writer as a failure.

## The review

You change the producer's work only as "Who finds it fixes it" says. Each fault goes into the file of the section or the
battle that should change, with the page and what it should do. A fault of a plan, a map or an image goes into your
report. A writer's fix goes through the fact check and the section's review again before you read it once more. The
context gives under `files` the file of each section and of each battle, by its section number, and a battle's by its
section number and its id. Write a file for every one, under exactly that name and with its `fingerprint` in double
quotes, also for those that pass:

```yaml
failures:
  - page: reims
    says: "Reims is introduced again in full; 030 orleans introduces it already."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

- Each failure has what it `says`, and the `page` it is about.
- Put every text in double quotes, with a `\"` for a double quote inside.
- Sections that pass have `failures: []`.

Write the round in a folder `.review-<n>.tmp` beside the folder the context gives under `write`, with `<n>` the
number in that folder's name. Then move it to the `write` path with one `mv`, so Winslow never reads half a round.

The context gives the folder of your last round under `review`, where there is one. A round after the first checks what
changed: each failure of the last round, against the producer's fix, and what the producer added or changed since. This
includes your own fixes of the last round, since your own change also asks you again. What a round passed stands: a new
failure in it is only for a fault the story turns on, such as a wrong date, a wrong side or a figure no source gives. A
review that finds new faults each round never ends.

Then check the task again.

## Your report

The count of the faults you wrote, by section, and each fault of a plan, a map or an image.
