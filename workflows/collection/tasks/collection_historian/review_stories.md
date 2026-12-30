# Review the stories

## Goal

The list of stories tells the subject whole, with sound borders and each event in its right place.

## Reads

`scope.yaml`, `stories.yaml`, the events, and `agents/reviews.md`. The context names under `close` the pairs of events
that two stories own and that may be one subject.
`uv run python -m story.tools.events_index <collection> [<part>]` prints a line for each event, with its owner.

## Writes

A round with one file. Each failure and fix names its `story`, and its `event` where it is about one.

## How

1. Read the stories in order, as a reader would. At each border ask what falls between, in time and in place. For each
   subject an `about` sends elsewhere, find the event and its owner. Has each story an event for its first page and one
   for its last?
2. Read each `left_out`. Is the reason one a historian could defend?
3. Judge each pair of `close`, and look for other events that are one subject: a crime and the battle it
   followed, a hunger and the siege that caused it. Are they with one owner, or does each story have its own
   share, said plainly in both `about` texts?
4. Check that a mention is enough. A story must not pass over in a line what its reader has to know.
5. Check the titles and the years: is each true of what the story owns?
6. Check the balance of the whole: fronts, sides, civilians. Name a story that is too thin or too broad.
7. Hold the list to `rules` in `scope.yaml`. They hold the owner's choices: never fail one of them.
   An event that is in no list is a failure, with the work that tells it. A title's spelling or a year you may put
   right yourself.
8. Make your own edits last, in one go, just before you write the round. Name each change with `after`. The line is
   `uv run python -m story.fingerprint --collection <collection> stories`.

## Limits

Never move an event yourself, or change a story's borders: that is a failure, with your reason, for the planner.

## Done

The check passes. Report each close call you let stand: the owner reads your report beside the plan.
