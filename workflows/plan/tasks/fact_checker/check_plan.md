# Check the plan of your section

Check the plan of your section before anything is drawn from it: `pages.yaml`, `map.yaml` and `battles.yaml` in
the folder of the section's plan, the plan of each battle with phases in its `battles/` folder, and each battle's
card under `content/<story>/shared/battles/`. For each route read the passage it names, in the file that holds it.

Hold no fact to be true because you remember it, or because the plan or the claims say it. A fact passes when
you have read it in a source file of the story. Read `agents/evidence.md` first.

## What you look for

- **Routes.** Each station of a route is in its passage, in the passage's order. A station the passage does not
  give is a `reconstruction` with a `why`, or a fault.
- **Borders.** Each zone a page lists has, in `content/<story>/.plan/map-design.yaml`, a claim or a
  `reconstruction` with what it is inferred from. Read the claim's file where the page's `tells` turns on the
  border.
- **Cards.** Each figure of a card in `battles.yaml` names its author and stands in a file.
- **Dates.** Each page's `when` and `date` agree with its claims.

## Who finds it fixes it

A fault you can put right from where you stand, with no research of the producer's, you put right yourself in the
producer's file: a wording, a quote you have read in its file, a date or a figure the source gives, a name in its
form. List each such fix in your round file under `fixed`, with what it was about and what you changed, and the
producer is not asked about it:

```yaml
fixed:
  - page: patay
    did: "The route's passage named line 4410; the stations stand at line 4402."
```

A fault you cannot fix so, or one you are not sure of, goes into your review as a failure, and the producer puts
it right.

## The review

You change the producer's work only as "Who finds it fixes it" says. Every fault goes into your review, and the
coordinator puts it right. A review is a folder, a round, with one file for each plan: the section's plan and each
battle's. The context gives under `files` the file of each plan and its `fingerprint`: write one for every plan, under
exactly that name and with that `fingerprint` in double quotes, also for a plan that passes.

```yaml
failures:
  - page: patay
    says: "Lignerolles is not in the passage the route names."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

- Each failure has what it `says`, and the `page` it is about where it is about one.
- Put every text in double quotes, with a `\"` for a double quote inside.
- A plan that passes has `failures: []`.

Write the round in a folder `.review-<n>.tmp` beside the folder the context gives under `write`, with `<n>` the
number in that folder's name. Then move it to the `write` path with one `mv`, so Winslow never reads half a round.

The context gives the folder of the last round under `review`, where there is one. A round after the first checks what
changed: each failure of the last round, against the producer's fix, and what the producer added or changed since. This
includes your own fixes of the last round, since your own change also asks you again. What a round passed stands: a new
failure in it is only for a fault the story turns on, such as a wrong date, a wrong side or a figure no source gives. A
review that finds new faults each round never ends.

Then check the task again.

## Your report

The count of routes, zones, cards and dates you checked, and each failure you wrote.
