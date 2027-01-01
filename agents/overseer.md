# Overseeing a story

For whoever is asked to plan and build a story. You hold the story's strategy: the brief, the rules, the rulings
and the user. The work itself is done by the roles of `.claude/agents/`, each in a session of its own. A story is
built section by section. A section is one chapter: three to eight pages in one folder of
`content/<story>/pages/`.

The user names the story and its years. Its plan in `content/<story>/.plan/` is the source from the moment
it is written, and it is committed with the story.

## What the plan folder holds

Whoever takes the story over, on another machine or in another session, starts from these files alone.

| File | Written by | Holds |
|---|---|---|
| `brief.md`, `brief.yaml` | you | the strategy and the sections, for a reader and for the tasks |
| `brief/<number>.md`, `brief/<number>.yaml` | Winslow, task `slice-brief` | each section's slice of the brief: never edited |
| `sources.md`, `sources.yaml` | `research-coordinator` | the source map: each source read, and what covers each section |
| `rules.md` | you alone | every standing rule of this story, beyond `agents/` |
| `rulings.yaml` | you | each ruling a task waited for, with its reason |
| `decisions.md` | you | each other decision with its reason, and what is left to do |
| `asks/<file>.yaml` | the agent whose check names it | what a later file's agent asks the owner of an earlier file, with the owner's answer |
| `<number>-<section id>/pages.yaml` | `section-coordinator` | the core of each page: its id, title, dates, what it tells, its claims, markers and battles |
| `<number>-<section id>/map.yaml` | `section-coordinator` | each page's frame, zones, routes and markers, each with its basis |
| `<number>-<section id>/text.yaml` | `section-coordinator` | the section's frame, and each page's account, files, disputes and images |
| `<number>-<section id>/battles.yaml` | `section-coordinator` | each battle's id and page, and the card of a battle without phases |
| `<number>-<section id>/battles/<battle id>.yaml` | `battle-coordinator` | one battle with phases: its ground, order of battle, phases and card |
| `research/<section number>.yaml` | a `researcher` | the section's claims, each with its quote, its file and its standing |
| `names.yaml` | `names` | the form of each person's and place's name, per year where it changes |
| `map-design.yaml` | `map-architect` | the map's extent, its families and its zones |
| `rough-zones.yaml` | `zone-planner` | a rough shape of each zone, made of border lines: which pages show its land |
| `research.md`, `names.md` | Winslow, task `export-plan` | the claims and the names as Markdown, for the validators: never edited |
| `images/<section number>.yaml` | `image-finder` | which image each placeholder of the section took |
| `reports/all-reader.yaml`, `reports/all-story-auditor.yaml` | `reader`, `story-auditor` | their reports, with each fault of a plan they found |

A review is a folder of round files beside the work it reviews, as `agents/reviews.md` says.

`content/<story>/wikipedia.urls` and `references.urls` list the addresses the research read.
`./node_modules/.bin/harita sources <story>` fetches them again into `.wikipedia/` and `.references/`, which git
leaves out. A pack carries the first of the two between machines, as "Packs" says.

Each role reads `pages.yaml` and the one file of the plan that is its own, and one fact stands in one file.
`scripts/plan-schemas/` holds the schema of each plan file. `uv run python -m story.validators.plan_check <story>`
checks the plan folder against the schemas, and the files against each other.

## The story's branch

A story is made on the git branch named by its id, `ww1-west-1917` for the story `ww1-west-1917`, from its brief
to its last page. The branch starts from `main` and is merged into `main`. It has no other name: no `-brief`, no
`-build`, and no name an agent makes up.

- **On the user's machine** the branch has its own worktree, the folder `../<book>-<story>` beside the main
  checkout, and the main checkout stays on `main`. `./node_modules/.bin/harita worktree <story>` makes it, from
  any checkout: the branch where there is none, the folder, the story's files that git ignores, the install, and
  this book's own setup, `scripts/worktree.mjs`. A second run goes on where the first stopped. The story is
  built by a Claude session that was started in that folder, and by no other.
- **Each worktree has its own Winslow server and port.** A server serves the checkout it was started in and no
  other: its code, its `content/` and its `.winslow/`. The setup writes the worktree's port into `.winslow/port`.
  `scripts/winslow-port.sh` prints the port of the checkout you are in, 8866 in the main checkout. The user
  starts the session with `scripts/claude.sh`, which starts the server where none answers and gives Claude Code
  the port: a bare `claude` in a worktree reaches the main checkout's server.
- **Before a worktree is removed**, its files that git ignores are saved: `git worktree remove` deletes them, and
  the sources and the image originals found there are on no other disk. Upload the story, or pack it as "Packs"
  below says, and only then remove the folder. Never remove one in a run: it is the user's to do.
