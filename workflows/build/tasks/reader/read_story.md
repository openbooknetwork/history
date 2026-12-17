# Read your story

Read the built story from its first page to its last, on a phone, as someone who does not know the history. Each
page is its text, its map, its card and its images with their captions, seen together. Others judge whether the
story is true and whether its sections agree. You judge whether it reads well as a story.

Read these first:

- `agents/text.md`, above all "The story moves forward" and "A battle with phase pages", "Across pages" and
  "The reader can follow" in "What matters, in order".
- `content/<story>/.plan/names.md` and `content/<story>/.plan/rules.md`.
- `agents/placeholders.md`, what an image's placeholder is and how to check past it.

Leave the plans and the sources unread: the reader has only the pages.

## Steps

1. **Build.** Build the story into a folder of your own and serve it, as a static build, the way "Checking a story" of
   `agents/pages.md` says.
2. **Capture.** Capture every page at phone size, `SHOT_W=390 SHOT_H=780`, once as it opens and once with
   `SHOT_TEXT=1`. Give the captures a folder of your own.
3. **Read.** Go through the pages in order. For each, read `text/en.md` and its `page.yaml`, and open its two
   captures. Note each fault of the list below as you meet it, with what the reader has seen so far.
4. Stop your server when you finish.

## What you look for

- **Spoilers.** A page that tells or shows what a later page tells: in its text, its title, its map, an image or a
  caption. A battle's card may give the result.
- **Going back.** A page that tells again what the reader has read, or steps back in time.
- **The battle rule.** The page holding the card of a battle with phase pages stops where the fighting starts.
- **Flow.** A jump the reader cannot follow, a name used before the reader has met it, a page that drags or
  repeats, a missing step between two pages.

## Who finds it fixes it

Fix a fault yourself where new words alone put it right, every date, figure, name, link and "not" kept: a "would
later" cut, a title that names the end, a clause that tells an earlier page again, a missing link between two
pages. Make the fix in the producer's file, or in the script that writes it where its first line says one does,
and run the script. List each fix in that producer's file under `fixed`, as "Fixing while you review" in
`agents/reviews.md` says, and write the two lines of your change as "Naming your change" in `agents/build-fixes.md`
says:

```yaml
fixed:
  - page: the-fall-of-palermo
    did: "The title named the city's fall, which the next page tells; it now names the march in."
after: "4b7d10e2"
changes: [story-wording]
```

A fix that changes what the story claims, or what a map shows, is no `wording`: send it to the producer as a
failure. So is a page to write again or split, an image to change and a retreat drawn before its battle, and a
fix whose printed `changes` name more than `story-wording` for a text, or more than `wording` for any other work,
which you undo. The producer is the one whose file changes:
`texts` for a text or a title, `maps` for a map, `battle` for a phase page, `images` for an image or a caption.

A fault of the plan, such as two pages that tell one event, goes into your report and not into a failure.

## The review

Write each round as "A round" in `agents/reviews.md` says. The context gives under `files` the file of each
producer: `maps <section>`, `texts <section>`, `images <section>` and `battle <section> <battle>`. Write a file for
every one. Each failure names the `page` it is about. Producers that pass have `failures: []`:

```yaml
failures:
  - page: calatafimi
    says: "The map draws the Neapolitan retreat, which the last phase page tells."
fixed: []
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

The context gives the folder of your last round under `review`, where there is one. A later round reads again the
pages its last round failed and the pages changed since. What a round passed stands: a new failure in it is only
for a fault the story turns on, such as a spoiler or a step back in time. A review that finds new faults each round
never ends. This limits failures of taste alone. A fault you can show from a source's line or a rule is never left:
fix it, or fail it where you cannot, however small, and never undo a fix of yours because an earlier round passed
the text.

Write only your review files and your wording fixes.

## Your report

Save it to `content/<story>/.plan/reports/all-reader.yaml` as well as giving it: the count of the faults you fixed
and of those you sent back, by producer, and each fault of the plan.
