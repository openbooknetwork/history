# Reviews

For every agent whose task reviews another agent's work through Winslow, and for every agent whose work is
reviewed so. Your task's file says what you look for, the faults you may fix yourself, and what each failure names.
This note says how a review is written, round by round, and how a producer answers it.

## Fixing while you review

A fault you can put right from where you stand, with no research of the producer's, you put right yourself in the
producer's file: a wording, a quote you have read in its file, a date or a figure the source gives, a name in its
form. List each such fix in your round file under `fixed`, with what it was about and what you changed, and the
producer is not asked about it. Each entry names what it is about with the same key as a failure, as your task's
example shows:

```yaml
fixed:
  - page: jargeau
    did: "The marker's note gave 12 June 1430; the source gives 1429."
```

A fault you cannot fix so, or one you are not sure of, goes into your review as a failure, and the producer puts
it right.

## Naming your change

This holds in the build workflow and in the glossary workflow, whose producers take typed changes.

When you change a producer's work, run the line for that producer after your last edit, with the fingerprint the
context gives for its file, and after `--round` the path the context gives under `write`:

```
uv run python -m story.fingerprint <story> texts <section> --since <fingerprint> --round <write>
uv run python -m story.fingerprint <story> maps <section> --since <fingerprint> --round <write>
uv run python -m story.fingerprint <story> images <section> --since <fingerprint> --round <write>
uv run python -m story.fingerprint <story> battle <section> <battle> --since <fingerprint> --round <write>
uv run python -m story.fingerprint <story> zones --since <fingerprint> --round <write>
uv run python -m story.fingerprint <story> entries --since <fingerprint> --round <write>
uv run python -m story.fingerprint <story> entry-images --since <fingerprint> --round <write>
```

It checks your change before it prints. It runs the names check and the linter on the files you changed. Where
they report, it prints their lines and "not checked", and no `after`: put them right and run it again. Where they
report nothing, it prints three lists: each sentence that differs, old and new; every earlier `did`, of any
reviewer, for a page of those sentences; and each new sentence of a text that follows a source's wording closely.
The zones, and a glossary's entries and their images, are listed and not checked.

Then it prints two lines, such as `after: "b81f30aa"` and `changes: [fact, wording]`. Copy both into that producer's
file as they are: the tool computes the types, and you never choose or change one. Where it prints "no change",
and for a producer you did not change, write neither line. Where a signal's context gives `retype`, a block's too,
put each line it gives in place of yours in the file it names, change nothing else, and check again. Where it
gives `unchecked`, do for each file what its lines say, and check again.

Never change a round file where it lies: Winslow reads a round again only when its folder changes, and a file
edited in place is not read again. Write the whole file anew beside it, under a name that starts with a dot, and
`mv` it over the old one, such as `mv review-2/.new.yaml review-2/write-texts-a7017546.yaml`.

The types say which reviewers read the work again, so only those a change concerns do:

- `wording`: words alone, every date, figure, name, link and "not" kept: a text, a marker's note or label, a route's
  or a unit's name, a caption. A name added or dropped is a `fact`.
- `fact`: what the story claims: a date, a figure, a name, a side, who holds a zone, a source, which zones, routes
  and markers a page shows.
- `geometry`: where a thing is drawn: a border, a route's line, a marker's or a unit's place, size or facing.
- `layout`: how a page is framed and drawn: its box, an icon, a line's style, a unit's rows.

A change of a section's text has six types in place of the first two. The reviewers of a text sit in three
compartments, in the order of the build, and the tool names a change by the compartment of the reviewer that made
it:

- `section-fact` and `section-wording`: a change by the fact checker or the section reviewer of the section.
- `story-fact` and `story-wording`: a change by the editor, the reader or the story auditor.
- `revise-fact` and `revise-wording`: a change by the fact seat or the wording seat, the two last tasks of the
  build.

A change of a later compartment asks no reviewer of an earlier one. A story built before these names keeps `fact`
and `wording` for its texts: write what the tool prints.