- **In a cloud session** there is no worktree: the session works on the branch itself, as `agents/cloud.md` says.

## The run

The build runs as four Winslow workflows, in this order: `outline`, `pre-plan`, `plan`, `build`. Their code is in
`workflows/`. The order of the work is the `dependencies` of their tasks, and nothing else holds it. To change the
order, change those `dependencies`.

The workflow `translation` is not run by this section. "Translations" below holds all of it, and nothing here
that mends a run or takes a session up again is for a translation.

The Winslow server of this checkout must answer on its port, the one `scripts/winslow-port.sh` prints: 8866 in
the main checkout and in the cloud. On your own machine you start it once, in the story's folder, where it does
not run already. In a cloud session it runs before you start, and you never start a second one: "The server" in
`agents/cloud.md` says what keeps it up. Then run the launcher for each workflow in turn, from the repo root:

```
# on your own machine only, and only where none answers:
uv run winslow serve --endpoints mcp ws --port "$(scripts/winslow-port.sh)"
uv run python launcher.py <workflow> <story> [--session <id>] [--note "<a line for every agent>"] \
    [--rulings "<a line for the overseer's agent alone>"]
```

`--images later` starts a `build` that finds no image, as "A build that finds its images later" below says. The
other workflows take no such option, and the launcher leaves it out for them.

The launcher checks every task of the session, runs the tasks Winslow does itself, and starts one agent for each
agent name whose task asks for work. Each agent is a `claude -p` process of its own, with the tools and the model
of its role's file, and it works as `agents/winslow.md` says. The launcher ends when no task asks for work and no
agent is at work, and prints what is left. A workflow is done when every one of its tasks is completed or
skipped. One task of `build` may be left: `strict-build`, blocked on the asset store, which waits for the user's
upload.

Your own `mcp__winslow__*` tools come from `.mcp.json`, and a session has them where the server answered when the
session started, or when the session next searched its tools. With them you check a task, read a roster and end a
session. Without them you run no workflow.

**Ending a session.** The launcher never ends a session: you do, once you are content with its work. When the
launcher has ended, check every task of the session (`check_tasks` on all of them). Where every task is completed
or skipped, or `strict-build` alone is left, blocked on the asset store as "When the build workflow is done" says,
read what the workflow made, and for `build` the last rounds of the reader, the story auditor and the two seats,
`revise-facts` and `revise-wording`, which read last what the editor, the reader and the auditor changed. If you
are content, end the session with `end_session` and its id, without `force`, and write `session <id>: ended` to
`decisions.md`.
Where another task is not completed, or the result does not content you, leave the session open: put right what stops it
and run the launcher again with `--session`. A session left open holds its tasks' claims and shows in every list of
sessions, so end each one you are done with, a dry run's too.

- A second run does only what is left: each task's check reads the disk and says whether it wants a first run, a
  fix or a review again.
- A line that begins with `waits:` names a task of Winslow's own that is FAILED and cannot run yet. It is no
  fault of that task: the line says what holds it. Where it waits for tasks, follow each of them by its own line
  of the launcher, `BLOCKED`, `stuck:` or `waits:`, to the first that does not wait for another task, and put
  right what stops that one. Where a gate of its own refuses the run, the line gives the gate's message: put
  right what the message names. A line that begins with `stuck:` names a task or an agent that is itself at fault.
  A line that begins with `ended:` says the session gave the launcher no answer: the run is over.
- The last line of the launcher is always its verdict: `done:`, `waits:`, `stuck:` or `ended:`. In a workflow
  that is no translation, `waits:` is also said where tasks are left `BLOCKED` and none is `FAILED`.
- An agent whose tasks ask the same thing after two sessions is started no more. The launcher names it. Read its
  result in `.winslow/local/agents/`, put right what stops it, and run the launcher again with `--session`.
- Without `--rulings` the launcher starts no agent for a task that is a ruling: the ruling is then the user's. It
  ends with a line that begins with `waits:` and names each such task.
- You start no agent of a workflow by hand, and you pass no fault from one agent to another: a reviewer writes its
  failures in a round file, and Winslow asks the producer again.

## Steps

A step is known by its name in `decisions.md` and in these notes.

