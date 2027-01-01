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
- How a text goes into YAML, how you answer `lacks` and `failures`, and how you write an ask: `agents/making.md`.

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
    water: false                 # true where the field rests on a river, a lake or a coast: then its ground file stands
    basis: sourced
  sides:                         # each side from one flank to the other
    - name: Macedon
      family: macedon
      units:
        - { id: companions, type: cavalry, commander: Alexander, strength: unknown, claim: "030.41",
            formation: Macedonian army }      # the body whose losses a source would count
        - { id: phalanx, type: infantry, commander: Parmenion, strength: unknown, claim: "030.41",
            formation: Macedonian army }
    - name: Persia
      family: persia
      units:
        - { id: satraps, type: cavalry, commander: Arsites, strength: unknown, formation: Persian army }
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
      - name: Macedon
        family: macedon
        commanders: [Alexander]
        strength: "Arrian: ..."
        strength_claims: ["030.41"]
        casualties: "Arrian: ..."
        casualties_claims: ["030.47"]
        casualties_cover: [Macedonian army]   # the formations whose losses the figure holds whole
      - name: Persia
        family: persia
        commanders: [Arsites]
        strength: "Arrian: ..."
        strength_claims: ["030.42"]
        casualties_missing:                   # each other formation, with the reason
          Persian army: "The files read name the dead leaders and give no count."
    outcome: Macedonian victory
  ```

  A figure of the plan's `card` is written as a figure of `battles.yaml` is, with its `_claims` list: see "Writes" in
  `workflows/plan/tasks/section_coordinator/write_plan.md`. Where states fought side by side, a side of the `card`
  names the army of each under `forces`.
- The `formation` of a unit is the body whose losses a source would count: its division, or the brigade or regiment
  that fought apart from a division of its own; for an army or a fleet with no such bodies, the army or the fleet
  itself. Units of one body share it, letter for letter. Where no source gives the body, write `unknown`. Where both
  armies have a body of one name, the names tell them apart: "southern 1st Division", "northern 1st Division".
- Each `formation` but `unknown` stands on the `card`, under `casualties_cover` or under `casualties_missing`: see
  "Writes" in `write_plan.md` too. A side whose units are all `unknown` names its whole army there.
- No unit id stands twice, and a move's `unit` is a unit of `sides`. A unit or a move that is `sourced` names its
  `claim`, and a move that is a `reconstruction` its `why`. Each `file` of `sources` is a fetched file.
- A `commander` is the `name` of the man's entry in `names.yaml`, and never a form of its `other_forms`. What says
  who he is, such as his corps or his army, follows a comma or stands in brackets.
- A word with a capital in `prelude`, in a phase's `opens` or `decides`, in a move's `does` and in the `tells` of a
  phase page is a word `names.yaml` writes. Where the claims give a name the names lack, the check lists the line
  under `ask.lines`: write an ask to the names, and do not put other words in place of the name. Where the capital
  is your own, change the word.
- An entry in `pages.yaml` for each phase, straight after the battle's page and together, with
  `phase_of: <battle id>` and the seven parts of a page, and no `rests_on`. The plan's `phases` name these pages, one
  for each, in their order: as many as the brief gives the battle, the `phase_pages` of its entry in
  `content/<story>/.plan/brief/<number>.yaml`.
- The card, `content/<story>/shared/battles/<battle id>/battle.yaml`, from the plan's `card`, with the plan's name and
  date and the same `forces` in the same order. Each figure drops its author and ends with `*`: "Badsey: about
  20,000" of the plan is "About 20,000*" on the card. An image the plan gives the card goes in its `images` list by
  its name, as a placeholder. The card stands before the page that shows it is built.
- The card's `lnglat`, `[longitude, latitude]`: the place the battle was fought, by its claims. It lies inside the
  `bbox` of the battle's page in the section's `map.yaml`, which is the section coordinator's file. Where the place
  is right and the box does not hold it, the check lists the line under `ask.lines`: write an ask to the section
  coordinator. A card is never moved to suit a box.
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
2. **Order of battle.** List each side's units from one flank to the other: the type, the commander, the strength
   and the `formation`. A strength no source gives is `unknown`.
3. **Phases.** Split the battle into the count of phases the brief gives it. For each phase say where each unit
   stands as it opens, what moves, and what the phase decides. The first phase opens where the battle's fighting
   starts. Where the battle's `date` or its lead page opens days before that, say what those days hold in `prelude`.
4. **Basis.** Mark each place, movement and measure `sourced` with the id of its claim, or `reconstruction` with what
   you rest it on: the usual order of that army, the ground, or the phase after it. A unit or a movement that nothing
   sourced leads to stays out of the plan.

## Limits

- Where the sources tell fewer phases than the brief gives, write the phases they tell. The check then lists the
  count under `ask.lines`: write an ask, and the overseer rules.
- Where the battle needs more phases than the brief gives, write the brief's count and say so in your report.
- Where no file gives the positions of both sides, write no plan, no phase page and no card, and reconstruct no
  position to have one. The check then lists the missing plan under `ask.lines`: write an ask, and the overseer
  rules. With its ruling `no-phases` the battle keeps a card alone, which the section coordinator writes, and your
  task is done.
- Where more than half of a phase is reconstruction, say so in your report: the overseer decides.
- The page that holds the battle's card, its lead page, tells nothing after the day your first phase page opens: "A
  battle with phase pages" in `agents/text.md`. Where the check lists a date the lead page tells after that day, move
  what it tells to the phase page it belongs to and cut it from the lead page's `tells` in `pages.yaml` and its
  `account` in `text.yaml`. These two fields are the only parts of the section's plan you change. Where the later
  event is no part of your battle, cut nothing and say so in your report: the page list is then wrong, and the
  overseer rules.
- Your phase pages run forward with the pages beside them: none opens before your lead page, and no page after them,
  the first of the next section too, starts before your last. Where the check lists one, move the phase to a day of
  its own fighting that fits. Where no such day fits, write an ask to the
  role the check names.
- Where the check says the battle is dated from days before your first phase page opens, or that the lead page tells
  such days, no phase page holds them. What the claims say of those days decides:
  - They hold fighting of the battle: open your first phase page on the day that fighting starts, and move it there
    from the lead page. Where the brief's count has room, give it a phase page of its own. The count stays the
    brief's.
  - They hold no fighting of the battle, such as a march, a landing, a council, a bombardment before the infantry
    moves, or another fight that is no part of your battle: say what they hold in one sentence in `prelude`, a field
    of your plan after `date`. A siege dated from the landing is such a battle. Where the sources date the battle
    from its first fighting, date it from your first phase as well.
  A new `date` alone never mends a lead page that tells fighting of the battle: the fact checker reads the page. The
  card's date follows the plan's; in a built story say in your report that the card's translations are then stale.
- You do not search for sources: a fact the claims lack goes into your report. Where a file you read gives the losses
  of a formation and no claim holds them, the formation stays under `casualties_missing`, and its reason names the
  file and says that no claim holds the figure.
- Write only the battle's plan file, its ground file, the entries of its phase pages in `pages.yaml`, its card,
  your asks, and of the lead page its `tells` in `pages.yaml` and its `account` in `text.yaml`, where the check
  names them.

## Done

The check of the task passes. A fact checker then reads your plan, and you put each of its failures right.

Your report: the phases in one line each with their share of reconstruction, each figure the sources differ on, each
`unknown`, each fact the claims lack, and each point where the section's plan should change.
