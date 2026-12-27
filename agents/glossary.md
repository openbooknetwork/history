# The glossary

This book's own rules for the glossary of a story. The rules every book shares are sozluk's: a glossary task's
signal names them under `rules`, and `uv run python -m sozluk agents` prints their folder. Read `glossary.md` there
first. Where this file differs, it comes first.

A glossary is made of a finished story, by the workflow `glossary` and the two steps after it ("The glossary" in
`agents/overseer.md`). `/build-story` does not run it.

## Commands

The shared rules write `kitap <args>`. In this book run `./node_modules/.bin/harita <args>`, from the repo root.

## Who finds it fixes it

As everywhere in this book: rule 5 of `AGENTS.md`. The reviewer names each change it makes of a producer's work,
as "Naming your change" in `agents/build-fixes.md` says.

## Which words get an entry

A place or a state gets no entry: those are names, and the map and the text hold them. A person gets no entry
of this kind either. The few people a story rests on get an entry of another kind, in the chain `people` of the
workflow, by rules of their own: `agents/people.md`.

## An entry

- **The text** is written as `agents/text.md` asks a page's text to be written, in the present tense where it
  describes the thing.
- **Its facts are sourced** as `agents/evidence.md` asks of a page: each date, figure and name stands in a source
  the entry lists, and where the story has claims, in a claim of `.plan/research/`.
- **It links nothing**, a link to a marker, `[word](@id)`, among it.
- **It names no one who reports a thing.** An entry has no notes, so its text tells the thing, with "about" or "by
  one account" where the sources differ, and its `sources` name the works: "Notes" in `agents/text.md`.

## Binding a word

A word inside a link to a marker, `[Lipara](@lipara)`, cannot be bound.

A binding changes no fingerprint of the build and marks no translation as changed (`story.cleantext`).
