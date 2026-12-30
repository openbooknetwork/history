# Review the entries, their bindings and their images: this book's own

## Goal

Each entry of the story's glossary is earned, true to the story's sources and written as this book writes, each
word is bound where it should be, and each image shows its thing with a caption no surer than its Commons page.
What you look for is sozluk's, in the file the context names under `instructions`. This file says what this book
adds.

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
- The image finder's list, `content/<story>/.plan/glossary/images.yaml`, and for each image its folder
  `content/shared/images/<image id>/`: `image.yaml`, and the image file it names.
- `content/<story>/.candidates/glossary/index.yaml`, what the Commons page of each candidate gives. It is long, so
  search it as "Tools" says.

## Writes

A round, with the file the context gives under `files` for each producer: `entries` for the writer, `images` for the
image finder. Each failure and each fix names the `id` of the term or the `image` it is about:

```yaml
failures:
  - id: corvus
    says: "The entry says the bridge was given up after a storm; no source of the entry says why it was given up."
fixed:
  - id: corvus
    did: "The entry gave the bridge 11 metres; Polybius 1.22 gives 36 feet, so it reads 36 feet."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
after: "b81f30aa"         # this line and the next only where you changed something, as the tool prints them
changes: [fact]
```

## Tools

From the repo root:

- ```
  uv run python -m story.tools.find_in_sources <story> --out .cache/glossary-reviewer/<a name> "<words>" "<more words>"
  ```
  It searches every file of the story's `.wikipedia/` and `.references/` for each term, and prints each hit with the
  lines around it. Give all your terms in one call.
- ```
  grep -h -A 8 "title: <first words of the file's name>" content/<story>/.candidates/glossary*/index.yaml
  ```
  It prints the entry of an image. Its `title` is the name of the Commons file that ends the `source` of
  `image.yaml`, with spaces for `_` and `%20`.
- ```
  curl -sG -A "history-book" https://commons.wikimedia.org/w/index.php --data-urlencode "title=File:<file name>" \
    --data-urlencode "action=raw"
  ```
  It prints the Commons page itself, for an image the index does not hold.
- ```
  git diff -- content/<story>/pages
  ```
  It prints each line of the story's texts that a binding changed.
- ```
  uv run python -m story.fingerprint <story> entries --since <fingerprint> --round <write>
  uv run python -m story.fingerprint <story> entry-images --since <fingerprint> --round <write>
  ```
  The line of "Naming your change" in `agents/build-fixes.md` for each producer you changed, after your last edit.
  `<fingerprint>` is the one the context gave for that producer's file, and `<write>` the path under `write`. Copy its
  `after` and `changes` lines into that file as they are. Where it prints "no change", write neither.

## How

- **Facts.** Where the story has claims, set each fact of an entry beside its claim.
- **Images.** Open each image. It shows what the entry's text says around its `@image` line. Each year and each name of
  its caption stands on its Commons page, and its credit names the author, the licence and the Commons file.
- **Terms the owner agreed.** A term that `content/<story>/.plan/glossary/agreed.yaml` gives `by: owner` is earned. A
  doubt about it goes into your report and is no failure: the writer may not change the list.

## Limits

Fix only the entry folders of the story's terms, the bindings in the story's `text/en.md` files and the `image.yaml`
of the entries' images. An image that has to be another one is a failure for the image finder.

## Done

The check of the task passes. Your report is the one sozluk's file asks for.
