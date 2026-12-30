# Settle the corrections

## Goal

Every correction has an answer, and both lists are right for all stories that use them. The collection-reader reviews
this task: its failures come to you in the context.

## Reads

`scope.yaml` with the owner's rules, each `corrections.yaml` the context names, the files they quote, `events/*.yaml`
and `stories.yaml`. `uv run python -m story.tools.events_index <collection> [<part>]` prints a line for each event, with
its days and its owner: look there for the event a correction calls missing.

## Writes

In the correction, an `answer: changed` or `answer: stands`, with a `reason`. Where it is `changed`, the event in its
`events/<part>.yaml`, with the new proof, or the entry in `stories.yaml`.

## How

1. Read the quote in its file. Is it about this event? Is the source better than the one the list has?
2. Two corrections of one event from two stories get one answer.
3. A missing event: add it to the part it belongs to, and give it an owner in `stories.yaml`. Where no fetched file
   proves it, search for a source, open it, and add its address to `sources/<part>.urls`: Winslow fetches it, and you
   are asked again.
4. A battle without positions: set `positions: false`, and `as: page` in `stories.yaml`.
5. One event under two ids: keep the id of the story that should own it, take the other out, and let the other story
   mention the one you kept.
6. A battle that needs more than five phases becomes two events, at a turn of the battle.
7. An id never changes, also where the year in it proves wrong: it is a name.
8. After each change, check that every event has one owner and that no story is over its pages. Where a change would
   take a story over them, see first whether a neighbour should own the event. Where only a split of the story helps,
   change nothing: answer `stands`, with the reason "needs a split" and the event at which you would cut, and report it.
   Write a list you change to `events/.<part>.new.yaml`, or `.stories.new.yaml`, and `mv` it over the old one once it
   is whole: half a list, or one fault in it, stops the work on every story.
9. A correction of the kind `wish` is the owner's: carry it out, with `answer: changed`. It has no source, but a date
   or a figure that it asks for still needs one.
10. A change of what a story owns needs the owner's agreement again. Say so in your report, with the story.

## Limits

Never do one of these:

- Edit a draft.
- Change a list without a proof from a fetched file.
- Split or merge a story here: say in your report that `collection` must run again.

## Done

The check passes. Report each change, and the stories it touches.