| Step | Workflow | What happens | Who |
|---|---|---|---|
| `brief` | `outline` | the draft brief | you, with the user |
| `survey` | `outline` | the sources found and fetched, each article held against its line's note, and what covers each section | `research-coordinator`, `source-reviewer` |
| `final-brief` | `outline` | the coverage ruled on, the brief settled and agreed, `rules.md` written, the brief cut into slices | you |
| `pre-plans` | `pre-plan` | each section's page list | section coordinators |
| `pre-plan-check` | `pre-plan` | overlaps, order and gaps across the sections, then the page lists agreed | `editor`, then you |
| `research` | `plan` | each section's claims, reviewed, then the `thin` ones ruled on | researchers, research reviewers, then you |
| `names` | `plan` | the form of each name | `names` |
| `map-design` | `plan` | the map's extent, its families and its zones, then each zone held against the claims | `map-architect`, then `fact-checker` |
| `rough-zones` | `plan` | a rough shape of each zone of the design, before any section is planned | `zone-planner` |
| `plans` | `plan` | the full section plans, the battle plans and the cards | section coordinators, battle coordinators |
| `plan-check` | `plan` | each plan's routes, borders, cards and dates against the sources | fact checkers |
| `maps` | `build` | the shared zones, audited, then each section's maps, audited | `map-keeper`, cartographers, map auditors |
| `texts` | `build` | each section's texts, once its page files exist | section writers |
| `phases` | `build` | the phase pages of each battle, audited | battle implementors, battle auditors |
| `images` | `build` | each section's images, their check, then the story's image index | image finders, fact checkers, Winslow |
| `facts` | `build` | the fact check, then the review | fact checkers, section reviewers |
| `edit` | `build` | the cohesion of the whole | `editor` |
| `read` | `build` | the built story read in order on a phone, as a story | `reader` |
| `story` | `build`, then you | the whole story audited, then checked | `story-auditor`, you |
| `revise` | `build` | after the audit and before your check: each sentence they changed, read by the two seats | a fact checker, a section reviewer |
| `name-forms`, `translation` | `translation` | each language's names, its texts, their review and their stamp | name finders, a model or translators, translation reviewers, Winslow |
| `glossary-translation` | `translation` | in the same run, where the story has a glossary: each language's terms, its entries and bindings, and their review | the glossary's name finders, a model or the glossary's translators, its translation reviewers |
| `glossary` | `glossary` | on a finished story: its terms, their entries and bindings, the entries' images, their review | the glossary's picker, writer, image finder and reviewer |

## Your tasks

Some tasks name `overseer` as their agent. Each task's file, in `workflows/<workflow>/tasks/overseer/`, says what
it asks. Do them as `agents/winslow.md` says.

- **`write-brief`.** With the user, write the brief as `write_brief.md` says. Write `content/<story>/story.yaml`
  with the book's fields of `content/black-death/story.yaml`.
- **`agree-coverage`, `settle-brief`, `agree-brief`, `agree-page-lists`, `agree-thin-claims`.** Each
  waits for a ruling. With the user present the ruling is the user's: show what the task's file says to show, and
  ask. In a cloud run it is yours, as "Rulings" in `agents/cloud.md` says. Write the ruling to `rulings.yaml` in the
  form the task's file gives.
- **`write-rules`.** Write `content/<story>/.plan/rules.md` as `write_rules.md` says.
- **`strict-build`**, in `build`. Winslow builds the finished story strictly. It asks you where the build fails,
  as `strict_build.md` says, and is `BLOCKED` where the story is only not uploaded: leave that to the user.
- **`answer-brief-asks`**, in `pre-plan` and in `plan`. A coordinator asks where it finds the brief at fault, and
  waits. Answer each ask as `answer_brief_asks.md` says. No task of the two workflows changes the brief: where it
  must change, you answer `outline`, and run `outline` once, after the launcher has ended.
- **`answer-holder-asks`**, in `build`. The map keeper asks where a drawn marker lies outside its holder's land and the
  zones are right. Correct the point, or answer `plan` or `stands`, as `answer_holder_asks.md` says.
- **`rule-declined`**, in `pre-plan`, `plan` and `build`. A producer that holds a failure of its review to be wrong
  declines it, and waits. Rule on each such failure as `agents/declined.md` says, with its tool: drop it, uphold
  it, or let it wait. Where the task is `BLOCKED`, a failure waits for the plan or for a person, and its message
  says which.
- **`place-images`.** Winslow writes the story's image index. The task asks you for a name that no list of
  images names and for the story's cover in `story.yaml`, as `place_images.md` says.
- `slice-brief` and `export-plan` are Winslow's own work: the launcher runs them.

Keep `rules.md` current from `final-brief` on. A ruling that every later agent has to follow becomes a rule there
the moment you make it, and `decisions.md` keeps its reason. Every agent reads `rules.md`. Only you, the user and
whoever reviews the run read `decisions.md`, so no rule stands there alone.

`rules.md` is an input of the build, as the brief is: every agent's work rests on it. From the start of the build
workflow it does not change. A rule that has to be added or changed after that is not applied on the run, by you or
by a reviewer: end the session, change the rule, write the reason to `decisions.md`, and start the build again, so
that every agent works and reviews from the same rules. A ruling on one case, that no later agent has to follow, is
no rule: it goes to `decisions.md` alone and the build goes on.

