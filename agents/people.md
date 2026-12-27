# The people of a glossary

This book's own rules for the entries about people. The rules every book shares are sozluk's: a task of the people
names them under `rules`, and `uv run python -m sozluk agents` prints their folder. Read `people.md` there first.
Where this file differs, it comes first.

The people of a story are made by the chain `people` of the workflow `glossary`, on a finished story ("The
glossary" in `agents/overseer.md`). The rules for a term, `agents/glossary.md`, are not for a person: a term's
entry tells no life.

## Commands

The shared rules write `kitap <args>`. In this book run `./node_modules/.bin/harita <args>`, from the repo root.

## Who finds it fixes it

As everywhere in this book: rule 5 of `AGENTS.md`. A reviewer names each change it makes of a producer's work, as
"Naming your change" in `agents/build-fixes.md` says.

## Who is picked

A person of the list is one of the `people` of `content/<story>/.plan/names.yaml`, by the `name` that file gives.
A story with no such file gets no people.

## An entry

- **The text** is written as `agents/text.md` asks a page's text to be written, with one difference: the tense.
  A page tells its story in the present tense, and a person's entry is in the past tense: "Yoshinaka broke the
  main army of the Taira", "he was born in 1154". Of a living person, what they did is in the past tense and
  what holds today is in the present: "he teaches at Kyoto". A term's entry stays in the present tense.
- **Time runs once.** The first paragraph says why the person matters. After it the life goes from birth to
  death, with each deed where it happens, as sozluk's rules say. The text has no heading and no comment.
- **Few names, and no relation without its owner.** The text names a person only where the reader meets them
  in the story or the life cannot be told without them: anybody else is "a cousin", "his foster father". Each
  "his father", "his son" or "his brother" says whose, since two men are often named just before it.
- **Its facts are sourced** as `agents/evidence.md` asks of a page: each date, figure and name stands in a source
  the entry lists, and where the story has claims of the person, in a claim of `.plan/research/`.
- **It links nothing**, a link to a marker, `[word](@id)`, among it.
- **It names no one who reports a thing.** An entry has no notes, so its text tells the life, with "about" or "by
  one account" where the sources differ, and its `sources` name the works: "Notes" in `agents/text.md`.

## The name in the person's own script

sozluk's rules give `native`: the name the title uses as the person's own world wrote it, such as "源 頼朝", or
`none`. The namer finds it in a fetched source, as "The sources of a name" below says: a page that writes the
form is fetched like any other, and the quote is copied from the fetched file. The writer copies `text` and
`lang` into `entry.yaml`. No text of this book writes the form: kitap shows it beside the title.

## Binding a name

A name inside a link to a marker, `[Lipara](@lipara)`, cannot be bound.

A binding changes no fingerprint of the build and marks no translation as changed (`story.cleantext`).

## The sources of a name

The namer writes the address of each source into `content/<story>/names-people.urls`, and
`./node_modules/.bin/harita sources <story>` fetches each into `content/<story>/.names-people/`. A quote of the
names file stands in such a file, as every quote of this book stands in its source.

## Images

A person's entry may have no image: the text holds two `@image` lines at most, and none is allowed.

An image of an entry is a folder of `content/shared/images/`. A portrait the story shows already is used again:
the image finder runs `harita image` with that image's own source and no `--story`, which moves the story's
folder to the book's images under the same id. No other file of a finished story is moved or changed. Its
caption stays as the page has it: nobody changes it in a run, and a doubt on it is the reviewer's line for the
owner. A placeholder left with `none` has three kinds of search under `tried` in the finder's list.

The fetched sources of the names are not committed. In another checkout the task `name-people` blocks with the
line that fetches them again, and starts no namer.

## Other languages

No task of the people finds a name in another language. The workflow `translation` does: its task
`find-entry-terms` asks for the person's name in each language, and until a language is run the site shows the
person's entry in English.
