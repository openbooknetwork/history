# Review the names of the people: this book's own

## Goal

Each title is what the works on the person head them as, each identifier is this person's, each existing entry is
the same person, and each answer for a matching name holds. What you look for is sozluk's, in the file the context
names under `instructions`. This file says what this book adds.

## Reads

- The four files the context names under `instructions`, `rules`, `book_instructions` and `book_rules`.
- How a review is written and a fix of yours named: `cat agents/reviews.md agents/build-fixes.md`.
- Each file of `content/<story>/.names-people/` that a quote names: read the quote in its file.
- `content/<story>/.plan/names.yaml`, for who each person of the story is.

## Writes

A round, with the file the context gives under `files` for the namer, `names`. Each failure and each fix names
the `name` of the person it is about.

## Tools

From the repo root:

- ```
  uv run python -m sozluk people <story>
  ```
  It prints the people as the names file settles them, a line each.
- ```
  uv run python -m story.fingerprint <story> people-names --since <fingerprint> --round <write>
  ```
  The line of "Naming your change" in `agents/build-fixes.md`, after your last edit of the names. `<fingerprint>`
  is the one the context gave for the namer's file, and `<write>` the path under `write`. Copy its `after` and
  `changes` lines into that file as they are. Where it prints "no change", write neither.

## Limits

Fix only the names file. A source that has to be another one is a failure for the namer: you fetch none.

## Done

The check of the task passes. Your report is the one sozluk's file asks for.
