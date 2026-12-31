# Answer the asks on your section's plan

## Goal

Each ask to you has an answer. A battle coordinator writes an ask where the card of its battle lies outside the
`bbox` of the battle's page in your `map.yaml`, and it finds the box at fault and not the place of its card, or
where a page of yours starts before a phase page that stands ahead of it. Its task waits until you answer. The
context lists the asks under `asks`.

## Reads

- What an ask holds, where you write the answer, and what `stands` and `changed` mean:
  `awk '/^## /{p=/Reads|Writes|How/} p' workflows/pre_plan/tasks/overseer/answer_brief_asks.md`
- `map.yaml` of your section's plan, for the page the ask names, and the card,
  `content/<story>/shared/battles/<battle id>/battle.yaml`, for its `lnglat`.
- The claims of the battle's page, for where the battle was fought.

## How

- The box is wrong: the battle was fought at the card's `lnglat`, and the page's `bbox` does not hold it. Change the
  `bbox` of that page in `map.yaml` so that it holds the place, inside the `extent` of the map design. Then answer
  `changed`. The task `write-plan` checks your plan again.
- The box is right: the card stands at a place the sources do not give the battle. Answer `stands`, and give in the
  reason the place the card should have, with its claim.

- A page starts before the phase page ahead of it: give it in `pages.yaml` a `when` on a later day of its own span,
  which a source gives, and keep the true days in its `date`. Then answer `changed`. Where the page has no such
  day, answer `stands`, and name in the reason the latest day the phase may open on.

You do not answer `outline`: that ruling is the overseer's.

## Limits

Write `map.yaml` of your section, the `when` of the page an ask names, and the `answer` of each ask, and nothing
else. A card is never moved for the layout of a page.

## Done

The check passes once no ask to you waits.
