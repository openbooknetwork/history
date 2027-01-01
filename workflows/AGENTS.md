# Workflows

The workflows of this folder are Winslow workflows. Before you write or change one, read
https://winslow-workflow.org/agent-guide/ in full: it says which part of Winslow serves each need, and the
rules of a task. This file adds what holds for this repository alone.

## Layout

- One folder for each workflow, in the order a story runs them: `outline/`, `pre_plan/`, `plan/`, `build/`.
  Before them stand `collection/` and `briefs/`, which plan many stories at once: from a subject to a reviewed brief
  for each story, which `outline` takes. Their option is `collection`, a folder of `collections/.plan/`, and what they
  share is in `story/tasks/collection.py`.
  Then `glossary/`, which is run on a finished story and is no part of building one. Its tasks are the package
  `sozluk`'s, which every book shares: each task here names sozluk's abstract task and this book's base, and keeps
  beside it only what this book does its own way. It has two chains, the story's terms and its people, and the
  option `kinds` names the ones a run makes. Then `translation/`, the first translation of a finished story,
  whose tasks are the package `lisan`'s in the same way, and for the entries of the story's glossary `sozluk`'s
  (`sozluk.translation`). Its source and its languages are options typed for each run, and one task stands for
  each language: `agent_name = "<role>-{lang}"`. `tasks/base.py` says which of the run's two units a task works
  on, the story's pages or its entries.
- `workflow.py` holds the workflow and its options. A story is the option `story`, its folder name.
- `tasks/` holds one folder for each role, named after it: `tasks/research_coordinator/`. Its `tasks.py` holds
  the role's tasks. Beside it, the markdown file that has a task's name says how to do its work:
  `find_articles.md` for the task `find-articles`. The task's signal names that file in its context, and
  Winslow shows the files of the folder as the docs of each task.
- `tasks/base.py`, where a workflow has one, holds what every task of the workflow has, such as the story's
  folder.
- `constraints.py`, where a workflow has one, holds the rules that two or more tasks share.
- A class or a function that reads the story's folder sits beside these, in a file of its own: `sourcemap.py`.
- What two workflows share is in the package `story/` at the root of the repository, imported by its name:
  `from story.brief import Brief`. A workflow cannot import from another workflow.
- A task two workflows do in the same way is an abstract class of `story/tasks/`: `FindImagesTask` of
  `story/tasks/images.py`. Each workflow's own task inherits it, and sets its name, its agent, its group and what
  it depends on. A new workflow that needs a task of another moves the shared part there first.

## Roles

- A task names the agent that does it: `agent_name = "<role>"` for a task of the story,
  `"<role>-{section}"` for a task of one section, and `"<role>-{section}-{battle}"` for a task of one battle.
  One agent works every task of its name, and finds them with the filter `!a <agent name>`.
- Its group is its role, `groups = "research-coordinator"`, for filters alone.
- Work the agent does itself is a task without `run`. Work Winslow does, such as a fetch, is a task with `run`,
  and names the agent that acts where its run cannot finish.

## What a rule finds missing

A shared rule gives a count as its reason. It gives the things counted as the context only to a task that
sets `populate_missing_context = True`: the task whose agent acts on them. A task the rule only blocks gets
the count alone.

## The validation of a file

Each file of `outline`, `pre-plan` and `plan`, and of a collection's plan, has a validation in `story/rules/`:
its form, and its rules against the files before it. `build` has one, `held-places`, which holds the drawn
zones and markers of the whole story to the holders of the plan, once every section's maps are drawn. No task
runs a validation. A task holds it as a constraint, which `story/constraints.py` makes from the validation's
name:

- `success_constraints = validated("page-list")` on the task that writes the file. It asks the task's agent for
  action, with the lines under `lacks`, and never fails the task: the launcher starts an agent for
  `ACTION_REQUIRED` alone. It passes while the file is not written, so the task's own `check()` says what is missing.
- `checkability_constraints = stands("page-list")` on each task that reads the file. It blocks the reader, and
  gives it the first five lines under `lacks`, so that the fault can be read where the task waits.

Never the one in the other's list, and never a gate in `runnability_constraints`: a check would pass it by. A line
that waits on an ask blocks the writer's task, and the owner's task, an `AnswerAsksTask` of `story/tasks/asks.py`,
asks for the answer: `story/asks.py`. A line that names a file its task's agent may not write is given the role that
may, and that role has an answer task in the workflow. A new file gets its validation in `story/rules/` first, then
the two constraints, and `tests/test_validation_workflows.py` lists which task holds which.

A validation's answer is kept for as long as no file it read has changed, by the files' digests (`story/rules/`).
A rule reads a file through `Files`, or the change of that file is not seen.

A producer of text that a reader of the site sees also holds `MarksHold` of `story/constraints.py`: the marks of its
English, by `story/marks.py`. A reviewer does not. `tests/test_marks.py` lists the producers that hold it.

## One question, one answer

Where two workflows ask the same question of a story, they give the same answer: one rule, in one place, reading
one input. Before a workflow gets a check, look for the workflow that already asks that question, and share its
code. A check that reads another input than its twin, such as a sketch where the other reads the drawing, will
disagree with it, and the later workflow then stops on work the earlier one passed.

Measure and name a fault by that agreement. A share of a phone or of a screen is no measure of a fault and no
reason for a fix: the screen is where a reader meets the story, and the pipeline's concern is that its workflows
agree.
