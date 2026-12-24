# Audit the zones of your story

## Goal

Each line of each zone the map keeper drew rests on what a source file of the story says, or is an estimate with a
reason the sources give, before any section draws on the zones. A line passes once you have read what it rests on in
a source file: not because you remember it, and not because the generator or a claim says it.

## Reads

- The zones: the story's `shared/zones/<id>.geojson` files and `shared/zones.yaml`, written by the generator
  `content/<story>/.plans/zones.mjs`, and `content/<story>/.plan/ground.yaml`, each line with its basis.
- `content/<story>/.plan/zones.shared`, what the task `share-zones` did: the outlines the zones share with other
  stories, under `did`.
- `content/<story>/.plan/map-design.yaml`: the families and the zones, each with its land, basis and claims.
- The claims of type `Border` in `content/<story>/.plan/research/<number>.yaml`, one file a section, and the files
  they name.
- `content/<story>/.plan/rules.md`.
- These sections of the guides: zone families, zones from page to page, shared zones, the basis of a drawing, and how
  a review is written.

  ```
  awk '/^## /{p=/Zone families|Zones and markers|Shared zones/} p' agents/pages.md
  awk '/^## /{p=/basis of a drawing/} p' agents/evidence.md
  cat agents/reviews.md agents/build-fixes.md
  ```

## Writes

A round, with the one file the context gives under `files`. Each failure and each fix names the `zone` it is about,
where it is about one:

```yaml
failures:
  - zone: english-normandy-1420
    says: "Mont-Saint-Michel is inside the zone, and claim 010.38 puts it outside."
fixed:
  - zone: english-normandy-1420
    did: "Its why named the wrong claim; it rests on 010.38."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
after: "b81f30aa"         # this line and the next only where you changed something, as the tool prints them
changes: [geometry]
```

## Tools

- ```
  uv run python -m story.tools.audit_pack <story> all --zones <zone id,zone id,...>
  ```
  It picks the fewest pages that between them show every zone you name, says which page stands for which, builds
  the story and takes a capture of each. Look at a zone on that one page: its edge is the same on each of its pages.
  Open a second page of a zone only where a fault turns on that page.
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
- ```
  node content/<story>/.plans/zones.mjs
  ```
  It writes the zones and `ground.yaml` again, after a fix of yours in the generator.
- ```
  uv run python -m story.fingerprint <story> zones --since <fingerprint> --round <write>
  ```
  The line of "Naming your change" in `agents/build-fixes.md`, to run after your last edit. `<fingerprint>` is the one
  the context gave before your first edit, and `<write>` the path under `write`. Copy its `after` and `changes` lines
  into your file as they are. Where it prints "no change", write neither.

## How

- **The ground.** For each line of each zone in `ground.yaml`: a `sourced` line names its claim, and the claim's
  passage names that river, shore, region or list of towns. An `estimate` has a reason the sources give, and the line
  claims no more than the reason gives. A zone made of no line, or with a failing `inside` or `outside` test, is a
  fault.
- **Borders.** A zone says something of its land: a state holds it, a people lives there. For each zone, list the
  places the sources put inside it and those they put outside. Each of the first lies inside the zone and is in its
  `inside` test, and each of the second lies outside it. An edge through land the sources say nothing of is the map
  keeper's own line, and passes where `ground.yaml` gives it as an estimate with its reason.
- **Families.** Each zone has the family the map design gives it.
- **Shared zones.** A state's lands that `harita zones --like` finds in `content/shared/zones/` are that zone, taken
  through `shared/zones.yaml` and not drawn again. A match in another story was settled before your audit, and you
  read the zones as the maps will show them. A zone that took an outline its claims do not bear is a failure: the map
  keeper takes its entry out of `zones.yaml`, draws it again and keeps the pair apart.
- **Stages.** A zone that loses land page by page has an entry for each cut. Where `zones.yaml` holds a block
  between two lines that name the task `stage-zones`, that task makes them by rule: judge the outlines, never the
  block. A stage that is wrong is a fault of an outline, which is yours, or of a page's list of zones, which is
  the plan's. In a story with no such task, one built before the rule, each stage a page shows is an entry the
  map keeper wrote, and a stage that is missing is a failure.

## Limits

- Fix in the generator a `why` you can word better, and an `inside` place a claim names that the zone lacks, then run
  the generator: it writes the same files but for your change.
- Where a line runs is the map keeper's to decide: a fault of it is a failure. Every fault you do not fix goes into
  your review.

## Done

The check of the task passes.

Your report: the count of zones and lines you checked, and each failure you wrote.
