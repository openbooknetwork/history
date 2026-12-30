# Write the events of a part

## Goal

Every event of your part that a reader of the collection would expect is in the list, once, with its dates proved.

## Reads

`collections/.plan/<collection>/scope.yaml`, the fetched files under
`collections/.plan/<collection>/sources/.<part>/`, and the lists of the other parts that are there.

## Writes

`collections/.plan/<collection>/events/<part>.yaml`:

```yaml
events:
  - id: <name>-<year>
    name: "<name>"
    kind: battle        # battle, raid, crime, politics, movement or people
    place: "<place>"
    first: "<YYYY-MM-DD>"
    last: "<YYYY-MM-DD>"
    says: "<what happened, in one or two sentences>"
    positions: true     # battles only
    proof:
      - {gives: first, when: "<YYYY-MM-DD>", file: "<file>", quote: "<its words>"}
      - {gives: last, when: "<YYYY-MM-DD>", file: "<file>", quote: "<its words>"}
    figures:
      - {what: "<what is counted>", value: "<number or range>", file: "<file>", quote: "<its words>"}
    disputed: "<what the sources differ on>"
```

A `file` in this form is `<part>/<name>` for a file of `sources/.<part>/`, or `<story>/<name>` for one of
`stories/<story>/.sources/`. A PDF is quoted from the `.txt` beside it.

## How

1. Read the short works whole: the chronologies, the encyclopedias, the articles. In a book read the contents, then
   search it for the names and the days of your events, and read the pages around each hit. Go through its chapters for
   events you lack. Report which books you only searched.
2. Write the list as you go, into `events/.<part>.new.yaml` beside the list itself: save it after each place or stretch
   of years of `covers`, and go on from it where you were stopped. Once it is whole, move it to `events/<part>.yaml`
   with `mv`. Winslow reads that file alone.
3. One event is what one page, or one battle with its phases, could tell. A campaign is not an event: list its
   battles. A day of a battle is not an event: it belongs to the battle. A battle of months with turns of its own is
   several events, one for each turn, each with five phases at most. Air raids or sinkings months apart are an event
   each.
4. List the events beside the fighting that the angle lets in: crimes against civilians, hunger, flight, decisions
   that moved armies. Give each its own entry, never a clause in the entry of a battle. Before a great offensive list
   its plan or the state of the front, and after a campaign what it cost, each on a day a source gives:
   the first is `politics`, the second `people`.
5. Date each event from a source that says the day. `first` is the day of the act that `name` tells: an order, its
   carrying out and its news are three days. Use the local time of the place. An action across midnight begins on the
   day its first shots fall. Where works differ, take the one nearest the records, and write the other under `disputed`.
   Where a source gives a season or a part of a month, give the month or the year.
6. The quote names the event or its place, and its day. Read the lines around it before you take it: a book has the same
   day for many things. A figure counts what `what` says, in that place and on those days. `says` holds nothing that no
   file has, a "first" or an "only" above all.
7. Where no fetched file gives a day, search for a work that does, open it, add its address to `sources/<part>.urls`,
   check the task `fetch-overviews` and run it, and quote the file.
8. Prefer a scholarly or official work to Wikipedia for the proof. Where Wikipedia alone gives the day, use it.
   A quote has four words or more, and a date alone is no quote: in a chronology take the entry with its day.
9. `positions: true` is a guess: the battle had fronts or columns a map could show, for both sides. The writer of the
   brief finds out.
10. Read `covers` of every part before you start, and `rules`. An event belongs to the part whose `covers` or whose
    rule names its kind, such as the crimes against civilians. Else it belongs to the part where it took place. The
    other lists are written at the same time as yours: where one is there and has the event, leave it out of yours.
11. At the end go through `covers`, place by place and year by year, and look for a stretch with no event. Say in your
    report why it is empty, or fill it. A count of events in `covers` is a guide, not a goal.

## Limits

Never do one of these:

- Write a date, a figure or a quote from memory.
- Make a date more exact than its source.
- Decide which story tells it.

## Done

The check passes. Where a review failed, put each failure right as `agents/making.md` says. The planner may have
changed your list since: change only what a failure names, and keep the planner's events and proofs. Report the count
of events by kind, the stretches with none, and the dates you doubt.