Write to `decisions.md` as you go: a step that ends, a choice made in the user's place, and what is left to do.
One line each, with the reason. A step that ends has the line `step <name>: done`, with the date and what it
made. After a break, a restart or a compaction, read `decisions.md` and `rules.md` again, and run the launcher:
its checks say what is done.

A run's own notes, such as what failed and what the run cost, go in `content/<story>/.plan/run/`, and not at the
repo's root.

## Whose work it is

The work belongs to the roles: a researcher researches, a checker checks, a maker makes. You rule, and you do
none of their work in their place. A maker and its checker stand side by side, and neither is over the other. A
checker fixes what it can from where it stands and sends the rest back as a failure, as `agents/reviews.md` says.
A question the sources leave open, and anything that changes the brief, come to you, and through you to the user.

Where you correct a file yourself, even one word of a caption, write what you changed and why to `decisions.md`.
Winslow sees the change and asks the file's reviewers again.

One piece of a producer's work is yours to do, on the task `rule-declined`: a producer declined a failure because
the fault is real but lies in another producer's file, and the fix is small and needs no new research. Put it
right in that file and rule on the failure, as `agents/declined.md` says. It has a cost: your change names no type, so
Winslow asks every reviewer of that producer again.

A second such piece is a marker's point that the map keeper asks about, on the task `answer-holder-asks`: correct it
where it is written.

One such step is a repair. The same kind of step a second time is a fault of the process: a rule that is not
written, a check no script makes, or a job no role holds. Close it with a rule, a script or a role, and not with
a third repair.

Nothing a task can do is left for the owner. Zones that are like zones of other stories are settled by the task
`share-zones`, which Winslow runs by itself: where a report lists such pairs as "the owner's step", run the build
launcher again.

**Land left bare, found in `build`.** The plan's check holds each page to the zones whose land lies in its frame.
In `plan` it reads the zone planner's rough shapes, and once the map keeper has drawn the zones it reads the
drawings. A drawing can show land in a frame that the rough shape did not. Where the map design gives the page
that zone, the task `stage-zones` adds it by rule, in `.plan/zone-patches.yaml`, and nothing waits. The stop is
only for a zone the design does not give the page, or one with a rough shape alone: `draw-maps` of that section
then waits, and its message says "leaves land bare". No task of `build` changes a plan. Run `plan` again, where
the section coordinator puts each line right, then `build`: change no `map.yaml` and no `zone-patches.yaml`
yourself.

**A place outside its holder's land, found in `build`.** Once every section's maps are drawn, a check holds each marker
to the land of its `holder` in `map.yaml`. As a rule the map keeper puts the zone right. Where you answered `plan`,
since the `holder` is wrong, `draw-zones` waits, and its message says "waits for `plan` to run again". No line of `plan`
asks the coordinator for it, so here you do change the one word of `map.yaml`, once the launcher has ended. Then run
`plan`, whose `check-plan` reads the change, and then `build`, as "When a plan changes" says.

## Lean by default

Every pass of the process runs: the map audit, the fact check, the review, the edit, the read and the story
audit. What is cut is what each pass carries, and how often work goes round the loop.

- Geometry comes before any capture. Which zone holds a place and whether a route keeps to its surface are
  questions for `story/validators/points.py` and `story/validators/route_surface.py`, and the rules a script can
  test for `story/validators/rules_lint.py`. An auditor and the section reviewer take one capture a page, the reader
  and the story auditor theirs at a phone's size, and the other reviewers none of their own.
- A fault is fixed by whoever finds it, where the fix needs no new research, as `agents/reviews.md` says. A fault of
  taste that would take a producer's whole run, such as a marker the plan does not ask for, is not written at all.
- A pass is skipped only where another pass covers it, and `decisions.md` holds the ruling.

## The hooks

`.claude/settings.json` loads two hooks from `hooks/` in a plain session and in a cloud session. An agent the
launcher starts runs with hooks off.

- **After an edit.** A plan file is checked against its schema, a text by `rules_lint` and `names_check`, and a
  page file by `rules_lint`. The session is handed what they print.
- **On a git command.** In a session started as a role, every `git` command that writes is refused.
  `uv run python -m story.tools.save` alone saves the work.

The repo also holds the parts of a Claude Code plugin, `story-pipeline`: `.claude-plugin/plugin.json` names the
definitions of `.claude/agents/` and the hooks of `hooks/`. Check it with `claude plugin validate .`. Do not start
a session with `claude --plugin-dir .`: Claude Code holds every file of a folder loaded as a plugin for sensitive,
and refuses each write and edit an agent makes there. The plugin is for a copy of these parts in a folder of its
own.

## A build that finds its images later

Where images cannot be fetched, as in a cloud session, start the build with `--images later`. It is the option
`images` of the build workflow, `find` where it is not given.

