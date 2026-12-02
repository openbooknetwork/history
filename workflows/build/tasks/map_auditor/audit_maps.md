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

## What you look for

- **Frames.** A page is judged on every screen and not on your capture alone: a laptop, a desktop and a phone,
  as `scripts/view.mjs` measures them. A zone whose land a phone shows belongs on the page, though your capture
  shows only its row in the legend. Write no fault to take such a zone off. `node scripts/plan-check.mjs` and
  `node scripts/zone-gaps.mjs` say what each screen shows.
- **Borders.** A zone says something of its land: a state holds it, a people lives there, a plague has reached
  it. For each zone, list the places the sources put inside that, the places they put outside it, and the lands
  they say nothing of. Each of the first lies inside the zone and each of the second outside. An edge through
  land the sources say nothing of is the cartographer's own line: list it under `unresolved`. `node scripts/points.mjs
  <story> <section number>` prints which zone holds each place on each page and how
  far it is from the zone's edge, the nearest first: look at the places near a border, and write no script of
  your own for it.
- **Basis.** A border or a route marked `sourced` follows a line you have read in a source file: open the file
  of its digest claim and read the passage. One marked `reconstruction` rests on what the plan says, and it has
  no bends or corners beyond what that supports. No text speaks of the drawing. A drawing with no basis in the plan is
  a fault, however well it sits on the map.


- **Markers.** Each marker stands where its article's coordinates put it: within a few kilometres on a map of a
  country, and within a few hundred metres on a map of one town. A marker's note tells the event of the page
  that shows it: a page that shows another page's marker with a note about another date is a fault.
  A label over 30 characters or a note over 60 is a fault, and so is a note that names a source, gives a
  second account or says how sure the place is: shorten it to the one event and its date.
- **Routes.** Each route passes the places the source names, in the source's order, and stays on land or on
  water as the journey did. Test the section's routes with `node scripts/route-surface.mjs <story> <section number>`.
  A stretch
  within two kilometres of a port the route calls at passes. The test's land closes rivers, fjords and lagoon
  inlets, so judge those stretches on a capture.
- **Families.** Each state has the family the map design gives it, and a page shows each family in one zone.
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
2. **Test.** Run `node scripts/audit-pack.mjs <story> <section number>`, once. It runs every scripted check of
   the section, builds the story and takes one capture of each page, and prints one summary. Then read, together
   in one turn, the captures it lists and the file of each check that is not ok. Note each place that falls on
   the wrong side with its distance from the border.
3. **Look.** The pack's captures are the section at a laptop's size. Take another capture of a page only for a
   fault those cannot show: `--phone` on the pack for a phone, or `SHOT_POINT=<marker id>` for a marker that
   waits under another.

## Who finds it fixes it

A fault you can put right from where you stand, with no research of the producer's, you put right yourself in the
producer's file: a wording, a quote you have read in its file, a date or a figure the source gives, a name in its
form. List each such fix in your round file under `fixed`, with what it was about and what you changed, and the
producer is not asked about it:

```yaml
fixed:
  - page: jargeau
    did: "The marker's note gave 12 June 1430; the source gives 1429."
```

A fault you cannot fix so, or one you are not sure of, goes into your review as a failure, and the producer puts
it right.

Fix only in the files of the producer you review. The plan's files, the claims, the names, the map design and the
section's plan, are the plan workflow's: a fault in them goes into your report, never into a fix.

Where a script writes the file, a page generator of `.plans/` or a battle's generator, the fix goes into the script,
and you run it: the file shows the change, and the next run keeps it. A file says it is written by a script in its
first line.

## The review

You change the producer's work only as "Who finds it fixes it" says. Every fault goes into your review, and the
cartographer puts it right. A review is a folder, a round. Write in it the file the context gives under `files`, with
the `fingerprint` it gives for that file in double quotes, also where the maps pass:

```yaml
failures:
  - page: jargeau
    says: "The route leaves Selles to the north; Laval has her ride east to Romorantin first."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

- Each failure has what it `says`, the `page` it is about, and the line of the source it goes against.
- Put every text in double quotes, with a `\"` for a double quote inside.
- Maps that pass have `failures: []`.

Write the round in a folder `.review-<n>.tmp` beside the folder the context gives under `write`, with `<n>` the
number in that folder's name. Then move it to the `write` path with one `mv`, so Winslow never reads half a round.

The context gives the folder of the last round under `review`, where there is one. A round after the first checks what
changed: each failure of the last round, against the producer's fix, and what the producer added or changed since. This
includes your own fixes of the last round, since your own change also asks you again. What a round passed stands: a new
failure in it is only for a fault the story turns on, such as a wrong date, a wrong side or a figure no source gives. A
review that finds new faults each round never ends.

Then check the task again.

## Your report

The count of pages, zones, routes and markers you checked, each failure you wrote, each zone fault for the map
keeper, and under `unresolved` each border the sources leave open.
