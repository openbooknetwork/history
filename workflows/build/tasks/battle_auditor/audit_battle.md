# Audit your battle

## Goal

Each unit, movement and figure of the battle the context names under `battle` stands as its plan and its sources
give it, on its phase pages and in their texts, and the phases tell the battle forward, once, to how it ends.

## Reads

The context gives the battle's plan under `battle_plan`, its phase pages under `phase_pages`, the folder of the
section's pages under `pages` and the folder of the section's plan under `plan`.

- The battle's entry in `battles.yaml` of the plan, the battle's plan, and each source file it names, at the account
  of the battle.
- `content/<story>/shared/battles/<battle id>/battle.yaml`, the battle's card.
- The battle's generator, `content/<story>/.plans/<battle id>.mjs`.
- The text of the page that holds the card, then each phase page's `page.yaml` and `text/en.md`, in order.
- `content/<story>/.plan/rules.md`.
- How a generator lays a battle out, and these sections of the guides: only the story, the story moves forward, the
  note of a battle card, image placeholders, and how a review is written.

  ```
  awk '/^## /{p=/Generators|Drawing rules/} p' content/punic-wars/.plans/README.md
  awk '/^## /{p=/Only the story|The story moves forward/} p' agents/text.md
  awk '/^### The note of a battle card/{p=1} /^## /{p=0} p' agents/text.md
  cat agents/placeholders.md agents/reviews.md agents/build-fixes.md
  ```

## Writes

A round, with the one file the context gives under `files`. Each failure names the `page` it is about, where it is
about one, what is wrong, the file and the line or the capture that shows it, and the line of the source it goes
against:

```yaml
failures:
  - page: patay-the-hedges
    says: "Talbot's archers face north; the plan, from Wavrin, has them face the French coming from the south."
fixed:
  - page: patay-the-hedges
    did: "The hover label of Talbot's archers gave 600; the plan, from Wavrin, gives 500."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
after: "b81f30aa"         # this line and the next only where you changed something, as the tool prints them
changes: [fact]
```

## Tools

- ```
  uv run python -m story.tools.audit_pack <story> <number> --battle <battle id>
  ```
  Run it once. It runs the checks on the phase pages, runs the generator again and says whether a file changed,
  builds the story and takes captures of each phase at a laptop's and a phone's size and with the mouse over a unit
  of each side. Read the captures beside the texts.
- ```
  uv run python -m story.tools.find_in_sources <story> --out .cache/<your agent name>/find.txt "<words>" \
    "<file>:<first>-<last>"
  ```
  It searches every source file for each term, and prints the lines of each range, `<file>` being a part of a file's
  name that fits one file. Send every passage you need in one call.
- ```
  node content/<story>/.plans/<battle id>.mjs
  ```
  It writes the phase pages again, after a fix of yours in the generator.
- ```
  uv run python -m story.fingerprint <story> battle <number> <battle id> --since <fingerprint> --round <write>
  ```
  The line of "Naming your change" in `agents/build-fixes.md`, to run after your last edit. `<fingerprint>` is the one
  the context gave before your first edit, and `<write>` the path under `write`. Where it prints "not checked", put
  right what it lists and run it again. Then copy its `after` and `changes` lines into your file as they are. Where it
  prints "no change", write neither.

## How

- **Figures.** The commanders, strengths and casualties of each side and each of its forces match the source, on the
  card and in the phase texts. Where the sources differ, the card and the texts give each account with "or" and name
  no author. A card figure whose plan names an author ends with `*`, and the note of the page that shows the card
  names the author: "The note of a battle card" in `agents/text.md`. A phase text names no author either.
- **Positions.** Each unit stands and moves as the battle's plan says, and each claim the plan cites says what the
  plan takes from it. No text excuses a position as a reconstruction.
- **Unknowns.** A figure or a measure the plan marks `unknown` is on no card and in no text. A unit, a movement or a
  number that is in neither the plan nor a source is a fault.
- **Phases.** The phases follow the order of the source, and each phase's text tells what its plan shows.
- **Told once.** The page that holds the card stops where the fighting starts. Each phase goes forward and tells
  nothing the reader has read, and the last phase tells how the battle ends. A phase that tells again what came
  before is a failure of the battle.
- **Generator.** The pack's run of the generator changes no file, so the pages are the generator's own.
- **Captures.** At a phone's size each unit is apart from its neighbours, each label can be read, the two sides differ
  in colour, and a unit's hover label names its commander and its strength. Where the marker of a place covers a
  block, ask for a closer frame or for the marker to go, never for the place or the unit to move off its ground.

## Limits

- Yours to fix: a word of a phase text, and a figure of one that the sources give otherwise. A name or a note that the
  generator writes is a string in the generator: change the string, run the generator again and see that only that
  text changed.
- Where a unit stands, how it moves and where a marker sits are building: a fault of them is a failure for the battle
  implementor, which says what you found. So is every other fault you do not fix.
- The card is the battle coordinator's: a fault of it goes into your report. So does a page that holds the card and
  tells the fighting, the result or the losses: its text is the section writer's.

## Done

The check of the task passes.

Your report: the count of units, phases and figures you checked, each failure you wrote, and each fault of the card
or of the lead page's text.