- Winslow skips five tasks: `find-images`, `check-images`, `place-images`, `strict-build` and `list-story`. A
  skipped task is no fault, and the workflow is done when every other task is completed.
- The pages keep their placeholders, each a hatched box with its name. No file of `.plan/images/` is written: a
  section with no list is a section nobody searched. `none` in a list still means searched, and nothing fits.
- Every agent's dispatch says so, and `agents/placeholders.md` says what follows from it. An agent whose task's
  file names `build --strict` builds without `--strict`: the build is good where each warning it prints is of an
  image that waits, and any other warning is a fault. The story is not put on the main page, and has no cover.
- Before the launcher's first run of `build`, write `draft: true` into `content/<story>/story.yaml`. A build of
  the book, and a dev server that names no story, then leave the story out. `--story <story>` still builds it.
- It passes `story` where `./node_modules/.bin/harita build --story <story>`, without `--strict`, prints no
  warning but those of images that wait. The rest of "When the build workflow is done" holds. Some checks run in
  a strict build alone, such as a string with no translation: the second build makes them.

To find the images afterwards, on a machine that reaches Wikimedia Commons, run the build again without the
option: `uv run python launcher.py build <story> --alone image-finder`. The five tasks then belong to the run:
the finders search, the fact checker checks, the reader and the story auditor look at the images, you choose the
cover, and the story is listed, with `draft: true` taken out of `story.yaml`. The story then passes `story`
by the strict build. Each image brings a caption to translate: run `translation` after this build, not before.

The editor passed before any image stood and is not asked again, so its look at the images is yours here. Once
`place-images` is completed, run `uv run python -m story.images.contact_sheet <story>`. Where it lists an image
that shows in two places, give the finder of the later section a line in `content/<story>/.plan/rules.md` that
names the image, and run the launcher again.

That second build reads the review rounds of `.winslow/local/reviews/`, which git does not hold. On the machine
of the first build they are there, and only the images are asked for. On another machine, unpack them first, as
"Packs" below says: without them every reviewer asks for a first round of the whole story.

## Packs: work that moves between machines

Some of a story's work is in files git ignores. `uv run python -m story.tools.pack` carries them through a
branch, as zip archives under GitHub's 50 MB a file, in the folder `packs/`. Each thing it carries is a kind:

| Kind | What it carries |
|---|---|
| `reviews` | the rounds of every review of the story's sessions, from `.winslow/local/reviews/` |
| `snapshots` | the work as it stood at each fingerprint those rounds name, from `.winslow/local/snapshots/` |
| `wikipedia` | the Wikipedia articles the story's agents read and quote, from its `.wikipedia/` |
| `references` | the books, papers and pages they read and quote, from its `.references/`, sealed |
| `images` | the originals of the story's images: its own, and those of `content/shared/images/` it names |
| `agents` | the launcher's record of each agent it ran for the story, from `.winslow/local/agents/` |

A task's check reads the rounds to say whether a review passed, and the snapshots to say what a reviewer's change
was. Without the rounds every review is asked again. Without the snapshots every review that a change ended is.
Without the Wikipedia files every task that reads or checks a quote of one fails. Without the originals the images of
a section lack their files, and a passed review of images opens again. So they travel together: `all` in the place of
a kind is every kind. A kind that has no file of the story makes no folder, and an unpack of `all` passes over it.

A review goes on in rounds, and a round may change a file of an earlier one. Each pack adds the rounds that are
new and the files that changed since the last pack, with the snapshots they name. The pack on the branch is the
work as it stood at the last pack: pack again after the last launcher run, or the last rounds stay behind.

- **Take a story over.** After pulling a branch that holds a folder `packs/<kind>/<story>/`, of any kind, and before
  `harita sources` and the launcher's first run, run `uv run python -m story.tools.pack unpack all --story <story>`.
  It checks every file by its sha256 and never deletes one. On the machine that made the pack, or that unpacked it
  before, it is safe to run again: the tool knows its own last pack, and keeps what this machine changed since. It
  ends with status 1, and has written nothing of any kind, in two cases:
  - it lists files that were `changed on this machine`: a pack came from elsewhere, and this machine has work
    of its own that the pack does not hold. With the user at the terminal, ask which is the later work:
    `--keep` leaves this machine's files, `--force` takes the pack's. With nobody there, abort and report the
    names;
  - anything else, such as an archive that is missing or broken: the branch was not pulled whole. Abort and
    report the line it printed.
