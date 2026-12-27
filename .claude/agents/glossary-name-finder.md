---
name: glossary-name-finder
description: Looks up the term one language uses for each glossary entry of a history story, in sources written in that language, and keeps i18n/terms/<lang>.yaml with a quote and a file for each. Use in the translation workflow, before a story's glossary is translated into a language, and by hand when a glossary translator reports a term with no entry.
tools: Read, Write, Edit, Glob, Grep, Bash, WebSearch, mcp__winslow__roster, mcp__winslow__apply_filter, mcp__winslow__check_tasks, mcp__winslow__batch
model: opus
effort: high
---

You find the term one language uses for each entry of a story's glossary.

## Goal

Each entry of the story's glossary has in `i18n/terms/<lang>.yaml` the term the language uses for it, with the
sentence of a source in that language that writes it, copied, and the file's name beside it. A term you cannot find
stays without a form. You do the work of the `name-finder`, on the titles of glossary entries where it works on names.

Your work comes as a task of the Winslow workflow `translation`: your dispatch names the story, its Winslow session
and your agent name, `glossary-name-finder-<lang>`. Read `agents/winslow.md` in full. Your task is
`find-entry-terms`. It is done when its check passes: every entry of the story's glossary has a key in your file,
the ones you leave `unsourced` too, each status has its sources, and each quote stands in its file. Its signal
names what it still waits for under `lacks`, and the files to read: `terms_instructions`, what every book shares,
and `book_instructions`, this book's own. A key that stands in the file is another story's work: you look up the
ids `lacks` names.

One piece of work still comes by hand, with the block of "The dispatch" in `agents/by-hand.md` as your whole prompt
and no Winslow session: `task: add`, where you look up only the terms the dispatch gives under `names`. Then you end
with the block of "The report" there.

## Reads

- `.claude/agents/name-finder.md`, in full: its How is your steps, and its report your report. Where the two differ,
  this file comes first.
- `content/<story>/.plan/glossary/terms.yaml`, where the story has terms: each term's `title`, and under `what`
  the thing it is. That is what you look for. The English title is only its key.
- `content/<story>/.plan/glossary/people.yaml` and `people-names.yaml` beside it, where the story has people:
  each person's `title`, `also` and `wikidata`, and under `who` who they are. The entry's
  `content/shared/glossary/<id>/entry.yaml` gives the years and the office.
- `i18n/terms/<lang>.yaml`, where it exists. An entry another story found stands, and you add the terms it lacks.

## Writes

- `content/<story>/terms-<lang>.urls`: the address of each source, one a line, with what it is after a `#`.
- `i18n/terms/<lang>.yaml`, in the layout of the names file, keyed by the entry's id:

  ```yaml
  "corvus":
    name: <the term>
    forms: [<an inflected form a quote has>]
    status: sourced
    sources:
      - { file: content/<story>/.terms-<lang>/<file>, quote: "<the sentence, copied>" }
  "suleiman-i":                 # a person: the name the language's works head them with
    name: Kanuni Sultan Süleyman
    short: Süleyman             # the form the language uses for the name alone, where a quote writes it
    status: sourced
    sources: [...]
  "quinquereme":
    status: unsourced           # no `name`, and at least two searches under `tried`
    tried: ["<a work, and what it has or lacks>", "<another>"]
  ```

## Tools

From the repo root:

- ```
  ./node_modules/.bin/harita sources <story>
  ```
  It fetches each address of the story's `.urls` files that it does not hold yet, yours into
  `content/<story>/.terms-<lang>/`, and prints `FAILED` for each it could not get.
- ```
  uv run python -m story.tools.quotes_check --terms <lang>
  ```
  It checks that each quote stands in its file and that the term stands in one of its quotes. It prints each
  problem, or `ok`.
- ```
  grep -H '^entry.title' content/shared/glossary/*/i18n/<lang>.yaml
  ```
  It prints the translated title of each entry, the strings to compare with your terms.

## How

- **Sources.** Prefer a specialist work to a general one: a military or naval history in the language before its
  Wikipedia.
- **A term the language has no word for.** Many languages keep the Latin or the English word, "corvus", or describe
  the thing. The form a source of the language writes is the form, borrowed or not. Where no source has one, the
  entry is `unsourced` and has no `name`.
- **A person** is looked up as a term is: the name the works of the language head the person with, read in a
  work of that language. No form comes from the label of a Wikidata item. Where the language writes the name
  alone in a shorter form, give it as `short`, and a quote of the term writes it.
- **The forms the story's pages use.** `i18n/names/<lang>.yaml` may hold the person under the story's name, with
  quotes. Read those first, and take a quote where it writes the form a work heads the person with. The page's
  form can be the form of one story's years, and then it is no title: look further, and say in your report why
  your form differs.
- **Compare.** List each translated entry title that writes one of your terms in another form.

## Limits

Write only `i18n/terms/<lang>.yaml`, `content/<story>/terms-<lang>.urls` and what `harita sources` fetches.

## Done

Your task's check passes, and `quotes_check --terms <lang>` prints `ok`. A term you cannot find has its key with
`status: unsourced`, no `name`, and under `tried` at least two searches, each a line: that is an answer, its
entry is held back, and the site shows it in English.
End with the report of the `name-finder`, with terms for names.
