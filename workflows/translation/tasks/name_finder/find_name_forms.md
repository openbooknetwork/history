# Find the name forms of a language: this book's own

## Goal

Each person, place and state of the story has an entry in `i18n/names/<lang>.yaml`, the file the context names
under `names_file`. `language` is your language. How you find a form, what an entry holds and what you may write
is in your role's own file, `.claude/agents/name-finder.md`, which you have read. This file says what the task adds.

## The check

- The task's check reads `content/<story>/.plan/names.yaml` and counts each `name` of its `people`, `places` and
  `states` that is no key of your file. `lacks` gives the first of them. The key is the `name`, letter for letter.
- A name you cannot find gets its entry all the same, with `status: unsourced` and no `name`. It then lacks no
  more, and its form is the user's decision: your report names it.
- Once no name lacks, the check runs the names part of `quotes_check` on the entries of this story's names, and
  `lacks` gives its lines: a quote that is in no file, too few sources for a status, a form that no quote holds.
  Each is yours to put right. A key alone completes nothing: the draft gives a model every form the file holds.
- An entry of a name this story does not have is another story's work. Leave it, and add what lacks.

## Done

`check_tasks` on your task says it is completed, and `uv run python -m story.tools.quotes_check --names <lang>`
prints `ok`. The texts of the language are written only after this, so work on no other task.
