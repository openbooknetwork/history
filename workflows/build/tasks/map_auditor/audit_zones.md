# Audit the zones of your story

Check the zones the map keeper drew, before any section draws on them. They are the story's
`shared/zones/<id>.geojson` files and `shared/zones.yaml`, written by the generator
`content/<story>/.plans/zones.mjs`, with the basis of each line in `content/<story>/.plan/ground.yaml`.

Hold no fact to be true because you remember it, or because the generator or the claims say it. A line passes
when you have read what it rests on in a source file of the story.

Read these first:

- "Zone families", "Zones and markers from page to page" and "Shared zones" in `agents/pages.md`.
- "The basis of a drawing" in `agents/evidence.md`.
- `content/<story>/.plan/map-design.yaml`: the families and the zones, each with its land, basis and claims.
- The claims of type `Border` in `content/<story>/.plan/research/<number>.yaml`, and the files they name.
- `content/<story>/.plan/rules.md`, the standing rules of this story.

## What you look for

- **The ground.** For each line of each zone in `ground.yaml`: a `sourced` line names its claim, and the claim's
  passage names that river, shore, region or list of towns. An `estimate` has a reason the sources give, and
  the line claims no more than the reason gives. A zone made of no line, or with a failing `inside` or `outside`
  test, is a fault. A `why` you can word better, or an `inside` place a claim names that the zone lacks, you put
  into the generator yourself and run it again: it writes the same files but for your change. Where a line runs
  is the map keeper's to decide.
- **One page a zone.** Look at each zone on one page and not on every page that shows it:
  `uv run python -m story.tools.audit_pack <story> all --zones <zone id,zone id,...>` picks the fewest pages that
  between them show every zone you audit, and says which page stands for which. A zone's edge is the same on each
  of its pages. Open a second page of a zone only where a fault turns on that page.
- **Borders.** A zone says something of its land: a state holds it, a people lives there. For each zone, list
  the places the sources put inside it and those they put outside. Each of the first lies inside the zone, in
  its `inside` test, and each of the second outside it. An edge through land the sources say nothing of is the
  map keeper's own line, and passes where `ground.yaml` gives it as an estimate with its reason.
- **Families.** Each zone has the family the map design gives it.
- **Shared zones.** A state's lands that `./node_modules/.bin/harita zones --like <file>` finds in
  `content/shared/zones/` are that zone, taken through `shared/zones.yaml` and not drawn again. A match in another
  story is settled before your audit by the task `share-zones`, which Winslow runs by itself: you read the zones as
  the maps will show them, with the outlines they share. `.plan/zones.shared` lists what it did. A zone that took
  an outline its claims do not bear is a failure of the zone: the map keeper takes its entry out of `zones.yaml`,
  draws it again and keeps the pair apart.
- **Stages.** Each stage a page shows has its own `zones.yaml` entry, as "Zones and markers from page to page"
  says.

## The review

Fix what you can and write each round as `agents/reviews.md` says, and check each change of yours as
`agents/build-fixes.md` says. Every fault you do not fix goes into your review, and the map keeper puts it right. Each
failure and each fix names the `zone` it is about, where it is about one, and zones that pass have `failures: []`:

```yaml
failures:
  - zone: english-normandy-1420
    says: "Mont-Saint-Michel is inside the zone, and claim 010.38 puts it outside."
fixed:
  - zone: english-normandy-1420
    did: "Its why named the wrong claim; it rests on 010.38."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

Write only your review files and your fixes.

## Your report

The count of zones and lines you checked, and each failure you wrote.
