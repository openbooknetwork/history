# Translate a glossary: this book's own

## Goal

Each entry of the story's glossary has its text, its title and its sources in your language, and each term's word
is bound in the translated text of its page. The steps are in the files the context names under `guide`, `rules`
and `instructions`. This book's rules are the files under `book_rules` and `book_writing_rules`, with the part of
your language. This file says what the workflow adds.

## What the workflow does for you

- `story.yaml` lists your language already, and every page that takes a binding has its text. Never change
  `story.yaml`, and change no word of a page: you add the link alone.
- An entry under `held_back` has no term in `i18n/terms/<lang>.yaml` yet. It is not yours in this run: write no
  text and no title for it, and bind no word to it. A later run works on it.
- The stamp is Winslow's, after the two reviews. Run no command with `--stamp`.

## The check

`lacks` gives what the task's check still counts: an entry's text or catalogue that is not written, a catalogue
with no `entry.title`, and a page that binds no word to its term. Bind the word, or write the term and your
reason into the file the context names as `unbound`, as "The binding" of `instructions` says.

## Done

`check_tasks` on your task says it is completed. The reviewer starts once you have ended, so end only when your
work is whole.
