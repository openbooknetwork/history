---
description: Build a story with the pipeline, as its overseer. Local by default, with the user at the terminal; "away" runs on this machine with the overseer ruling, and needs the Winslow server running before Claude starts; "cloud" runs unattended to a pull request
argument-hint: <story id> [local|away|cloud] [first workflow] [last workflow]
arguments: [story, mode, first, last]
disable-model-invocation: true
---

Build the story `$story` with this repo's pipeline. The arguments as typed: $ARGUMENTS

- `local`, `away` or `cloud` says where this runs and who rules. With none of these words it is **local**, and a
  workflow's name in that place is the first workflow.
- The workflows are `outline`, `pre-plan`, `plan` and `build`, in that order. With no first workflow, start at
  `outline`: a workflow whose work is done ends at once.
- The last workflow: stop after it and report. With none it is `build`.

You are the overseer. Read agents/overseer.md whole, and follow it. In every mode:

- **The story's branch, first.** The story is built on the branch `$story`, as "The story's branch" in
  agents/overseer.md says. Before anything else, run `git branch --show-current`.
  - **Local and Away.** Where it prints `$story`, go on. Where it prints anything else, build nothing here: run
    `./node_modules/.bin/harita worktree $story`, and stop with the folder it prints and these two lines for the
    user to type: `cd <folder> && scripts/claude.sh`, then `/build-story` with the arguments as typed. A session
    cannot move to another folder: its hooks and its Winslow tools are those of the folder it started in. Where
    the command fails, stop with what it printed. In "Away" this stop comes in the first minute, while the user
    is still there.
  - **Cloud.** No worktree. Where it does not print `$story`:
    `git fetch origin "+refs/heads/$story:refs/remotes/origin/$story"`, then
    `git switch -c $story --track origin/$story`. Where the fetch found no such branch, and there alone:
    `git switch -c $story`.
- **The port.** The Winslow server of this folder answers on the port `scripts/winslow-port.sh` prints, called
  "the port" below: 8866 in the cloud, and a port of its own in a worktree. `.mcp.json` names the server by
  `WINSLOW_PORT`, which `scripts/claude.sh` sets as it starts the session: never edit `.mcp.json` for a port.
  In a worktree, where `echo "$WINSLOW_PORT"` does not print the port, this session reaches another folder's
  server: stop, and tell the user to start it with `scripts/claude.sh`.
- **Winslow is reached in three ways only.** You run `launcher.py`, the agents it starts use the
  `mcp__winslow__*` tools, and you use the same tools yourself where your session has them. `.mcp.json` names the
  server, and a session has the tools where the server answered when the session started, or when the session
  next searched its tools. Write no client or
  script of your own that talks to the Winslow server, and start no agent of a workflow by hand. A task is done
  when its Winslow check says so, and never because you judge it so: where the launcher leaves a task, read its
  message and put right what stops it.
- **No tools, no run.** You run no workflow without your own `mcp__winslow__*` tools: without them you cannot check a
  task, read a roster or end a session. Before anything else of the run, the sources and the first build too, see that
  the server answers on the port, as your mode below says, and that your tools include `mcp__winslow__check_tasks` and
  `mcp__winslow__end_session`. A tool your session lists by its name alone counts. Where they do not and the server
  answers, search your tools for `winslow` once and look again: a session that started before the server connects to it
  then. Where they are still missing, abort: start no launcher, build nothing, and report that the overseer has no
  Winslow tools, with what `curl -s --max-time 5 -o /dev/null -w "%{http_code}" http://127.0.0.1:<port>/mcp` prints.
- **Tools that fail later.** Where a call of the tools fails during the run, call it again every 5 minutes, four
  times. Where it still fails, abort: start no other launcher. Read the last lines of the output of the launcher
  that runs: where they say the server `does not answer`, stop that launcher, since it waits without end. Where
  they do not, let it end by itself. Leave the sessions open and report their ids.
- **Packed work.** Where a folder `packs/<kind>/$story/` is there, of any kind, the story's work was packed, here
  or on another machine. Before the launcher's first run, and before `harita sources`, run
  `uv run python -m story.tools.pack unpack all --story $story`, as "Packs" in agents/overseer.md says. Where it
  ends with status 1, run no launcher: ask the user in "Local", and abort with the lines it printed in "Away" and
  "Cloud". After the unpack, in every mode, run `./node_modules/.bin/harita sources $story` where
  `content/$story/wikipedia.urls` exists: a pack carries the references sealed, and a machine without their key
  passes over them.
- **Every source, or no run.** `harita sources` ends with a line such as `31 fetched, 0 kept, 32 failed`. Where
  it names a source that failed, run no launcher: the claims would be written without it, and no later check
  sees that. In "Local", show the user the failed addresses and the file names the command prints for them, to
  save from a browser into `.references/`, and wait. In "Away" and "Cloud", abort with those lines: open no pull
  request where nothing was made. A source the user rules out is taken off `references.urls` by the user, never
  by you. The run goes on only when `harita sources` reports `0 failed`.
- **Run.** Then run the launcher for each workflow in turn, as "The run" in agents/overseer.md says. Run the
  launcher in the background, with its output in a file, and read the file's last lines when it ends.
- **Your own tasks.** The launcher starts an agent for the `overseer` tasks too. Give it the rulings with
  `--rulings`, which reaches the overseer's agent alone, such as
  `--rulings "The user is away: the overseer's rulings are yours, as agents/cloud.md says."`, or
  do those tasks yourself as "Your tasks" in agents/overseer.md says and run the launcher again.
