# Answer the asks on the map design

## Goal

Each ask to you has an answer. A section coordinator writes an ask where its `map.yaml` and the design do not fit, and
it finds the design at fault: a zone that does not stand in the days of a page, a zone or a family the design does
not give its section, a `tally` the story does not count, or an `extent` that does not hold the `bbox` of a page. It
asks too where the check wants a zone on its page, since the zone has land in the page's frame, and the design does
not give the zone to that page, or the zone should not stand on the page's day. Its task waits until you answer. The
context lists the asks under `asks`.

## Reads

- What an ask holds, where you write the answer, and what `stands` and `changed` mean:
  `awk '/^## /{p=/Reads|Writes|How/} p' workflows/pre_plan/tasks/overseer/answer_brief_asks.md`
- `content/<story>/.plan/map-design.yaml`, and the asker's `pages.yaml` and `map.yaml`.

## How

- The design is wrong: change it, a zone's `stands`, `sections` or `pages`, a family's `sections`, the `tally`, or
  the `extent` where the story needs the land the page shows. Then answer `changed`. The task `design-map` checks
  the design again, and `apply-map` writes the new `extent` into `story.yaml`. Where you widen the `extent`, run
  `uv run python -m story.tools.countries <west,south,east,north>` on the new one. Add to `land` and to `countries`
  each name it prints as in the box that a zone has ground in and the lists lack: a wider frame holds more ground.
- The design is right: answer `stands`, and name in the reason the zone the page should show, or the `bbox` that
  lies inside the `extent`. A zone that does not stand in the days of a page is often right for a page that tells
  more days than its `when`: say then that the page takes an `until` in `pages.yaml`.
- A zone the check wants on a page: where the page should show it, give it to the page by `sections` or `pages`,
  and where it does not stand on the page's day, change its `stands`; then answer `changed`. Where the design is
  right, answer `stands`: the coordinator then names the zone under `bare` in its `map.yaml`.

You do not answer `outline`: that ruling is the overseer's.

## Limits

Write the design file and the `answer` of each ask, and nothing else.

## Done

The check passes once no ask to you waits.
