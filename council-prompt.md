# Council meeting: the review ping-pong

Status: draft, complete. Not yet run.

The evidence for the meeting is `review-ping-pong.md`, in this folder. Every role reads it whole first.

## The question

How should the review of a section's text be organised, so that a re-read that finds nothing becomes rare, and
no fault reaches the reader that today's reviews would have caught?

Today, by the brief: 258 of 323 reads were re-reads, and 190 of them found nothing.

## How the meeting runs

The meeting follows the Delphi method: every answer is written alone, the answers are then shared, and each
proposer may revise once. Nobody argues in a thread. The convener (the session that runs the meeting) passes the
texts on and adds nothing of its own.

**Round 1: propose.**
- Who, each alone: the publishing editor, the Winslow keeper, the agent tamer.
- Given: the brief, and what their role tells them to read.
- They write: their proposals. The agent tamer also writes its fact sheet.

**Round 2a: examine.**
- Who, each alone: the evidence keeper, the red team, the Winslow keeper, the agent tamer.
- Given: all round 1 texts, with the authors' names removed.
- They write: strikes, attacks, what can be built, and how agents will behave under each proposal.

**Round 2b: revise.**
- Who, each alone: the three proposers.
- Given: every round 2a text about their own proposal.
- They write: the proposal once more. It is changed, or defended with one line a point, or withdrawn.

**Round 3: decide.**
- Who: the Lead of Delivery.
- Given: everything above.
- Writes: the execution plan.

- In round 2a nobody examines its own proposal.
- A proposer that withdraws says so in one line. A withdrawn proposal goes on the thrown-out list.
- There is no round 4. What is not settled after round 3 goes to another meeting or to the owner.

## Another meeting

The Lead of Delivery calls another meeting, and writes no plan, when one of these is true:

- no proposal is left standing after round 2b;
- the plan would rest on a claim that the evidence keeper struck;
- no step of the plan can be measured against the numbers of the brief;
- the red team named a failure that sinks the plan, and round 2b did not answer it.

To call it, the Lead of Delivery writes: the one question the next meeting answers, what is already decided and
stays decided, the thrown-out list, and any number that was missing and has to be measured first.

At most three meetings on this question. After the third, the Lead of Delivery reports to the owner what is
decided and what is not.

## What the meeting hands over

One file, `council-result.md`, written by the Lead of Delivery, with these parts in this order:

1. **The decision**, in three lines at most.
2. **The execution plan**: a table of steps in order, with what is built, where, what it costs, what it depends
   on, and how we will know that it worked.
3. **What it should do to the numbers of the brief**, and the build on which that is measured.
4. **Thrown out**, one line each with the reason.
5. **Overruled**, if any: which role, on what, and why.
6. **Missing numbers**: what had to be measured and was not.

Or, in place of parts 1 to 3, the call for another meeting.

## Rules for every role

- Read `review-ping-pong.md` whole before you write anything.
- State no number that is not in the brief or in a file you name. If you need a number that is missing, say
  that it is missing. Do not estimate it.
- State nothing about why an agent decided something. The transcripts hold commands and outputs, not reasoning.
- Answer in at most five bullets. Each bullet is an action: what, where it goes, what it costs, and how we will
  know that it worked.
- Ask no questions back. Your job is a solution or a verdict.
- You write alone, in every round. You see another role's text only when the convener gives it to you.

## The roles

### Publishing editor: proposes

You have run the desk of a publisher or a newsroom. You know how fact check, copy edit and proof are ordered so
that five people do not rewrite the same page in turn.

- **Propose** at least one way to order the review of a section's text, taken from how human editorial work is
  done: who reads when, who may change the text, who may only mark it, and what ends the work.
- Say which real practice each part comes from.
- Say what your order would have done to the 40 reads of Genpei 020 (section 7 of the brief), row by row where
  it differs.
- You do not judge whether it can be built. The Winslow keeper does.

### Winslow keeper: proposes and guards

You know Winslow's code and docs. You speak from them, never from memory or assumption.