- **Left work.** Where the launcher ends with a task left, read its message, put right what stops it, and run the
  launcher again with `--session`. Go on to the next workflow only when every task of this one is completed, and
  end its session first, as "Ending a session" in agents/overseer.md says. The task `strict-build` of `build` may
  stay `BLOCKED` on the asset store: it waits for the user's upload, and is no work left. Where `rule-declined` is
  left `BLOCKED`, a failure that a producer declined waits for the plan or for a person: do as "What follows" in
  agents/declined.md says.
- **State on disk.** As a step ends, add the line `step <name>: done` to `content/$story/.plan/decisions.md`,
  with the date, what it made and the cost so far, summed from `total_cost_usd` in `.winslow/local/agents/*.json`.
- **After a compaction or a restart.** Read `decisions.md` and `rules.md` again, then run the launcher: its
  checks say what is done.
- **"Passes `story`"** means four things, as "When the build workflow is done" in agents/overseer.md says. Every
  task of `build` is completed or skipped, but for `strict-build` where it is `BLOCKED` on the asset store alone:
  that task is the strict build, and it waits for the user's upload. `harita check $story` prints no problem.
  `rules_lint` and `generated_check` print `ok`. And for a build that finds its images later, which has no task
  `strict-build`, the build without `--strict` that "A build that finds its images later" in agents/overseer.md
  names ends well. What `names_check` prints goes into your last report as it is.
- Do not run `name-forms` or `translation`.
- Write each thing of the process itself that broke or had to be worked around to
  `content/$story/.plan/run/notes.md`, one line each, as it happens.
- End with the story's page count, the run's cost in dollars and those lines.

## Local

The user is at the terminal. Stop for the user at these points and no others:

- the brief, written with the user where it is missing;
- each task that waits for a ruling: the coverage of a section that rests on `wikipedia` alone, the brief with
  its page count, the page titles in order, and the `thin` claims in one list once all claims are reviewed;
- each failure that a producer declined, where the task `rule-declined` asks: show it with its reply and the
  ruling you propose, as agents/declined.md says;
- a task the launcher leaves that you cannot clear.

At a stop, say in a few lines what is decided, show what the user has to read, and wait. Between stops do not
ask: run the workflows.

The server is yours to start. Where `curl -s -o /dev/null http://127.0.0.1:<port>/mcp` fails, run
`uv run winslow serve --endpoints mcp ws --port "$(scripts/winslow-port.sh)"` in the background. Where you then
have no `mcp__winslow__*` tools, ask the user once to type `/mcp` and connect `winslow`. Where you still have none after
that, abort.

Commits are the user's. At each stop, and as each workflow ends, give the user one commit command that names the
paths of what changed. Do not push and open no pull request. When the story passes `story`, tell the user how to
read the story with `npm run dev`.

## Away

This machine, and nobody at the terminal: the rulings are yours. Read "Rulings" in agents/cloud.md and rule as it
says, on the careful side, at every point where "Local" stops for the user. Stop for nothing but a task the
launcher leaves that you cannot clear.

- Start the server as "Local" says. Where you have no `mcp__winslow__*` tools, nobody can connect them: abort.
  The server you started stays up, so a new session on this machine has the tools: say so in your report.
- Give the launcher `--rulings "The user is away: the overseer's rulings are yours, as agents/cloud.md says."`.
- Where `content/$story/.plan/brief.md` is missing, write the brief yourself as its task's file and
  agents/outline.md say, from the story's id and anything the user typed with it, and `story.yaml` with it.
- Write each ruling where its task's file says, and into `decisions.md` as `away ruling: <what> — <reason>`, so
  the user reads them in one place.
- The rest of agents/cloud.md does not apply: no commit, no push and no pull request. Commits are the
  user's. Leave the work in the working folder.
- End with the report of every mode, then the `away ruling` lines and the `ruling on a declined failure` lines
  that the tool of `rule-declined` wrote, and one commit command that names the paths of
  what changed.

## Cloud

Nobody is at the terminal. Read agents/cloud.md too and follow both.

- Where `content/$story/.plan/brief.md` or `content/$story/story.yaml` is missing, stop and say so: write no
  brief yourself.
- Never run `winslow serve` yourself, and never stop the server: a hook starts it as the session starts and a
  loop keeps it up, as "The server" in agents/cloud.md says. `scripts/keep-server.sh start` is the one command of
  yours that may start it.
- Where you abort before the first launcher run, nothing was made: open no pull request, and add to your report
  what `scripts/keep-server.sh status` prints and the last five lines of `.winslow/local/logs/keep-server.log`.
- Where you abort later, save as "Commits" in agents/cloud.md says and open the pull request as a draft. Its
  text says that the run was aborted because the overseer lost its Winslow tools, and names each session left open.
- Give the launcher `--images later` for `build`, always: a cloud run finds no image, as "Images" in
  agents/cloud.md says. Write `draft: true` into `content/$story/story.yaml` before the first run of `build`.
- After the check of your tools and the unpack of "Packed work", in every session:
  `./node_modules/.bin/harita sources $story` where `wikipedia.urls` exists, then one build of the story, so no
  agent starts cold.
- Rule on every point where the notes wait for the user, as agents/cloud.md says. Take the careful side.
- As each step ends, save as "Commits" in agents/cloud.md says. Commit on the branch `$story` alone, and never
  commit on `main` or push to it.
- When the story passes `story`, or the launcher ends with work you cannot clear: open the pull request as "The
  pull request" in agents/cloud.md says, and give its link in your last lines.
