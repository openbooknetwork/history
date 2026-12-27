# Translate the story: this book's own

## Goal

The story stands in the language: every page's text and every string. The steps are kitap's, in the file the
context names under `guide`. This book's rules are the file under `book_rules`, with the part of your language.
This file says what the workflow adds.

## What the workflow does for you

- `story.yaml` lists your language already: Winslow added it. Never change that file.
- The names have their forms: the name finder of your language is done. A name of the story with no form is a
  fault of its entry: report it, and write the page all the same.
- The stamp is Winslow's, after the review. Run no command with `--stamp`.

## The check

The task's check counts three things, and `lacks` gives the first of them:

- a page with no `text/<lang>.md`;
- a catalogue of the story's folder, or of an image of `content/shared/images/` the story shows, that is not
  written or holds a key with no value;
- for a language of another script than the Latin one, a marker label or a battle's commander with no key in
  your language's catalogue: `uv run python -m story.tools.name_keys <story> <lang>` prints each. A language of
  the Latin script fills only the keys whose form differs from the English, as "Marker labels and commanders" of
  `agents/translator.md` says, and the check counts none of them: whether a form differs is yours to judge.

## Done

`check_tasks` on your task says it is completed, after kitap's two checks of step 5 printed `ok`. The reviewer
starts once you have ended, so end only when your work is whole.
