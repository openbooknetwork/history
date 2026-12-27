# Pick the people of the story: this book's own

## Goal

The list `content/<story>/.plan/glossary/people.yaml` names the five people at most that the finished story rests
on, and the one page that binds each name. The steps are sozluk's, in the file the context names under
`instructions`. This file says what this book adds.

## Reads

- The four files the context names under `instructions`, `rules`, `book_instructions` and `book_rules`.
- `content/<story>/.plan/names.yaml`, the names of the story. Its `people` are the ones you pick from: the `name`
  of your list is the `name` of an entry there, letter for letter, and the check holds it.
- `content/<story>/.plan/rules.md`, the standing rules of this story, where it exists.

## Writes

`content/<story>/.plan/glossary/people.yaml`, in the form sozluk's file gives.

## Tools

From the repo root:

- ```
  for f in content/<story>/pages/*/*/text/en.md; do echo "== $f"; cat "$f"; done
  ```
  It prints every text of the story in page order, each after its path.
- ```
  grep -H -E '^(kind|title|wikidata)' content/shared/glossary/*/entry.yaml
  ```
  It prints the kind, the title and the identifier of each entry the book has already, after its folder.

## How

- **The word** is a form the page writes. The names file gives each person's other forms under `also` and
  `forms`: a page may write "Kiyomori" where the list has "Taira no Kiyomori". The check asks you about each
  earlier page that writes any of these forms. Answer each under `earlier`: the page names another person of
  that name, or the person only stands in a list there, or the page binds two people already.
- **A name inside a link to a marker,** `[Lipara](@lipara)`, cannot be bound: take another use of the name on
  the page, or another page.

## Limits

The story is finished: you change no text and write no entry. You look up no name.

## Done

The check of the task passes. Your report is the one sozluk's file asks for.
