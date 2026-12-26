# Put right what stops the stages of your story

## Goal

Each zone that loses land page by page has a stage for each cut. Winslow makes the stages by itself, by rule, from
each page's list of zones in the plan and from the outlines: a stage is an entry of `shared/zones.yaml` that takes
the zone's outline and stands on the pages of one cut alone. The same run first writes
`content/<story>/.plan/zone-patches.yaml`: each zone that the map design gives a page, that has land of its drawing
in the page's frame and that the page's plan does not list. You are asked only where the rule could not read an
outline.

## Reads

- The context: under `lacks` each zone the rule could not read, with the reason.
- `story/stages.py`, the comment that opens it, for what a stage is.

## Writes

- Your zone generator, `content/<story>/.plans/zones.mjs`, and what it writes, as `draw_zones.md` says.
- An entry of your own in `content/<story>/shared/zones.yaml`, outside the block of the stages.

## How

1. A zone with no outline is a zone a page's `map.yaml` lists and that has neither a file in `shared/zones/` nor an
   entry in `zones.yaml`: draw it, or give it its entry. Where the map design does not name it, it is a fault of
   the plan and goes into your report.
2. An outline that is no polygon is a fault of your generator: put it right there and run it.
3. A zone whose family `story.yaml` does not hold: where the zone's file or entry names the family wrongly, put
   the name right. Where `story.yaml` lacks the family, it is the plan's to give and goes into your report.
4. Check the task. Winslow then makes the stages.

## Limits

- Never write a stage, and never edit the block of `zones.yaml` between the two lines that name this task, or
  `content/<story>/.plan/stages.yaml`: a run writes both anew.
- Never write, edit or delete `content/<story>/.plan/zone-patches.yaml`: a run makes it anew from the plan, the
  map design and the drawings, and takes it away where no zone is added.

## Done

The check of the task passes.

Your report: each zone you put right, and each zone of a plan that the map design lacks.
