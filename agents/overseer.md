# Overseeing a story

For whoever is asked to plan and build a story. You hold the story's strategy: the brief, the rules, the rulings
and the user. The work itself is done by the roles of `.claude/agents/`, each in a session of its own. A story is
built section by section. A section is one chapter: three to eight pages in one folder of
`content/<story>/pages/`.

`story-ideas.md` names the story and its years. Its plan in `content/<story>/.plan/` is the source from the moment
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
| `<number>-<section id>/pages.yaml` | `section-coordinator` | the core of each page: its id, title, dates, what it tells, its claims, markers and battles |
| `<number>-<section id>/map.yaml` | `section-coordinator` | each page's frame, zones, routes and markers, each with its basis |
| `<number>-<section id>/text.yaml` | `section-coordinator` | the section's frame, and each page's account, files, disputes and images |
| `<number>-<section id>/battles.yaml` | `section-coordinator` | each battle's id and page, and the card of a battle without phases |
| `<number>-<section id>/battles/<battle id>.yaml` | `battle-coordinator` | one battle with phases: its ground, order of battle, phases and card |
| `research/<section number>.yaml` | a `researcher` | the section's claims, each with its quote, its file and its standing |
| `names.yaml` | `names` | the form of each person's and place's name, per year where it changes |
| `map-design.yaml` | `map-architect` | the map's extent, its families and its zones |
| `research.md`, `names.md` | Winslow, task `export-plan` | the claims and the names as Markdown, for the validators: never edited |
| `images/<section number>.yaml` | `image-finder` | which image each placeholder of the section took |
| `reports/all-reader.yaml`, `reports/all-story-auditor.yaml` | `reader`, `story-auditor` | their reports, with each fault of a plan they found |

A review is a folder of round files beside the work it reviews, as `agents/reviews.md` says.

`content/<story>/wikipedia.urls` and `references.urls` list the addresses the research read.
`./node_modules/.bin/harita sources <story>` fetches them again into `.wikipedia/` and `.references/`, which git
leaves out.

Each role reads `pages.yaml` and the one file of the plan that is its own, and one fact stands in one file.
`scripts/plan-schemas/` holds the schema of each plan file. `uv run python -m story.validators.plan_check <story>`
checks the plan folder against the schemas, and the files against each other.

## The run

The build runs as four Winslow workflows, in this order: `outline`, `pre-plan`, `plan`, `build`. Their code is in
`workflows/`. The order of the work is the `dependencies` of their tasks, and nothing else holds it. To change the
order, change those `dependencies`.

Start the Winslow server once, then run the launcher for each workflow in turn, from the repo root:

```
uv run winslow serve --endpoints mcp ws --port 8866
uv run python launcher.py <workflow> <story> [--session <id>] [--note "<one line for every agent>"]
```

The launcher checks every task of the session, runs the tasks Winslow does itself, and starts one agent for each
agent name whose task asks for work. Each agent is a `claude -p` process of its own, with the tools and the model
of its role's file, and it works as `agents/winslow.md` says. The launcher ends when no task asks for work and no
agent is at work, and prints what is left. A workflow is done when every one of its tasks is completed.

**Ending a session.** The launcher never ends a session: you do, once you are content with its work. When the
launcher has ended, check every task of the session (`check_tasks` on all of them). Where every task is completed,
read what the workflow made, and for `build` the last rounds of the reader, the story auditor and the two seats,
`revise-facts` and `revise-wording`, which read last what the editor, the reader and the auditor changed. If you
are content, end the session with `end_session` and its id, without `force`, and write `session <id>: ended` to
`decisions.md`.
Where a task is not completed, or the result does not content you, leave the session open: put right what stops it
and run the launcher again with `--session`. A session left open holds its tasks' claims and shows in every list of
sessions, so end each one you are done with, a dry run's too.

- A second run does only what is left: each task's check reads the disk and says whether it wants a first run, a
  fix or a review again.
- An agent whose tasks ask the same thing after two sessions is started no more. The launcher names it. Read its
  result in `.winslow/local/agents/`, put right what stops it, and run the launcher again with `--session`.
- You start no agent of a workflow by hand, and you pass no fault from one agent to another: a reviewer writes its
  failures in a round file, and Winslow asks the producer again.

## Steps

A step is known by its name in `decisions.md` and in these notes.

