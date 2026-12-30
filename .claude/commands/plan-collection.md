---
description: Plan a collection of stories, from its subject to a reviewed brief for each story, as its overseer. The owner agrees the scope, the stories and the briefs; "away" lets the overseer agree them
argument-hint: <collection id> [away] [the subject, or what to add]
arguments: [collection, mode]
disable-model-invocation: true
---

Plan the collection `$collection`. The arguments as typed: $ARGUMENTS

Below, `<collection>` is `$collection`. The plan is the folder `collections/.plan/<collection>/`. The workflow
`collection` makes the list of stories, and `briefs` a brief for each. You are the overseer. You start no agent by
hand: the launcher does. Read "The run" in `agents/overseer.md` and `agents/declined.md`.

With `away` as the second word nobody is at the terminal: at each stop below you read what the owner would read, agree
it yourself with `--by overseer`, and list each agreement in your last report. Without it, you agree nothing: you write
`--by owner` only after the owner has said so in words.

## Before the run

1. **The branch.** Run `git branch --show-current`. Where it is not `<collection>-plan`, run
   `./node_modules/.bin/harita worktree <collection>-plan`, and look into the folder it prints. Where that has no
   `workflows/collection/`, the workflows are not in `main` yet: stop, and say that they are merged first. Else stop
   with these two lines for the user: `cd <folder> && scripts/claude.sh`, then `/plan-collection` with the arguments as
   typed. A session cannot move to another folder.
2. **The server.** Where `curl -s -o /dev/null http://127.0.0.1:$(scripts/winslow-port.sh)/mcp` fails, run
   `uv run winslow serve --endpoints mcp ws --port "$(scripts/winslow-port.sh)"` in the background. Where you then
   have no `mcp__winslow__*` tools, ask the user once to type `/mcp` and connect `winslow`. Without them, abort.

## Each run of the launcher

- **Who rules.** Give each launcher below the line for the overseer's agent, one of these two:

  ```
  --rulings "The owner is at the terminal: rule what a source or a rule settles, else wait with for: person."
  --rulings "The owner is away: every ruling is yours."
  ```

  A failure that waits for a person you show the owner, and rule on it with `--again`, as `agents/declined.md` says.
- **The reports.** Each agent's report is the `result` of its file
  `.winslow/local/agents/<collection>-<agent>-<time>.json`. Where a stop names reports, read the last file of each.
- **The usage limit.** Where the reports of agents that failed say that the account's limit is reached, the launcher
  ends with `stuck:`, and nothing is wrong with the work. Run it again with `--session` once the limit is over.
- **The limit of reviews.** Where a task is `BLOCKED` at its limit, show the owner the last failures and ask what holds.
  Write the answer into `rules` of `scope.yaml`. Then the owner removes that reviewer's folder of rounds in
  `.winslow/local/reviews/`, and it reads the work anew once the launcher runs again with
  `--session`. With `away`, leave the task and name it in your report.

## 1. The scope

Where `scope.yaml` is missing, or the user typed something to add, write it with the user. Propose every value from
the subject, and from each earlier plan or decision the user names: a border that is settled there becomes a rule, since
no agent reads the earlier plan. To add a story to a collection, add a part that covers what is new: only its surveyor
is asked.

```yaml
title: "<the subject>"
first: "<YYYY>"
last: "<YYYY>"
angle: "<what leads, and what is told only where it matters to that>"
max_pages: 50            # the most pages of one story, phase pages counted
parts:                   # each part gets a surveyor
  - id: <part>
    covers: "<the places, the years and the kinds of event>. About <count> events."
rules:                   # the owner's rules for every story
  - "About <count> stories."
  - "<a rule>"
```

Together the parts cover the whole subject, and no two cover the same. Where one part is a kind of event and not a
place, such as the crimes against civilians, a rule says that it lists them wherever they happened. No part has more
than about 120 events: divide a larger one, since one agent reads every proof of a part.
The counts are guides for the surveyors and the planner, and no check reads them.

