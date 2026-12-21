# Read the page lists together

## Goal

The page lists of all sections, read in order as one story, run forward in time, leave out no event of the brief and
tell each event once. They have no claims yet.

## Reads

- The `pages.yaml` of every `content/<story>/.plan/<number>-<section id>/`, in the order of the sections.
- `content/<story>/.plan/brief.md` and `content/<story>/.plan/rules.md`, the standing rules of this story.
- What a page keeps to, and how a review is written:

  ```
  awk '/^## /{p=/The story moves forward/} p' agents/text.md
  cat agents/reviews.md
  ```

## Writes

A round, with a file for each section the context gives under `files`. Each failure and each fix names the `page` it
is about, where it is about one. A fault of two sections, such as a marker id in both, goes into the file of each.

```yaml
failures:
  - page: orleans
    says: "The relief of the city is on no page of the list."
fixed:
  - page: reims
    did: "Its tells gave the coronation a day early; the brief and the sources give 17 July."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

## How

The context lists under `across` what a script sees from one section to the next: a page that starts before the last
page of the section ahead, and a page, battle or marker id in two sections. A place two sections need takes an id in
each. Each fault of `across` goes into the round too. You judge what no script sees:

- **Order in time.** A page whose `tells` steps back in time goes where its date puts it.
- **Nothing missing.** Each event the brief gives a section is on a page of its list. An event that several sections
  each left to another is on no page: name it.
- **Told once.** Each event has one page.
- **Forward only.** Each page's `title` and `tells` keep to its own moment: none names an end a later page tells, and
  none tells again what an earlier page told.

Read each sentence you wrote aloud in your head.

## Limits

Fix only the `pages.yaml` files, and for a fix of yours do the steps of "Your own change in the plan and the
pre-plan" in `agents/reviews.md`. What is the user's to decide, such as the page count or a ruling of the brief, goes
into your report.

## Done

The check of the task passes. While a fault of `across` remains, it asks for a new round.

Your report: the count of pages you read, each failure you wrote, and each point you left to the user.