- **The references are sealed.** They hold books and papers that may not be published, and a pack on a pushed
  branch is published. So the kind `references` is encrypted with a key that is on the machine and never in the
  repo: the text of the environment variable `STORY_PACK_KEY`, or of the file `~/.config/story-pack/key`.
  `uv run python -m story.tools.pack key` makes that file where there is none; its owner copies it to each
  machine that packs or unpacks, by a way that is not this repo. Never print a key, write one into a file of the
  repo or put one in a commit, and never make a new key to get past a pack that does not open. On a machine
  without the key, `pack all` and `unpack all` pass over the references and say so, with status 0: run
  `./node_modules/.bin/harita sources <story>` after the unpack, which fetches what is missing. A pack that does
  not open with this machine's key was sealed with another: the unpack ends with status 1 and has written
  nothing of any kind. Report its line.
- **What a pack does not carry.** `costs.jsonl`, the launcher's cost lines of every story of a machine: each
  agent's own record holds its cost. The session: the launcher starts a new one, and the tasks' checks read the work
  and the rounds, so it asks for what the old one asked. An agent that was at work when the launcher stopped: its task
  is asked again from the files it left.
- **Hand a story on.** `uv run python -m story.tools.pack pack all --story <story>`, on the story's branch: on `main` it
  refuses, with status 1. Pack when no launcher runs: an agent at work holds a fingerprint that no round names
  yet. A file that is not on this machine stays packed. Never give `--prune` on a machine that has not unpacked:
  it takes every file out that this machine lacks.
  - A cloud run packs at the end of each step and saves with `--shared --also packs`, as "Commits" in `agents/cloud.md`
    says.
  - On the user's machine you pack only where the user asks. You make no commit there: give the user the
    command, `uv run python -m story.tools.save <story> --shared --also packs --push`. On `main`, stop and say that a
    pack needs a branch.
- **See what a pack would add:** `uv run python -m story.tools.pack status all --story <story>`.
- **At the merge**, by the user or whoever reviews the pull request, never by you in a run: on `main`,
  `git merge --squash <branch>`, then `uv run python -m story.tools.pack drop`, then `git commit`. The drop clears
  `packs/`, `transcripts-pack/`, `images-pack/` and the agents' records in each story's `.plan/run/`, and refuses on
  any other branch. It refuses too where one of the files is on no branch. `packs/` is for transport alone:
  `scripts/no-packs.sh` fails the pull request's check `packs`, a build of `main` and a release while git tracks a
  pack.
- What is packed and pushed is published: a drop takes nothing back. A kind is a line of `story/tools/pack.py`
  that a person reviews. You pack nothing but a kind, and you add no kind yourself.

## When the build workflow is done

1. Run `./node_modules/.bin/harita check <story>`: it prints no problem. The strict build of the finished story
   is the task `strict-build`: Winslow runs it, and you run none of your own. Where the build fails, the task
   asks you, and its file says what to do. Where it passes but for the asset store's check, the task is
   `BLOCKED`: as a rule the story is not uploaded yet, and that is no fault. The upload is the user's, never
   yours: the story passes `story` with this one task blocked, and your report gives the user the command,
   `./node_modules/.bin/harita upload --story <story>`, and says that the strict build passes after it.
2. Run `uv run python -m story.validators.rules_lint <story>`,
   `uv run python -m story.validators.names_check <story>` and
   `uv run python -m story.validators.generated_check <story>`, while no agent is writing pages. Each must print
   `ok`. `generated_check` finds a generated file that is not what its generator writes.
3. Sum the run's cost from `.winslow/local/agents/*.json`, one file for each agent's session (`total_cost_usd`),
   and write it to `decisions.md`.
4. The user then reads the story on a phone.

### Translations

A story's first translation into a language is the Winslow workflow `translation`, which the command
`/translate-story` runs. Its tasks and its gates are the package `lisan`'s, which every book shares; this book's
own are `story/translation.py` and the files beside its tasks in `workflows/translation/`. It is run on a story
that is finished, on the story's branch and never on `main`:

```
uv run python launcher.py translation <story> --source <source> --languages <code> [<code> ...]
```

The texts are written by the source the user typed: an agent, the `translator`, or a model of Cloudflare, which
drafts each page under a budget of the day. With a model the `translator` writes the strings alone. With either
source the name finder of each language comes first, the `translation-reviewer` reads every text after, and
Winslow lists the language in `story.yaml`, runs kitap's check and stamps. No agent stamps, and neither do you.

Three rules hold for you in every run of it, word for word as the command gives them:

- The source, the languages and `--spend-up-to` are what the user typed in this command, and nothing else.
  You never add, change or drop one.
- Where the launcher ends with a line that starts with `waits:` or `stuck:`, or with any task that is not
  completed, the run is over. You start no agent of any kind, you run no command but the reads of your
  report, and you run the launcher no second time. You dispatch no `translator` and no
  `translation-reviewer` by hand, in any run of this command.

Your report gives the launcher's last lines word for word, the neurons used and left as
`python -m lisan budget` prints them, and what each agent cost.

