# Edit your story

## Goal

The story's sections, read in order as the reader reads them, hold together: they run forward in time, hand each one
on to the next, tell each event once and the same way, and introduce each name once. Each writer, reviewer and
implementor saw one section or one battle. You see them all, once their own reviews have passed and the images are
placed, or with their placeholders where your dispatch says the images are found later.

## Reads

- `content/<story>/.plan/brief.md`, `content/<story>/.plan/names.yaml` and `content/<story>/.plan/rules.md`.
- The `text.yaml` of every `content/<story>/.plan/<number>-<section id>/`, for what each section `opens` with and
  `hands_on`.
- Each claim the sources dispute or leave open, with its id, what it says and its pages, from the claims files (see
  "Tools"). A page's `disputes` in `text.yaml` says how its text was to tell such a claim, where the plan says so.
- Every page of the story in folder order, the phase pages of its battles among them: `page.yaml` and `text/en.md` in
  `content/<story>/pages/<number>-<section id>/<nnn>-<page id>/`.
- How a text is written, and how a review is written:

  ```
  cat agents/text.md
  cat agents/reviews.md agents/build-fixes.md
  ```

## Writes

A round, with a file for every entry the context gives under `files`: the texts of each section, by its number, and
each battle, by its section's number and its id. Each failure and each fix names the `page` it is about. Work that
passes has `failures: []`.

```yaml
failures:
  - page: reims
    says: "Reims is introduced again in full; 030 orleans introduces it already."
fixed:
  - page: reims
    did: "Reims was introduced again in full; the second introduction is now a clause."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
after: "b81f30aa"         # this line and the next only where you changed something, as the tool prints them
changes: [story-wording]
```

## Tools

- ```
  grep -h -B3 -A1 -E 'standing: "?(disputed|open)' content/<story>/.plan/research/*.yaml
  ```
  It prints each claim of standing `disputed` or `open`: its id, its type, what it `says`, and the `pages` that rest on
  it.
- ```
  uv run python -m story.images.contact_sheet <story>
  ```
  It draws every image the story shows, in page order, on sheets, `.cache/<story>-images-<n>.png`, and prints each
  image that shows in more than one place.
- ```
  uv run python -m story.fingerprint <story> texts <number> --since <fingerprint> --round <write>
  uv run python -m story.fingerprint <story> battle <number> <battle id> --since <fingerprint> --round <write>
  ```
  The lines of "Naming your change" in `agents/build-fixes.md`, to run for each section or battle you changed, after
  your last edit. `<fingerprint>` is the one the context gave for its file before your first edit, and `<write>` the
  path under `write`. Where it prints "not checked", put right what it lists and run it again. Then copy its `after`
  and `changes` lines into that file as they are. Where it prints "no change", write neither.

## How

- **Order in time.** No page starts before the page ahead of it, within a section and from one section to the next.
  Every page has a `when`.
- **One account.** Two sections tell the same event, cause or figure the same way. Every page that touches a claim
  of standing `disputed` or `open` keeps it so, the pages of other sections too.
- **Told once.** Each event has one page. A later page that needs it gives it a clause. The page that holds the card of
  a battle with phase pages stops where the fighting starts, and the phase pages tell the rest in order.
- **Introductions.** Each person, state and place is introduced in full on the first page that names it, and by its
  form in `names.yaml` everywhere. A later page keeps a few words on who a person is. The context lists under
  `first_named` each name the texts name in an earlier section than the one its row gives, which is where the sources
  first name it: see that the page that first names it introduces it in full. The row stands as it is.
- **Hand over.** Each section's `opens` is what the section before it `hands_on`, and the last page of a section and
  the first of the next read as one story.
- **The map.** A border that differs between two pages changed on a page between them. A family keeps its state, and a
  zone its id, across sections. A tally that counts up, such as the dead so far,
  rises or stays from page to page.
- **Causes.** An event that the story says led to another comes before it, and the later page names it.
- **Images.** No image shows in two places of the story, and two images of one kind sit in different sections. Run the
  contact sheet, and open every sheet.

Read each sentence you wrote aloud in your head.

## Limits

- The texts have other reviewers, who do not see a fix of yours. Fix only wording that changes no fact, such as a
  second introduction cut to a clause. A fix that would touch a fact goes to the writer as a failure, in the file of
  the section or the battle that should change, with the page and what it should do. The writer's fix goes through the
  fact check and the section's review again before you read it once more.
- Write only your review files and your fixes in the `text/en.md` files. A fault of a plan, a map or an image goes into
  your report.
- What is the user's to decide, such as the page count or a ruling of the brief, goes into your report.
- Where your dispatch says the images are found later, each image's placeholder stands: it is no fault, and no page is
  judged by an image it lacks.

## Done

The check of the task passes: the round has a file for every entry of `files`, and each change of yours is named with
its `after` and `changes`.

Your report: the count of the faults you wrote, by section, and each fault of a plan, a map or an image.
