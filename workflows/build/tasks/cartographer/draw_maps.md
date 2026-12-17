# Draw the maps of your section

Draw the maps of your section from its plan, in the folder the context gives under `plan`: a folder for each
page in the folder the context gives under `pages`, with its page file, its routes and its markers, on the zones
the map keeper drew.

Where `pages.yaml` or `map.yaml` of the section's plan is missing, report that and stop. Read these in full first:

- `agents/pages.md`, this book's rules for pages, zones and families.
- "The basis of a drawing" in `agents/evidence.md`.
- `map.md`, `zones.md` and "page.yaml" of `content.md` in `node_modules/@openbooknetwork/harita/docs/`, the format
  of the files you write, and the page generator of another section or story, such as
  `content/joan-of-arc/.plans/pages040.mjs`, as a model for your own where you keep one.
- `content/<story>/.plan/map-design.yaml`: the families and the zones of the story.
- `pages.yaml` and `map.yaml` of the plan. Of `text.yaml` you read only each page's `images`, and `battles.yaml`
  only for the battle of each page.
- `content/<story>/.plan/names.yaml`, for each marker's name.
- The story's zones in `content/<story>/shared/zones/` and `shared/zones.yaml`, and the routes of the section
  before yours, so a march continues from where it ended.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- `agents/placeholders.md`, what an image's placeholder is and how to check past it.

## Steps

1. **Pages.** Make the section's folder with its `group.yaml` and its `title`, and for each page of `pages.yaml`
   that is no phase page its folder, `<nnn>-<page id>`, with `page.yaml`: the title, `date`, `when`, `bbox`, the
   ids of its zones, routes and markers, its battle, its tally where the story has one, and its `sources`. A page
   that already has a folder keeps its id. The phase pages are the battle implementor's: leave a gap in the numbers
   after a battle's page for them. The page that holds the card of a battle with phases shows the armies coming to
   the field and nothing of how it ends: a retreat, a flight or a zone the battle wins goes on the page after its
   phases. `agents/pages.md`, Battle plans.
2. **Zones.** List on each page the zones `map.yaml` gives it. The map keeper drew them, and you draw none: a
   zone that is missing, or whose border does not fit your page, goes into your report.
3. **Routes and markers.** Draw each route through the stations `map.yaml` gives it, into the page's `routes/`
   folder, and place each marker by the coordinates of its article, in the page's `markers.yaml`. Keep a sea
   route on water and a land route on land along its whole length, and test it with
   `uv run python -m story.validators.route_surface <story> <section number>`: put right each stretch it lists, or say
   in your report why it stands, such as a stretch within two kilometres of a port the route calls at. Where the page's
   `images` in `text.yaml` gives an image to a marker, write its name as the marker's `image`: it is a placeholder
   until the story's images are placed. The marker ids of `pages.yaml` are frozen: the section's writer links them,
   so write each as planned, in its order, and rename none. A marker that needs another id goes into your report.
   Where the plan gives one id to pages whose `when` differs, write that marker with its label and no note: one
   id has one note, a note would tell one page's event on the other, and the rules check reports it as "a marker
   id of this page's own". Taking the note away clears that fault. The texts tell each page's event there. Do not
   leave the task open over such a marker: no other agent renames a planned marker.
   Each label, note and legend name tells who it means by itself, as `names.yaml` writes the name. Write each
   marker's label in 30 characters at most and its note in 60: the plan's `what` is a description for you, and the
   note is one event in a few words with its date, without a source's name, a second account or a word on how sure
   the place is, as "Zones and markers from page to page" in `agents/pages.md` says.
4. **Check.** Check the task. It compares each page with its plan, and once the pages stand it runs the engine's
   check of the section's pages, the names check and the linter, each on the section's map files. Where it says the
   maps lack something, the context lists under `lacks` each thing that is missing: fix each in a file you wrote, or
   in your generator and run it again. A page with no text yet waits for it, and the check passes: write no text.
   Take no capture and start no server: the map auditor looks at the pages. A problem that names a text or a
   battle another agent has yet to write stays as it is.

Write only the section's page files, routes and markers, and your generator. The battle implementor writes the
battle folders and the phase pages, the writer the texts, and the map keeper the zones.

## The review

A map auditor checks your maps against the sources and the captures. Answer its review as `agents/making.md` says.

## Your report

One short paragraph: the pages you built, each border and route that is a `reconstruction` with what you drew it
from, and each zone that is missing or does not fit a page.
