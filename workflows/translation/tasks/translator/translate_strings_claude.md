# Write the strings of a language: this book's own

## Goal

A model of Cloudflare wrote the page texts of your language. You write its strings, and no line of a page. The
steps are in the two files the context names under `guide` and `instructions`. This book's rules are the file
under `book_rules`, with the part of your language. This file says what the workflow adds.

## What the workflow does for you

- `story.yaml` lists your language already: Winslow added it. Never change that file.
- Every page has its text. Where kitap's check names a fault in a page's text, leave it and name it in your
  report: the reviewer reads every page after you.
- The stamp is Winslow's, after the review. Run no command with `--stamp`.

## The check

The task's check counts two things, and `lacks` gives the first of them:

- a catalogue of the story's folder, or of an image of `content/shared/images/` the story shows, that is not
  written or holds a key with no value;
- for a language of another script than the Latin one, a marker label or a battle's commander with no key in
  your language's catalogue: `uv run python -m story.tools.name_keys <story> <lang>` prints each. A language of
  the Latin script fills only the keys whose form differs from the English, as "Marker labels and commanders" of
  `agents/translator.md` says, and the check counts none of them: whether a form differs is yours to judge.

A person or a place in a label takes the form `i18n/names/<lang>.yaml` gives it: the model took the same forms
for the pages.

## Done

`check_tasks` on your task says it is completed. The reviewer starts once you have ended, so end only when your
work is whole.
