# Plan your battle

Plan the battle the context names under `battle`, in the folder of its section's plan the context gives under
`folder`. The battle implementor lays the battle out from your plan, and the battle auditor judges the result
by it. Each unit's place and each movement cites the id of its claim, and the plan carries no quote.

Read these first. `<number>` is the `section` of the context:

- The battle's entry in `battles.yaml` and its page in `pages.yaml`, in the folder of the context.
- `content/<story>/.plan/research/<number>.yaml`, the section's claims, and the passages they quote in the files
  they name. You do not search for sources: a fact the claims lack goes into your report.
- `content/<story>/.plan/map-design.yaml`, for the families. A side's family is a family or an alias of it.
- `scripts/plan-schemas/battle.schema.json`, "The basis of a drawing" in `agents/evidence.md`, and
  `content/punic-wars/.plans/README.md` for what a generator can draw.
- The battle plans already in the `battles/` folders of `content/<story>/.plan/`, so the story's battles name
  their sides and unit types the same way.
- `content/<story>/.plan/rules.md`, the standing rules of this story.

## The phase pages

The phase pages are yours. Add one entry to `pages.yaml` for each phase, after the battle's page, with
`phase_of: <battle id>` and the seven parts of a page, and no `rests_on`. The plan's `phases` name these pages,
one for each, in their order. Where no file gives the positions of both sides, write no plan and say so in your
report: the battle then keeps a card alone, which is the overseer's ruling.

## Steps

1. **Ground.** Describe the field: the river, hill, road or coast each line rests on, and which way each side
   faces. Give the width of the front where a source gives it or two sourced places fix it, and write `unknown`
   where none does. Where the field rests on water, a river, a stream or a lake, run `node scripts/ground.mjs
   <west,south,east,north>` for a box around the field, which lists each river and lake there by its names of
   today, then once more with `--name` (and `--osm` where the river is too small for Natural Earth, as a battle's
   often is) and `--out content/<story>/.plan/<number>-<section id>/battles/<battle id>-ground.geojson`. The
   builder draws the water from that file and searches for no shape of its own. Nothing found: say so under
   `ground`.
2. **Order of battle.** List each side's units from one flank to the other: the type, the commander, the strength.
   A strength no source gives is `unknown`.
3. **Phases.** Split the battle into the phases the section's plan gives it. For each phase say where each unit
   stands as it opens, what moves, and what the phase decides. Where the sources tell more or fewer phases than
   the plan has pages, say so in the report.
4. **Basis.** Mark each place, movement and measure `sourced` with the id of its claim, or `reconstruction` with
   what you rest it on: the usual order of that army, the ground, or the phase after it. A unit or a movement that
   nothing sourced leads to stays out of the plan. Where more than half of a phase is reconstruction, say so in
   the report, and it goes up as `unresolved`: the overseer decides whether the phase keeps its page.
5. **Plan file.** Write `battles/<battle id>.yaml` in the section's plan folder, in the layout below. It alone
   holds the battle's sides, figures and card fields.
6. **Card.** Write the battle's card, `content/<story>/shared/battles/<battle id>/battle.yaml`, from the `card` of
   the plan you have just made: the sides with their families, the commanders, strengths and casualties, and the
   outcome. Its format is "Battles" in `node_modules/@openbooknetwork/harita/README.md`. An image the plan gives
   the card goes in its `images` list by its name, as a placeholder. The card stands before the page that shows it
   is built.
7. **Report.** The phases in one line each with their share of reconstruction, each figure the sources differ
   on, each `unknown`, and each point where the section's plan should change.

## The plan's layout

```yaml
id: granicus-334
name: Battle of the Granicus
date: "May 334 BC"
sources:
  - file: .references/arrian-anabasis-1.md
    gives: "the order of battle and the movements"
    claims: ["030.41", "030.42"]
ground:
  field: the river, hill, road or coast each line rests on
  facing: which way each side faces
  front: the width of the front, or unknown
  basis: sourced
sides:                         # each side from one flank to the other
  - name: Macedon
    family: macedon
    units:
      - { id: companions, type: cavalry, commander: Alexander, strength: unknown, claim: "030.41" }
phases:
  - page: granicus-the-crossing
    title: "The crossing"
    opens: where each unit stands as the phase opens
    moves:
      - { unit: companions, does: crosses on the right, basis: sourced, claim: "030.44" }
      - { unit: phalanx, does: follows across the ford, basis: reconstruction, why: the usual order of that army }
    decides: what the phase decides
card:
  site: the east bank of the Granicus
  sides:
    - { name: Macedon, family: macedon, commanders: [Alexander], strength: "Arrian: ...", casualties: "Arrian: ..." }
    - { name: Persia, family: persia, commanders: [Arsites], strength: "Arrian: ..." }
  outcome: Macedonian victory
```

The card's name and date are those of the plan. Its families carry the colours of the map design, and each side
is coloured by one of its families.

Where the task says the plan lacks something, the context lists under `lacks` each thing that is missing.

## The review

A reviewer puts a small fault right in your file itself, and lists it under `fixed` in its review: keep that change.

A fact-checker reads your plan. Where its last review has failures, the task asks you again: the context gives them
under `failures` by reviewer, and your review file of each reviewer under `reviews`. Put each right, and write nothing
into the review file: Winslow sees the change and asks the reviewers again. A fix for one reviewer asks every reviewer
again. Where your work stands as it is, leave it unchanged for that failure, add `reply` to it in double quotes, and set
`actioned: true` in that reviewer's file: a person then decides. Do this only for failures you leave unchanged. Where
the task is blocked because the limit of reviews is reached, set nothing: a person resolves it.