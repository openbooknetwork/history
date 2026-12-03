# The JavaScript tools still to port

The validators of this folder are ported, and their scripts are retired: card-guard, close-wording,
generated-check, images-place, names-check, passages, plan-check, plan-zones, points, route-surface, rules-lint,
units-check and view. Each was written side by side with its script until the two agreed byte for byte. What the
scripts answered on the tests' made-up cases is kept under `tests/validators/expected/`, and the tests compare the
ports against it, with no node. Two scripts stay as libraries of JavaScript that stays: `view.mjs`, which
`zone-gaps.mjs` imports, and `passages.mjs`, which `brief.mjs` and `research-pack.mjs` of the old pipeline run.
Nothing runs either as a check. `audit-pack.mjs` runs the ports.

These are the other tools of `scripts/` that the build calls, and how each could leave JavaScript. A tool is
ported the same way: side by side with its script until they agree, then its answers kept as test files.

## Can be ported

- `find-in-sources.mjs`: searches a story's source files for many terms at once. Plain text search.
- `fetch-candidates.mjs`: searches Wikimedia Commons and downloads candidate photos. It ports with `requests`.
- `ground.mjs`: the shapes of rivers, lakes and regions in a box, from Natural Earth and, with `--osm`, from
  OpenStreetMap. It needs shapely and the Natural Earth cache, and the network for OSM.
- `contact-sheet.mjs`: draws a story's images as thumbnails in page order. It ports with Pillow.
- `screenshot.mjs`: screenshots pages in headless Chrome. It ports with Playwright for Python, which still needs a
  browser.
- `audit-pack.mjs`: runs one section's checks, the ports, and takes its captures. As Winslow tasks it goes away:
  each check is called by a task's own check, and the captures are the auditor's work. The task instructions of
  the map auditor, the battle implementor and the battle auditor still run it.

## Stays JavaScript

- `harita`: the map engine, which builds and checks the pages. It is the product.
- `zones-lib.mjs`: the library the zone generator, `.plans/zones.mjs`, is written against, with its turf
  geometry. It moves only if the generators move to Python too.
- The page and battle generators of `.plans/*.mjs`, which agents write against it.
- `zone-gaps.mjs`: it reads a `harita` build.

## Goes away with the old pipeline

`brief`, `slice`, `inputs`, `pipeline`, `role-inputs`, `research-pack`, `research-gates`, `transcripts`,
`quotes-check`, `claims-cited` and `sources-index`. The workflows' own tasks and their checks do this work now.

## Now the scripts are gone

The scripts are gone, and so are the JavaScript copies the ports carried: every YAML file is read through
`story/yamlread.py` (PyYAML's safe loader, keys as text, dates as the text the file wrote, a key twice an error),
and `tests/test_yaml_readers.py` keeps it reading every file as harita's js-yaml does. The geometry uses
Python's `math`.
