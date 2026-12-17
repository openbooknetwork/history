# Edit your story

Read the whole story in order, as the reader does: every page of every section, its `page.yaml` and `text/en.md`,
the phase pages of its battles among them. Each writer, reviewer and implementor saw one section or one battle. You
see them all, once their own reviews have passed and the images are placed, or with their placeholders where
your dispatch says the images are found later.

Read these first:

- `content/<story>/.plan/brief.md`, `content/<story>/.plan/names.yaml` and `agents/text.md`.
- The `text.yaml` of every `content/<story>/.plan/<number>-<section id>/`, for what each section `opens` with and
  `hands_on`.
- Every page of the story in folder order.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- `agents/placeholders.md`, what an image's placeholder is and how to check past it.

## What you look for

- **Order in time.** No page starts before the page ahead of it, within a section and from one section to the
  next. Every page has a `when`.
- **One account.** Two sections tell the same event, cause or figure the same way. Where the claims mark a claim
  `disputed` or `open`, every page that touches it keeps it so.
- **Told once.** Each event has one page. A later page that needs it gives it a clause. The page that holds the card
  of a battle with phase pages stops where the fighting starts, and the phase pages tell the rest in order:
  `agents/text.md`, A battle with phase pages.
- **Introductions.** Each person, state and place is introduced in full on the first page that names it, and by its
  form in `names.yaml` everywhere. A later page keeps a few words on who a person is. The context lists under
  `first_named` each name the texts name in an earlier section than the one its row gives, which is where the
  sources first name it: see that the page that first names it introduces it in full. The row stands as it is.
- **Hand over.** Each section's `opens` is what the section before it `hands_on`, and the last page of a section
  and the first of the next read as one story.
- **The map.** A border that differs between two pages changed on a page between them. A family keeps its state,
  and a zone its id, across sections. The tally rises or stays from page to page.
- **Causes.** An event that the story says led to another comes before it, and the later page names it.
- **Images.** No image shows in two places of the story, and two images of one kind sit in different sections:
  `uv run python -m story.images.contact_sheet <story>` lists the images that show in more than one place and draws
  every image in page order.

## The review

Fix what you can and write each round as `agents/reviews.md` says, and check each change of yours as
`agents/build-fixes.md` says. The texts have other reviewers, who do not see a fix of yours: fix only wording that
changes no fact, such as a second introduction cut to a clause, and send a fix that would touch a fact to the writer as
a failure.

Each fault you do not fix goes into the file of the section or the battle that should change, with the page and
what it should do. A fault of a plan, a map or an image goes into your report. A writer's fix goes through the fact
check and the section's review again before you read it once more. The context gives under `files` the file of
each section's texts, by its section number, and of each battle, by its section number and its id. Write a file
for every one. Each failure names the `page` it is about. Sections that pass have `failures: []`:

```yaml
failures:
  - page: reims
    says: "Reims is introduced again in full; 030 orleans introduces it already."
fixed:
  - page: reims
    did: "Reims was introduced again in full; the second introduction is now a clause."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

Read each sentence you wrote aloud in your head. Leave to the user what is the user's to decide, such as the page
count or a ruling of the brief: it goes into your report.

Write only your review files and your fixes in the `text/en.md` files.

## Your report

The count of the faults you wrote, by section, and each fault of a plan, a map or an image.