## Check your own change

A reviewer of an earlier compartment does not read your change. Before you write your round, or before you
say that your work is done, do these steps after your last edit, in one turn where you can.

1. Run the line of "Naming your change" for each producer you changed. Put right what its checks report,
   and run it again. Copy `after` and `changes` into your file.
2. Read each paragraph you changed, whole, in the file as it now stands. Where you cut or changed the end
   of a page, read that page's last paragraph and the first paragraph of the next page.
3. For each sentence you wrote, do three things. Name to yourself the person each "he", "his", "she", "her"
   and "they" points to. Split the sentence where it reads squeezed. Give each person and place it names a
   few words on who or what it is, where this page has none yet.
4. For each date, figure and name you put in, set your words beside the quote of its claim or the line of
   its source, with every "about", "some" and "perhaps" of that quote. Write the claim's id, or the file
   and the line, in `did`.
5. For each earlier `did` the tool prints for a sentence you changed, keep what that fix was made for.
   Where you cannot, undo your change and write a failure that names that `did`.

## Where a fix goes

This holds in the build workflow.

Fix only in the files of the producer you review. The plan's files, the claims, the names, the map design and the
section's plan, are the plan workflow's: a fault in them goes into your report, never into a fix.

Where a script writes the file, a page generator of `.plans/` or a battle's generator, the fix goes into the script,
and you run it: the file shows the change, and the next run keeps it. A file says it is written by a script in its
first line.

## A round

You change the producer's work only as "Fixing while you review" says. Every other fault goes into your review, and
the producer puts it right. A review is a folder, a round. Write in it each file the context gives under `files`,
under exactly that name and with the `fingerprint` it gives for that file in double quotes, also for work that
passes. Your task gives the files and an example of one:

```yaml
failures:
  - page: jargeau
    says: "The route leaves Selles to the north; Laval has her ride east to Romorantin first."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

- Each failure has what it `says`, and the thing it is about under the key your task gives, where it is about one.
- Put every text in double quotes, with a `\"` for a double quote inside.
- Work that passes has `failures: []`.

Write the round in a folder `.review-<n>.tmp` beside the folder the context gives under `write`, with `<n>` the
number in that folder's name. Then move it to the `write` path with one `mv`, so Winslow never reads half a round.

Then check the task again.

## A later round

The context gives the folder of your last round under `review`, where there is one. A round after the first checks
what changed: each failure of the last round, against the producer's fix, and what the producer added or changed
since. This includes your own fixes of the last round. In the build workflow an untyped change of yours asks you
again and a typed one does not; in the plan and pre-plan workflows your own change always asks you again. What a
round passed stands: a new failure in it is only for a fault the story turns on, such as a wrong date, a wrong side
or a figure no source gives. A review that finds new faults each round never ends. This limits failures of taste
alone. A fault you can show from a source's line or a rule is never left: fix it, or fail it where you cannot,
however small, and never undo a fix of yours because an earlier round passed the text.

The context lists what changed under `changed`, in the producer's entry of `files`: each sentence that differs from
the version your last file stands for, old and new, with who changed it under `by` and what that fix `did`. Where
it says "read in full", read the producer's work in full. For each changed sentence that holds a date, a figure or
a name, the fact checker opens the passage and writes its line.

## When your work is reviewed

A reviewer puts a small fault right in your file itself, and lists it under `fixed` in its review: keep that change.

Where a last review has failures, the task asks you again: the context gives them under `failures` by reviewer, and
your review file of each reviewer under `reviews`. Put each right, where your task says, and write nothing into the
review file: Winslow sees the change and asks the reviewers again. A fix for one reviewer asks every reviewer again.

Where your work stands as it is, leave it unchanged for that failure, add `reply` to it, saying why, in double
quotes, and set `actioned: true` in that reviewer's file: a person then decides. Do this only for failures you leave
unchanged, and change nothing else in the file. Where the task is blocked because the limit of reviews is reached,
set nothing: a person resolves it.
