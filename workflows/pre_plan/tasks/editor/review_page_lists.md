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

The context of the task lists under `faults` what a script already sees of these.

## Putting a fault right

A fault you can put right, put right in the section's `pages.yaml`: a page out of order, an id in two sections.

A fault only the section's coordinator can put right goes to `content/<story>/.plan/faults.yaml`. That
coordinator's task then asks for it:

```yaml
faults:
  - id: 030-relief-missing      # no two alike
    section: "030"              # the section whose list has the fault
    says: The relief of the city is on no page of the list.
    open: true
```

When the coordinator has put it right and you have read the list again, set `open: false`. Keep the entries of
the file.

## The record

When you have read the lists as they stand and no fault is open, write to `content/<story>/.plan/reviews.yaml`
the value the context gives under `page-lists`:

```yaml
page-lists:
  reviewed: <the value of `page-lists` in the context>
```

A change of a page list after that asks for the review again, with a new value. Check the task again before you
write the value, where you changed a list yourself: the value follows the lists.
