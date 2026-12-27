# Name the people: this book's own

## Goal

The file `content/<story>/.plan/glossary/people-names.yaml` gives each picked person their id, the title of their
entry, their other names and their identifier, each from a source that is a file of the book. The steps are
sozluk's, in the file the context names under `instructions`. This file says what this book adds.

## Reads

- The four files the context names under `instructions`, `rules`, `book_instructions` and `book_rules`.
- `content/<story>/.plan/names.yaml`: who each person of the story is, and the forms the story writes.
- How you answer a review: `cat agents/making.md`.

## Writes

- `content/<story>/names-people.urls`: the address of each source, one a line, with what it is after a `#`.
- What `harita sources` fetches from it, into `content/<story>/.names-people/`.
- `content/<story>/.plan/glossary/people-names.yaml`, in the form sozluk's file gives.

## Tools

From the repo root:

- ```
  ./node_modules/.bin/harita sources <story>
  ```
  It fetches each address of `names-people.urls` into `content/<story>/.names-people/`, and prints `FAILED` for
  each it could not get. A person's `sources` name those files, each with the sentence copied from it. The
  command reads every list of addresses of the story, and keeps a file it holds: a `FAILED` line for an
  address that is not in your list is not yours, and you leave it.
- ```
  grep -H -E '^(kind|title|wikidata|also)' content/shared/glossary/*/entry.yaml
  ```
  It prints who the book has an entry of already: the check holds each identifier and each name against these.
- ```
  uv run python -m sozluk people <story>
  ```
  It prints the people as your file settles them, a line each.

## How

- **A specialist work first:** an encyclopedia of the field or a scholarly history, before Wikipedia. The title
  is the form such works head the person with, not the form of one story's years.
- **The identifier** is read on the person's own page of Wikidata, fetched as a source: its dates and its
  description are this person's, and no namesake's.
- **A quote keeps its letters.** Where the works write the title with other letters than the book, write the
  form the quote has under `forms`.

## Limits

You write no entry and change no text. No name and no identifier comes from memory.

## Done

The check of the task passes. Your report is the one sozluk's file asks for.
