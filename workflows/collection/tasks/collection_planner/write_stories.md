# Divide the events among stories

## Goal

Every event has one owner, and each story is a story: a beginning, an end and a size that fits.

## Reads

`scope.yaml` with the owner's rules, every `events/<part>.yaml`, `stories.yaml` where there is one, and the fetched
files where you need a proof. The context lists under `told-already` the events that are battles of a story the book
has: leave each out with that reason, or say in your report why it is told again. "Story size" and "Order" in
`agents/outline.md`: `max_pages` of the scope replaces the count of pages given there.

`uv run python -m story.tools.events_index <collection> [<part>]` prints a line for each event: its id, name, place,
days, kind and owner. Read it first, part by part. Then read in `events/<part>.yaml` what a line does not tell.

## Writes

`collections/.plan/<collection>/stories.yaml`:

```yaml
stories:
  - id: <story>
    title: "<title>"
    years: "<first> – <last>"
    about: "<what it tells, where it begins and ends, what its neighbours tell>"
    owns:
      - {event: <id>, as: phases, phase_pages: 3}
      - {event: <id>, as: page}
      - {event: <id>, as: line}
      - {event: <id>, as: page, pages: 2}
    mentions: [<id>]
left_out:
  - {event: <id>, reason: "<why>"}
```

## How

1. Group the events by front and by time. A story is one movement a map can follow. Where `rules` say about how many
   stories there are, keep near it.
2. Give each event one owner. Where two stories have a claim:
   - a story whose whole subject is that kind of event owns it, before a story that only passes the place;
   - else the story in whose time and place it happened owns it;
   - the other story mentions it. Where its reader would be misled by a line alone, `about` says what it must tell.
     Where two stories each tell a true share of one subject, make it two events, each with its own proof.
3. Choose `as`. `phases` for a battle whose course a map can show in steps, `page` for an event that changes the map
   or the lives of many, `line` for one told on the page of another event.
4. Count the pages, and plan nine tenths of `max_pages` at most: an event that is found later still has to fit. Where a
   story is over that, split it at a turn of the events, not in the middle of a battle. Do not make it fit by
   turning battles into lines. Where a story is under fifteen pages, see whether a neighbour
   should take it.
5. Write `about` so that a writer who sees no other story knows where to stop, on both sides. Name no subject as a
   neighbour's unless it is an event the neighbour owns, and put its id under `mentions`. Each page opens with an event
   of its own, and a battle with phases has one page beside them. So a story needs an event for its first page and one
   for its last, such as the state of a front before an offensive, or what a campaign cost. Add those that are missing,
   as step 10 says.
6. Read each border twice: what happened the day after a story ends, and which story tells it?
7. Put into `left_out` what no story should tell, with a reason the owner can judge.
8. Titles name the main operations or places in plain words, with no operation name a general reader does not know.
9. Where `stories.yaml` is there already, keep each owner and id that still holds. Change what the new events ask for.
10. Where an event is missing, or one has to be split or merged, change `events/<part>.yaml` yourself, with a proof
    from a fetched file. The historian then reads that list again. Where no fetched file proves it, search for a
    source, open it, and add its address to `sources/<part>.urls`: Winslow fetches it, and you are asked again.
    Save `stories.yaml` in the same session, as far as the events stand: the next one goes on from it.
    Write a list you change to `events/.<part>.new.yaml`, or `.stories.new.yaml`, and `mv` it over the old one once it
    is whole: half a list, or one fault in it, stops the work on every story.

## Limits

Never do one of these:

- Write an event without a proof.
- Give one event two owners, under two ids either.
- Undo a rule of `scope.yaml`.

## Done

The check passes. Report the stories with their pages, each split, and each owner that was a close call.
