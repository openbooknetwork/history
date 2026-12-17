# Check the plan of your section

Check the plan of your section before anything is drawn from it: `pages.yaml`, `map.yaml` and `battles.yaml` in
the folder of the section's plan, the plan of each battle with phases in its `battles/` folder, and each battle's
card under `content/<story>/shared/battles/`. For each route read the passage it names, in the file that holds it.

Read `agents/evidence.md` first.

## What you look for

- **Routes.** Each station of a route is in its passage, in the passage's order. A station the passage does not
  give is a `reconstruction` with a `why`, or a fault.
- **Borders.** Each zone a page lists has, in `content/<story>/.plan/map-design.yaml`, a claim or a
  `reconstruction` with what it is inferred from. Read the claim's file where the page's `tells` turns on the
  border.
- **Cards.** Each figure of a card, in `battles.yaml` or in a battle's plan, names its author and stands in a file.
  The card under `shared/battles/` names no author, and ends with `*` each figure whose plan names one.
  The sides are the camps of the battle, as "Battle cards" in `agents/pages.md` says: allies on sides of their own,
  allied states merged into one name, or a figure or a commander with the wrong force is a fault.
- **Dates.** Each page's `when` and `date` agree with its claims.

## The review

Fix what you can and write each round as "Fixing while you review", "A round" and "A later round" in
`agents/reviews.md` say. Every fault you do not fix goes into your review, and the coordinator puts it right. A
review has one file for each plan: the section's plan and each battle's. Write one for every plan the context gives
under `files`. Each failure names the `page` it is about, where it is about one. A plan that passes has
`failures: []`:

```yaml
failures:
  - page: patay
    says: "Lignerolles is not in the passage the route names."
fixed:
  - page: patay
    did: "The route's passage named line 4410; the stations stand at line 4402."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

## Your report

The count of routes, zones, cards and dates you checked, and each failure you wrote.
