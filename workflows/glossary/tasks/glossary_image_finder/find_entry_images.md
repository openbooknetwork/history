# Find the images of the entries: this book's own

## Goal

Each placeholder of the story's entries has an image from Wikimedia Commons that the book may publish, added to the
book, or `none` after a search that found nothing. The steps are sozluk's, in the file the context names under
`instructions`. This file says how this book finds and adds an image.

## Reads

- The four files the context names under `instructions`, `rules`, `book_instructions` and `book_rules`.
- How you answer a review: `cat agents/making.md`.

## Writes

- `.cache/<story>-glossary-image-queries.yaml`, your queries: under the story's id, an entry for each page that binds
  a term, with Commons search terms under `queries`, English Wikipedia titles or Wikipedia addresses under
  `articles`, and Commons file names you know under `files`:

  ```yaml
  texas-revolution:
    concepcion:
      queries: ["grapeshot", "canister shot", "grapeshot museum"]
      articles: ["Grapeshot", "Canister shot"]
  ```

- An image folder under `content/shared/images/` for each image you choose.
- The list, the file the context names under `images`, in the form of sozluk's step 4.

## Tools

From the repo root:

- ```
  uv run python -m story.images.fetch_candidates <story> --queries .cache/<story>-glossary-image-queries.yaml \
    --out glossary [--pages <page id>,<page id>]
  ```
  It searches Commons for each page's queries and takes every image of its articles, and writes the candidates with
  their author, date, licence and description to `content/<story>/.candidates/glossary/index.yaml`. It draws them as
  sheets of numbered thumbnails and prints their paths. A page the index holds is skipped: `--pages` fetches those
  pages again, after you change their queries.
- ```
  ./node_modules/.bin/harita image <url> <name> --caption "<text>" --credit "<text>" --source <Commons page>
  ```
  With the `url` and the `page` of a candidate in `index.yaml`, it downloads the image into a folder of the book,
  `content/shared/images/<name>-<six hex digits>/`, and prints the id to list. Give no `--story`: an entry serves
  every story.

## How

1. Write the queries, and fetch.
2. Read all the sheets in one turn, and open at full size only a candidate you would choose. A placeholder with no
   fitting candidate gets new queries and one more fetch.
3. Take an image whose licence in `index.yaml` is public domain, CC0, CC BY or CC BY-SA.
4. The caption says what the image shows and when it was made, as its Commons page gives them, and no more. The
   credit names the author, the licence and the Commons file.

## Limits

You change no entry, no binding and no `@image` line: Winslow places each image once the review passes. A fault you
meet in an entry goes into your report. Here this file comes before sozluk's, which has you fix it.

## Done

The check of the task passes. Your report is the one sozluk's file asks for.
