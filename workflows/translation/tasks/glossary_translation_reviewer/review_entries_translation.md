# Review a glossary's translation: this book's own

## Goal

Each entry of your language says what its English says, its title is the term of `i18n/terms/<lang>.yaml`, and
each bound word of a translated page is the thing its entry tells of. The steps are in the files the context
names under `guide`, `rules` and `instructions`, and under `model_drafts` where a model wrote the entries' texts.
This book's rules are the files under `book_rules` and `book_writing_rules`. This file says how you write a round
here.

## Fix, and write no failure for a draft

Fix each fault in the file where it stands. Where a model wrote the texts, the context has `drafted_by_a_model`:
then you write no failure for the model's draft, the producer `translate-entries-cloudflare`, and what you cannot
fix in a text goes into your report. A failure would send the text back to the model, which is paid for each try.

## The terms are the finder's: a wrong one is a failure

A term with `status: decided` is the owner's and not the finder's. Never write a failure for it: a doubt about the
word goes into your report.

That rule holds for the model's draft alone. The producer `find-entry-terms` is an agent, and a failure for it
costs no call to a model. Before you read the entries, read each term of this story in `i18n/terms/<lang>.yaml`
as "The review" in the file under `instructions` says: each quote in its file under
`content/<story>/.terms-<lang>/`, and for each `unsourced` term the addresses the finder tried, in
`content/<story>/terms-<lang>.urls`. A term that is of another thing, or an `unsourced` that nothing bears out,
is a failure for `find-entry-terms`, with either source of the texts. You never change the terms file yourself,
and you put no term right in a title or a text: the finder changes the term, the glossary's translator is then
asked for the title and the text, and you are started again.

Read each line of the file the context names as `unbound`, where it exists, beside its sentence: the sentence has
no word for the thing, or you bind the word and remove the line. An entry under `held_back` is not yours.

## A round

Write it as "A round" in `workflows/translation/tasks/translation_reviewer/review_translation.md` says, step for
step, with the producers of your own task. A binding changes a producer's fingerprint here, though it changes no
stamp: where you bound a word or removed a binding in this round, the producer gets its new value as `after`.

## What comes back to you

- `lacks` with lines of kitap's check: Winslow ran the check after the two reviews passed. Yours are the lines of
  an entry, and of a page whose glossary ids differ from its English. Fix each, and write a new round.
- A task that is `BLOCKED` because the work "changed" some seconds ago: end and report, as `agents/winslow.md`
  says. The launcher starts you again.

## Done

`check_tasks` on your task says it is completed. The stamp is Winslow's: run no command with `--stamp`.
