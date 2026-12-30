# Review the events

## Goal

The lists of all parts together hold the events of the subject, each once.

## Reads

`scope.yaml`, the events, the fetched files, and `agents/reviews.md`. `uv run python -m story.tools.events_index
<collection>` prints every event on a line; open a list for the entries you judge. The context names under
`close` the pairs that may be one event: two in one place with overlapping days, and two of different parts that begin
on one day, or overlap and share an uncommon word. `told-already` names the events that a
story of the book has as a battle. `review-part` has read each proof against its file: do not read them again.

## Writes

A round, with a file for each part. Each failure and fix names its `event`, or `event: none` for one that is missing.

```yaml
failures:
  - event: none
    says: "<the event that is missing, its date, and the work that tells it>"
fixed:
  - event: <id>
    did: "<the old, the new, and the line that shows it>"
actioned: false
fingerprint: "<as the context gives it>"
```

## How

1. Before you see an event, read `scope.yaml`, and find for each part a chronology that its surveyor did not list in
   `sources/<part>.urls`. Then compare: each entry of the chronology is an event, lies inside one, or is outside the
   scope. What is left is missing. Look also for what you would expect and the chronology passes over. This order
   matters: a list you have read hides what it lacks.
2. Look for one event under two ids, in one part or in two. Judge each pair of `close` first. Then look for those code
   cannot see: a place spelled in two ways, two dates for one event, an event inside another. The failure goes to the
   part that should drop it.
3. Two parts that border each other in place or in time: what happened between them, and which list has it?
4. Look at the balance: a side, a front, a people or a kind of event that the lists pass over, and the battles whose
   proofs all come from one side.
5. Make your own edits last, in one go.
6. Name each change of your own with `after`, as `agents/reviews.md` says. The line is `uv run python -m
   story.fingerprint --collection <collection> events <part>`.

## Limits

Never do one of these:

- Ask for an event the angle or the borders shut out.
- Fail an entry for its wording.

## Done

The check passes. Report for each part the chronology of step 1, how many entries it has, and which were missing.
