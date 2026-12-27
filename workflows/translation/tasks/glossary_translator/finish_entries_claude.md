# Finish the entries of a language: this book's own

## Goal

A model of Cloudflare wrote the text of each entry of your language. You write each entry's title and sources,
and you bind each term's word in the translated text of its page. You write no entry's text. The steps are in
the files the context names under `guide`, `rules` and `instructions`. This book's rules are the files under
`book_rules` and `book_writing_rules`, with the part of your language. This file says what the workflow adds.

## What the workflow does for you

- `story.yaml` lists your language already, every page that takes a binding has its text, and every entry that
  is yours has its text. Never change `story.yaml`.
- An entry under `held_back` has no term in `i18n/terms/<lang>.yaml` yet. It is not yours in this run: write no
  title for it and bind no word to it. A later run works on it.
- The stamp is Winslow's, after the two reviews. Run no command with `--stamp`.

## The check

`lacks` gives what the task's check still counts:

- an entry's catalogue, `content/shared/glossary/<id>/i18n/<lang>.yaml`, that is not written or holds no
  `entry.title`. The title is the term `i18n/terms/<lang>.yaml` gives the entry;
- a page that binds no word to its term. Bind the word, or write the term and your reason into the file the
  context names as `unbound`, as "The binding" of `instructions` says.

Where an entry's text, which the model wrote, does not write the term in the form of the terms file, leave the
text and name it in your report: the reviewer reads every entry after you.

## Done

`check_tasks` on your task says it is completed. The reviewer starts once you have ended, so end only when your
work is whole.
