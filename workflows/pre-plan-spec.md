# Spec: the workflow `pre-plan`

Status: built as `workflows/pre_plan/`, and run once end to end by agents on a scratch story. It follows
`workflows/AGENTS.md` and the Winslow guide it points to. Revised
after one review: "The review" at the end says what changed.

## What the workflow is for

Each section of the story gets its list of pages, the lists are read together, and they are agreed. After that
the pages of every section are fixed, and so are the battles that get phase pages. The next workflow needs both.

| | |
|---|---|
| Comes after | `outline`, which ends with the agreed brief cut into slices |
| One session per | story. The workflow's one identifier option is `story` |
| Ends with | the page lists agreed, recorded against their hash |
| Next workflow | `plan`: research, names, map design and full plans, per section and per battle with phases |

## What it reads and writes

In `content/<story>/.plan/`:

| File | Made by | Use here |
|---|---|---|
| `brief/<number>.md`, `brief/<number>.yaml` | `outline`, `slice-brief` | the sections, and what a coordinator reads |
| `brief.md`, `brief.yaml` | `outline` | the editor and the overseer read the whole |
| `sources.md` | `outline` | what covers each section, in place of the research that does not exist yet |
| `rules.md`, `rulings.yaml` | `outline` | the standing rules, and the agreement of the brief |
| `<number>-<section id>/pages.yaml` | this workflow | a section's page list, without `rests_on` |
| `<number>-<section id>/built-from.yaml` | this workflow | the hash of the brief slice a page list was written from |
| `reviews.yaml` | this workflow | the editor's review, against the hash of the page lists |
| `faults.yaml` | this workflow | a fault one role leaves for another |
| `rulings.yaml`, part `page-lists` | this workflow | the agreement, against the hash of the page lists |

## Where the instances come from

The sections are the files `brief/<number>.yaml`. `get_parameters` lists that folder when the session starts.
A section's id, years and expected page count come from its file. No task reads headings of `brief.md`.

The list is fixed for the life of the session. A section the brief gains later has a slice and no instance: a new
session has it. Tasks keep no state, so a new session loses nothing.

"Every section" means the same thing everywhere in this spec: the files of `brief/` as they are when a check
runs, and not the instances of the session. So a section added after the session started makes the page lists
incomplete, tasks 2 and 3 are blocked, and a new session gives the section its instance. A folder
`<number>-<section id>/` of a section the brief no longer has is read by no check.

A page list is read with every value as text, so a `when` of `1429-06-11` or `-0335` is the string it is written
as. The order of two `when` values is the rule of `order` in `scripts/plan-check.mjs`: a year BC counts
backwards and its months forwards. The Python is the one implementation of these rules for this workflow.

## The tasks

Three tasks. None has a `run`: every one is work an agent or a person does, and its `check` asks for the action
until the work is on the disk.

```
 write-page-list ('010')  \
 write-page-list ('020')   +-->  review-page-lists  -->  agree-page-lists
 ...                      /
```

### 1. `write-page-list`

| | |
|---|---|
| Role and group | `section-coordinator` |
| Parameterized | yes: `section`, one instance per file of `brief/` |
| Depends on | nothing in this workflow |
| `run` | none |
| Instructions | `write_page_list.md`, from "The pre-plan" and steps 1 and 2 of the coordinator's old file |

**Gate, `checkability_constraints`.** Each is a shared constraint:

- `BriefAgreed`: the brief as it stands is the agreed one. New. `outline` has this rule inline in two tasks,
  which then use the constraint too.
- `BriefSliced`: this section's slice is cut from the brief as it stands. It reads the task's `section`, the
  bare number. Exists.
- `RulesWritten`: `rules.md` is written. New.

**`check`.** Asks for the action while any of these fails, with a summary of what is missing as the message:

1. `<number>-<section id>/pages.yaml` exists and is a list of at least one page.
2. Every page has `id`, `title`, `date`, `when`, `tells`, `markers` and `battles`, in the forms of
   `scripts/plan-schemas/pages.schema.json`, and no `rests_on`.
3. No page id occurs twice in the section.
4. The pages run in time order: no `when` is before the `when` of the page ahead of it.
5. A page with `phase_of` names a battle that a page of the section lists with `phases: true`.
6. No open fault names the section in `faults.yaml` (see "A fault another role has to put right").
7. `built-from.yaml` holds the hash of this section's brief slice as it is now.

