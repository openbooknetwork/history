# Audit the maps of your section

Check the maps the cartographer drew for your section: the page folders in the folder the context gives under
`pages`, drawn from the plan in the folder it gives under `plan`. The cartographer drew from the plan's
`map.yaml`. You test each drawing against what the sources say about the land. The zones were audited before
any section drew on them: a fault of a zone itself goes into your report, not into the review.

Read these first:

- "Battle cards", "Zone families", "Zones and markers from page to page", "Shared zones" and "Checking a story" in
  `agents/pages.md`.
- "The basis of a drawing" in `agents/evidence.md`.
- `content/<story>/.plan/map-design.yaml`, and `pages.yaml` and `map.yaml` of the plan.
- Each page of the section in folder order: `page.yaml`, `markers.yaml`, its routes, and each zone it shows.
- For each route, the passage `map.yaml` gives it, and for each page the claims its `rests_on` names in
  `content/<story>/.plan/research/<number>.yaml`, and the files they quote, at what they say of borders, marches
  and places.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- `agents/placeholders.md`, what an image's placeholder is and how to check past it.

## What you look for

- **Frames.** A page is judged on every screen and not on your capture alone: a laptop, a desktop and a phone,
  as `story/validators/view.py` measures them. A zone whose land a phone shows belongs on the page, though your
  capture shows only its row in the legend. Write no failure to take such a zone off.
  `uv run python -m story.validators.plan_check <story>` and `uv run python -m story.tools.zone_gaps <story>` say
  what each screen shows.
- **Borders.** A zone says something of its land: a state holds it, a people lives there, a plague has reached
  it. For each zone, list the places the sources put inside that, the places they put outside it, and the lands
  they say nothing of. Each of the first lies inside the zone and each of the second outside. An edge through
  land the sources say nothing of is the cartographer's own line: name it in your report as a border the sources
  leave open.
  `uv run python -m story.validators.points <story> <section number>` prints which zone holds each place on each
  page and how far it is from the zone's edge, the nearest first: look at the places near a border, and write no
  script of your own for it.
- **Basis.** A border or a route marked `sourced` follows a line you have read in a source file: open the file
  of its digest claim and read the passage. One marked `reconstruction` rests on what the plan says, and it has
  no bends or corners beyond what that supports. No text speaks of the drawing. A drawing with no basis in the
  plan is a fault, however well it sits on the map.
- **Markers.** Each marker stands where its article's coordinates put it: within a few kilometres on a map of a
  country, and within a few hundred metres on a map of one town. A marker's note tells the event of the page
  that shows it: a page that shows another page's marker with a note about another date is a fault. A marker
  that pages of different `when` share has no note, and that is no fault.
  A label over 30 characters or a note over 60 is a fault, and so is a note that names a source, gives a
  second account or says how sure the place is: shorten it to the one event and its date.
- **Routes.** Each route passes the places the source names, in the source's order, and stays on land or on
  water as the journey did. Test the section's routes with
  `uv run python -m story.validators.route_surface <story> <section number>`. A stretch
  within two kilometres of a port the route calls at passes. The test's land closes rivers, fjords and lagoon
  inlets, so judge those stretches on a capture.
- **Families.** Each state has the family the map design gives it, and a page shows each family in one zone.
- **A battle with phases.** The page that holds its card shows nothing of how the battle ends: a retreat, a flight
  or a zone the battle wins on it is a fault. `agents/pages.md`, Battle plans.
- **From page to page.** A border that differs between two pages changed in an event the later page tells. The
  section's first page continues from the last page of the section before it.
- **Shared zones.** A state's lands that `./node_modules/.bin/harita zones --like <file>` finds in another story
  are that shared zone.
- **The page's dates.** Where a page's date line spans months and its zone shows one of them, each place the
  text tells of within the span is inside the zone. A zone a page adds lies inside the page's own map.
- **Captures.** On the capture each page's places are inside its map, no zone lies over the sea, and no two labels
  cover each other. The legend says of each zone what holds on the page's date.
- **Generated files.** Where a script of the story writes the zones or the page files, such as one in
  `content/<story>/.front/`, the script and its data are the drawing. Audit them, and name them as the file that
  changes.

## Steps

1. **Read.** For each page, read the sources' account of who held what, then the page's files.
2. **Test.** Run `uv run python -m story.tools.audit_pack <story> <section number>`, once. It runs every scripted
   check of the section, builds the story and takes one capture of each page, and prints one summary: the check,
   the plan check, the linter, the names check, the card guard, the zone of each marked place, each route's surface
   and the bare land. Then read, together in one turn, the captures it lists and the file of each check that is not ok.
   Run a check by itself only to look again after a fix. What the linter prints is a fault as it stands. It cannot
   judge the careful side, land that no source says was taken, which stays yours. Note each place that falls on
   the wrong side with its distance from the border.
3. **Look.** The pack's captures are the section at a laptop's size. Take another capture of a page only for a
   fault those cannot show: `--phone` on the pack for a phone, or `SHOT_POINT=<marker id>` for a marker that
   waits under another.

## The review

Fix what you can and write each round as `agents/reviews.md` says, and check each change of yours as
`agents/build-fixes.md` says. A marker's note or icon, a route's name, a zone's name, a page's date line and a zone
missing from a page's list are yours to fix, and so is a marker that stands a few kilometres off: put the point the plan
or the source gives. A border or a route's line is drawing, which you cannot do from where you stand. Every fault you do
not fix goes into your review, and the cartographer puts it right. Each failure has what it `says`, the `page` it is
about, and the line of the source it goes against. Maps that pass have `failures: []`:

```yaml
failures:
  - page: jargeau
    says: "The route leaves Selles to the north; Laval has her ride east to Romorantin first."
fixed:
  - page: jargeau
    did: "The marker's note gave 12 June 1430; the source gives 1429."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

Write only your review files and your fixes.

## Your report

The count of pages, zones, routes and markers you checked, each failure you wrote, each zone fault for the map
keeper, and each border the sources leave open.
