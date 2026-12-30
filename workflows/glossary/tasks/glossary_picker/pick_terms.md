# Pick the terms of the story: this book's own

## Goal

The list `content/<story>/.plan/glossary/terms.yaml` names each word of the finished story that a reader needs an
entry for, and the one page that binds it. The steps are sozluk's, in the file the context names under
`instructions`. This file says what this book adds.

## Reads

- The four files the context names under `instructions`, `rules`, `book_instructions` and `book_rules`.
- `content/<story>/.plan/rules.md`, the standing rules of this story, where it exists.

## Writes

`content/<story>/.plan/glossary/terms.yaml`, in the form of sozluk's step 4.

## Tools

From the repo root:

- ```
  for f in content/<story>/pages/*/*/text/en.md; do echo "== $f"; cat "$f"; done
  ```
  It prints every text of the story in page order, each after its path.
- ```
  grep -H '^title' content/shared/glossary/*/entry.yaml
  ```
  It prints the title of each entry the book has already, after its folder.

## Limits

The story is finished: you change no text and write no entry. `agreed.yaml` beside the list, and the tool that writes
it, are the owner's and the overseer's, and not yours.

## Done

The check of the task passes. Your report is the one sozluk's file asks for.