Rule 7 is what reopens the task after a change of the brief. A page list written from an older slice asks for
the action again, with the message that the brief's section changed since. The coordinator reads the change,
corrects the list where needed, and writes the new hash.

**Context of the signal:** `instructions`, the section's number and id, and the hash for `built-from.yaml`.

**Not checked.** That every event of the brief's section is on a page. That each page has a map change of its
own. That phase pages go only to battles the sources can carry. The page count against the count the brief
expected: the old instructions ask the coordinator to report the two, and a difference is no fault.

### 2. `review-page-lists`

| | |
|---|---|
| Role and group | `editor` |
| Parameterized | no: it reads every section together |
| Depends on | `write-page-list`, every instance |
| `run` | none |
| Instructions | `review_page_lists.md`, from the `pre-plans` task of the editor's old file |

**Gate, `checkability_constraints`.**

- `PageListsWritten`: every section has a page list that passes rules 1 to 7 above. Shared with task 3.

**`check`.** Asks for the action while any of these fails:

1. From one section to the next, no page starts before the last page of the section ahead of it.
2. No marker id occurs in two sections.
3. No page id occurs in two sections.
4. No battle id occurs in two sections. `plan` makes one instance for each battle with phases.
5. `reviews.yaml` holds, under `page-lists`, the hash of the page lists as they are now.

Rules 1 to 4 are what a script can see of the editor's work. Rule 5 is the record that the editor read the lists
as they stand.

**The hash of the page lists** is one value over every section, in the order of the numbers: the bytes of its
`pages.yaml` and the hash in its `built-from.yaml`. So it changes when a page list changes, and also when a
section's brief slice changed and its coordinator confirmed the list against the new slice. Both ask for the
review again, and for the agreement.

**Context of the signal:** `instructions`, each fault of rules 1 to 4 with the sections and ids it names, and
the hash for `reviews.yaml`.

**Not checked.** The editor's judgement: that each event of the brief is on a page, that no event is told on two
pages, and that each person and place is introduced on the first page that names it.

The editor corrects a page list itself, as the old instructions allow. Task 1 stays completed, since the brief
slice did not change, and rule 5 here asks for the review of the corrected lists. A correction that breaks a
rule of task 1 reopens that task, and blocks this one until the coordinator has put it right.

### 3. `agree-page-lists`

| | |
|---|---|
| Role and group | `overseer` |
| Parameterized | no |
| Depends on | `review-page-lists` |
| `run` | none |
| Instructions | `agree_page_lists.md`, from the step `pre-plan-check` of `agents/overseer.md` |

**Gate.**

- `PageListsWritten`, the shared constraint, as in task 2.
- The page lists as they stand are reviewed: rules 1 to 5 of task 2 hold. This gate is in the task's own
  `can_check`, since it is the only gate with this rule. Task 2 asks the same of itself in its `check`. Both
  call one method of the plain class `PageLists`, so the rule is written once.

**`check`.** Asks for the action until `rulings.yaml` holds, under `page-lists: agreed`, the hash of all page
lists as they are now. With the user present the overseer shows each section's page titles in order with the
page count, and the user agrees. In a cloud run the ruling is the overseer's, as `agents/cloud.md` says.

**Context of the signal:** `instructions`, the hash to write, and for each section its page count beside the
count the brief expected.

## Shared constraints

| Constraint | Rejects when | Used by |
|---|---|---|
| `BriefAgreed`, new | the brief as it stands is not agreed | task 1, and two tasks of `outline` |
| `BriefSliced`, exists | a slice is not cut from the brief as it stands | task 1, `slice-brief` of `outline` |
| `RulesWritten`, new | `rules.md` is not written | task 1 here. A second user comes with `plan` |
| `PageListsWritten`, new | a section has no whole page list | tasks 2 and 3 |
| `PageListsAgreed`, new | the page lists as they stand are not the agreed ones | the first tasks of `plan` |

`RulesWritten` has one user inside this spec. By the rule that a constraint is for two tasks or more, it starts
as a line in the `can_check` of task 1 and becomes a constraint when `plan` needs it.

Each rejects with a count as its reason. It gives the things counted as the context only to a task that sets
`populate_missing_context`.

## Plain classes that read the disk

