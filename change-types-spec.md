# Spec: change types that say what changed

Status: **rejected**, 3 Dec 2026, by its design review and by an A/B replay. Kept as a record; build nothing from it.

- The review: the table let reviewers sleep where their prompts say they must look (the editor on a date, the reader
  on a name, the fact checker on wording). With those filled, `name`, `number` and `claim` wake everyone: `fact` again.
  The `order` rule and the hedge list misfire on real data; `source` and `shown` keys are mostly not in the snapshots;
  Winslow drops a round file that names an undeclared type, so removing `fact` breaks a running build.
- The replay (56 changes with snapshots, 83 of 315 fixes): today's types woke 59 reviewer rounds, these 63; 4 spared,
  8 newly woken, and none of the 8 caught a fault earlier. Up to 6.50 USD spared against up to 13 USD added.

## Problem

`winslow show --reviews --workflow build` shows that `fact` filters nothing: for each of the five producers its row
equals the `untyped` row, so it wakes every reviewer. `story/changes.py` makes it the catch-all: a date, a figure, a
name, a side, a holder, a source, which zones, routes and markers a page shows, and any key not named.

A reading of all 315 fixes recorded in two builds (Genpei, Expedition; `fixes.json` in the job folder) found two more
faults, both in what `wording` lets through:

- **A hedge is typed `wording`.** "may well" to "perhaps", "will hold it off" to "opposes it": no name, number or
  negation changes, so the fact checker (`fact` only) sleeps, though attribution and overstating are its job. Four
  style fixes by the section reviewer made fact faults that the fact checker caught only because other changes woke it.
- **A moved or cut paragraph is typed `wording`.** 20 of 24 "told once" fixes are `wording`, so the editor (`fact`
  only) sleeps, though order and "told once" are its job.

And three reviewers (`audit-zones`, `audit-maps`, `check-images`) declare no types, while the others list theirs.

## The types

Types stay computed by the tool from two snapshots; an agent never chooses one. `fact` goes. Ten types:

| Type | The tool gives it when | Replaces |
|---|---|---|
| `wording` | words change; names, numbers, links, negations and hedges are kept; paragraph order kept | narrower |
| `name` | the capitalised names of a text differ | part of `fact` |
| `number` | its digits differ (a date, a figure) | part of `fact` |
| `claim` | a negation or hedge differs; a field or file added or removed; an unnamed key; any doubt | rest of `fact` |
| `order` | paragraphs are moved, added or removed (compared by their first words) | new; was `wording` |
| `image` | an `@image` line or an image field (id, caption, credit) differs | part of `fact` and `wording` |
| `source` | a `sources`, `basis` or `why` field differs | part of `fact` |
| `shown` | which zones, routes or markers a page shows | part of `fact` |
| `geometry` | as today | |
| `layout` | as today | |

A change records the set of every type it meets. `claim` is the fallback wherever the tool is unsure, and it wakes
every reviewer, as `fact` does today. Hedge words are a named list beside `NEGATIONS` (perhaps, may, might, probably,
reportedly, account, accounts, said, says, claims, according, about, some, most, nearly, almost).

## Who wakes on what

From each reviewer's task prompt and role file (cited in the research report). `●` wakes.

| Reviewer | wording | name | number | claim | order | image | source | shown | geometry | layout |
|---|---|---|---|---|---|---|---|---|---|---|
| check-texts | | ● | ● | ● | | | ● | | | |
| review-texts | ● | ● | ● | ● | ● | ● | | | | |
| edit-story | | ● | | ● | ● | ● | | | | |
| read-story | ● | | | ● | ● | ● | | ● | | |
| audit-story | | ● | ● | ● | ● | ● | ● | ● | ● | |
| audit-battle | | ● | ● | ● | ● | | | ● | ● | ● |
| audit-maps | ● | ● | ● | ● | | | ● | ● | ● | ● |
| audit-zones | | ● | ● | ● | | | ● | | ● | |
| check-images | ● | ● | ● | ● | | ● | | | | |

What changes against today:

- **Closed leaks (more wakes):** a hedge wakes the fact checker (`claim`); a moved or cut paragraph wakes the editor
  (`order`).
- **Spared (fewer wakes):** a corrected date or figure no longer wakes the editor or the reader; a corrected name no
  longer wakes the reader; a `source` change wakes only the fact checker, the story auditor and the zone and map
  auditors; an `image` change no longer wakes the fact checker; an `order` change no longer wakes the fact checker.
- **The three reviewers without types** get their lists above. Each reviews one producer, so the list says what it
  checks and wakes it as before, less the types its producer never declares.

Producers declare (`changes.DECLARED`): write-texts `wording name number claim order image source`; find-images
`wording name number claim image`; draw-maps and build-battle all ten less `image`; draw-zones `name number claim
source geometry`.

## Step 0: replay before building

`story/tools/replay_wakes.py` already replays recorded rounds. Extend it to compute the new types over every pair of
snapshots the two builds hold, and print: per type, the count of changes; per reviewer, rounds woken today against
rounds woken under the table above; and each leak closed, by its fix. **Build the rest only if the replay shows the
table spares rounds without sparing any round that later raised a failure or a fix on the changed page.** Report the
numbers in this spec.

## Build

- `story/changes.py`: the type sets, `_prose` returning a set, the `order`, `image`, `source` and `shown` rules,
  `DECLARED`; `accepts` allows `wording` beside any of `name`, `number`, `claim` (as `fact` allows it today).
- The nine reviewers' `content_types`, from the table.
- Prompts: the list of types in `agents/reviews.md`, said once; no other prompt names a type.
- Old round files name `fact`: `changes.recorded` reads `fact` as the whole declared set, so a running or resumed
  build stays correct.

## Tests

- `tests/test_changes.py`: one row per type from real fixes in `fixes.json` (a hedge, a moved paragraph, a date, a
  name form, an image line, a sources list, a marker shown), each giving its set; a mixed change gives the union; an
  unknown key gives `claim`.
- The declaration: `winslow show --reviews` on build gives no producer whose `claim` row differs from `untyped`, and
  no reviewer with `content_types` null.
- An old round file with `changes: [fact]` is accepted and wakes every reviewer.

## Risks

- A name or number fix can still break how a page reads; the section reviewer and the story auditor wake on both, and
  the reader's final pass comes after them in the pipeline.
- Ten types are more to read than four. The agent never picks one, and `show --reviews` prints the table.

## Done when

Step 0's numbers are in this spec and pass its rule; then the build and tests above, in a clone, merged between
builds. Judged over the next two builds by `rework.py`: fewer woken rounds per fix, and no audit fault beside a
change whose type spared a reviewer.
