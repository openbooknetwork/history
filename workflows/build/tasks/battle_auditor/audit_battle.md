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
- `agents/placeholders.md`, what an image's placeholder is and how to check past it.

## What you look for

- **Figures.** The commanders, strengths and casualties of each side and each of its forces match the source, on the
  card and in the phase texts. Where the sources differ, the card and the texts give each account with "or" and name
  no author. A card figure whose plan names an author ends with `*`, and the note of the page that shows the card
  names the author: "The note of a battle card" in `agents/text.md`. A phase text names no author either.
- **Positions.** Each unit stands and moves as the battle's plan says, and each claim the plan cites says what the
  plan takes from it. No text excuses a position as a reconstruction: `agents/text.md`, Only the story.
- **Unknowns.** A figure or a measure the plan marks `unknown` is on no card and in no text. A unit, a movement or
  a number that is in neither the plan nor a source is a fault.
- **Phases.** The phases follow the order of the source, and each phase's text tells what its plan shows.
- **Told once.** Read the text of the page that holds the battle's card, then the phase pages in order. The lead page
  stops where the fighting starts; each phase goes forward and tells nothing the reader has read; the last phase
  tells how the battle ends. A lead page that tells the fighting, the result or the losses is a fault of the
  section's texts, which are the section writer's: it goes into your report. A phase that tells again what came
  before is a failure of the battle. `agents/text.md`, A battle with phase pages.
- **Generator.** Running the generator again leaves `git status` as it was, so the pages are the generator's own.
- **Captures.** Run `uv run python -m story.tools.audit_pack <story> <section number> --battle <battle id>` once,
  and read its captures beside the texts: at a phone's size each unit is apart from its neighbours, each label can
  be read, the two sides differ in colour, and a unit's hover label names its commander and its strength.

## The review

Fix what you can and write each round as `agents/reviews.md` says, and check each change of yours as
`agents/build-fixes.md` says. Each fault you do not fix goes into your review, with the file and the line or the capture
that shows it, what is wrong, and the line of the source it goes against. A fault of the card goes into your report: the
card is the battle coordinator's. Each failure names the `page` it is about, where it is about one. A battle that passes
has `failures: []`:

```yaml
failures:
  - page: patay-the-hedges
    says: "Talbot's archers face north; the plan, from Wavrin, has them face the French coming from the south."
fixed:
  - page: patay-the-hedges
    did: "The hover label of Talbot's archers gave 600; the plan, from Wavrin, gives 500."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

A word of a phase text, or a figure of one that the sources give otherwise, you put right and list under `fixed`.
A name or a note that the generator writes is a string in the generator: change the string, run the generator again
and see that only that text changed. Where a unit stands, how it moves and where a marker sits are building: leave
such a fault to the battle implementor, as a failure that says what you found. Write only your review files and those
fixes.

## Your report

The count of units, phases and figures you checked, each failure you wrote, and each fault of the card or of the
lead page's text.
