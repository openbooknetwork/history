# Plan your battle

## Goal

The battle the context names under `battle` has its plan, `battles/<battle id>.yaml` in the folder the context gives
under `folder`: its ground, its order of battle, and each phase's positions and movements, each citing the id of its
claim and no quote. Its phase pages stand in `pages.yaml` and its card is written. The battle implementor lays the
battle out from the plan, and the battle auditor judges the result by it.

## Reads

`<number>` is the `section` of the context.

- The battle's entry in `battles.yaml` and its page in `pages.yaml`, in the folder of the context.
- The passages of the section's claims, which the first tool below writes: the file of the battle's page holds its
  claims, with the text around each quote. Read them for where the units stood. The claims themselves are in
  `content/<story>/.plan/research/<number>.yaml`.
- `content/<story>/.plan/map-design.yaml`, for the families. A side's family is a family or an alias of it.
- `content/<story>/.plan/names.yaml`, for the commanders and the places.
- The battle plans already in the `battles/` folders of `content/<story>/.plan/`, so the story's battles name their
  sides and unit types the same way.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- `scripts/plan-schemas/battle.schema.json`, the schema of the plan.
- The basis of a drawing, the sides of a card, how a card's figures are written, the card's format, and what a
  generator can draw:

  ```
  awk '/^## /{p=/basis of a drawing/} p' agents/evidence.md
  awk '/^## /{p=/Battle cards/} p' agents/pages.md
  awk '/^##/{p=/The note of a battle card/} p' agents/text.md
  awk '/^## Emblems/{exit} 1' node_modules/@openbooknetwork/harita/docs/battles.md
  awk '/^## /{p=/Generators|Drawing rules/} p' content/punic-wars/.plans/README.md
  ```
- `thin-claims` in `content/<story>/.plan/rulings.yaml`, where it stands. Nothing rests on a claim ruled `drop`, and
  what rests on one ruled `doubt` keeps its "about" or "by one account".
- How a text goes into YAML, and how you answer `lacks` and `failures`: `agents/making.md`.

## Writes

- The plan, `battles/<battle id>.yaml` in the section's plan folder. It alone holds the battle's sides, figures and
  card fields:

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

  A figure of the plan's `card` names its author, as above, and a figure no source gives is left out. Where states
  fought side by side, a side of the `card` names the army of each under `forces`.
- An entry in `pages.yaml` for each phase, after the battle's page, with `phase_of: <battle id>` and the seven parts
  of a page, and no `rests_on`. The plan's `phases` name these pages, one for each, in their order, five at most.
- The card, `content/<story>/shared/battles/<battle id>/battle.yaml`, from the plan's `card`, with the plan's name and
  date and the same `forces` in the same order. Each figure drops its author and ends with `*`: "Badsey: about
  20,000" of the plan is "About 20,000*" on the card. An image the plan gives the card goes in its `images` list by
  its name, as a placeholder. The card stands before the page that shows it is built.
- The ground file, where the field rests on water: see the second tool.

## Tools

- ```
  uv run python -m story.validators.passages <story> <number>
  ```
  It writes, a file a page, each claim of the page with the text around each of its quotes, and prints the paths.
  Once your plan stands, a file of the battle holds every claim the plan names.
- ```
  uv run python -m story.tools.ground <west,south,east,north>
  uv run python -m story.tools.ground <west,south,east,north> --name <name> --out <file> [--osm]
  ```
  The first lists each river and lake in a box around the field, by its name of today. The second writes the shapes
  of one to `<file>`, which is `content/<story>/.plan/<number>-<section id>/battles/<battle id>-ground.geojson`.
  Add `--osm` where the river is too small for Natural Earth, as a battle's often is. The battle implementor draws the
  water from that file and searches for no shape of its own. Where it finds nothing, say so under `ground`.
- ```
  uv run python -m story.validators.plan_check <story> <number>
  ```
  It checks the plan files against their schemas and against each other. Fix each problem it prints, then check the
  task and put right what it lists.

## How

1. **Ground.** Describe the field: the river, hill, road or coast each line rests on, and which way each side faces.
   Give the width of the front where a source gives it or two sourced places fix it, and write `unknown` where none
   does.
2. **Order of battle.** List each side's units from one flank to the other: the type, the commander, the strength. A
   strength no source gives is `unknown`.
3. **Phases.** Split the battle into the phases the section's plan gives it. For each phase say where each unit
   stands as it opens, what moves, and what the phase decides.
4. **Basis.** Mark each place, movement and measure `sourced` with the id of its claim, or `reconstruction` with what
   you rest it on: the usual order of that army, the ground, or the phase after it. A unit or a movement that nothing
   sourced leads to stays out of the plan.

## Limits

- Where the battle needs more than five phases, write five and say so in your report: the overseer then splits it
  into several battles.
- Where no file gives the positions of both sides, write no plan and say so in your report: the battle then keeps a
  card alone, which is the overseer's ruling.
- Where more than half of a phase is reconstruction, or the sources tell more or fewer phases than the plan has
  pages, say so in your report: the overseer decides.
- You do not search for sources: a fact the claims lack goes into your report.
- Write only the battle's plan file, its ground file, the entries of its phase pages in `pages.yaml`, and its card.

## Done

The check of the task passes. A fact checker then reads your plan, and you put each of its failures right.

Your report: the phases in one line each with their share of reconstruction, each figure the sources differ on, each
`unknown`, each fact the claims lack, and each point where the section's plan should change.
