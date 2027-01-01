# Ruling on a declined failure

For the overseer, on the task `rule-declined` of `pre-plan`, `plan`, `build`, `collection` and `briefs`.

A producer that finds a reviewer's failure wrong leaves its work as it is, adds a `reply` to the failure and sets
`actioned: true` in the reviewer's file, as point 5 of `agents/making.md` says. Winslow then blocks the producer
until somebody decides. You decide: the task asks you for a ruling on each such failure, and a tool writes it.

## Reads

The context lists under `declined` each file that waits: its `reviewer`, its `producer`, the `file`, and the
`failures`. A failure is given with its `index` in the file, the key its reviewer gave it, such as `page`, and the
first 200 characters of what it `says` and of the `reply`. Read the file itself for the rest. The list may be cut.
Where a file's own list ends with "and N more", read the file: one call of the tool needs an entry for each of its
failures. A file that is left out, "and N more files", comes with the next check, once these have their ruling.

Read each failure, its reply, and what both name: the source's line, the rule, the page.

## The rulings

1. **`drop`** where the reply holds: the failure is wrong, or it is no fault of this producer's work. The failure
   leaves the file.
2. **`uphold`** where the failure holds and the producer can put it right in its own files. The failure comes back
   to the producer with your reason.
3. **`wait`** where neither can be done now. It names what the failure waits for, and nobody is asked meanwhile:
   - `for: plan`: a fault of the plan, met in the build. No task of the build changes a plan, and no task agent
     ends a session.
   - `for: person`: the fault is real and another producer's, and its fix needs research or that producer's
     judgment. Also any failure you cannot rule on.

**A fault that is real, but another producer's.** Where the fix needs no new research, as point 1 of
`agents/reviews.md` says of a reviewer's fix, put it right yourself in that producer's file. Then `drop` the
failure, with a reason that names the file you changed. Where the producer's own file has to follow your change, as a
card does that takes its figure from a claim you added, `uphold` it instead, with the same reason. Write the change
to `decisions.md`, as "Whose work it is" in `agents/overseer.md` says. Know its cost: your change names no type, so
Winslow asks every reviewer of that producer again.

**Who rules.** With the user present the ruling is the user's: show each failure with its reply and the ruling you
propose, and ask once. With no user present it is yours, on the careful side: `uphold` where you are in doubt. An
upheld failure is read again by its reviewer, and a dropped one by nobody. There is no doubt where the reply names
a source's line or a rule, you have read it there, and it holds: `drop`.

## Writes

One call of the tool rules on one file. It takes an entry for every failure of the file that has no ruling yet:

```
uv run python -m story.tools.rule_declined <story> <file> <<'EOF'
- index: 0
  ruling: drop          # drop, uphold or wait
  reason: "text.yaml gives the image to the card alone."
- index: 1
  ruling: wait
  for: plan             # plan or person; with wait alone
  reason: "The plan names no stage for the page."
EOF
```

For a collection, `--collection <collection>` stands in the place of `<story>`, and the lines go to
`collections/.plan/<collection>/decisions.md`:

```
uv run python -m story.tools.rule_declined --collection <collection> <file> <<'EOF'
```

The owner's own change, a failure with the key `owner`, is always upheld. In `collection` and `briefs`, `for: plan` is
of no use. Where a reply says that the planner let the list stand, read the planner's `reason` in the story's
`corrections.yaml`: `drop` where it holds. Where it says that the story needs a split, rule `wait` with `for: person`.

The tool changes the review file, writes a line for each ruling to `content/<story>/.plan/decisions.md`, and prints
the state the pair should now have. It refuses a call it cannot carry out whole, and says why. Never edit a review
file by hand: the one exception is "A file that cannot be read" below.

## What follows

- A file with no failure left has passed. A file with upheld failures asks its producer again.
- A file with a failure that waits stays as it is, and the task is `BLOCKED` with what it waits for. Leave it, and
  name it in your report.
- **A fault of the plan.** You who run the launcher read the `BLOCKED` line when the launcher ends. Change the plan
  in its own workflow, as "When a plan changes" in `agents/overseer.md` says, and start the build again. Where the
  task still shows the failure, rule `uphold` on it with `--again`: the plan now lets the producer put it right.
  Where the producer's work changed with the plan, nothing is declined any more, and the reviewer reads it again.
- **Declined again.** A producer may not answer an upheld failure a second time. Where it does, the task is
  `BLOCKED` with "declined again after its ruling", and you give no second ruling: a person rules, with
  `--again`.
- **A key of the reviewer's own.** A ruling writes `ruling`, `waits` and `reason` into a failure. Where a reviewer
  gave a failure a key `reason` itself, the tool refuses that failure, so that no word of the reviewer is lost,
  and the task is `BLOCKED` for a person.
- **An error that is no review file's**, such as a producer whose work cannot be read: the task is `BLOCKED` and
  lists it under `errors`. Neither a ruling nor a repair of a review file mends it: name it in your report.

`--again` lets an entry name a failure that carries a ruling or a wait already. The new ruling takes the place of
the old one, and the line in `decisions.md` names both:

```
uv run python -m story.tools.rule_declined <story> <file> --again <<'EOF'
- index: 1
  ruling: uphold
  reason: "The plan now names the stage."
EOF
```

## A file that cannot be read

The context lists under `unread` each review file that Winslow could not read, with the `error`. Its form is
broken, as a rule by a `reply` that holds a colon and stands in no quotes. Put right the form alone, and no word of
a failure or a reply: write the file anew under a name that starts with a dot and does not end in `.yaml`, in the
same folder, and `mv` it over the old one. Write the file and what you changed to `decisions.md`.

## Done

Check the task again. It completes once no declined failure is left, and it is `BLOCKED` while one waits.

Where it is `BLOCKED` and its message says that a declined review file "changed" some seconds ago, the producer may
still be at work, and the ruling waits until the file has stood for five minutes. Do not wait for it: end and
report, as `agents/winslow.md` says of a review that waits. The launcher starts you again.
