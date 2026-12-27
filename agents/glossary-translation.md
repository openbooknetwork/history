# Translating a glossary

This book's own rules for the `glossary-translator` and the `glossary-translation-reviewer`. The rules every book
shares are sozluk's: `uv run python -m sozluk agents` prints their folder. Read `glossary.md` and
`glossary-translation.md` there first, then `agents/glossary.md` in this repo. Where this file differs, it comes
first.

## Commands

The shared rules write `kitap <args>`. In this book run `./node_modules/.bin/harita <args>`, from the repo root.

## The title

This book keeps `i18n/terms/<lang>.yaml`: the `glossary-name-finder` finds each entry's term in sources of the
language, in the same run, before you start (the task `find-entry-terms`). A term the file marks `unsourced`,
or holds with another status than `sourced` or `single`, stops the entry: the workflow holds such an entry
back, and your signal names it under `held_back`.

A person, a place or a state that an entry names takes its form from `i18n/names/<lang>.yaml`, as in a page's text.

## What is not yours

The story's own strings and page texts are the `translator`'s, and you change no word of them.
