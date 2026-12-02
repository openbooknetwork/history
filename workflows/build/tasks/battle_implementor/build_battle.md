# Build your battle

Build the phase pages of the battle the context names under `battle`: the pages it lists under `phase_pages`, in the
folder of the section's pages it gives under `pages`, from the battle's plan, which it gives under `battle_plan`. The
battle's card is written already, with its plan, and the section's maps stand.

Read these first:

- "Battle cards" and "Battle plans" in `agents/pages.md`, and "Battles" in
  `node_modules/@openbooknetwork/harita/README.md`.
- `content/punic-wars/.plans/README.md`, what a battle generator can draw, and
  `content/joan-of-arc/.plans/patay-1429.mjs` as your model for the layout: each phase page is a folder
  `<nnn>-<page id>` in the section's folder, after the battle's page, and no group folder.
- The battle's plan, with its ground file `battles/<battle id>-ground.geojson` beside it where it has one.
- `pages.yaml` and `battles.yaml` of the plan, the context's `plan`, and the battle's card,
  `content/<story>/shared/battles/<battle id>/battle.yaml`.
- `content/<story>/.plan/names.yaml`, `content/<story>/.plan/rules.md` and `agents/text.md`.
- The passages of the section's claims: `uv run python -m story.validators.passages <story> <number>` writes them, a
  file a page, with `-2`,
  `-3` for the parts of a long one.

Read no manual whole and no code of the engine or of a script: what a command does is in its first lines.

## Steps

1. **Generator.** Write the battle's generator, `content/<story>/.plans/<battle id>.mjs`, and run it. It writes a
   folder for each phase page, after the battle's page, and nothing else, with a `page.yaml` whose emblem is a
   `battle-plan`. Place each unit where the battle's plan puts it, under the id the plan gives it. Where the plan
   marks a position `reconstruction`, no text speaks of it: `agents/text.md`, Only the story. Where the plan marks a
   width `unknown`, pick one that reads well on the map, and keep it out of every text. Draw the river or the lake of
   the field from the ground file where the plan has one. Where it is missing and the field needs one, `node
   scripts/ground.mjs` gives it in one command. Write the generator whole, read it once, and change it with as few
   edits as it takes.
2. **Phase texts.** Write the `text/en.md` of each phase page once, after the generator. Each tells what moves in
   this phase and why, with each commander linked to their units' marker.
3. **Check and look.** After each run of the generator, run `uv run python -m story.validators.units_check <story>
   <section number>`: it says
   which blocks stand on each other, which markers stand on a block and which block is too small on a phone. Part
   the blocks first. Then check the task: it compares the pages with the plan, and once they stand it runs the
   generator once more and says whether a file changed, then the units check, the engine's check, the names check
   and the linter, each on the phase pages. Where it says the battle lacks something, the context lists under
   `lacks` each thing that is missing. Then run `node scripts/audit-pack.mjs <story> <section number> --battle
   <battle id>` once for its captures, at a laptop's and a phone's size and with the mouse over a unit of each side,
   and fix what they show wrong.

Write only the battle's generator and its phase pages. A fault of the card or of the plan goes into your report.

## The review

A reviewer puts a small fault right in your file itself, and lists it under `fixed` in its review: keep that change.

A battle auditor checks your battle against its plan, its sources and the captures. Where its last review has failures,
the task asks you again: the context gives them under `failures` by reviewer, and your review file of each reviewer
under `reviews`. Put each right, in the generator where the generator writes it, and write nothing into the review file:
Winslow sees the change and asks the reviewers again. A fix for one reviewer asks every reviewer again. Where your work
stands as it is, leave it unchanged for that failure, add `reply` to it in double quotes, and set `actioned: true` in
that reviewer's file: a person then decides. Do this only for failures you leave unchanged. Where the task is blocked
because the limit of reviews is reached, set nothing: a person resolves it.

## Your report

One short paragraph: what you built, each position that is a reconstruction, and each figure where the plan's
sources differ with the one the card shows.
