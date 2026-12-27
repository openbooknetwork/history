# Review the people's entries, their bindings and their images: this book's own

## Goal

Each person's entry is true to its sources and written as this book writes, each name is bound on the right words
of its page, and each image shows its person with a caption no surer than its source. What you look for is
sozluk's, in the file the context names under `instructions`. This file says what this book adds.

## Reads

- The four files the context names under `instructions`, `rules`, `book_instructions` and `book_rules`.
- How this book writes, which sources count, and how a review is written and a fix of yours checked:

  ```
  awk '/^## /{p=/What matters, in order|Who says it|^## Language/} p' agents/text.md
  awk '/^## /{p=/Which sources count/} p' agents/evidence.md
  cat agents/reviews.md agents/build-fixes.md
  ```

- Where they exist: the claims of `content/<story>/.plan/research/`, `content/<story>/.plan/names.yaml` and
  `content/<story>/.plan/rules.md`, the standing rules of this story.
- The image finder's list, `content/<story>/.plan/glossary/people-images.yaml`, and for each image its folder
  `content/shared/images/<image id>/`: `image.yaml`, and the image file it names.

## Writes

A round, with the file the context gives under `files` for each producer: `entries` for the writer, `images` for
the image finder. Each failure and each fix names the `id` of the person or the `image` it is about.

## Tools

From the repo root:

- ```
  uv run python -m story.tools.find_in_sources <story> --out .cache/people-reviewer/<a name> "<words>" "<more words>"
  ```
  It searches every file of the story's `.wikipedia/` and `.references/` for each name, and prints each hit with
  the lines around it. Give all your names in one call.
- ```
  git diff -- content/<story>/pages
  ```
  It prints each line of the story's texts that a binding changed.
- ```
  uv run python -m story.fingerprint <story> person-entries --since <fingerprint> --round <write>
  uv run python -m story.fingerprint <story> person-images --since <fingerprint> --round <write>
  ```
  The line of "Naming your change" in `agents/build-fixes.md` for each producer you changed, after your last
  edit. `<fingerprint>` is the one the context gave for that producer's file, and `<write>` the path under
  `write`. Copy its `after` and `changes` lines into that file as they are. Where it prints "no change", write
  neither.

## How

- **Facts.** Where the story has claims, set each fact of an entry beside its claim.
- **Images.** Open each image. Each year and each name of its caption stands on its source page, and the caption
  says when a likeness was made where that is long after the person's life.
- **A `none`.** The list gives its `tried`, a line for each kind of search. Read them there.
- **A picture the story held already** has `moved: true` in the list. Its caption was written for a page, and is
  translated in every language of the story: you change no word of it, and it is a failure for nobody. Where it
  would mislead a reader of the entry, say so in your report for the owner, with the image and the reason.

## Limits

Fix only the entry folders of the story's new people, the bindings of the people in the story's `text/en.md`
files, within the page the list names, and the `image.yaml` of an image the finder added in this run, one with
no `moved: true`. You remove no binding. An existing entry, a binding that belongs on another page or on none,
and the caption of a picture the story held go into your report for the owner.

## Done

The check of the task passes. Your report is the one sozluk's file asks for.
