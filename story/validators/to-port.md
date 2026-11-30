# The JavaScript tools still to port

The validators of this folder are ported. These are the other tools of `scripts/` that the build calls, and how
each could leave JavaScript. A tool is ported the same way: side by side with its script until they agree.

## Can be ported

- `images-place.mjs`: puts each image's id in place of its placeholder. It edits YAML and text files, a script
  task's `run`.
- `generated-check.mjs`: finds placeholders left behind, and reruns the page generators to diff what they write.
  The placeholder half ports. The rerun stays a call to `node`, since the generators are JavaScript.
- `find-in-sources.mjs`: searches a story's source files for many terms at once. Plain text search.
- `fetch-candidates.mjs`: searches Wikimedia Commons and downloads candidate photos. It ports with `requests`.
- `ground.mjs`: the shapes of rivers, lakes and regions in a box, from Natural Earth and, with `--osm`, from
  OpenStreetMap. It needs shapely and the Natural Earth cache, and the network for OSM.
- `contact-sheet.mjs`: draws a story's images as thumbnails in page order. It ports with Pillow.
- `screenshot.mjs`: screenshots pages in headless Chrome. It ports with Playwright for Python, which still needs a
  browser.
- `audit-pack.mjs`: runs one section's checks and takes its captures. As Winslow tasks it goes away: each check
  is called by a task's own check, and the captures are the auditor's work.

## Stays JavaScript

- `harita`: the map engine, which builds and checks the pages. It is the product.
- `zones-lib.mjs`: the library the zone generator, `.plans/zones.mjs`, is written against, with its turf
  geometry. It moves only if the generators move to Python too.
- The page and battle generators of `.plans/*.mjs`, which agents write against it.
- `zone-gaps.mjs`: it reads a `harita` build.

## Goes away with the old pipeline

`brief`, `slice`, `inputs`, `pipeline`, `role-inputs`, `research-pack`, `research-gates`, `transcripts`,
`quotes-check`, `claims-cited` and `sources-index`. The workflows' own tasks and their checks do this work now.

## When the scripts go

The geometry ports carry node's maths library, the fdlibm sine, cosine, arcsine and arctangent of
`js_like.py`, so that their output equals the scripts' byte for byte. Python's `math` is as accurate and rounds
the last digit differently. When the scripts are deleted, the ports switch to `math`, the side-by-side tests are
replaced by tests that compare numbers within a tolerance, and what of `js_like.py`, `plan_js.py` and the
js-yaml loaders exists only to match JavaScript goes too.