**Stop**: show the scope and wait. The parts give the first workflow its tasks, so a later change of them needs a new
session.

## 2. The stories

Run `uv run python launcher.py collection <collection> --most 8` in the background, with its output in a file.
When it ends, `agree-stories` alone may be left. Any other task that is left you put right, and run the launcher again
with `--session`.

**Stop**: show the table of `plan.md`, what it leaves out, and the close calls in the reports of the planner and the
historian. Give the path of the page. The owner reads it and answers.

- The owner agrees: `uv run python -m story.tools.agree_collection <collection> --stories --by owner`. Check the
  session's tasks and end it.
- The owner changes something: write it into `rules` of `scope.yaml`, so that no reviewer undoes it, and run
  `uv run python -m story.tools.owner_change <collection> stories "<the change>"`, which asks the planner. The rule
  alone asks nobody. Then the launcher again, and this stop again.

## 3. The briefs

Run `uv run python launcher.py briefs <collection> --most 8 --starts <the number of stories plus 6>`: one
planner answers the corrections of every story, and six starts would run out. Start a new
session, never that of an earlier list.

- **It ends with stories the owner has not agreed.** A correction changed what a story owns. **Stop**: show what
  changed in `plan.md` since the last agreement, `git diff` where it is committed. Once the owner agrees, run
  `uv run python -m story.tools.agree_collection <collection> --stories --in-briefs --by owner`, and the launcher again
  with `--session`. Where the owner wants it otherwise, run
  `uv run python -m story.tools.owner_change <collection> wish <story> "<the change>"`, and the launcher: the planner
  carries it out, and this stop comes again.
- **A correction was answered "needs a split".** Its event is in no list yet. Read each planner's report for these
  before the briefs are agreed, and show them at the stop.
- **It ends with `agree-briefs` alone.** **Stop**: show one table, with each story, its pages, its phase pages, the
  pages `stories.yaml` gave it, and its notes. Name each section end that rests on Wikipedia.
  - The owner agrees: `uv run python -m story.tools.agree_collection <collection> --briefs --by owner`, with
    `--except <story> ...` for the ones held back.
  - The owner changes a brief: `uv run python -m story.tools.owner_change <collection> brief <story> "<the change>"`,
    then the launcher again. The writer is asked, and both reviewers read it again.

**A split or a merge of stories** is made by no task of `briefs`. Before the stop of the briefs, look for one that is
asked for: `grep -rn "needs a split" collections/.plan/<collection>/stories/*/corrections.yaml`. Where the owner
wants it:

1. End the session of `briefs`.
2. Run the launcher for `collection`, in a new session: the historians read what `briefs` changed in the lists.
   Until they have passed the stories, the tool of the next step refuses.
3. Run `uv run python -m story.tools.owner_change <collection> stories "Split <story> at <event>."`, and the launcher
   again with `--session`.
4. The stop of 2 comes again. Once the owner agrees, start a new session of `briefs`. A story that did not change keeps
   its brief.

## 4. The hand-over

For each story that is to be built, in the order the user wants, give the user these lines:

```
./node_modules/.bin/harita worktree <story>
cd <the folder it prints>
uv run python -m story.tools.hand_over <this folder> <collection> <story>
```

Then `/build-story <story>`. `outline` finds the brief and goes on with its own sources. From the hand-over on the brief
is the story's, and the collection does not follow it: where a later run changes the events of a story that was handed
over, name the story and the change in your report, and write into no story's folder.

## At the end

Keep the folder of this checkout until no story will be added: the rounds of the reviews and the fetched pages lie in it
and in no commit. Without the rounds every brief is reviewed again.

Commits are the user's. At each stop give the user one commit command that names `collections/.plan/<collection>`.
Report the stories, their pages, the cost from `.winslow/local/agents/costs.jsonl`, and what broke or had to be worked
around.
