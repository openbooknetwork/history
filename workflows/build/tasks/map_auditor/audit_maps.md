# Audit the maps of your section

## Goal

Each border, route and marker the cartographer drew for your section stands where the sources put it, or is a
reconstruction the plan gives a basis for, on every screen a reader may use. The zones themselves were audited before
any section drew on them.

## Reads

The context gives the folder of the pages under `pages` and the folder of the section's plan under `plan`.

- `pages.yaml` and `map.yaml` of the plan: each route with the passage it rests on, and each page's `rests_on`.
- `content/<story>/.plan/map-design.yaml`.
- Each page of the section in folder order, each in a folder `<nnn>-<page id>/`: `page.yaml`, `markers.yaml`, its
  `routes/`, a route two pages show in `content/<story>/shared/routes/`, and each zone it lists, in
  `content/<story>/shared/zones/` or through `shared/zones.yaml`.
- The claims each page's `rests_on` names, in `content/<story>/.plan/research/<number>.yaml`, and the files they
  quote, at what they say of borders, marches and places.
- `content/<story>/.plan/rules.md`.
- These sections of the guides: battle cards and plans, zone families, zones and markers from page to page, flags
  and lakes, shared zones, the basis of a drawing, image placeholders, and how a review is written.

  ```
  awk '/^## /{p=/Battle cards|Battle plans|Zone families|Zones and markers|Flags|Shared zones/} p' agents/pages.md
  awk '/^## /{p=/basis of a drawing/} p' agents/evidence.md
  cat agents/placeholders.md agents/reviews.md agents/build-fixes.md
  ```

## Writes

A round, with the one file the context gives under `files`. Each failure names the `page` it is about, what it
`says`, and the line of the source it goes against:

```yaml
failures:
  - page: jargeau
    says: "The route leaves Selles to the north; Laval has her ride east to Romorantin first."
fixed:
  - page: jargeau
    did: "The marker's note gave 12 June 1430; the source gives 1429."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
after: "b81f30aa"         # this line and the next only where you changed something, as the tool prints them
changes: [geometry]
```

## Tools

- ```
  uv run python -m story.tools.audit_pack <story> <number>
  ```
  Run it once. It runs every scripted check of the section, builds the story into
  `.cache/audit/<story>-<number>/site` and takes one capture of each page at a laptop's size, and prints one summary:
  the engine's check, the plan check, the linter, the names check, the card guard, the zone of each marked place,
  each route's surface and the land left bare. Then read together, in one turn, the captures it lists and the file of
  each check that is not ok. `--phone` adds a capture of each page at a phone's size.
- ```
  uv run python -m story.validators.points <story> <number>
  uv run python -m story.validators.route_surface <story> <number>
  uv run python -m story.validators.plan_check <story> <number>
  ```
  Checks of the pack, to run alone only to look again after a fix. `points` prints which zone holds each marked
  place on each page and how far it is from the zone's edge, the nearest first: write no script of your own for it.
- ```
  uv run python -m story.tools.find_in_sources <story> --out .cache/<your agent name>/find.txt "<words>" \
    "<file>:<first>-<last>"
  ```
  It searches every source file for each term, and prints the lines of each range, `<file>` being a part of a file's
  name that fits one file. Send every passage you need in one call.
- ```
  ./node_modules/.bin/harita zones --like <file>
  ```
  It lists the zones of every story and of the book that cover the same land as the zone file.
- For a marker that waits under another icon, serve the pack's build in the background, capture the page with the
  marker brought forward, and stop the server by its process id:

  ```
  python3 -m http.server <free port> --directory .cache/audit/<story>-<number>/site
  SHOT_POINT=<marker id> uv run python -m story.tools.screenshot http://localhost:<port>/<story>/ \
    .cache/<your agent name>/shots <page id>
  ```
- ```
  uv run python -m story.fingerprint <story> maps <number> --since <fingerprint> --round <write>
  ```
  The line of "Naming your change" in `agents/build-fixes.md`, to run after your last edit. `<fingerprint>` is the one
  the context gave before your first edit, and `<write>` the path under `write`. Where it prints "not checked", put
  right what it lists and run it again. Then copy its `after` and `changes` lines into your file as they are. Where it
  prints "no change", write neither.

