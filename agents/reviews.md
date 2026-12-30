# Reviews

For every agent whose task writes a review round, in any workflow. Your task's file says what you look for, the key
each failure names, and what you may fix. A producer answers a review as `agents/making.md` says. A reviewer that
changed a producer's work also names its change: in the build and the glossary as `agents/build-fixes.md` says, whose
tool prints `after` and `changes`, and in the plan and the pre-plan as "Your own change in the plan and the pre-plan"
below says.

## Fixing while you review

1. Fix in the producer's file every fault you can show from a source's line or a rule, however small, where the fix
   needs no new research: a wording, a quote you have read in its file, a date or a figure the source gives, a name in
   its form. List it under `fixed`: what it is about, under the key a failure would use, and in `did` the old, the new
   and what shows it.
2. Every other fault, or one you are not sure of, is a failure: what it is about, and what it `says`. Say what you
   found, so the producer does not search again.
3. Fix only the files of the producers you review. Where a script writes the file, change the script and run it: a
   file says so in its first line, and a rerun undoes a hand edit. A fault in any other file, such as a file of the
   plan in the build, goes into your report.

```yaml
fixed:
  - page: jargeau
    did: "The marker's note gave 12 June 1430; the source gives 1429."
```

## A round

4. Write one file for each entry of `files` in the context, under its exact name, with its `fingerprint` in double
   quotes, also for work that passes: it has `failures: []`. Put every text in double quotes, with `\"` for a double
   quote inside.
5. Make the folder `.review-<n>.tmp` beside the folder the context gives under `write`, with `mkdir -p`, and `<n>` the
   number in that folder's name: before a first round, the folder around it is not there either. Write the round
   there, move it to the `write` path with one `mv`, so Winslow never reads half a round, and check the task. Never
   edit a round where it lies: Winslow does not read it again.

```yaml
failures:
  - page: jargeau
    says: "The route leaves Selles to the north; Laval has her ride east to Romorantin first."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
```

## Your own change in the plan and the pre-plan

For a reviewer of `plan`, `pre-plan`, `collection` or `briefs` that changed a producer's work in this round. Do these
steps after your last edit of that work, before you write the round.

6. Check your change yourself, now: once you name it, Winslow asks you for no new round on it. Read each entry you
   changed, whole, in the file as it now stands. Set each date, figure and name you put in beside the quote of its
   claim or the line of its source. Run each tool your task's file gives for a fix of yours.
7. Run the line of each producer whose work you changed. It prints the fingerprint of that work as it now stands.

   ```
   uv run python -m story.fingerprint <story> page-list <section>
   uv run python -m story.fingerprint <story> claims <section>
   uv run python -m story.fingerprint <story> plan <section>
   uv run python -m story.fingerprint <story> battle-plan <section> <battle>
   uv run python -m story.fingerprint <story> map-design
   ```

   In `collection` and `briefs` the work is `events <part>`, `stories` or `draft <story>`:

   ```
   uv run python -m story.fingerprint --collection <collection> draft <story>
   ```

8. Write what the line prints as `after` in that producer's file of your round, in double quotes. Write `after` only
   for a producer whose work you changed yourself in this round, and never `changes`. For a producer you did not
   change, write no `after`: it would pass work that you did not read. Where a step makes you change the work again,
   run the line again and write its new answer.

```yaml
failures: []
fixed:
  - page: patay
    did: "The route's passage named line 4410; the stations stand at line 4402."
actioned: false
fingerprint: "9c2e41d0"   # the fingerprint the context gives for this file
after: "b81f30aa"         # what the line prints after your last edit
```

## A later round

9. The context gives your last round under `review`, where there is one, and what changed under `changed`, in the
   producer's entry of `files`: each sentence that differs from the version your last file stands for, old and new,
   with who changed it under `by` and what that fix `did`. Where it says "read in full", read the work in full. Where
   `changed` no longer fits the file, check the task first. Read your last failures against their fixes, and what
   changed. A change of yours that your last round named with `after` is not listed: you checked it when you made
   it. What a round passed stands: reopen it for a fault a source or a rule shows, however small, never for taste,
   and never undo a fix of yours because an earlier round passed the text. A review that finds something new each
   round never ends.
10. A failure of yours may carry a `reply`: the producer's reason to leave the work as it is. Where the reason holds,
    drop the failure. Where it does not, write the failure again and say why the reason fails.
11. Your last file may hold the overseer's rulings on failures a producer declined, as `agents/declined.md` says: a
    `ruling` with its `reason` on a failure it upheld, and under `ruled` each failure it dropped, with the reason.
    Read both. An upheld failure's `reply` is ruled on already: the failure stands until the work puts it right.
    A dropped failure is not written again while what it names, such as its page, stands as it was. Copy the
    `ruled` list of your last file into your new file for that producer, as it is, so that each later round still
    knows what was dropped: Winslow does not read the key.
