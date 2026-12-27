# Review a translation: this book's own

## Goal

The language says what the English says, in every page text and every string. The steps are in the two files the
context names under `guide` and `instructions`. This book's rules are the file under `book_rules`. This file says
how you write a round here.

## Fix, and write no failure for a draft

Fix each fault in the file where it stands. Where a model wrote the texts, the context has `drafted_by_a_model`:
then you write no failure at all, and what you cannot fix goes into your report. A failure would send the text
back to the model, which is paid for each try.

## A round

1. Call the tool `review_files` with the session and your task's key. It gives your folder, the number of your
   next round, and for each producer you review the name of its file and its fingerprint.
2. Write one file for each producer, under its exact name, as "A round" in `agents/reviews.md` says: with its
   `fingerprint` in double quotes, `failures: []` where the work passes, and `actioned: false`.
3. Where you changed a file of the language in this round, call `review_files` once more after your last change.
   A producer whose fingerprint is now another one gets that new value as `after`, in double quotes, in its file.
   These producers have no types of change, so you write no `changes`.
4. Make the round in a temporary folder and move it to its place with one `mv`, as step 5 of "A round" says.
   Then check your task.

## What comes back to you

- `lacks` with link faults: each is yours to fix. Code never chooses the word that carries a link.
- `lacks` with lines of kitap's check: Winslow ran the check after your last round passed. Fix each, and write a
  new round.
- A task that is `BLOCKED` because the work "changed" some seconds ago: end and report, as `agents/winslow.md`
  says. The launcher starts you again.

## Done

`check_tasks` on your task says it is completed. The stamp is Winslow's: run no command with `--stamp`.
