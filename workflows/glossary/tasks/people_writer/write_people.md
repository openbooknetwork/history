# Write the people's entries and bind their names: this book's own

## Goal

Each new person of the names file has their entry, written as this book writes and sourced as it sources, and
their name is bound in their page's text. The steps are sozluk's, in the file the context names under
`instructions`. This file says what this book adds.

## Reads

- The four files the context names under `instructions`, `rules`, `book_instructions` and `book_rules`.
- How this book writes, which sources count, and how you answer a review:

  ```
  awk '/^## /{p=/What matters, in order|Who says it|^## Language/} p' agents/text.md
  awk '/^## /{p=/Which sources count/} p' agents/evidence.md
  cat agents/making.md
  ```

- Where they exist: the claims of `content/<story>/.plan/research/` that tell of each person,
  `content/<story>/.plan/names.yaml` for the form of each name an entry writes, and
  `content/<story>/.plan/rules.md`, the standing rules of this story.
- The namer's sources, `content/<story>/.names-people/`, for the years and the office of each person.

## Writes

The folder `content/shared/glossary/<id>/` of each new person, the story's name under `also` of an existing
entry that lacks it, and the binding of each person's name in its page's `text/en.md`, as sozluk's steps say.

## Tools

From the repo root:

- ```
  uv run python -m story.tools.find_in_sources <story> --out .cache/people-writer/<a name> "<name>" "<other words>"
  ```
  It searches every file of the story's `.wikipedia/` and `.references/` for each name, and prints each hit with
  the lines around it. Give all your names in one call.
- ```
  grep -n -i "<name>" content/<story>/.plan/research/*.yaml
  ```
  It prints the claims that name the person.
- ```
  ./node_modules/.bin/harita check <story>
  ```
  The book's check, which the task's check runs too. Each `@image` line of an entry is listed as `waiting` until
  the image finder gives it its image: that is no fault.

## How

- A story with no `.wikipedia/` and no `.references/` has as its sources the works its pages list under
  `sources` in their `page.yaml`.
- A fact of the person's life that the story does not tell stands in a source you name under `sources` of the
  entry: the namer's files, or a work the story's pages list.

## Limits

- The story's texts are finished and reviewed: in a text you add the link of a binding and change nothing else.
- You change no text of an existing entry, and not the list or the names: a fault of any goes into your report.

## Done

The check of the task passes. Your report is the one sozluk's file asks for.
