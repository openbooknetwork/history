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

## The review

You change no file: the battle is its implementor's. Each fault goes into your review, with the file and the line
or the capture that shows it, what is wrong, and the line of the source it goes against. A fault of the card goes
into your report: the card is the battle coordinator's. A review is a folder, a round. Make the folder the context
gives under `write`, and write in it the file the context gives under `files`, with the `seen` it gives for that
file, also where the battle passes:

```yaml
failures:
  - page: patay-the-hedges
    says: "Talbot's archers face north; the plan, from Wavrin, has them face the French coming from the south."
actioned: false
seen: 0              # the `seen` the context gives for this file
```

- Each failure has what it `says`, and the `page` it is about where it is about one.
- Put every text in double quotes, with a `\"` for a double quote inside.
- A battle that passes has `failures: []`.

The context gives the folder of your last round under `review`, where there is one. Where a failure has a `reply`,
the implementor holds that the battle is right. Accept it and leave it out, or keep it.

Then check the task again. While the battle has failures, the task waits for the implementor, and asks you again
once the implementor has answered.

## Your report

The count of units, phases and figures you checked, and each failure you wrote.
