# Write the texts of your section

Where `pages.yaml` or `text.yaml` of the section's plan is missing, report that and stop.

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
  `content/<story>/.plan/passages-<number>-<page id>.md`, with `-2`, `-3` and so on after it for the parts of a
  long page.
- One page of `content/black-death/pages/` with its `text/en.md`, for how a text is laid out. Take the layout from
  it and none of its sentences.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- `agents/placeholders.md`, what an image's placeholder is and how to check past it.

## Steps

1. **Texts.** For each page of `pages.yaml` that has no `phase_of`, in order, write `text/en.md` in the page's
   folder. The battle implementor writes the phase pages.
   - Tell the event of the page's `tells` and `account`: who, where, when, and why it happened.
   - Keep each page to its own moment, as `agents/text.md`, The story moves forward, says. A page that holds the
     card of a battle with phases stops where the fighting starts, as A battle with phase pages there says.
   - Take each date, name and figure from a file you read, and read every file the plan names for the page before
     you write it. Where the plan's files lack a fact the page needs, report the gap and leave the fact out. Do not
     search for it.
   - Where the files tell the event another way than the plan does, write what the files say and report the
     difference. Where the difference changes what the map shows, leave the page unwritten and report it.
   - Keep the source's doubt: "about" and "perhaps" stay with the claim they belong to.
   - Tell the change the map shows, and link each of the page's `markers` where the text first names its place.
   - Keep to "Only the story", "Who says it" and "Notes" in `agents/text.md`.
   - On a page that shows a battle's card, write the card's note, "Figures: ...", from the authors the card's plan
     gives each figure marked `*`: "The note of a battle card" in `agents/text.md`.
   - Close the source file before you write a paragraph, and write it from your notes in your own sentences.
   - Place a placeholder, `@image <name>` on a line of its own, where each image the page's `images` gives the
     text belongs. Leave one out where the text has no place for it, and report that. Invent none.
2. **Read it aloud.** Read each finished text aloud in your head, as a teacher telling it to one listener. Write
   again every sentence that sounds translated, squeezed, or produced by a machine. Leave a sentence alone once it
   is natural and clear.
3. **Check.** Check the task. It runs the engine's check of the section's pages and of the places a text leaves
   unlinked, the names check and the linter, each on your texts. Where it says the texts lack something, the context
   lists under `lacks` each thing that is missing: fix each in a text. Then run
   `uv run python -m story.validators.close_wording <story> <number>`: it lists each sentence that follows a passage
   closely. Read each beside its passage and write again what is the source's sentence with a few words changed. A
   sentence that only shares its names and dates stays. A marker link that does not resolve is a fault of the maps:
   report it, and do not work around it.

Write only the `text/en.md` files of your section's pages, and, where a review asks for it, the `sources` lines
of their `page.yaml` and the card of a battle that has a card alone.

## The review

The fact checker reads your texts against the sources, then the section reviewer reads them as the reader does.
Answer their reviews as `agents/making.md` says, and put each failure right in the
text.

## Your report

One short paragraph: how many texts you wrote, each fact the plan's files lacked, each point where two files differ
with the account you followed, and each text over 300 words with the reason.
