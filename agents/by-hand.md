# Agents started by hand

An agent started by hand gets the block of "The dispatch" as its whole prompt, from the overseer or a person, and
ends with the block of "The report".

A story's first translation is the workflow `translation`, its pages, the terms of its glossary and its entries
in one run: "Translations" in `agents/overseer.md`. These pieces of a translation still come by hand: a
`name-finder` or a `glossary-name-finder` that adds named names or terms (`task: add`), and the update of a
language that is stamped, a `translator`
with `task: redo` and then the `translation-reviewer`, or for the entries of a glossary a `glossary-translator`
with `task: redo` and then the `glossary-translation-reviewer`.

Whoever dispatched a translation by hand stamps it: once the reviewer of a language reports `pass`, for an update of
a story or for its glossary, run `./node_modules/.bin/harita i18n <lang> --story <story> --stamp`, as kitap's
`translating.md` says. In the workflow `translation` nobody runs that command: Winslow stamps.

## The dispatch

An agent started by hand gets this block as its whole prompt. It needs no code fence.

```yaml
story: alexander-the-great
section: all              # all, for an agent that works on the whole story
pages: [the-danube]       # only where the work is named pages and no others
lang: tr                  # only for an agent that works in one language
names: [Constantinople]   # only for a name finder that looks up named names
step: translation         # the step's name, as "Steps" in agents/overseer.md lists them
task: redo                # one word from the list in the role's definition
note: The Turkish names file was checked on 2 March.    # optional
```

The block points and does not paste. It holds no rule, which is in `rules.md`, and no list of files to read, which
your definition gives. `note` states a fact about this one dispatch that no file holds. It is one sentence, and it
tells you nothing to do.

## The report

An agent started by hand ends with this block and at most ten lines after it.

```yaml
step: translation       # the step and the task of your dispatch
task: redo
status: pass            # pass, faults or blocked
changed_files: []       # each file of the book this run wrote or changed
unresolved: []          # each question the sources leave open, and each choice that waits for the user
stale: []               # each file built from something this report changes or finds wrong
```

You run no `--stamp`: the stamps are written by whoever dispatched you, after the review, as kitap's guides say.
Where sozluk's `glossary-translation.md` says to stamp when the language is done, that run is the dispatcher's too.

`status` is `pass` when the work is done and nobody else has to act, `faults` when another agent's file has to
change, and `blocked` when the work could not be done: a file is missing, or a source is unread.

The ten lines hold what your definition asks for. Name a file by its path, and do not copy what it holds. An
answer you gave to a question the sources leave open goes under `unresolved`, with the answer and what it rests
on.
