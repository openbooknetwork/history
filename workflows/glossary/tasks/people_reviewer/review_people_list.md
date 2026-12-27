# Review the list of people: this book's own

## Goal

Each person of the list is one the story rests on, each page binds the two it needs most, and each answer for an
earlier page holds against that page's text. What you look for is sozluk's, in the file the context names under
`instructions`. This file says what this book adds.

## Reads

- The four files the context names under `instructions`, `rules`, `book_instructions` and `book_rules`.
- How a review is written and a fix of yours named: `cat agents/reviews.md agents/build-fixes.md`.
- `content/<story>/.plan/names.yaml`, for who each person of the story is, and
  `content/<story>/.plan/rules.md` where it exists.

## Writes

A round, with the file the context gives under `files` for the picker, `list`. Each failure and each fix names
the `name` of the person it is about.

## Tools

From the repo root:

- ```
  for f in content/<story>/pages/*/*/text/en.md; do echo "== $f"; cat "$f"; done
  ```
  It prints every text of the story in page order, each after its path.
- ```
  uv run python -m story.fingerprint <story> people --since <fingerprint> --round <write>
  ```
  The line of "Naming your change" in `agents/build-fixes.md`, after your last edit of the list. `<fingerprint>`
  is the one the context gave for the picker's file, and `<write>` the path under `write`. Copy its `after` and
  `changes` lines into that file as they are. Where it prints "no change", write neither.

## Limits

Fix only the list. You change no text of the story.

## Done

The check of the task passes. Your report is the one sozluk's file asks for.
