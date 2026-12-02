# Draw the zones of your story

The map architect designed the map: its extent, its families and its zones, in
`content/<story>/.plan/map-design.yaml`. You draw what every section rests on, so that each zone exists once. The
cartographers of the sections then list your zones on their pages and draw none of their own.

Read these in full first:

- `agents/pages.md`, this book's rules for pages, zones, families and generators.
- "The basis of a drawing" in `agents/evidence.md`.
- `node_modules/@openbooknetwork/harita/README.md`: "Zones" and "Shared zones", the format of every file you
  write.
- `content/<story>/.plan/map-design.yaml`: the families and the zones, each with its land, its basis, its claims
  and the sections and pages that show it.
- The claims of type `Border` in `content/<story>/.plan/research/<number>.yaml`, and the passages they quote in
  the files they name.
- `map.yaml` in each `content/<story>/.plan/<number>-<section id>/`: the zones each page lists, and its frame.
- `content/<story>/.plan/names.yaml`, for each zone's name.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- The manual at the top of `scripts/zones-lib.mjs`, and `content/joan-of-arc/.plans/zones.mjs` as a model.

## Steps

1. **Zones.** Draw each zone of the map design with one generator, `content/<story>/.plans/zones.mjs`, written
   with `scripts/zones-lib.mjs`. A shape is made of lines, and each line says what it rests on:
   - `src(claim, ...)` where a claim gives the line: along a river, a lake's shore or a region of today that the
     claim names, or through the towns it lists. Fetch every river, lake, region and range you need first, in
     one call: `node scripts/ground.mjs <west,south,east,north> --name <name>,<name>,... --out-dir
     content/<story>/.plan/ground`. A region of today takes `--kind region`. It reads Natural Earth from disk. A
     name it lacks, a small river or a stream, it says so: run it once more for those names with `--osm`, which
     asks the OpenStreetMap servers and may wait a minute and a half, or draw the line as an estimate. A range
     comes as an area round the mountains and no crest: use its edge, or `est`.
   - `est(why, points)` where no source gives a line. The `why` says what you inferred it from. Give few points
     and no detail the sources lack.

   The library refuses a shape made of bare points, so every coordinate you type is in an `est` with its reason.
   Give each zone the places it must hold and must not, as `inside` and `outside`: the towns and sites its claims
   name. Where two zones meet, make the line once and give it to both. A zone the map design gives as `shared`
   is that zone of `content/shared/zones/`: give it an entry in `shared/zones.yaml` that takes its outline under
   the story's id. Before you draw a state's lands, run `./node_modules/.bin/harita zones --like <file>`: a zone
   of `content/shared/zones/` that covers the same land is taken as it is, through an entry in `zones.yaml`. A
   zone of another story that covers it goes into your report, since moving it into the book is not yours. A
   zone of the design with `same_as` takes the outline of that zone through an entry in `shared/zones.yaml`. A
   zone that stands and that you do not draw is read with `standing(id)`.
2. **Stages.** A zone is cut once for the whole story. Where the pages show a zone cut back in stages, give each
   stage its `zones.yaml` entry, as "Zones and markers from page to page" in `agents/pages.md` says.
3. **Run.** Run your generator, `node content/<story>/.plans/zones.mjs`, then check the task. The check runs the
   generator once more, and a second run must change no file: a generator that reads a zone file it writes
   grows that zone on every run, so read a base outline from `.plans/zones-base/` or draw from the world's own
   shapes.

Where the task says the zones lack something, the context lists under `lacks` each thing that is missing.

Write only the story's zones, their `zones.yaml` entries, their generator and the fetched files of
`.plan/ground/`. `ground.yaml` is the generator's and is never edited by hand.

## The review

A reviewer puts a small fault right in your file itself, and lists it under `fixed` in its review: keep that change.

A map auditor checks your zones against the sources. Where its last review has failures, the task asks you again: the
context gives them under `failures` by reviewer, and your review file of each reviewer under `reviews`. Put each right
in the generator or in `zones.yaml`, and write nothing into the review file: Winslow sees the change and asks the
reviewers again. A fix for one reviewer asks every reviewer again. Where your work stands as it is, leave it unchanged
for that failure, add `reply` to it in double quotes, and set `actioned: true` in that reviewer's file: a person then
decides. Do this only for failures you leave unchanged. Where the task is blocked because the limit of reviews is
reached, set nothing: a person resolves it.

## Your report

The totals of `content/<story>/.plan/ground.yaml`: the lines that are sourced and those that are estimated, in
count and in km. Each zone you left undrawn, each feature no server gave, and each zone a page lists that the
map design lacks. `ground.yaml` holds each estimate with its reason, so list none of them again.
