# Name the people of the battle plans

## Goal

The names file, which the context gives under `file`, names every commander of every battle plan. A battle plan is
written after the names are decided, and may name a commander whom no claim of its section names.

## Reads

- The context gives under `unnamed`, for each such battle, the commanders the names file does not name, and under
  `commanders` every commander text of that battle's plan.
- The plan, `content/<story>/.plan/<number>-<section id>/battles/<battle id>.yaml`, and the source lines it names
  for each unnamed commander.
- The claims of the battle's section alone, `content/<story>/.plan/research/<number>.yaml`.
- `content/<story>/.plan/rules.md`, the standing rules of this story.
- The form of an entry, and the rule of two people of one name:
  `awk '/^## /{p=/Writes|How/} p' workflows/plan/tasks/names/decide_names.md`

## How

A commander is named where the forms of the file's entries hold every word of his name that has a capital letter:
his entry's `name`, an `also` or a name of `forms`, and the name of a place or a state for an "of Diyarbekir". What
follows a comma or a bracket in the plan's text says who he is and is not read.

For each battle of `unnamed`:

1. Look for each unnamed commander in the file first. Where he has an entry and the plan writes him another way, a
   title before his name or a first name the entry lacks, give the entry that form under `also` if a text may write
   it by the story's rules. If it may not, change nothing and report it.
2. Where he has no entry, give him one under `people`: the form English scholarship uses today, the few words that
   say who he is, and `claim`, the earliest claim that names him, or the battle's `section` where no claim does. His
   `who` says only what the plan's source lines say.
3. Then read every text of `commanders` for that battle against the entry it falls under. A commander who shares a
   name with an entry is that entry's man only where a source says so in its own words. Where none does, he gets an
   entry of his own, each `who` says what it rests on, and an entry of `checks` with `needs` tells the two apart.

## Limits

Write the names file and no other. A commander the plan writes wrongly is the battle coordinator's: report it with
the battle, the text and the form the names file gives.

## Done

The check of the task passes once the file names every commander of every battle plan.
