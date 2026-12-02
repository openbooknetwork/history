# Write the texts of your section

Write the texts of your section: one for each page of its plan that is no phase page. The context gives the plan's
folder under `plan` and the folder of the section's pages under `pages`. The maps stand when you start: the page
files, the markers and the cards.

Read these in full first:

- `agents/text.md`, how a text is written in this book. Its order of what matters is your order.
- "The standing of a claim" in `agents/evidence.md`, for how a text tells an `agreed`, `single`, `disputed` and
  `open` claim.
- `pages.yaml` and `text.yaml` of the plan.
- `content/<story>/.plan/names.yaml`, for the form of each name.
- The `section` part of the `text.yaml` before yours and of the one after, for what the reader was told and what
  comes next.
- For each page, the files its entry of `text.yaml` names, at the headings given, and the passages of its claims:
  `uv run python -m story.validators.passages <story> <number>` writes them, a file a page, as
  `content/<story>/.plan/passages-<number>-<page id>.md`, with
  `-2`, `-3` and so on after it for the parts of a long page.
- One page of `content/black-death/pages/` with its `text/en.md`, for how a text is laid out. Take the layout from
  it and none of its sentences.
- `content/<story>/.plan/rules.md`, the standing rules of this story.

## Steps

1. **Texts.** For each page of `pages.yaml` that has no `phase_of`, in order, write `text/en.md` in the page's
   folder. The battle implementor writes the phase pages.
   - Tell the event of the page's `tells` and `account`: who, where, when, and why it happened.
   - Take each date, name and figure from a file you read, and read every file the plan names for the page before
     you write it. Where the plan's files lack a fact the page needs, report the gap and leave the fact out. Do not
     search for it.
   - Where the files tell the event another way than the plan does, write what the files say and report
     the difference. Where the difference changes what the map shows, leave the page unwritten and report it.
   - Keep the source's doubt: "about", "perhaps" and "according to" stay with the claim they belong to.
   - Tell the change the map shows, and link each of the page's `markers` where the text first names its place.
     Tell only the story: never name the map, a page, a chapter or the book, and write no sentence that excuses a
     border or a route as approximate or a reconstruction. `agents/text.md`, Only the story.
   - Tell what happens in the present tense, and name no witness and no historian: "Joan is about thirteen
     when she first hears a voice she takes to be from God". Where accounts differ, write what is true for each:
     "on 23 February or 6 March". `agents/text.md`, Who says it.
   - Write a note only where the text would confuse a reader without it, of 25 words at most, and two a page at
     most. Most pages have none. `agents/text.md`, Notes.
   - Close the source file before you write a paragraph, and write it from your notes in your own sentences.
   - Place a placeholder, `@image <name>` on a line of its own, where each image the page's `images` gives the
     text belongs. Leave one out where the text has no place for it, and report that. Invent none.
2. **Read it aloud.** Read each finished text aloud in your head, as a teacher telling it to one listener. Write
   again every sentence that sounds translated, squeezed, or produced by a machine. Leave a sentence alone once it
   is natural and clear.
3. **Check.** Check the task. It runs the engine's check of the section's pages and of the places a text leaves
   unlinked, the names check and the linter, each on your texts. Where it says the texts lack something, the context
   lists under `lacks` each thing that is missing: fix each in a text. Then run `uv run python -m
   story.validators.close_wording <story> <number>`:
   it lists each sentence that follows a passage closely. Read each beside its passage and write again what is
   the source's sentence with a few words changed. A sentence that only shares its names and dates stays. A
   marker link that does not resolve is a fault of the maps: report it, and work around none.

Write only the `text/en.md` files of your section's pages, and, where a review asks for it, the `sources` lines
of their `page.yaml` and the card of a battle that has a card alone.

## The review

A reviewer puts a small fault right in your file itself, and lists it under `fixed` in its review: keep that change.

The fact checker reads your texts against the sources, then the section reviewer reads them as the reader does. Where a
last review has failures, the task asks you again: the context gives them under `failures` by reviewer, and your review
file of each reviewer under `reviews`. Put each right in the text, and write nothing into the review file: Winslow sees
the change and asks the reviewers again. A fix for one reviewer asks every reviewer again. Where the text stands as it
is, leave it unchanged for that failure, add `reply` to it in double quotes, and set `actioned: true` in that reviewer's
file: a person then decides. Do this only for failures you leave unchanged. Where the task is blocked because the limit
of reviews is reached, set nothing: a person resolves it.

## Your report

One short paragraph: how many texts you wrote, each fact the plan's files lacked, each point where two files differ
with the account you followed, and each text over 300 words with the reason.
