# Spec: a changed rule restarts the build

Status: design accepted by the owner; review changes applied, 3 Dec 2026. History only. Not built. The ruling:
"when a new rule is added we should just restart the workflow [...] a raw restart, not ongoing fixes."

## Problem

In the Genpei build `content/genpei-war/.plan/rules.md` changed at 00:43 on 3 Dec, while reviews ran. 11 of the 96
later-round fixes came from that one change, by two reviewers, spread over many rounds (`facts.md`, "Confirmed").
Each fix woke other reviewers. Nothing in the code knows that `rules.md` exists, beyond "it is written":

- No fingerprint covers it. `SectionTexts.fingerprint` reads the page texts, their `sources` and the cards
  (`story/texts.py:18-32`); the other four producers read their own files. So a new rule wakes nobody: whoever
  reads the file next applies it.
- The build's identity is the story alone (`workflows/build/workflow.py:13`). A reviewer's folder is `REVIEWS_DIR`,
  the workflow's identity, the reviewer's key (Winslow `review/mixins.py:75-79`), and "the sessions of one workflow
  identity share the files" (Winslow `docs/review-cycle.md:236`).
- So "end the session and start again" re-reviews nothing today. A new session trusts no old status (Winslow
  `docs/sessions.md:92-94`) and checks each task again. A producer's check reads the disk and passes. A reviewer
  finds its last round with the same fingerprint and passes. Every task is `COMPLETED_PREVIOUSLY` (Winslow
  `runner/base.py:405-408`); no agent starts. The only way today is by hand: move the folder away, as
  `.winslow/local/reviews-archive/` shows was done once.

**The brief is not a model for the restart.** A changed brief stops every build task: `BriefAgreed` and `BriefSliced`
are checkability constraints of all 16 build tasks (`story/constraints.py:17-34`). But once the brief is agreed
again, the old passed rounds stand, for the same reason as above. The brief gives us the guard, not the restart.

## Design: the digest of rules.md is part of the build's identity

**Confirmed by the owner on 3 Dec 2026, though not literally "raw":** producers' work is kept
(`COMPLETED_PREVIOUSLY` where its own check passes), and every reviewer starts again at round 1, reads in full and
fixes in place. The full rebuild is under the alternatives.

1. **`story/rules.py`.** `rules_digest(story)`: the first 12 hex characters of the SHA-256 of the text of
   `content/<story>/.plan/rules.md`, with trailing spaces and blank lines stripped, so a re-save costs nothing.
2. **`workflows/build/workflow.py`.** A second option beside `story`:
   `rules = ConfigOption(identifier=True, default="none", ...)`. The review folders become
   `.winslow/local/reviews/build-<story>-<rules>-<hash>/`: a new digest is a new, empty place.
3. **`launcher.py:175-176`.** For a new `build` session the launcher sends `rules: rules_digest(story)` in the values
   of `start_session` and prints it. First it moves every other `build-<story>-<12 hex>-<8 hex>` folder to
   `.winslow/local/reviews-archive/`: an agent hunting for last-round files could copy an old verdict, and a revert
   would wake old rounds with counters near `max_reviews`. With `--session` it sends and moves nothing.
4. **A start by hand** (the TUI, the CLI, `start_session` over MCP). The design does not rely on Winslow refusing a
   missing identifier: only the CLI parse was found to (Winslow `orchestrator.py:659-672`). The default `none` and
   a wrong digest both differ from the file's digest, so the guard blocks every task from the first check.

## The guard

`RulesAsStarted`, a constraint in `story/constraints.py`, beside `BriefAgreed` in the `checkability_constraints` of
every build task. It rejects when `rules_digest(task.story) != task.workflow_config.rules`. Every task is `BLOCKED`
with the count of the session's reviews, their price at 2.4 to 3.7 USD each (below), and no way back offered:

> rules.md is not the one this build began with (began 3f9a1c2b4d5e, now 7c1e02aa9b10). Stop and report: nothing
> here is yours to fix. The overseer or the user decides. A restart runs all 34 reviews again from round 1, about
> 80 to 125 USD.