| Class | Reads | Answers |
|---|---|---|
| `Brief`, exists | `brief.yaml`, `brief/` | the sections, a slice's hash |
| `PageList(story, section)` | one `pages.yaml`, its `built-from.yaml` | what the list lacks, its phase battles |
| `PageLists(story)` | every page list | faults across sections, one hash of all |
| `Rulings`, exists | `rulings.yaml` | whether the page lists as they stand are agreed |
| `Reviews(story)` | `reviews.yaml` | whether the page lists as they stand are reviewed |

## A fault another role has to put right

The editor finds a fault it cannot correct itself: a section's list misses an event, and only that section's
coordinator knows where it goes. The old process wrote it to a fault list and sent it to the section's lead.
This is the route:

- `faults.yaml` in `.plan/` holds the faults, each with an `id`, the `section` it is for, what it `says`, and
  `open: true` until the editor closes it.
- Rule 6 of task 1 reads it. An open fault for a section makes that section's `write-page-list` ask for the
  action, with the faults in the context. So the coordinator is asked by its own task, and no task asks another.
- The coordinator puts the list right. The editor reads it again and closes the fault, and records its review.

The same need showed in `outline`, where the overseer may want more sources from the research-coordinator. It
will come back at every stage, so the route is the same file everywhere.

## What the workflow hands on

- `<number>-<section id>/pages.yaml` for every section.
- The battles with phase pages: every battle a page lists with `phases: true`. `plan` makes one instance of its
  battle tasks for each, read from the page lists when its session starts.
- The agreement in `rulings.yaml`. The first gate of `plan` is "the page lists as they stand are the agreed
  ones", by the same hash.

## Decisions

Taken with the rules of this project in mind. Each can be overturned.

1. **A role sends work back through `faults.yaml`**, one file for the story, in `.plan/`. A fault names the
   section or the role it is for. The task of that section or role reads it and asks for the action while one is
   open. The role that wrote a fault closes it. `outline` gets the same route later, from the overseer to the
   research-coordinator.
2. **A coordinator finds its instance by its parameters.** The group is `section-coordinator`, as for every
   role. The dispatch names the section. The agent reads the `roster`, which gives each task its `parameters`,
   and takes the task of its group whose `section` is its own. `agents/winslow.md` gains that step.
3. **`built-from.yaml` is a file of its own** beside `pages.yaml`.
4. **The size of a section is no rule of a check.** The page count beside the count the brief expected goes to
   the overseer in the context of `agree-page-lists`, where somebody judges it.
5. **A page list at this stage need not hold phase pages.** The old instructions give them to the full plan.
   Where a list does hold one, rule 5 of task 1 applies.
6. **`pre-plan` is a workflow of its own**, and `plan` is the next.

Starting the agents of a workflow, one coordinator per section and then the editor and the overseer, is not part
of this spec. It is its own piece of work, and the same for every workflow.

## Settled by the review

- **Code that two workflows share** goes in a package at the root of the project, imported by an absolute import.
  Winslow's docs say a relative import cannot cross two workflows. So `Brief`, `Rulings`, the base task with its
  `brief`, `instructions` and `populate_missing_context`, and the shared constraints move out of
  `workflows/outline/` before this workflow is built.

## To verify when building

- That `get_parameters` may return no value, for a story that has no slices yet.
- That a task without a parameter can depend on every instance of a task with one, by its class.

## The review

One review by a fresh reader, against the Winslow guide, the rules of `workflows/AGENTS.md`, the code of `outline`
and the old instructions. What it found, and what the spec does about each:

| Finding | In the spec now |
|---|---|
| The review and the agreement did not see a change of the brief | the hash of the lists holds each `built-from` hash |
| The gate of task 3 was weaker than the check of task 2 | the gate holds all the rules, through one method |
| No route for a fault the editor cannot correct | `faults.yaml`, decision 1 |
| A date in a page list is not text to Python's YAML reader | page lists are read as text, with one rule for the order |
| "Every section" had three possible meanings | defined as the files of `brief/` when a check runs |
| A battle id in two sections was not checked | rule 4 of task 2 |
| The constraint table named users that do not exist | corrected, with what is new marked |
| Shared code between workflows was listed as open | settled: a root package |
| Seven agents would all go to the first instance | each takes the task with its section, decision 2 |

Not taken up: a list of the old process's reports and fix logs that this stage no longer writes. The batch
history and the signal context replace them, and that is true of every stage, not of this one.
