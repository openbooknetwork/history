# Draw the maps of your section

## Goal

Each page of your section's plan that is no phase page has its folder, with its page file, its routes and its
markers, drawn as the plan's `map.yaml` gives them, on the zones the map keeper drew.

## Reads

The context gives the folder of the section's plan under `plan`, and the folder for its pages under `pages`.

- `pages.yaml` and `map.yaml` of the plan. Of `text.yaml` only each page's `images`, and of `battles.yaml` only the
  battle of each page.
- `content/<story>/.plan/map-design.yaml`: the families and the zones of the story.
- `content/<story>/.plan/names.yaml`, for each name on the map, and `content/<story>/.plan/rules.md`.
- The story's zones, in `content/<story>/shared/zones/` and `shared/zones.yaml`, and the routes of the section
  before yours, so a march goes on from where it ended.
- `content/<story>/.plan/stages.yaml`, where it is written: each stage of a zone, with the pages that show it.
- `content/<story>/.plan/zone-patches.yaml`, where it is written: the zones `build` adds to a page by rule, under
  the page's id, as `zones`. The map design gives the page each of them, and the plan's list does not hold it.
- The format of the files you write, and a page generator as a model where you keep one:

  ```
  cat node_modules/@openbooknetwork/harita/docs/map.md
  awk '/^## /{p=/page.yaml/} p' node_modules/@openbooknetwork/harita/docs/content.md
  cat content/joan-of-arc/.plans/pages040.mjs
  ```
- These sections of the guides: page ids, battle cards and plans, generators, zone families, zones and markers from
  page to page, flags and lakes, the basis of a drawing, and image placeholders.

  ```
  awk '/^## /{p=/Page ids|Battle|Generators|Zone families|Zones and markers|Flags/} p' agents/pages.md
  awk '/^## /{p=/basis of a drawing/} p' agents/evidence.md
  cat agents/placeholders.md
  ```
- Where the context gives `lacks` or `failures`, `agents/making.md`.

## Writes

In the folder under `pages`:

- `group.yaml`, with the section's `title`.
- A folder `<nnn>-<page id>/` for each page of `pages.yaml` that is no phase page, with its `page.yaml`: the title,
  `date`, `when`, `bbox`, the ids of its zones, routes and markers, its `battle`, its `tally` where the story has
  one, `lakes: false` where its emblem draws a state's flag, and its `sources`.
- The page's `routes/` and its markers in `markers.yaml`. A route that two pages of your section show is one file,
  in `content/<story>/shared/routes/`: a route in two pages' folders is defined twice, and the build stops. A
  generator you take as your model writes each route into its page's folder: write such a route once, there.
- Your page generator, `content/<story>/.plans/pages<number>.mjs`, where you keep one.

## Tools

```
uv run python -m story.validators.route_surface <story> <number>
```

It lists each stretch of the section's routes that leaves its land or its water.

## How

1. **Pages.** A page that already has a folder keeps its id. The phase pages are the battle implementor's: leave a gap
   in the numbers after a battle's page for them.
2. **Zones.** A page's list is made in three steps, in this order, in the page and in your generator:
   1. the zones `map.yaml` gives the page, in its order;
   2. then, where `zone-patches.yaml` is written, each zone it gives the page under `zones` that the list does
      not hold yet;
   3. then, where `stages.yaml` names your page under a stage of a zone of that list, the stage in the zone's
      place: the engine cuts a zone once for the whole story, and the stage is the zone cut by your page's zones
      alone.

   Your generator reads both files where they are written, and runs the same with neither. The check names each
   added zone and each swap. Never write `zone-patches.yaml` or `stages.yaml`: the task `stage-zones` makes both.
   You draw no zone: one that is missing, or whose border does not fit your page, goes into your report.
3. **Routes.** Draw each route through the stations `map.yaml` gives it. Keep a sea route on water and a land route on
   land along its whole length, and test it with `route_surface`: put right each stretch it lists, or say in your
   report why it stands, such as a stretch within two kilometres of a port the route calls at.
4. **Markers.** Place each marker by the coordinates of its article. Your point is held against the zones: take it from
   the article and never move it to the right side of a line. The marker ids of `pages.yaml` are frozen: the
   section's writer links them, so write each as planned, in its order, and rename none. Where the plan gives one id
   to pages whose `when` differs, write that marker with its label and no note: one id has one note, and the texts
   tell each page's event. Where the page's `images` in `text.yaml` gives an image to a marker, write its name as the
   marker's `image`: it is a placeholder until the story's images are placed.
5. **Words on the map.** Each label, note and legend name tells who it means by itself, as `names.yaml` writes the
   name. A label has 30 characters at most, and a note 60. The plan's `what` is a description for you: the note is
   one event in a few words with its date, without a source's name, a second account or a word on how sure the place
   is.
6. **A battle with phases.** The page that holds its card shows the armies coming to the field and nothing of how it
   ends: a retreat, a flight or a zone the battle wins goes on the page after its phases.
7. **Check.** Check the task. It compares each page with its plan, and once the pages stand it runs the engine's check,
   the names check and the linter on the section's map files. A page with no text yet waits for it, and the check
   passes: write no text. A problem that names a text or a battle another agent has yet to write stays as it is.

## Limits

- Write only the files of "Writes". The battle implementor writes the battle folders and the phase pages, the writer
  the texts, and the map keeper the zones.
- A route that needs another id goes into your report, with the two plans that give the id: it is a fault of the
  plan's check, which holds route ids apart, and no cartographer renames a planned route.
- A marker that needs another id goes into your report. Do not leave the task open over a marker the plan gives to
  pages of different `when`: no other agent renames a planned marker.
- Take no capture and start no server: the map auditor looks at the pages.

## Done

The check of the task passes.

Your report, one short paragraph: the pages you built, each border and route that is a `reconstruction` with what you
drew it from, and each zone that is missing or does not fit a page.
