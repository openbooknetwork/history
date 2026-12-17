# Read the page lists together

Read the `pages.yaml` of every `content/<story>/.plan/<number>-<section id>/`, in the order of the sections, with
`content/<story>/.plan/brief.md` and `content/<story>/.plan/rules.md`, the standing rules of this story. They are
page lists with no claims yet.

## What to look for

- **Order in time.** No page starts before the page ahead of it, within a section and from one section to the
  next, as "Order" in `agents/outline.md` says. A page that steps back in time goes where its date puts it.
- **Nothing missing.** Each event the brief gives a section is on a page of its list. An event several sections
  each left to another is on no page: name it.
- **Told once.** Each event has one page.
- **Forward only.** Each page's `title` and `tells` keep to its own moment: none names an end a later page tells,
  and none tells again what an earlier page told, as "The story moves forward" in `agents/text.md` says.
- **Marked once.** No two sections mark one place under one marker id. A place two sections need has an id in
  each.
- **One id, one thing.** No page id and no battle id is in two sections.

The context of the task lists under `across` what a script already sees of these.

Read each sentence you wrote aloud in your head. Leave to the user what is the user's to decide, such as the page
count or a ruling of the brief: it goes into your report.

## The review

Fix what you can and write each round as `agents/reviews.md` says. Every fault you do not fix goes into your review, and
the coordinator puts it right. A fault of two sections, such as a marker id in both, goes into the file of each. A
review has one file for each section: write one for every section the context gives under `files`. Each failure names
the `page` it is about, where it is about one. A section that passes has `failures: []`:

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

Write only your review files and your fixes in the `pages.yaml` files.

The faults a script sees from one section to another, which the context gives under `across`, go into the round
too: while one remains, the task asks for a new round.
