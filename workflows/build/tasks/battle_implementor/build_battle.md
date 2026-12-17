# Build your battle

Build the phase pages of the battle the context names under `battle`: the pages it lists under `phase_pages`, in the
folder of the section's pages it gives under `pages`, from the battle's plan, which it gives under `battle_plan`. The
battle's card is written already, with its plan, and the section's maps stand.

Where the section's plan gives the battle phases and `battles/<battle id>.yaml` is missing, report that and stop.

Read these first:

- "Battle cards" and "Battle plans" in `agents/pages.md`, and
  `node_modules/@openbooknetwork/harita/docs/battles.md`.
- `content/punic-wars/.plans/README.md`, what a battle generator can draw, and
  `content/joan-of-arc/.plans/patay-1429.mjs` as your model for the layout: each phase page is a folder
  `<nnn>-<page id>` in the section's folder, after the battle's page, and no group folder.
- The battle's plan, with its ground file `battles/<battle id>-ground.geojson` beside it where it has one.
- `pages.yaml` and `battles.yaml` of the plan, the context's `plan`, and the battle's card,
  `content/<story>/shared/battles/<battle id>/battle.yaml`.
- `content/<story>/.plan/names.yaml`, `content/<story>/.plan/rules.md` and `agents/text.md`.
- `agents/placeholders.md`, what an image's placeholder is and how to check past it.
- The passages of the section's claims: `uv run python -m story.validators.passages <story> <number>` writes them,
  a file a page, as `content/<story>/.plan/passages-<number>-<page id>.md`, with `-2`, `-3` for the parts of a
  long one.

Read no manual whole and no code of the engine or of a script: what a command does is in its first lines.

## Steps

1. **Generator.** Write the battle's generator, `content/<story>/.plans/<battle id>.mjs`, and run it. It writes a
   folder for each phase page, after the battle's page, and nothing else, with a `page.yaml` whose emblem is a
   `battle-plan`. Place each unit where the battle's plan puts it, under the id the plan gives it. Where the plan
   marks a position `reconstruction`, no text speaks of it: `agents/text.md`, Only the story. Where the plan marks a
   width `unknown`, pick one that reads well on the map, and keep it out of every text. Draw the river or the lake of
   the field from the ground file where the plan has one. Where it is missing and the field needs one,
   `uv run python -m story.tools.ground` gives it in one command. Write the generator whole, read it once, and
   change it with as few edits as it takes.
2. **Phase texts.** Write the `text/en.md` of each phase page once, after the generator: a page with no text
   builds and shows a placeholder, so write no stand-in text first. Each text tells what moves in this phase and
   why, with each commander linked to their units' marker. Read the text of the page that holds the
   battle's card first: the first phase opens where it stops, each phase goes forward from the one before and tells
   nothing again, and the last phase tells how the battle ends and the losses the sources give. Where the lead page
   tells part of the fighting, report it as a fault of the texts. `agents/text.md`, A battle with phase pages.
3. **Check and look.** After each run of the generator, run
   `uv run python -m story.validators.units_check <story> <section number>`: it says which blocks stand on each
   other, which markers stand on a block and which block is too small on a phone. Move the blocks apart first. Then
   check the task: it compares the pages with the plan, and once they stand it runs the generator once more and
   says whether a file changed, then the units check, the engine's check, the names check and the linter, each on
   the phase pages. Where it says the battle lacks something, the context lists under `lacks` each thing that is
   missing: fix each in the generator or in a phase text. Then run
   `uv run python -m story.tools.audit_pack <story> <section number> --battle <battle id>` once for its captures,
   at a laptop's and a phone's size and with the mouse over a unit of each side. Read its summary, then the
   captures and the files of the checks that are not ok, together in one turn, and fix what they show wrong. Start
   no server and take no capture by hand.

Write only the battle's generator and its phase pages. A fault of the card or of the plan goes into your report.

## The review

A battle auditor checks your battle against its plan, its sources and the captures. Answer its review as
`agents/making.md` says, and put each failure right in the generator where the generator writes it.

## Your report

One short paragraph: what you built, each position that is a reconstruction, each figure where the plan's sources
differ from the one the card shows, each fault of the card, the plan or the lead page's text, and each problem of
the check that is left.
