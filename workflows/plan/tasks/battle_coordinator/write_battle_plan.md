# Plan your battle

Plan the battle the context names under `battle`, in the folder of its section's plan the context gives under
`folder`. The battle implementor lays the battle out from your plan, and the battle auditor judges the result
by it. Each unit's place and each movement cites the id of its claim, and the plan carries no quote.

Read these first. `<number>` is the `section` of the context:

- The battle's entry in `battles.yaml` and its page in `pages.yaml`, in the folder of the context.
- `content/<story>/.plan/research/<number>.yaml`, the section's claims, and the passages they quote in the files they
  name: `uv run python -m story.validators.passages <story> <number>` writes them, a file a page, and prints the paths:
  the file of the battle's page holds its claims. Read those passages yourself for where the units stood. You do not
  search for sources: a fact the claims lack goes into your report.
- `content/<story>/.plan/map-design.yaml`, for the families. A side's family is a family or an alias of it.
- `scripts/plan-schemas/battle.schema.json`, "The basis of a drawing" in `agents/evidence.md`, and
  `content/punic-wars/.plans/README.md` for what a generator can draw.
- `content/<story>/.plan/names.yaml`, the story's names, for the commanders and the places.
- The battle plans already in the `battles/` folders of `content/<story>/.plan/`, so the story's battles name
  their sides and unit types the same way.
- `content/<story>/.plan/rules.md`, the standing rules of this story.

## The phase pages

The phase pages are yours. Add one entry to `pages.yaml` for each phase, after the battle's page, with
`phase_of: <battle id>` and the seven parts of a page, and no `rests_on`. The plan's `phases` name these pages,
one for each, in their order, five at most. Where the battle needs more, write five and say so in your report: the
overseer then splits it into several battles. Where no file gives the positions of both sides, write no plan and
say so in your report: the battle then keeps a card alone, which is the overseer's ruling.

## Steps

1. **Ground.** Describe the field: the river, hill, road or coast each line rests on, and which way each side
   faces. Give the width of the front where a source gives it or two sourced places fix it, and write `unknown`
   where none does. Where the field rests on water, a river, a stream or a lake, run
   `uv run python -m story.tools.ground <west,south,east,north>` for a box around the field. It lists each river
   and lake there by its name of today. Run it once more with `--name <name>` and
   `--out content/<story>/.plan/<number>-<section id>/battles/<battle id>-ground.geojson`, and with `--osm` where
   the river is too small for Natural Earth, as a battle's often is. The battle implementor draws the water from
   that file and searches for no shape of its own. Where the command finds nothing, say so under `ground`.
2. **Order of battle.** List each side's units from one flank to the other: the type, the commander, the strength.
   A strength no source gives is `unknown`.
3. **Phases.** Split the battle into the phases the section's plan gives it. For each phase say where each unit
   stands as it opens, what moves, and what the phase decides. Where the sources tell more or fewer phases than
   the plan has pages, say so in the report.
4. **Basis.** Mark each place, movement and measure `sourced` with the id of its claim, or `reconstruction` with
   what you rest it on: the usual order of that army, the ground, or the phase after it. A unit or a movement that
   nothing sourced leads to stays out of the plan. Where more than half of a phase is reconstruction, say so in
   the report: the overseer decides whether the phase keeps its page.
5. **Plan file.** Write `battles/<battle id>.yaml` in the section's plan folder, in the layout below. It alone
   holds the battle's sides, figures and card fields. Where states fought side by side, the side of the `card` names
   the army of each under `forces`, as "Battle cards" in `agents/pages.md` says. Run
   `uv run python -m story.validators.plan_check <story> <number>` and fix each problem it prints.
6. **Card.** Write the battle's card, `content/<story>/shared/battles/<battle id>/battle.yaml`, from the `card` of
   the plan you have just made: the sides with their families, the commanders, strengths and casualties, and the
   outcome, with the same `forces` in the same order. Each figure drops its author and ends with `*`: "Badsey:
   about 20,000" of the plan is "About 20,000*" on the card. The card's format is
   `node_modules/@openbooknetwork/harita/docs/battles.md`. An image the plan gives the card goes in its `images` list
   by its name, as a placeholder. The card stands before the page that shows it is built.
7. **Check.** Check the task, and put right what it lists.

Write only the battle's plan file, its ground file, the entries of its phase pages in `pages.yaml`, and its card.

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

A figure of the plan's `card` names its author, as above, and a figure no source gives is left out. The card you
write from it in step 6 drops the author and ends the figure with `*`, and the section writer names the author in
the note of the page that shows the card: "The note of a battle card" in `agents/text.md`. The card's name and date are
those of the plan. Its families carry the colours of the map design, and each side is coloured by one of its
families.

## The review

A fact-checker reads your plan. Answer its review as `agents/making.md` says.

## Your report

The phases in one line each with their share of reconstruction, each figure the sources differ on, each
`unknown`, each fact the claims lack, and each point where the section's plan should change.