| Step | Workflow | What happens | Who |
|---|---|---|---|
| `brief` | `outline` | the draft brief | you, with the user |
| `survey` | `outline` | the sources found and fetched, and what covers each section | `research-coordinator` |
| `final-brief` | `outline` | the coverage ruled on, the brief settled and agreed, `rules.md` written, the brief cut into slices | you |
| `pre-plans` | `pre-plan` | each section's page list | section coordinators |
| `pre-plan-check` | `pre-plan` | overlaps, order and gaps across the sections, then the page lists agreed | `editor`, then you |
| `research` | `plan` | each section's claims, reviewed | researchers, research reviewers |
| `names` | `plan` | the form of each name | `names` |
| `map-design` | `plan` | the map's extent, its families and its zones | `map-architect` |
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
| `name-forms`, `translation` | none | each language's names, then its texts | name finders, translators |

## Your tasks

Some tasks name `overseer` as their agent. Each task's file, in `workflows/<workflow>/tasks/overseer/`, says what
it asks. Do them as `agents/winslow.md` says.

- **`write-brief`.** With the user, write the brief as `write_brief.md` says. Write `content/<story>/story.yaml`
  with the book's fields of `content/black-death/story.yaml`.
- **`agree-coverage`, `settle-brief`, `agree-brief`, `agree-page-lists`.** Each waits for a ruling. With the user
  present the ruling is the user's: show what the task's file says to show, and ask. In a cloud run it is yours,
  as "Rulings" in `agents/cloud.md` says. Write the ruling to `rulings.yaml` in the form the task's file gives.
- **`write-rules`.** Write `content/<story>/.plan/rules.md` as `write_rules.md` says.
- **`place-images`.** Winslow writes the story's image index. The task asks you for a name that no list of
  images names and for the story's cover in `story.yaml`, as `place_images.md` says.
- `slice-brief` and `export-plan` are Winslow's own work: the launcher runs them.

Once the claims are reviewed, read with the user each claim that "Claims a story turns on" in `agents/evidence.md`
calls `thin`. It goes on only when the user agrees it, and `decisions.md` keeps the ruling.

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

One such step is a repair. The same kind of step a second time is a fault of the process: a rule that is not
written, a check no script makes, or a job no role holds. Close it with a rule, a script or a role, and not with
a third repair.

## Lean by default

Every pass of the process runs: the map audit, the fact check, the review, the edit, the read and the story
audit. What is cut is what each pass carries, and how often work goes round the loop.

- Geometry comes before any capture. Which zone holds a place and whether a route keeps to its surface are
  questions for `story/validators/points.py` and `story/validators/route_surface.py`, and the rules a script can
  test for `story/validators/rules_lint.py`. An auditor takes one desktop capture a page, and a reviewer takes
  none of its own.
- A fault is fixed by whoever finds it, where the fix is a clause. A fault of taste that would take a producer's
  whole run, such as a marker the plan does not ask for, is not written at all.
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

## When the build workflow is done

1. Check the story as "Checking a story" in `agents/pages.md` says.
2. Run `uv run python -m story.validators.rules_lint <story>`,
   `uv run python -m story.validators.names_check <story>` and
   `uv run python -m story.validators.generated_check <story>`, while no agent is writing pages. The first and
   the last must print `ok`. `generated_check` finds a generated file that is not what its generator writes.
3. Sum the run's cost from `.winslow/local/agents/*.json`, one file for each agent's session (`total_cost_usd`),
   and write it to `decisions.md`.
4. The user then reads the story on a phone.

### Translations

No workflow holds these two steps. Start their agents yourself with the Agent tool, each with the block of "The
dispatch" in `agents/report.md` as its whole prompt.

- **`name-forms`.** For each language of `languages` in `site.yaml` after `en`, dispatch one `name-finder` with
  the story id and the language. They run at once, since each language has its own files. A name it leaves
  `unsourced` is the user's decision.
- **`translation`.** For each language, once its name finder reports, dispatch one `translator` with the story id
  and the language. When a translator reports, dispatch the `translation-reviewer` with the same story and
  language. A change to an English text after this step goes to the translator of each language again, with the
  page ids.

## When a plan changes

A plan is not frozen, and nobody keeps it in step by hand. Change the file that is wrong: a claim, a page list, a
plan. Winslow keeps what rests on what: each task's check reads its inputs and fingerprints its work, so a task
whose inputs changed asks for work again, and a review whose work changed since it passed reads it again. Then
run the launcher for the workflow of the file you changed, and for each workflow after it.

A change to the story's shape, such as a page added, removed or split, or a battle that loses its phase pages,
starts in the section's page list or its plan, and never in the built pages.

## Commits

Find what a commit changed with `git log --stat -- content/<story>`. After each step, give the user the commit
command for the step's files, so the next change shows as a diff. The user makes every commit, unless this is a
cloud run: then `agents/cloud.md` says how you save. A commit names its paths. While agents run, nobody runs
`git commit -a` or `git add -A`, which take another agent's half-written files into the commit.
