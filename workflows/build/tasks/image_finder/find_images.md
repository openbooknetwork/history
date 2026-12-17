# Find the images of your section

## Goal

Each placeholder of your section has an image from Wikimedia Commons that shows what the plan asks for, with its
caption and credit, or `none` where Commons has nothing that fits, in the list the context gives under `list`.

## Reads

The context lists the placeholders under `placeholders`, and gives the folder of the section's plan under `plan`, the
folder of its pages under `pages`, and the file you write under `list`.

- `text.yaml` of the plan: under `images` of each page, what each image should show, and in `on` the marker or the
  card it is for, where it is not for the text.
- Each page's `page.yaml` and `text/en.md`, and for a page with `battle: <battle id>` its card,
  `content/<story>/shared/battles/<battle id>/battle.yaml`, for what an image has to show.
- `content/<story>/.plan/rules.md`.
- This book's rules for images, and, where the context gives `lacks` or `failures`, how you answer them:

  ```
  cat agents/images.md
  cat agents/making.md
  ```

## Writes

- `.cache/image-finder-<number>/image-queries.yaml`, the queries: under the story's id an entry for each page id, with
  Commons search terms, the articles of `content/<story>/.wikipedia/` that cover the page, and Commons file names you
  already know. Every Commons image an article uses joins the candidates.

  ```yaml
  ww1-west-1917:
    refusals-behind-the-aisne:
      queries: ["French army mutinies 1917", "poilus repos 1917"]
      articles: ["French Army mutinies"]
      files: ["Execution lors de la Première Guerre mondiale.jpg"]
  ```
- An image folder for each image you choose, made by `harita image`.
- The file under `list`: for each placeholder the id `harita image` printed, or `none`. An image you found that no
  placeholder asked for is a line for the fact checker, with a name and, under `shows`, what it shows and its page:

  ```yaml
  - placeholder: getic-gold
    image: getic-gold-3f9a1c
  - placeholder: danube-oescus
    image: none
  - placeholder: syrmus-coin      # offered: no placeholder asked for it
    image: syrmus-coin-77b0e2
    shows: a coin of the Triballi, for the page the-danube
  ```

## Tools

- ```
  uv run python -m story.images.fetch_candidates <story> --queries <file> --pages <page id>,<page id> --out <number>
  ```
  It writes the candidates and their `index.yaml` to `content/<story>/.candidates/<number>/`, where the fact checker
  reads them, and draws them as sheets of numbered thumbnails, whose paths it prints. `index.yaml` gives each
  candidate's Commons page, author, date, licence and description, and its `url`.
- ```
  ./node_modules/.bin/harita image <url> <name> --caption "<text>" --credit "<text>" --source <Commons page> \
    --story <story>
  ```
  It downloads the candidate of that `url` into a new image folder, and prints the id to list.
- ```
  uv run python -m story.images.contact_sheet <story>
  ```
  It draws every image the story shows, in page order, on sheets, `.cache/<story>-images-<n>.png`, and prints each
  image that shows in more than one place.

## How

1. **Queries.** Write the queries file for every page of your section with a placeholder.
2. **Candidates.** Fetch them. Read the sheets together, in one turn, and open at full size only a candidate you would
   choose. A placeholder with no fitting candidate gets new terms and one more fetch.
3. **Add.** Add each chosen candidate. Its caption says what the image shows and when it was made, as its Commons page
   gives it. Its credit names the author, the licence and the Commons file.
4. **List.** Write the list.
5. **Compare.** Run the contact sheet. Replace each image of yours it prints as shown in more than one place. Open
   every sheet, and swap an image of yours that repeats the kind of the image beside it.

## Limits

Write only the image folders, your queries file and your section's list. You touch no text, no marker and no card:
the placeholder stays where it stands, and once every section is reviewed Winslow writes the story's image index from
the sections' lists, which gives each placeholder its image.

## Done

The check of the task passes: each placeholder is in the list, and each image folder has its caption, credit and file.
A fact checker then checks your images.

Your report: how many images you added, each placeholder left with `none` with the terms you tried, and each caption
whose date or subject you could not confirm from the Commons page.
