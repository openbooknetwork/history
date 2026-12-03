# Fewer review wakes: computed change types, then keep or undo

Status: proposed. History only; Winslow does not change. Phase 1 first; phase 2 only if phase 1's measure says so.

## Problem

A reviewer fixes small faults on the spot and names the types of its change (`agents/reviews.md`, "Naming your
change"). Winslow carries the other reviewers' passes over a change of types they do not review. But the agent
chooses the types, and often chooses wrong. History's `changes.accepts` then refuses the change, and Winslow treats a
refused change as untyped: it wakes **every** reviewer of the producer, the author included (`wakes` in
`winslow/review/state.py`).

Replaying the review files of the two live builds through `changes.accepts`:

| Build | Recorded changes | Refused | Of them, two authors from one fingerprint |
|---|---|---|---|
| Genpei War | 31 | 13 | 2 |
| Expedition of the Thousand | 13 | 5 | 0 |

Nearly every refusal is a change named `wording` that `changes.facts` reads as `fact`: a name added or dropped, as
in "by Tomomori's brother Shigehira". The other way round happens too: fact checkers name `fact` for a wording change.
Agents get the label wrong about a third of the time, in both directions, across roles.

What the refusals cost, counted in rounds (a reviewer round whose fingerprint is exactly a refused change's `after`,
which the computed type would not have woken): 7 in Genpei and 5 in Expedition, all the author re-reading its own
fix, all with no failure. At median session costs that is about 5.90 USD of 297 USD and 3.96 USD of 333 USD: 1-2% of
spend, an upper bound where the launcher batched rounds.

The editor ⇄ section-reviewer loop (Genpei's editor reached round 7) is **not** caused by refusals: no editor round
followed a refusal alone. It comes from real `fact` edits by both, and phase 1 does not touch it. A cold review of
3 Dec 2026 checked these counts and judged phase 1 a real but small fix: it takes a judgement away from the agent
and adds no work per round.

## Phase 1: the tool computes the types

### Design

- `story.fingerprint` prints two lines: the fingerprint, and the types of the change from the fingerprint the
  context gave to the work now, computed by `changes.types_of` over the two snapshots:

  ```
  uv run python -m story.fingerprint <story> texts <section> --since <fingerprint>
  after: "b81f30aa…"
  changes: [fact, wording]
  ```

  With no change it prints `changes: []`, and the reviewer writes neither field.
- The agent copies both lines into its file. It never chooses a type. `agents/reviews.md`, "Naming your change",
  is cut to this: run the command after your last edit and copy its two lines. The list of types stays there as an
  explanation only. The task prompts that repeat the rule point to it.
- A new success constraint of every reviewer, `TypesComputed`, reads its last round: a file with `changes` whose
  types differ from `types_of` of its `fingerprint` and `after` fails, and the task asks again with the right line.
  So a wrong type never reaches Winslow.
- Two reviewers changing one producer from one fingerprint are still refused by Winslow (`producer_edges`). Phase 1
  leaves that alone. It was 2 of 44 changes.

### Measure

`story/tools/replay_wakes.py <workflow id>…` replays a build's review files. For each recorded change it counts the
reviewers that it woke (refused: all of them, the author included) and that it would wake with computed types (those
whose `content_types` meet the computed types, the author excluded). On the two live builds:

| Build | Reviewer wakes now | With computed types | Fewer |
|---|---|---|---|
| Genpei War | 101 | 88 | 13% |
| Expedition of the Thousand | 31 | 20 | 35% |

A wake here is one reviewer asked once, not a session: several wakes can fall into one agent round. The saving in
rounds and dollars is the one under Problem: 12 rounds, under 10 USD across the two builds. Most changes stay `fact` once computed, so they still wake the fact checker and the editor. That is
correct: a name changed.

### Done when

- `TypesComputed` and the `--since` output have unit tests in `tests/test_changes.py`.
- The replay tool is in `story/tools/` with a test on a small folder of rounds.
- `agents/reviews.md` and the task prompts hold the rule once.

### Probation

`TypesComputed` had fired 0 times when the review ended, so it is unproven both ways. Keep it for the next two builds.
Cut it if it never fires there, or sooner if a retype ever costs a fresh agent session.

## Phase 2: keep or undo

### When to build it

Phase 1's small result argues neither for nor against phase 2: the editor loop needs its own measure. Run the
replay tool on the first two builds after phase 1, and count the loop directly. Build phase 2 if a build still has more than 10 reviewer
rounds woken only by other reviewers' text fixes, or if a rewrite-back loop (one spot changed by two reviewers in
turn) still shows. Otherwise stop at phase 1.

### Design, slimmed

- **When.** A reviewer's round for one producer is keep-or-undo only if its last file passed, and every change since
  then is one accepted edge of another reviewer that touches only `text/en.md`. The chain starts at the `after` of
  the reviewer's own last change where it made one. Anything else (a refused edge, a producer's fix, two edges from
  one fingerprint, a YAML file, a missing snapshot, a hunk that does not apply) gives a full review as today.
- **Diff per edge.** The context gives one diff per edge, from its `before` to its `after` snapshot, so a hunk has
  one author. Each hunk is a run of whole lines with its line numbers at the context's fingerprint.
- **Answer.** The reviewer answers each hunk `keep` or `undo`, with a `why` for an undo, and writes nothing else.
  `story.keeporundo undo <hunk>` puts the old lines back by line number at the context's fingerprint, then prints
  the phase 1 lines (types computed, never copied from the undone change). A hunk the tool cannot undo turns the round
  into a full review, never a dead end.
- **An undo is final.** The author sees it under `undone_of_mine` at its next round that comes anyway, and may
  `dispute` it once, with a reason. A dispute goes to the overseer, who keeps the undo or writes the final wording
  in the text. No task wakes the author for an undo, so no extra rounds count against the editor's limit.
- **Revisited fingerprint.** An exact undo can bring the work back to a fingerprint seen before. Two reviewers' edges
  from it are then refused by Winslow, and the round falls back to a full review. The test covers it.
- **What bounds it.** A spot can still be changed again by a third reviewer or by the producer's fix; only
  `max_reviews` bounds that. A ruling by the overseer is an untyped change and wakes the text's reviewers once.
- **The undone fault.** An undo drops the fix and the fault it fixed stands. The `why` must say whether that fault
  matters; if it does, the reviewer writes it as a failure for the producer, as today.

### Tests

A test workflow of one Producer and two Reviewers on tmp paths (tmp `REVIEWS_DIR`, snapshots and content), driven by
Winslow's headless check pass, with scripted rounds: keep; undo; a refused undo falling back to a full review; a
dispute reaching the overseer; the revisited fingerprint. No real story, brief or harita.

## Rollout

The Genpei and Expedition runs read `agents/`, `workflows/` and `story/` now: nothing they read changes until their
sessions end. Build in a clone, never a git worktree (`history-keep-or-undo`, branch `computed-change-types` from
`wip-story-audit-python-tools`, its own `.venv`, `UV_NO_SYNC=1`), and merge after both sessions end. The replay tool
reads only, so it may run on the live review files at any time.
