# Find the images of your section

Find an image for each placeholder of your section. The context lists them under `placeholders`, gives the plan's
folder under `plan`, the folder of the section's pages under `pages`, and the file you write under `list`.

Read these in full first:

- `agents/images.md`, this book's rules for images.
- `README.md`, its Photographs part: the candidate search and the queries file.
- `text.yaml` of the plan, for what each image should show and where it stands: in the text, on a marker or on a
  card.
- Each page's `page.yaml` and `text/en.md`, and the `battle.yaml` of its card, for what an image has to show.
- `content/<story>/.plan/rules.md`, the standing rules of this story.

## Steps

1. **Queries.** Write `.cache/<story>-<section id>-image-queries.yaml` with an entry per page: search terms for
   each image its `images` asks for, the articles of `content/<story>/.wikipedia/` that cover the page, and
   Commons file names you already know.
2. **Candidates.** Run `uv run python -m story.images.fetch_candidates <story> --queries <file> --pages <page ids> --out
   <section id>`. It writes the candidates and their index to `content/<story>/.candidates/<section id>/`, and draws
   them as sheets of numbered thumbnails: read the sheets together, in one turn, and open at full size only a
   candidate you would choose. A placeholder with no fitting candidate gets new terms and one more fetch.
3. **Add.** Add each chosen candidate with `./node_modules/.bin/harita image`. Its caption says what the image
   shows and when it was made, as its Commons page gives it. Its credit names the author, the licence and the
   Commons file.
4. **List.** Write the file of the context's `list`: for each placeholder, the id the command printed, or `none`.
   An image you found that no placeholder asked for is a line for the reviewer, with a name and what it shows:
   ```yaml
   - placeholder: getic-gold
     image: getic-gold-3f9a1c
   - placeholder: danube-oescus
     image: none
   - placeholder: syrmus-coin      # offered: no placeholder asked for it
     image: syrmus-coin-77b0e2
     shows: a coin of the Triballi, for the page the-danube
   ```
5. **Check.** Check the task: it says each placeholder the list lacks and each image folder that lacks its caption,
   credit or file, under `lacks`. Then run `uv run python -m story.images.contact_sheet <story>`. Replace each image
   of yours it
   prints as showing in more than one place. Open every sheet, and swap an image of yours that repeats the kind of
   its neighbour.

You touch no text, no marker and no card: the image ids take the placeholders' places once every section is
reviewed. Write only the image folders, your queries file and your section's list.

## The review

A reviewer puts a small fault right in your file itself, and lists it under `fixed` in its review: keep that change.

A fact checker checks your images. Where its last review has failures, the task asks you again: the context gives them
under `failures` by reviewer, and your review file of each reviewer under `reviews`. Put each right, with another image
or a caption put right, and write nothing into the review file: Winslow sees the change and asks the reviewers again. A
fix for one reviewer asks every reviewer again. Where your work stands as it is, leave your work unchanged for that
failure, add `reply` to it in double quotes, and set `actioned: true` in that reviewer's file: a person then decides. Do
this only for failures you leave unchanged. Where the task is blocked because the limit of reviews is reached, set
nothing: a person resolves it.

## Your report

How many images you added, each placeholder left with `none` with the terms you tried, and each caption whose date
or subject you could not confirm from the Commons page.
