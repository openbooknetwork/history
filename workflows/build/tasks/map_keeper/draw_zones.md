# Draw the zones of your story

## Goal

Every zone of the map design stands once, drawn by the story's zone generator or taken from a zone that stands, and
each line of it says what it rests on. The cartographers of the sections then list your zones on their pages and draw
none of their own.

## Reads

- `content/<story>/.plan/map-design.yaml`: the families and the zones, each with its land, its basis, its claims and
  the sections and pages that show it.
- The claims of type `Border` in `content/<story>/.plan/research/<number>.yaml`, one file a section, and the passages
  they quote, in the files they name.
- `map.yaml` in each `content/<story>/.plan/<number>-<section id>/`: the zones each page lists, its
  frame, and the `holder` of each marker, the family that holds the place on the page's day.
- `content/<story>/.plan/names.yaml`, for each zone's name, and `content/<story>/.plan/rules.md`.
- `content/<story>/.plan/rough-zones.yaml`, where it is written: the zone planner's rough borders, each with its
  `basis`. They are notes. Draw each zone anew, as steps 1 to 5 say.
- The format of every file you write, and the library you draw with:

  ```
  cat node_modules/@openbooknetwork/harita/docs/zones.md
  sed -n '1,55p' scripts/zones-lib.mjs
  ```
- A generator as your model, `content/joan-of-arc/.plans/zones.mjs`. Open it with the Read tool: it is too long for
  `cat`, which would show you only its start.
- These sections of the guides: generators, zone families, zones from page to page, shared zones, and the basis of a
  drawing.

  ```
  awk '/^## /{p=/Generators|Zone families|Zones and markers|Shared zones/} p' agents/pages.md
  awk '/^## /{p=/basis of a drawing/} p' agents/evidence.md
  ```
- Where the context gives `failures`, `lacks`, `ask` or `answers`, `agents/making.md`.

## Writes

- `content/<story>/.plans/zones.mjs`, the generator, written with `scripts/zones-lib.mjs`.
- What it writes when it runs: the story's `shared/zones/<id>.geojson` files and `content/<story>/.plan/ground.yaml`,
  the list of every line with its basis. Neither is edited by hand.
- `content/<story>/shared/zones.yaml`, an entry for each zone that takes another zone's outline:
  `<id>: { zone: <outline id>, name: "...", family: ... }`.
- The fetched files of `content/<story>/.plan/ground/`.

## Tools

- ```
  uv run python -m story.tools.ground <west,south,east,north> --name <name>,<name>,... \
    --out-dir content/<story>/.plan/ground
  ```
  It writes the shape of each river, lake, region and range of those names inside the box, a file a name, from
  Natural Earth on disk. Fetch every one you need in one call. A region of today takes `--kind region`. It prints
  each name it lacks, such as a small river: run it once more for those with `--osm`, which asks the OpenStreetMap
  servers and may wait a minute and a half, or draw the line as an estimate. A range comes as an area round the
  mountains, with no crest: use its edge, or `est`.
- ```
  ./node_modules/.bin/harita zones --like <file>
  ```
  It lists the zones of every story and of the book that cover the same land as the zone file.
- ```
  node content/<story>/.plans/zones.mjs
  ```
  It writes the zones and `ground.yaml`, and fails on a zone with no line on its edge, a failing test, or a `clip`
  name the build would refuse.
- ```
  ./node_modules/.bin/harita zones --check --story <story>
  ```
  It reads the zones as the build reads them, in a second, and prints a line for each fault. The task's check runs
  it too.
- ```
  ./node_modules/.bin/harita zones --apart <zone> <zone> --why <text>
  ```
  It keeps two zones that cover the same land apart, in `content/shared/zones/apart.yaml`.

## How

1. **Shared first.** Before you draw a state's lands, run `harita zones --like` on them. A zone of
   `content/shared/zones/` that covers the same land is taken as it is, through an entry in `zones.yaml`. So is a
   zone the map design gives as `shared`, under the story's id, and a zone with `same_as`, which takes that zone's
   outline. A zone of another story that covers the land is settled by the task `share-zones`, which Winslow runs
   by itself. A zone that stands and that you do not draw, the generator reads with `standing(id)`.
2. **Lines.** A shape is made of lines, and each says what it rests on. `src(claim, ...)` is a line a claim gives:
   along a river, a lake's shore or a region of today that the claim names, or through the towns it lists.
   `est(why, points)` is a line no source gives: the `why` says what you inferred it from. Give few points and no
   detail the sources lack. The library refuses a shape of bare points, so every coordinate you type is in an
   `est`. Where two zones meet, make the line once and give it to both.
3. **Countries.** The countries of today come from the library, and their names too: `z.countries()` lists every
   name, `z.country(name)` gives a country's shape, and `z.borders()` and `z.border(a, b)` give the borders two
   countries share. Write no country name from memory. The generator never opens the package `world-atlas`: the
   check of the task refuses it. A zone's `clip` takes names that `z.countries()` lists and that `story.yaml` has
   under `countries`: the library stops on any other name, and says what to write.
4. **Tests.** Give each zone the towns and sites its claims put inside it and outside it, as `inside` and `outside`.
   So are the places the plan gives a holder: each is `inside` a zone of its family on the pages that show both, at the
   site you find for it. Once the maps are drawn the check holds the zones to the drawn points.
5. **Run.** Run the generator, then check the task. The check runs it once more, and that run must change no file.
   A generator that reads a zone file it writes grows that zone on every run: read a base outline from
   `content/<story>/.plans/zones-base/`, or draw from the world's own shapes.

The generator writes no file for a zone with an entry in `zones.yaml`, or for a zone of the book, and the run names
each such zone. Where a review fails the outline such a zone took, take the zone's entry out of `zones.yaml`, run the
generator so the zone is yours again, and keep the pair apart with `harita zones --apart`, with what the review found
as the reason.

## Limits

- Write only the files of "Writes", and an ask into the file the context names.
- A zone the map design gives no basis stays undrawn, and goes into your report.
- A failure of the map auditor is put right in the generator or in `zones.yaml`.
- A line of `lacks` on a marker and its `holder` comes once the maps are drawn. Read the claims and the zone's `land`.
  As a rule the zone is wrong, and you change the generator. Where the marker's point or the plan's `holder` is wrong,
  change nothing and write an ask, as `agents/making.md` says. Never bend a border to take in a wrong point.
- Write no stage of a zone. A zone is cut once for the whole story, so a zone that loses land page by page needs an
  entry for each cut: the task `stage-zones` makes those by rule, in a block of `zones.yaml` between two lines that
  name it. Leave that block as it is. Draw each zone whole, as the map design gives it. This holds for a story
  whose session has the task `stage-zones`. A story built before the rule, which `story/stages.py` lists, has no
  such task: there each stage a page shows is an entry of yours, `<id>: { zone: <outline id>, name: "...",
  family: ... }`, as its plan names it.

## Done

The check of the task passes: every zone stands, a second run of the generator changes no file, the zones
load as the build reads them, and each drawn marker lies in the land of its holder.

Your report: the totals of `ground.yaml`, the lines sourced and estimated, in count and in km; each zone you left
undrawn; each feature no server gave; and each zone a page lists that the map design lacks. `ground.yaml` holds each
estimate with its reason, so list none of them again.
