# Audit your battle

Audit the battle the context names under `battle`: its phase pages, listed under `phase_pages`, in the folder it
gives under `pages`, against the battle's plan, which it gives under `battle_plan`, and the sources the plan names.

Read these first:

- The battle's entry in `battles.yaml` of the plan, the context's `plan`, the battle's plan and each source file it
  names, at the account of the battle.
- `content/<story>/shared/battles/<battle id>/battle.yaml`, the battle's generator in `content/<story>/.plans/`,
  and each phase page's `page.yaml` and `text/en.md`.
- `content/punic-wars/.plans/README.md`, how a battle is laid out by its generator.
- `content/<story>/.plan/rules.md`, the standing rules of this story.

## What you look for

- **Figures.** Each side's commanders, strengths and casualties match the source, on the card and in the phase
  texts. A figure the sources differ on names its author.
- **Positions.** Each unit stands and moves as the battle's plan says, and each claim the plan cites says what the
  plan takes from it. No text excuses a position as a reconstruction: `agents/text.md`, Only the story.
- **Unknowns.** A figure or a measure the plan marks `unknown` is on no card and in no text. A unit, a movement or
  a number that is in neither the plan nor a source is a fault.
- **Phases.** The phases follow the order of the source, and each phase's text tells what its plan shows.
- **Captures.** Run `node scripts/audit-pack.mjs <story> <section number> --battle <battle id>` once, and read its
  captures beside the texts: at a phone's size each unit is apart from its neighbours, each label can be read,
  the two sides differ in colour, and a unit's hover label names its commander and its strength.

## Who finds it fixes it

A fault you can put right from where you stand, with no research of the producer's, you put right yourself in the
producer's file: a wording, a quote you have read in its file, a date or a figure the source gives, a name in its
form. List each such fix in your round file under `fixed`, with what it was about and what you changed, and the
producer is not asked about it:

```yaml
fixed:
  - page: patay-the-hedges
    did: "The hover label of Talbot's archers gave 600; the plan, from Wavrin, gives 500."
```

A fault you cannot fix so, or one you are not sure of, goes into your review as a failure, and the producer puts
it right.

Fix only in the files of the producer you review. The plan's files, the claims, the names, the map design and the
section's plan, are the plan workflow's: a fault in them goes into your report, never into a fix.

Where a script writes the file, a page generator of `.plans/` or a battle's generator, the fix goes into the script,
and you run it: the file shows the change, and the next run keeps it. A file says it is written by a script in its
first line.

## The review

You change the producer's work only as "Who finds it fixes it" says. Each fault goes into your review, with the file and
the line or the capture that shows it, what is wrong, and the line of the source it goes against. A fault of the card
goes into your report: the card is the battle coordinator's. A review is a folder, a round. Write in it the file the
context gives under `files`, with the `fingerprint` it gives for that file in double quotes, also where the battle
passes:

```yaml
failures:
  - page: patay-the-hedges
    says: "Talbot's archers face north; the plan, from Wavrin, has them face the French coming from the south."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

- Each failure has what it `says`, and the `page` it is about where it is about one.
- Put every text in double quotes, with a `\"` for a double quote inside.
- A battle that passes has `failures: []`.

Write the round in a folder `.review-<n>.tmp` beside the folder the context gives under `write`, with `<n>` the
number in that folder's name. Then move it to the `write` path with one `mv`, so Winslow never reads half a round.

The context gives the folder of your last round under `review`, where there is one. A round after the first checks what
changed: each failure of the last round, against the producer's fix, and what the producer added or changed since. This
includes your own fixes of the last round, since your own change also asks you again. What a round passed stands: a new
failure in it is only for a fault the story turns on, such as a wrong date, a wrong side or a figure no source gives. A
review that finds new faults each round never ends.

Then check the task again.

## Your report

The count of units, phases and figures you checked, and each failure you wrote.