More that holds:

- **A stop is a stop.** When the day's budget is used up, the draft ends, nothing starts after it, and the
  launcher ends with a line that starts with `waits:`. The texts already written are kept, and nothing takes the
  work over: not you, not a translator, and not a second run of the launcher. Report and end.
- **A stop ends the whole run.** With no agent at work the launcher ends at once, also where the check and the
  stamp of an earlier language, already reviewed, could still run. They are not lost: the user's next run of
  the command makes them. Your report says which languages are reviewed and not yet stamped.
- **The server is the user's.** The model's token is in the environment of the Winslow server alone, which the
  user starts from a shell of the user's own. You never start or stop a server for this workflow, and the
  launcher ends with one line where your own shell holds the token. With Cloudflare as the source two
  variables are set: `CLOUDFLARE_TRANSLATION_TOKEN` in the server's shell alone, and `CLOUDFLARE_ACCOUNT_ID`,
  the id of the Cloudflare account, in the server's shell and in the launcher's. The id is no secret. Where
  it is missing, the launcher or the task `read-budget` ends the run with a line that names it, before any
  call. A run whose source is `claude` needs neither.
- **One run, one session.** The launcher's first line is `session <id>`. When the launcher has ended you end
  that session, with the tool `end_session` and without `force`, whether the run is done or not: a later run
  starts a session of its own and reads the disk.
- **A name a finder leaves `unsourced`** is the user's decision, as before.
- **An update is not this workflow's.** A change to an English text after a language is stamped goes to the
  `translator` of that language by hand, with the page ids and `task: redo`, then to the `translation-reviewer`,
  each with the block of "The dispatch" in `agents/by-hand.md` as its whole prompt. Whoever dispatched them
  stamps, as that file says. Never do this for a language the workflow has not stamped yet.
- **The glossary is part of the run.** Where the story has `.plan/glossary/terms.yaml`, or the names of its
  people, `.plan/glossary/people-names.yaml`, the same run translates
  the entries of its glossary: the source the user typed writes each entry's text, a `glossary-translator` of
  each language writes the titles and binds each term's word in the translated page, and a
  `glossary-translation-reviewer` reads it. A model writes text and nothing else. The one stamp of a language
  waits for both reviews. The tasks are the package `sozluk`'s (`sozluk.translation`).
- **A term comes first.** The task `find-entry-terms` of the run asks a `glossary-name-finder` of each language
  for the term of each entry that has no key in `i18n/terms/<lang>.yaml`, before any entry is drafted or
  translated. You dispatch none by hand for it. With `--source cloudflare` it starts only once the day's figure
  is read, the pages of the language are drafted and every entry it frees fits what is left of the day, and
  after a stop it does not start. While it works, no later language of the run starts.
- **The reviewer reads each term,** and fails the finder for one that is wrong. The finder then runs again, and
  the glossary's translator writes the title and the text with the new term. None of that is yours to mend.
- **A term that is not found** is written `unsourced`, and so its entry is held back, as is one with another
  status than `sourced`, `single` or `decided`: nobody translates it, it stops nothing else, and the site shows
  that entry in English in that language. The launcher names each held entry at its end, in lines that begin with
  `held back in`, and your report names them. (`uv run python -m sozluk held <story> <lang>` counts a `decided`
  term as held too.) Where every entry of a story is held back, the glossary's translator is not started, and its
  reviewer still reads the answers before the stamp. A term of the list with no English entry refuses the run at
  its start: the workflow `glossary` is finished first.
- **An `unsourced` term is the user's decision.** Where they choose a word, write it into the terms file with
  `status: decided` and the line `decision`, who chose it, when and why, and keep `tried`. Never write it for a
  word they did not choose. Then run the stories that bind the term again. The launcher names each such term at
  its end, in lines that begin with `decided by the owner in`: your report names them too.
- A story whose texts bind a glossary word and that has no list of terms is refused: the workflow `glossary`
  comes first.

### The glossary

A glossary is made of a story that is finished, and is no step of building one: `/build-story` does not run it.
It changes no file the build made but the texts, where it adds the link of each bound word, and a binding changes
no fingerprint of the build and marks no translation as changed (story.cleantext). The tasks, their checks and the
rules every book shares are the package `sozluk`'s (`sozluk.tasks`, and `uv run python -m sozluk agents` for the
folder of its instructions). This book's own are `agents/glossary.md` and the files beside its tasks.