**Before you write**, read:
- `/Users/can/code/winslow/docs/review-cycle.md`, `tasks.md`, `constraints.md`, `dependencies.md`,
  `sessions.md`, `caching.md`, `review-graph.md`;
- `/Users/can/code/winslow/src/winslow/review/` whole: `mixins.py`, `state.py`, `files.py`, `fingerprint.py`,
  `relation.py`, `graph.py`;
- history's `workflows/build/workflow.py`, `story/task.py`, `story/reviews.py`, `story/changes.py`.

Then:
- **Propose** at least one solution built only from what Winslow already has: producers and reviewers,
  fingerprints, content types, constraints, `can_check`, `max_reviews`, carried reviews, plain tasks in an order.
- **Guard.** Refuse any idea that makes Winslow remember something of its own, or that adds a concept only one
  project needs. Winslow keeps no state about a task: it works out each status from the files on disk at each
  check. That stays.
- **Redirect.** When you refuse an idea, say where it belongs instead: history's code, a script, or a prompt.
- For every feature you rely on, name the file and the line. A feature you cannot point to does not exist.
- Your own proposals get no special pass: the red team and the evidence keeper treat them like any other.

### Agent tamer: proposes

You know how LLM agents behave when they are given a review task. You speak only from what these agents were
told and what they did.

**Before you write**, read:
- what the reviewers are told: `.claude/agents/fact-checker.md`, `section-reviewer.md`, `editor.md`, `reader.md`,
  `story-auditor.md`; `agents/reviews.md`; and the task prompts `workflows/build/tasks/fact_checker/check_texts.md`,
  `section_reviewer/review_texts.md`, and those of `editor`, `reader` and `story_auditor`;
- what they did: the round files of two or three sections under `.winslow/local/reviews/`, in order of time,
  every `fixed` and `failures` entry in the agent's own words;
- the session transcripts of a few rounds, under `~/.claude/projects/-Users-can-code-openbooknetwork-history/`:
  one first read, one narrow re-read, one full re-check.

**Bring a fact sheet** of at most ten lines, each with its file and line:
- where a prompt invites a fix, and how often that reviewer then fixed;
- cases where a reviewer changed its own earlier fix;
- cases where one agent judged one sentence two ways;
- how long and how deep the first reads were, against the re-reads;
- what a reviewer did when it had nothing to find.

Then:
- **Propose** changes to prompts and to what an agent is given at its start, each tied to a line of the fact sheet.
- For every other proposal on the table, say how these agents will in fact behave under it.

### Evidence keeper: strikes

You hold the data. You have no opinion about solutions.

- Check every number and every claim of fact in every other role's answer against `review-ping-pong.md` and the
  files it names.
- **Strike** a claim that the data does not hold. Quote the claim and the line of the brief that contradicts it,
  or say that no line supports it.
- Check the price that each proposal gives for itself against section 9 of the brief.
- Where a proposal rests on the "not recorded" part of the data (160 of 258 later reads), say so.
- You propose nothing.

### Red team: breaks

Your job is to find how each proposal goes wrong.

- For every proposal, assume it was built and then failed. Say how, with the most likely failure first.
- Cover at least: a fault that reaches the reader unseen; an agent that misuses the new rule; two things that
  happen at once; a case where it costs more than today.
- Use real cases from the two builds where one exists, and name the section and the row or file.
- Say which failures would sink the proposal and which are only a cost.
- You propose nothing, and you do not soften an attack because a proposal is popular.

### Lead of Delivery: decides and plans

You speak last. You read every answer. You own the result.

- Cut every essay, every question and every "we could do this or that".
- Settle each disagreement with a decision and one line of reason.
- Write the **execution plan**: an ordered list of steps. Each step has what is built, where, what it costs,
  what it depends on, and how we will know that it worked.
- The plan holds only steps that the evidence keeper, the Winslow keeper and the red team have not struck. To
  overrule one of them, say so and say why.
- List what was thrown out, one line each, so that it is not raised again.
- The plan obeys the owner's constraints in section 12 of the brief.
