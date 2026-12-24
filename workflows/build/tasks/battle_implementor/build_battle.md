# Build your battle

## Goal

The battle the context names under `battle` has its phase pages, drawn by its generator from the battle's plan and
told in their texts, forward from the page that holds its card to how the battle ends. The card and its plan are
written already, and the section's maps stand.

## Reads

The context gives the battle's plan under `battle_plan`, its phase pages under `phase_pages`, the folder of the
section's pages under `pages` and the folder of the section's plan under `plan`.

- The battle's plan, and its ground file `battles/<battle id>-ground.geojson` beside it where it has one.
- `pages.yaml` and `battles.yaml` of the plan, and the battle's card,
  `content/<story>/shared/battles/<battle id>/battle.yaml`.
- The text of the page that holds the card, `text/en.md` in its folder. The section writer works beside you: where
  that text is not written yet, read that page's entry in the plan's `text.yaml`, and read the text once it stands.
- `content/<story>/.plan/names.yaml` and `content/<story>/.plan/rules.md`.
- The passages of the battle's claims, from `passages` under "Tools".
- What a battle generator can draw, with a generator as your model for the layout:

  ```
  awk '/^## /{p=/Battle plans/} p' node_modules/@openbooknetwork/harita/docs/battles.md
  awk '/^## /{p=/Generators|Drawing rules/} p' content/punic-wars/.plans/README.md
  cat content/joan-of-arc/.plans/patay-1429.mjs
  ```
  The Punic Wars put each battle's pages in a group folder of their own. You do not: your phase pages go where
  "Writes" says.
- How a text is written in this book, whole, and these sections of `agents/pages.md`: battle cards and plans.

  ```
  cat agents/text.md agents/placeholders.md
  awk '/^## /{p=/Battle cards|Battle plans/} p' agents/pages.md
  ```
- Where the context gives `lacks` or `failures`, `agents/making.md`.

Read no manual whole and no code of the engine or of a script: what a command does is in its first lines.

## Writes

- The battle's generator, `content/<story>/.plans/<battle id>.mjs`.
- What it writes: a folder `<nnn>-<page id>/` for each phase page, in the section's folder after the battle's page and
  in no group folder, with a `page.yaml` whose emblem is a `battle-plan`, and the page's markers and routes.
- The `text/en.md` of each phase page.

## Tools

- ```
  uv run python -m story.validators.passages <story> <number>
  ```
  It writes, a file a page, each claim with its standing and the text around each of its quotes, and prints the
  paths: `content/<story>/.plan/passages-<number>-<page id>.md`, with `-2`, `-3` for the parts of a long one. The
  claims of the battle's phases stand in `passages-<number>-<battle id>.md`.
- ```
  node content/<story>/.plans/<battle id>.mjs
  ```
  It writes the phase pages. Run it after every edit to it.
- ```
  uv run python -m story.tools.ground <west,south,east,north> --name <name> --out <file>
  ```
  It writes the shape of a river or a lake of the field in one command, where the plan has no ground file.
- ```
  uv run python -m story.validators.units_check <story> <number>
  ```
  It says which blocks stand on each other, which markers stand on a block and which block is too small on a phone.
- ```
  uv run python -m story.tools.audit_pack <story> <number> --battle <battle id>
  ```
  Run it once, when the check of the task passes. It runs the checks on the phase pages, builds the story and takes
  captures of each phase at a laptop's and a phone's size and with the mouse over a unit of each side. Read its
  summary, then the captures and the files of the checks that are not ok, together in one turn.

## How

1. **Generator.** Write it whole, read it once, and change it with as few edits as it takes. Place each unit where
   the battle's plan puts it, under the id the plan gives it. Draw the river or the lake of the field from the ground
   file. Where the plan marks a width `unknown`, pick one that reads well on the map, and keep it out of every text.
   Where the plan marks a position `reconstruction`, no text speaks of it.
2. **Phase texts.** Write each text once, after the generator: a page with no text builds and shows a placeholder, so
   write no stand-in text first. Read the text of the page that holds the card first. The first phase opens where it
   stops, each phase tells what moves in it and why, forward from the one before and with nothing told again, and the
   last phase tells how the battle ends and the losses the sources give. Link each commander to their units' marker.
3. **Check and look.** After each run of the generator, run `units_check` and move the blocks apart first. Then check
   the task: it compares the pages with the plan, runs the generator once more to see that no file changes, then the
   units check, the engine's check, the names check and the linter on the phase pages. Then run the pack once, and
   fix what its captures show wrong. A marker that names a place, such as a village or a hill, stays on that place, and
   a unit where the plan puts it: where the two cover each other, frame the phase closer, or leave out a marker that
   no text links to. A village moved a kilometre to clear a block is a wrong map.

## Limits

- Write only the files of "Writes". The card and the plan are the battle coordinator's: a fault of either goes into
  your report. So does a page that holds the card and tells part of the fighting: its text is the section writer's.
- A failure of the battle auditor is put right in the generator, where the generator writes the thing.
- Start no server and take no capture by hand.
- A phase page lists no zone, or zones of the battle's own page alone, each by the id that page's `page.yaml` lists.
  The engine cuts a zone by every zone that shares any page with it, so a zone the battle's page does not show
  would cut the others on every page of the story. The check names each such zone.

## Done

The check of the task passes.

Your report, one short paragraph: what you built, each position that is a reconstruction, each figure where the
plan's sources differ from the one the card shows, each fault of the card, the plan or the lead page's text, and each
problem of the check that is left.