- **Who may act.** Only the overseer or the user: end the session and start again, or restore the old text (the
  session then goes on, its folder untouched). In an unattended cloud run the overseer may restart, as a ruling of
  "Rulings" in `agents/cloud.md`, with the reason and the price in `decisions.md`.
- **`agents/winslow.md:35`** reads `BLOCKED` as "a task before it is not done. Do that one first". It gains the
  case: blocked with "rules.md is not the one this build began with" stops, as the two review messages there do.
- **No deadlock.** The launcher exits when all is blocked and prints each line (`launcher.py:144-152`), and
  `end_session` is a tool the overseer has.

## Cost of (a), and the alternatives (spend from `facts.md`)

Genpei has 34 reviewer folders. One round 1 of each, in USD:

- check-texts, 7 at 2.3-3.1, the price of a full re-check (`facts.md` 3): 16-22.
- review-texts, 7 at 1.3-1.8, check-texts scaled by the roles' totals (38.81 / 66.27): 9-13. check-images, 7 at
  0.8-1.4, a guess (one read, no source hunt): 5-10.
- audit-maps 7, audit-zones 1, audit-battle 2: 25-36. The high end is their whole first build, 36.10.
- edit-story, read-story, audit-story: 25-40, from totals of 14.31, 8.21 and 18.00 less their later rounds.

**In all 80 to 121, say 80 to 125.** Fixes then wake later rounds, on top. Up to 36 USD of it is map and battle
audits that run again even for a rule on wording alone: the identity cannot tell what a rule is about. The
Expedition rebuild, the nearest measured case, cost 132.53 USD, 121.25 of it reviews.

- **(b) Every producer runs again too: a full rebuild.** The first build again: 246 USD for Genpei, 177 for
  Expedition. It redoes work that mostly follows the new rule already, and a passing check needs a new way to fail.
- **(c) rules.md in each producer's fingerprint.** Each reviewer is woken once, in place: 20 to 75 USD. But it is
  "ongoing fixes", which the ruling rejects. A later round reads what changed (`facts.md` 2), and no page changed.

## What does not change

- **The brief.** Its two constraints stay. Its digest in the identity too would be coherent. Not here.
- **`names.yaml` and `names.md`.** Not an input of this kind: a product of `plan`, held equal by `export-plan`
  (`workflows/build/tasks/overseer/tasks.py:36-37`). A changed name fails `names_check`, a cheap script.

## Tests (in `tests/`, each run alone; never the whole of `tests/validators/`)

- **The core one.** With a temporary `REVIEWS_DIR`, a producer whose check passes and a reviewer with a passed
  round: under a new digest the reviewer asks for round 1 and the producer is `COMPLETED_PREVIOUSLY`.
- `rules_digest`: a trailing space or blank line changes nothing; a changed word does; no file raises.
- `RulesAsStarted` passes on the file's digest; rejects after a change, for `none`, and for a wrong digest.
- `test_launcher.py`: a new `build` session sends `rules` and archives the story's other folders, not another
  story's; `plan` sends none; `--session` sends and moves nothing; a legacy folder stops the start (see Risks).

## Risks

- **The two finished stories must not be reviewed again** (about 100 USD each). Their folders have no digest in the
  name. One step, once, before the first build start: `uv run python -m story.rules --adopt <story>` renames
  `build-<story>-<8 hex>` to the name Winslow gives the story with its digest of today (`identity_prefix` and
  `identity_hash`, Winslow `workflow/workflow.py:209-233`). Until then the launcher refuses to start a `build` of a
  story that has such a folder, and says to adopt or archive it.
- **The plan is not covered. Open.** `outline`, `pre_plan` and `plan` tasks read `rules.md` too
  (`write_plan.md:17`), keep their identity and have no guard. A rule that changes what the plan says is re-reviewed
  by nothing there: a new plan session finds every round passed. Not solved here; the same option on `Plan` would.

## Done when

- A build started after a change of `rules.md` asks every reviewer for round 1 and starts no producer whose check
  passes. A change under a running session blocks every task, and no agent starts. Genpei and Expedition,
  adopted, start a build with every task `COMPLETED_PREVIOUSLY`. `agents/overseer.md:126-130` names the launcher.
