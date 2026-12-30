# Write the entries and bind their words: this book's own

## Goal

Each new term of the list has its entry, written as this book writes and sourced as it sources, and its word is
bound in its page's text. The steps are sozluk's, in the file the context names under `instructions`. This file says
what this book adds.

## Reads

- The four files the context names under `instructions`, `rules`, `book_instructions` and `book_rules`.
- How this book writes, which sources count, and how you answer a review:

  ```
  awk '/^## /{p=/What matters, in order|Who says it|^## Language/} p' agents/text.md
  awk '/^## /{p=/Which sources count/} p' agents/evidence.md
  cat agents/making.md
  ```

- Where they exist: the claims of `content/<story>/.plan/research/` that tell of each term,
  `content/<story>/.plan/names.yaml` for the form of each name an entry writes, and `content/<story>/.plan/rules.md`,
  the standing rules of this story.

## Writes

The folder `content/shared/glossary/<id>/` of each new term, and the binding of each term's word in its page's
`text/en.md`, as sozluk's steps 2 and 3 say.

## Tools

From the repo root:

- ```
  uv run python -m story.tools.find_in_sources <story> --out .cache/glossary-writer/<a name> "<term>" "<other words>"
  ```
  It searches every file of the story's `.wikipedia/` and `.references/` for each term, and prints each hit with the
  lines around it. Give all your terms in one call.
- ```
  grep -n -i "<term>" content/<story>/.plan/research/*.yaml
  ```
  It prints the claims that name the term.
- ```
  ./node_modules/.bin/harita check <story>
  ```
  The book's check, which the task's check runs too. Each `@image` line of an entry is listed as `waiting` until the
  image finder gives it its image: that is no fault.

## How

- A story with no `.wikipedia/` and no `.references/` has as its sources the works its pages list under `sources` in
  their `page.yaml`.

## Limits

- The story's texts are finished and reviewed: in a text you add the link of a binding and change nothing else.
- You change no entry the list marks `existing`, and not the list: a fault of either goes into your report. Here
  this file comes before sozluk's, which has you fix the list.
- `agreed.yaml` beside the list, and the tool that writes it, are the owner's and the overseer's, and not yours.

## Done

The check of the task passes. Your report is the one sozluk's file asks for.
