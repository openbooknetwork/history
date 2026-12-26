# Answer the asks on the names

## Goal

Each ask to you has an answer. A section coordinator or a battle coordinator writes an ask where a marker or a
station of a route names a place that the names file lacks, or where its plan writes a word with a capital that the
names file does not write: in the `introduces` of `text.yaml`, in a page's `tells` or `account`, in the section's
`opens` or `hands_on`, in a site or a commander of `battles.yaml`, or in the prose of a battle plan. Its task waits
until you answer. The context lists the asks under `asks`.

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
- The plan writes a name the file does not write, and the claims give the name: give it an entry, or a line under
  `rules` where it is no person, place or state. Write the name whole there, with the words the sources add to
  it: an ask on "House" gets "the House of Representatives". Then answer `changed`.
- The file has that name in another form, no claim gives it, or the word is no name: answer `stands`, and give in
  the reason the form the asker writes, or say that the word takes no capital.
- Answer each ask your context lists before you end, also one your change has already cleared: an ask without an
  answer on a line that is gone becomes a fault of the asker.

You do not answer `outline`: that ruling is the overseer's.

## Limits

Write the names file and the `answer` of each ask, and nothing else.

## Done

The check passes once no ask to you waits.
