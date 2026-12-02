# Draw the maps of your section

Draw the maps of your section from its plan, in the folder the context gives under `plan`: a folder for each
page in the folder the context gives under `pages`, with its page file, its routes and its markers, on the zones
the map keeper drew.

Read these in full first:

- `agents/pages.md`, this book's rules for pages, zones and families.
- "The basis of a drawing" in `agents/evidence.md`.
- The parts of `node_modules/@openbooknetwork/harita/README.md` on a page, zones, routes, markers and a tally,
  the format of the files you write, and the page generator of another section or story, such as
  `content/joan-of-arc/.plans/pages040.mjs`, as a model for your own where you keep one.
- `content/<story>/.plan/map-design.yaml`: the families and the zones of the story.
- `pages.yaml` and `map.yaml` of the plan. Of `text.yaml` you read only each page's `images`, and `battles.yaml`
  only for the battle of each page.
- `content/<story>/.plan/names.yaml`, for each marker's name.
- The story's zones in `content/<story>/shared/zones/` and `shared/zones.yaml`, and the routes of the section
  before yours, so a march continues from where it ended.
- `content/<story>/.plan/rules.md`, the standing rules of this story.

## Steps

1. **Pages.** Make the section's folder with its `group.yaml` and its `title`, and for each page of `pages.yaml`
   that is no phase page its folder, `<nnn>-<page id>`, with `page.yaml`: the title, `date`, `when`, `bbox`, the
   ids of its zones, routes and markers, its battle, its tally where the story has one, and its `sources`. The
   phase pages are the battle implementor's: leave a gap in the numbers after a battle's page for them.
2. **Zones.** List on each page the zones `map.yaml` gives it. The map keeper drew them, and you draw none: a
   zone that is missing, or whose border does not fit your page, goes into your report.
3. **Routes and markers.** Draw each route through the stations `map.yaml` gives it, into the page's `routes/`
   folder, and place each marker by the coordinates of its article, in the page's `markers.yaml`. Keep a sea
   route on water and a land route on land along its whole length, and test it with
   `node scripts/route-surface.mjs <story> <section number>`: put right each stretch it lists, or say in your
   report why it stands, such as a stretch within two kilometres of a port the route calls at. Where the page's
   `images` in `text.yaml` gives an image to a marker, write its name as the marker's `image`: it is a placeholder
   until the story's images are placed. The marker ids of `pages.yaml` are frozen: the section's writer links them,
   so write each as planned, in its order, and rename none. A marker that needs another id goes into your report.
   Each label, note and legend name tells who it means by itself, as `names.yaml` writes the name. Write each
   marker's label in 30 characters at most and its note in 60: the plan's `what` is a description for you, and the
   note is one event in a few words with its date, without a source's name, a second account or a word on how sure
   the place is, as "Zones and markers from page to page" in `agents/pages.md` says.
4. **Check.** Check the task. It compares each page with its plan, and once the pages stand it runs the engine's
   check of the section's pages, the names check and the linter, each on the section's map files. Where it says the
   maps lack something, the context lists under `lacks` each thing that is missing: fix each in a file you wrote, or
   in your generator and run it again. A page with no text yet waits for it, and the check passes: write no text.
   Take no capture and start no server: the map auditor looks at the pages.

Write only the section's page files, routes and markers, and your generator.

## The review

A reviewer puts a small fault right in your file itself, and lists it under `fixed` in its review: keep that change.

A map auditor checks your maps against the sources and the captures. Where its last review has failures, the task asks
you again: the context gives them under `failures` by reviewer, and your review file of each reviewer under `reviews`.
Put each right, and write nothing into the review file: Winslow sees the change and asks the reviewers again. A fix for
one reviewer asks every reviewer again. Where your work stands as it is, leave your work unchanged for that failure, add
`reply` to it in double quotes, and set `actioned: true` in that reviewer's file: a person then decides. Do this only
for failures you leave unchanged. Where the task is blocked because the limit of reviews is reached, set nothing: a
person resolves it.

## Your report

One short paragraph: the pages you built, each border and route that is a `reconstruction` with what you drew it
from, and each zone that is missing or does not fit a page.
