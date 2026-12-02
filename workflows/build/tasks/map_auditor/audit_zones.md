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
  the line claims no more than the reason gives. A zone made of no line is a fault.
- **Borders.** A zone says something of its land: a state holds it, a people lives there. For each zone, list
  the places the sources put inside it and those they put outside. Each of the first lies inside the zone, in
  its `inside` test, and each of the second outside it. An edge through land the sources say nothing of is the
  map keeper's own line, and passes where `ground.yaml` gives it as an estimate with its reason.
- **Families.** Each zone has the family the map design gives it.
- **Shared zones.** A state's lands that `./node_modules/.bin/harita zones --like <file>` finds in
  `content/shared/zones/` are that zone, taken through `shared/zones.yaml` and not drawn again. A match in another
  story goes into your report.
- **Stages.** Each stage a page shows has its own `zones.yaml` entry, as "Zones and markers from page to page"
  says.

## Who finds it fixes it

A fault you can put right from where you stand, with no research of the producer's, you put right yourself in the
producer's file: a wording, a quote you have read in its file, a date or a figure the source gives, a name in its
form. List each such fix in your round file under `fixed`, with what it was about and what you changed, and the
producer is not asked about it:

```yaml
fixed:
  - zone: english-normandy-1420
    did: "Its why named the wrong claim; it rests on 010.38."
```

A fault you cannot fix so, or one you are not sure of, goes into your review as a failure, and the producer puts
it right.

Fix only in the files of the producer you review. The plan's files, the claims, the names, the map design and the
section's plan, are the plan workflow's: a fault in them goes into your report, never into a fix.

Where a script writes the file, a page generator of `.plans/` or a battle's generator, the fix goes into the script,
and you run it: the file shows the change, and the next run keeps it. A file says it is written by a script in its
first line.

## The review

You change the producer's work only as "Who finds it fixes it" says. Every fault goes into your review, and the map
keeper puts it right. A review is a folder, a round. Make the folder the context gives under `write`, and write in
it the file the context gives under `files`, with the `seen` it gives for that file, also where the zones pass:

```yaml
failures:
  - zone: english-normandy-1420
    says: "Mont-Saint-Michel is inside the zone, and claim 010.38 puts it outside."
actioned: false
seen: 0              # the `seen` the context gives for this file
```

- Each failure has what it `says`, and the `zone` it is about where it is about one.
- Put every text in double quotes, with a `\"` for a double quote inside.
- Zones that pass have `failures: []`.

The context gives the folder of the last round under `review`, where there is one. Where a failure has a
`reply`, the map keeper holds that the zone is right. Accept it and leave it out, or keep it.

A round after the first checks what changed: each failure of the last round, against the producer's fix or reply,
and what the producer added or changed since. What a round passed stands: a new failure in it is only for a fault
the story turns on, such as a wrong date, a wrong side or a figure no source gives. A review that finds new faults
each round never ends.

Then check the task again. While the zones have failures, the task waits for the map keeper, and asks you again
once the map keeper has answered.

## Your report

The count of zones and lines you checked, and each failure you wrote.
