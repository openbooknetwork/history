# Answer the asks on the rough zones

## Goal

Each ask to you has an answer. A section coordinator writes an ask where the check wants a zone on its page and it
finds that the zone's land does not reach the page's frame: your shape is too large there. Its task waits until
you answer. The context lists the asks under `asks`.

## Reads

- What an ask holds, where you write the answer, and what `stands` and `changed` mean:
  `awk '/^## /{p=/Reads|Writes|How/} p' workflows/pre_plan/tasks/overseer/answer_brief_asks.md`
- `content/<story>/.plan/rough-zones.yaml`, the zone's entry in `map-design.yaml`, the asker's `map.yaml` for the
  page's `bbox`, and the claims the ask names.

## How

- The shape is wrong: move the points of the line that is wrong, in `rough-zones.yaml`, and answer `changed`. A
  line you move moves for every zone that has it. Then check `draw-rough-zones`: the file must still stand.
- The land does reach the page: answer `stands`, and say in the reason what of the zone the frame shows. The
  coordinator then lists the zone, or names it under `bare`. You do not answer `outline`: that is the overseer's.

## Limits

Write `rough-zones.yaml` and the `answer` of each ask, and nothing else.

## Done

The check passes once no ask to you waits.
