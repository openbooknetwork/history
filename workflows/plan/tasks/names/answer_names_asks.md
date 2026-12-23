# Answer the asks on the names

## Goal

Each ask to you has an answer. A section coordinator writes an ask where a marker or a station of a route names a
place that the names file lacks, or where the `introduces` of its `text.yaml` holds a name with a word that the
names file does not write. Its task waits until you answer. The context lists the asks under `asks`.

## Reads

- What an ask holds, where you write the answer, and what `stands` and `changed` mean:
  `awk '/^## /{p=/Reads|Writes|How/} p' workflows/pre_plan/tasks/overseer/answer_brief_asks.md`
- `content/<story>/.plan/names.yaml`, and the claims of the asker's section,
  `content/<story>/.plan/research/<number>.yaml`.
- The form of an entry: `awk '/^## /{p=/Writes|How/} p' workflows/plan/tasks/names/decide_names.md`

## How

- The sources name the place and the file lacks it: give it an entry under `places`, or give the entry it belongs to
  the form under `also`. Then answer `changed`.
- The file has the place in another form, or no source names it: answer `stands`, and give in the reason the form the
  asker writes.
- The section introduces a name the file does not write, and the claims give the name: give it an entry, or a rule
  under `rules` where it is no person, place or state. Then answer `changed`.
- The file has that name in another form, or no claim gives it: answer `stands`, and give in the reason the form the
  asker writes, or say that the item goes.

You do not answer `outline`: that ruling is the overseer's.

## Limits

Write the names file and the `answer` of each ask, and nothing else.

## Done

The check passes once no ask to you waits.
