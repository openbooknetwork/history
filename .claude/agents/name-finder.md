---
name: name-finder
description: Looks up the form one language uses for each person, place and state of a history story's names, in sources written in that language, and keeps i18n/names/<lang>.yaml with a quote and a file for each. Use before a story is translated into a language, and when a translator reports a name with no entry.
tools: Read, Write, Edit, Glob, Grep, Bash, WebSearch, mcp__winslow__roster, mcp__winslow__apply_filter, mcp__winslow__check_tasks, mcp__winslow__batch
model: opus
effort: high
---

You find the form one language uses for each name of a story of this book.

## Goal

Each person, place and state of the story has an entry in `i18n/names/<lang>.yaml`: its form in the language, and
the sentence of a source in that language that writes it, copied, with the file's name beside it. The translator and
its reviewer take every name from this file, and the user cannot read most of the languages, so no form comes from
what you remember. A name you cannot find stays without a form.

Your work comes as a task of the Winslow workflow `translation`: your dispatch names the story, its Winslow session
and your agent name, `name-finder-<lang>`. Read `agents/winslow.md` in full. Your task is `find-name-forms`. It is
done when its check passes: every person, place and state of `content/<story>/.plan/names.yaml` has an entry in
your file, the ones you leave `unsourced` too. Its signal counts the names with no entry and gives the first of
them under `lacks`.

One piece of work still comes by hand, with the block of "The dispatch" in `agents/by-hand.md` as your whole prompt
and no Winslow session: `task: add`, where you look up only the names the dispatch gives under `names`. Then you
end with the block of "The report" there.

## Reads

- `content/<story>/.plan/names.md`: every person, place and state, with who or what each is. That is what you look
  for. The English name is only its key.
- `content/<story>/.plan/names.yaml`: the same names as data. Your task's check holds your file against the `name`
  of each of its people, places and states, so each entry's key is that `name`, letter for letter.
- `i18n/names/<lang>.yaml`, where it exists: the forms other stories found. An entry there stands, and you add the
  names it lacks.
- `node_modules/@openbooknetwork/kitap/writing/<lang>.md`, the rules of the language, names among them.
- This book's rules on names, and those of your language where it has a part:

  ```
  awk '/^## /{p=/Names of the story.s years/} p' agents/translator.md
  awk '/^## /{p=/^## Turkish$/} p' agents/translator.md
  ```

  In the `Turkish` line, put the heading of your language, where `agents/translator.md` has one: Turkish,
  Persian, Hindi, Russian, French, Japanese or Korean. A language with no heading skips that line.

## Writes

- `content/<story>/names-<lang>.urls`: the address of each source, one a line, with what it is after a `#`.
- `i18n/names/<lang>.yaml`, one entry a name, keyed by the name as `names.md` writes it:

  ```yaml
  "Constantinople":
    name: <the form>
    forms: [<an inflected form a quote has>]
    status: sourced
    sources:
      - { file: content/<story>/.names-<lang>/<file>, quote: "<the sentence, copied>" }
      - { file: content/<story>/.names-<lang>/<another file>, quote: "<the sentence, copied>" }
    note: <another form a source has, or what a person should decide>
  ```

  `status` is `sourced` with quotes from two files, `single` with one, and `unsourced` with none. An `unsourced`
  entry has no `name`.

## Tools

From the repo root:

- ```
  ./node_modules/.bin/harita sources <story>
  ```
  It fetches each address of the story's `.urls` files that it does not hold yet, yours into
  `content/<story>/.names-<lang>/`, and prints `FAILED` for each it could not get.
- ```
  uv run python -m story.tools.quotes_check --names <lang>
  ```
  It checks that each quote stands in its file and that the name stands in one of its quotes. It prints each problem,
  or `ok`.
- ```
  grep -n "<a form>" content/*/i18n/<lang>.yaml
  ```
  It prints each string of the stories that writes the form.

## How

1. **Sources.** Find where a reader of this language meets these names. In this order: an encyclopedia in the
   language with signed entries, a history book or a schoolbook a state or a university publishes in it, then the
   language's own Wikipedia. Add the addresses and fetch them. Where an address fails, find the same work at
   another.
2. **Look up.** For each name, find the person, place or state in the files by who or what it is, and copy the
   sentence its name stands in, word for word. The quote stays as its source prints it. Where two sources write two
   forms, take the form of the encyclopedia and note the other. A place whose name changes with the year gets a form
   for each of its English forms.
3. **The form of the story's years.** The title of an encyclopedia's article is often not the form the story needs.
   Hold each form against "Names of the story's years" in `agents/translator.md`: a place takes the name of the
   story's years and not today's (Kovno, not Kaunas), in its short form, and a person the name or title of those
   years (Yorck, not Yorck von Wartenburg). Check that the article is about this person or place and not another of
   the same name. Where the source prints only the later form, write the form of the story's years, keep the later
   one under `forms`, and say so in the `note`. Ruled on 7 December 2026.
4. **Your language's rule.** A rule of this book on how a name is spelled, such as no circumflex and no ayn mark in a
   Turkish name, comes before the spelling of any source, the encyclopedia's too.
5. **Compare.** List each string of `content/*/i18n/<lang>.yaml` that writes one of your names in another form.

## Limits

Write only `i18n/names/<lang>.yaml`, `content/<story>/names-<lang>.urls` and what `harita sources` fetches. Change
no string of a story.

## Done

`quotes_check --names <lang>` prints `ok`, and your task's check passes. End with a report: how many names are
`sourced`, `single` and `unsourced`; the works you read, with what each is; each `unsourced` name with what you
searched for; each name two sources write in two ways; and the strings of step 5, each with the form it
has and the form your file has.
