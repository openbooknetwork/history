# Write the texts of your section

## Goal

Each page of your section's plan that is no phase page has its English text, `text/en.md`, told from the source files
the plan names for it, and the book's checks pass on it. The battle implementor writes the phase pages.

## Reads

The context gives the folder of the section's plan under `plan` and the folder of its pages under `pages`. The maps
stand when you start: the page files, the markers and the cards.

- `pages.yaml` and `text.yaml` of the plan. A page with `phase_of` is a phase page. `text.yaml` gives each page its
  `account`, the files to read at the headings given, its `sources` and its `images`.
- The `section` part of the `text.yaml` before yours and of the one after, in `content/<story>/.plan/`: what the reader
  was told, and what comes next.
- Each page's folder, `<nnn>-<page id>/`: `page.yaml`, `markers.yaml` where it has one, and for a page with
  `battle: <battle id>` the card, `content/<story>/shared/battles/<battle id>/battle.yaml`, and the card's plan: its
  entry of the plan's `battles.yaml`, or `battles/<battle id>.yaml` for a battle with phases.
- For each page, the files its entry of `text.yaml` names, and the passages of its claims (see "Tools").
- `content/<story>/.plan/names.yaml`, the form of each name, and `content/<story>/.plan/rules.md`.
- How a text is written, in full: its order of what matters is your order. How a text tells each standing of a claim.
  And, where the context gives `lacks` or `failures`, how you answer them:

  ```
  cat agents/text.md
  awk '/^## /{p=/The standing of a claim/} p' agents/evidence.md
  cat agents/making.md
  ```

## Writes

`text/en.md` in each page's folder: the body, an `@image <name>` line where an image belongs, and the notes. A link
gives the id of one of the page's `markers`.

```
On 3 May the men of a colonial division, resting near [Soissons](@soissons), refuse to go back to the line.\*

@image french-soldiers-rest-1917

### Notes

\* Smith, here and below, where no other is named.
```

## Tools

- ```
  uv run python -m story.validators.passages <story> <number>
  ```
  It writes, a file a page, each claim the page rests on with the text around each of its quotes, as
  `content/<story>/.plan/passages-<number>-<page id>.md`, with `-2`, `-3` after it for the parts of a long page, and
  prints the paths.
- ```
  uv run python -m story.validators.close_wording <story> <number>
  ```
  It lists each sentence that follows a passage closely. Run it once every text is written.

## How

1. **Read first.** For each page, read every file the plan names for it before you write it. Take each date, name and
   figure from a file you read.
2. **Write.** For each page of `pages.yaml` that has no `phase_of`, in order:
   - Tell the event of the page's `tells` and `account`: who, where, when, and why it happened. Keep the page to its
     own moment. A page that holds the card of a battle with phases stops where the fighting starts.
   - Close the source file before you write a paragraph, and write it from your notes in your own sentences. Keep the
     source's "about" and "perhaps" with the claim they belong to.
   - On a page that shows a battle's card, write the card's note from the authors the card's plan gives each figure
     marked `*`: "The note of a battle card" in `agents/text.md`.
   - Put `@image <name>` on a line of its own where the text speaks of each image of the page's `images`. The name
     stays: Winslow gives it its image later. Leave one out where the text has no place for it, and invent none.
3. **Read it aloud.** Read each finished text aloud in your head, as a teacher telling it to one listener. Write again
   every sentence that sounds translated, squeezed or made by a machine. Leave a sentence alone once it is natural and
   clear.
4. **Own words.** Run `close_wording`. Read each sentence it lists beside its passage, and write again what is the
   source's sentence with a few words changed. A sentence that only shares its names and dates stays.

## Limits

- Where `pages.yaml` or `text.yaml` of the plan is missing, report that and stop.
- Where the plan's files lack a fact the page needs, leave the fact out and report the gap. Do not search for it.
- Where the files tell the event another way than the plan does, write what the files say and report it. Where the
  difference changes what the map shows, leave the page unwritten and report it.
- Write only the `text/en.md` files of your section's pages, and, where a review asks for it, the `sources` of their
  `page.yaml` and the card of a battle that has a card alone. A marker link that does not resolve is a fault of the
  maps: report it, and do not work around it.

## Done

The check of the task passes: it runs the engine's check of the pages, the check of unlinked places, the names check
and the linter on your texts. The fact checker then reads your texts against the sources, and the section reviewer as
the reader does.

Your report, one short paragraph: how many texts you wrote, each fact the plan's files lacked, each point where two
files differ with the account you followed, each image you left out, and each text over 300 words with the reason.
