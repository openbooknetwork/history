# Read the page lists together

Read the `pages.yaml` of every `content/<story>/.plan/<number>-<section id>/`, in the order of the sections, with
`content/<story>/.plan/brief.md`. They are page lists with no claims yet.

## What to look for

- **Order in time.** No page starts before the page ahead of it, within a section and from one section to the
  next, as "Order" in `agents/outline.md` says. A page that steps back in time goes where its date puts it.
- **Nothing missing.** Each event the brief gives a section is on a page of its list. An event several sections
  each left to another is on no page: name it.
- **Told once.** Each event has one page.
- **Marked once.** No two sections mark one place under one marker id. A place two sections need has an id in
  each.
- **One id, one thing.** No page id and no battle id is in two sections.

The context of the task lists under `across` what a script already sees of these.

## The review

You change no page list: each is its coordinator's. Every fault you find goes into your review, and the
coordinator puts it right. A fault of two sections, such as a marker id in both, goes into the file of each.

A review is a folder, a round, with one file for each section. Make the folder the context gives under `write`.
The context gives under `files` the file of each section and its `seen`: write one file for every section,
under exactly that name and with that `seen`, also for a section that passes.

```yaml
failures:
  - page: orleans
    says: "The relief of the city is on no page of the list."
actioned: false
seen: 0              # the `seen` the context gives for this file
```

- Each failure has what it `says`, and the `page` it is about where it is about one.
- Put every text in double quotes, with a `\"` for a double quote inside.
- A section that passes has `failures: []`.

The context gives the folder of the last round under `review`, where there is one. Where a failure has a
`reply`, the coordinator holds that its list is right. Accept it and leave the failure out, or keep it.

Then check the task again. While a section has failures, the task waits for its coordinator, and asks you again
once every coordinator has answered. The faults a script sees from one section to another, which the context
gives under `across`, go into the round too: while one remains, the task asks for a new round.

While the task waits, its context gives under `pending` how many failures each section has left.