## How

1. **Read.** For each page, read the sources' account of who held what, then the page's files.
2. **Test.** Run the pack. What the linter prints is a fault as it stands, such as a label over 30 characters, a note
   over 60 or an eighth icon. It cannot judge land that no source says was taken, which stays yours. Note each place
   that falls on the wrong side of a border, with its distance from it.
3. **Look.** Judge each page against the points below, on the pack's captures. Take another capture only for a fault
   they cannot show.

- **Frames.** A zone whose land a phone shows belongs on the page, though your capture shows only its row in the
  legend: write no failure to take it off.
- **Borders.** A zone says something of its land: a state holds it, a people lives there, a plague has reached it.
  For each zone, list the places the sources put inside it, those they put outside it, and the lands they say
  nothing of. Each of the first lies inside the zone and each of the second outside. An edge through land the sources
  say nothing of is the cartographer's own line: name it in your report as a border the sources leave open.
- **Basis.** A border or a route marked `sourced` follows a line you have read in a source file: open the file of its
  claim and read the passage. One marked `reconstruction` rests on what the plan says, and has no bends or corners
  beyond what that supports. A drawing with no basis in the plan is a fault, however well it sits on the map. No text
  speaks of the drawing.
- **Markers.** Each marker stands where its article's coordinates put it: within a few kilometres on a map of a
  country, and within a few hundred metres on a map of one town. A note tells the event of its own page, as "Zones
  and markers from page to page" says: one that names a source, gives a second account or says how sure the place
  is, is a fault. A marker that pages of different `when` share has no note, and that is no fault.
- **Routes.** Each route passes the places the source names, in the source's order, and stays on land or on water as
  the journey did. A stretch within two kilometres of a port the route calls at passes. The test's land closes
  rivers, fjords and lagoon inlets, so judge those stretches on a capture.
- **Families.** Each state has the family the map design gives it, and a page shows each family in one zone.
- **A battle with phases.** The page that holds its card shows nothing of how the battle ends: a retreat, a flight or
  a zone the battle wins on it is a fault.
- **Flags.** A page whose emblem draws a state's flag over its land has `lakes: false`. No other page has it, save
  those that "Flags and lakes" names.
- **From page to page.** A border that differs between two pages changed in an event the later page tells. The
  section's first page goes on from the last page of the section before it.
- **Shared zones.** A state's lands that `harita zones --like` finds in another story are that shared zone.
- **The page's dates.** Where a page's date line spans months and its zone shows one of them, each place the text
  tells of within the span is inside the zone. A zone a page adds lies inside the page's own map.
- **Captures.** Each page's places are inside its map, no zone lies over the sea, and no two labels cover each other.
  The legend says of each zone what holds on the page's date.
- **Generated files.** Where a script of the story writes the zones or the page files, such as one in
  `content/<story>/.front/`, the script and its data are the drawing. Audit them, and name them as the file that
  changes.

## Limits

- Yours to fix: a marker's note or icon, a route's name, a zone's name, a page's date line, and a marker that stands
  a few kilometres off, which takes the point the plan or the source gives.
- A border or a route's line is drawing: a fault of it is a failure, which the cartographer puts right. So is every
  other fault you do not fix.
- A page lists exactly the zones its plan's `map.yaml` gives it and the zones `content/<story>/.plan/zone-patches.yaml`
  gives it, where that file is written, and the cartographer's check holds it to that list. A zone of
  `zone-patches.yaml` is added by rule, since the map design gives it to the page and its drawing has land in the
  page's frame: it is no fault of the plan. One that shows no land on the page goes into your report.
  Where `content/<story>/.plan/stages.yaml` gives the page a stage of a zone, the page lists the stage in the zone's
  place: the same state, cut by the zones of that page alone. A stage is made by rule and is no fault.
  A zone missing from a page, or one too many, is a fault of the plan: it goes into your report with the page and
  the land it leaves bare, never into the page or the review.
- A fault of a zone itself goes into your report, for the map keeper, not into the review.

## Done

The check of the task passes.

Your report: the count of pages, zones, routes and markers you checked, each failure you wrote, each zone fault for
the map keeper, and each border the sources leave open.