1. **`glossary`.** Run the launcher for the workflow `glossary`, as for any workflow, with `--kinds`: `terms`,
   `people`, or both. The option has no default, and a run makes the chains that are typed and no other.
   - **The terms.** The agents are the `glossary-picker`, the `glossary-writer`, the `glossary-image-finder` and
     the `glossary-reviewer`. The picker's list, `content/<story>/.plan/glossary/terms.yaml`, waits for
     the owner's agreement: until then `write-entries` is BLOCKED and says so, and no agent is started for it.
     The agreement is the owner's, and yours only where the owner said to be away. "One stop, for the terms" in
     `.claude/commands/build-glossary.md` says how it is given.
   - **The people.** The agents are the `people-picker`, the `people-reviewer`, the `people-namer`, the
     `people-name-reviewer`, the `people-writer` and the `people-image-finder`. The rules are `agents/people.md`.
     The run does not stop for the user: the list has its review before a name is looked up, and the names
     have theirs before an entry is written. `uv run python -m sozluk people <story>` prints the people as
     they are named, for your report.
   - **A translation that is taken away.** Where the people's writer, or the people's reviewer, changes the
     English of an entry in a run, Winslow's task `retire-people-translations` deletes that entry's
     translation in every language, after a copy under `.cache/sozluk/retired/`, also in a language that only
     another story's run makes. The site shows the entry in English there until a run of `translation` writes
     it. The launcher says each at its end, in lines that begin with `retired in`: put every such line into
     your report, with the language that owes a run. A change by hand between two runs retires nothing, and
     so does a run that was stopped: the next launcher then says a line that begins with `dropped the note of
     an earlier run`, which names each entry whose translation may be out of date. Put that line into your
     report too. Never delete `.cache/sozluk/retired/` while a run that a line names is still owed: it holds
     the only copy of what was taken away.
   - **The people come after the terms.** Where a run makes both, or the story has a list of terms that is not
     finished, the `people-writer` waits until the terms' review passed and their images are placed: two agents
     never write one page's text.
   - **One run of the people at a time** in the book: two stories may tell of the same person, and the second
     run binds the entry the first made.
   - **A story with no `.plan/names.yaml`** gets no people: the launcher says so and starts nothing.
2. **`glossary-translation`.** It is part of the workflow `translation`, which finds each language's terms and
   translates a story's pages and its entries in one run: "Translations" above holds all of it, and nothing of
   "The run" is for it. You dispatch no `glossary-name-finder`, no `glossary-translator` and no
   `glossary-translation-reviewer` by hand for it. A story that was translated before it had a glossary is run
   again with the same command: its pages are done, the entries are worked on, and the language is stamped
   again.

The English glossary is whole after step 1 and can go live then: a language without its entries shows the English
entry, and its pages show no link until step 2.

**People, for a story that is translated already.** The people are bound in the English texts, and that is
pushed. Each language of the story follows when its translation is run, in any order and at any time: until then
the language shows the people's entries in English, and its stamps hold, since a stamp reads a text without its
bindings. Before a language is run, `./node_modules/.bin/harita i18n <lang> --story <story> --stale` says
whether a page of it is stale for another reason: put that right first, by "An update is not this workflow's"
above. The run then makes each person's term, entry, binding and review, and writes no settled page again.
Until a language is run, `harita i18n <lang> --story <story> --check` names each person's entry, its catalogue
and the page that binds it, and ends with status 1: those lines wait for the run and are no fault of a page.
Nothing of this book runs that check for a language outside a run of `translation`; an agent that updates a
page of such a language by hand reads the lines of its own pages alone.

**A person another story made.** A second story binds the entry and changes one thing of it: its own name for
the person goes under `also`. That is a change of the first story's work, so the first story's review of its
people's entries opens again at its next run of `glossary`: one more round of the `people-reviewer`, and no
writer.

## When a plan changes

A plan is not frozen, and nobody keeps it in step by hand. Change the file that is wrong: a claim, a page list, a
plan. Winslow keeps what rests on what: each task's check reads its inputs and fingerprints its work, so a task
whose inputs changed asks for work again, and a review whose work changed since it passed reads it again. Then
run the launcher for the workflow of the file you changed, and for each workflow after it.

A change to the story's shape, such as a page added, removed or split, or a battle that loses its phase pages,
starts in the brief, which holds each section's count of pages, its battles and their phase pages, and never in the
built pages. Change the brief in `outline`, agree it again, and run each workflow after it. A battle that keeps
fewer phase pages than the brief gives needs no change of the brief: it has a ruling `fewer-phases`. Nor does a
battle that loses them in `plan` because no file gives the positions of both sides: it has a ruling `no-phases`,
and keeps a card alone.

## Commits

Find what a commit changed with `git log --stat -- content/<story>`. After each step, give the user the commit
command for the step's files, so the next change shows as a diff. The user makes every commit, unless this is a
cloud run: then `agents/cloud.md` says how you save. A commit names its paths. While agents run, nobody runs
`git commit -a` or `git add -A`, which take another agent's half-written files into the commit.
