# Find the images of the people: this book's own

## Goal

Each placeholder of the story's new people has an image the book may publish, added to the book, or `none` after
a search of several kinds that found nothing. The steps are sozluk's, in the file the context names under
`instructions`. This file says how this book finds and adds an image.

## Reads

- The four files the context names under `instructions`, `rules`, `book_instructions` and `book_rules`.
- How you answer a review: `cat agents/making.md`.
- The `image.yaml` of each image the story shows: a portrait of the person may be among them.

## Writes

- `.cache/people-image-finder/queries.yaml`, your queries: under the story's id, an entry for each page that
  binds a person, with Commons search terms under `queries`, English Wikipedia titles or Wikipedia addresses
  under `articles`, and Commons file names you know under `files`.
- An image folder under `content/shared/images/` for each image you choose.
- The list, the file the context names under `images`, in the form sozluk's file gives.

## Tools

From the repo root:

- ```
  grep -H -E '^(caption|source)' content/<story>/shared/images/*/image.yaml content/shared/images/*/image.yaml
  ```
  It prints the caption and the source of each image the story's own folder and the book hold.
- ```
  uv run python -m story.images.fetch_candidates <story> --queries .cache/people-image-finder/queries.yaml \
    --out people [--pages <page id>,<page id>]
  ```
  It searches Commons for each page's queries and takes every image of its articles, and writes the candidates
  with their author, date, licence and description to `content/<story>/.candidates/people/index.yaml`. It draws
  them as sheets of numbered thumbnails and prints their paths.
- ```
  ./node_modules/.bin/harita image <url> <name> --caption "<text>" --credit "<text>" --source <Commons page>
  ```
  With the `url` and the `page` of a candidate in `index.yaml`, it downloads the image into a folder of the book,
  `content/shared/images/<name>-<six hex digits>/`, and prints the id to list. Give no `--story`: an entry serves
  every story.

## How

1. **First the story's own pictures.** Where the story shows the person's portrait already, use it: run the
   `harita image` line above with the folder's own image file in the place of `<url>`, that image's own `source`
   and its caption, and no `--story`. The command finds the folder by its source, moves it from
   `content/<story>/shared/images/` to `content/shared/images/` under the same id, with its captions in every
   language, and prints `moved` and then `name it as <id>`: list that id, with `moved: true` beside it. This is
   the one file of the story you may move. You add no second copy, and you change no caption: it is translated
   already, and nobody fails you for it. So take the picture only where its caption is true of it. Where the
   caption would mislead a reader of the entry, find another picture of the person, by the steps below.
2. Else write the queries, and fetch. Search in more than one way: the person's name in the story's language and
   in their own, a statue, a coin, a seal, a page of a manuscript, a later painting.
3. Read all the sheets in one turn, and open at full size only a candidate you would choose.
4. Take an image whose licence in `index.yaml` is public domain, CC0, CC BY or CC BY-SA.
5. The caption says what the image is and when it was made, as its Commons page gives them, and no more: "a
   portrait painted about 1300, a century after his death". The credit names the author, the licence and the
   Commons file.

6. A placeholder you leave with `none` has its `tried` in the list: three kinds of search at least, each a line
   with what it gave. The reviewer reads them there.

## Limits

You change no entry, no binding and no `@image` line: Winslow places each image once the review passes. A fault
you meet in an entry goes into your report. Never an image made to stand for the person, and never another
person's picture.

## Done

The check of the task passes. Your report is the one sozluk's file asks for.
