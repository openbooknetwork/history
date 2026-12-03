# Run notes: the Genpei War

A local launcher run on Winslow 0.10, started 2 Dec 2026 with the user away. A record of the run, not a channel.

## Faults of the process

- **Agents started with nothing to do.** In the build, some agents start, find their task done or blocked, and
  end within a minute, at $0.10 to $0.20 each:
  - `image-finder-040`, `-060` and `-070` each started a second time and found `find-images` already `COMPLETED`.
  - `section-reviewer-050` started while its section's `write-texts` was still running, and found `review-texts`
    `BLOCKED` ("waiting for producers").
  Likely cause, not yet confirmed: the launcher acts on a check made a moment before an agent finished or a file
  changed. To do after the build: line up each such start in `.winslow/local/logs/genpei-build.log` against the
  server's audit lines in `serve-genpei.log`, and have the launcher check again, just before it starts an agent,
  that the agent's tasks still ask for work. Under 1% of the cost so far.
- **The launcher takes a workflow's Winslow name, not its folder's name.** `launcher.py pre_plan` failed at the
  start with a `TypeError` (`started["session"]` is `None`), since the workflow is `pre-plan`. No agent started.
  To do: have the launcher print the server's reason, which names the workflows it knows.
- **A plan that reuses marker ids stopped the build.** Section 060's plan gave `hikoshima`, `dan-no-ura` and
  `kanmon-straits` to a second page each, which `harita check` refuses ("defined twice"). The cartographer drew
  the plan as written in two sessions, and the launcher stopped it. Neither the section coordinator, its plan
  check, nor the editor caught it at `plans`, where `rules-lint` already knows the rule. Fixed by the overseer:
  each later page has its own id and note. To do: run the marker-id rule of `rules-lint` on the plan, in the
  plan workflow, before any page is drawn.
- **Six bare-land gaps the plan check found and no task ran.** `scripts/plan-check.mjs` found six pages that leave
  a family's land bare with no reason; Winslow's tasks never run it. Fixed by the overseer with a reason each.
  To do: make `plan-check` a gate of the plan workflow.
- **Three checks the workflows do not run found faults at the end.** `quotes-check`: six digest quotes had `/` in
  place of the `|` of the wiki markup, fixed in `research.md`. `names-check`: nine rows of `names.md` gave a later
  section as the first to name them, fixed. `generated-check`, `quotes-check` and `names-check` had faults of
  their own, fixed (see below).

## Checkers fixed during the run

- `generated-check` (script and port): a name that `shared/images.yaml` gives the same image is no fault. Since
  Winslow 0.10 the names stay in the texts, and the script reported every one (133 lines). A test case is added.
- `quotes-check`: a file name with brackets, `Battle_of_Uji_(1180).wiki`, was cut at its first `)`. This also
  clears 22 false reports in the Expedition's digest.
- `names-check` (script and port): a form that opens with "the" also matches "The", so the zone label "The Taira"
  reads as the row "the Taira".
- Left: `names-check` matches "Awa" in section 020, the province on the Bōsō peninsula, to the row of Awa on
  Shikoku, as two rows share the bare name.

## The run in numbers

| | Genpei War | Expedition of the Thousand |
|---|---|---|
| Pages | 30 (24 and 6 phase pages) | 35 |
| Agent runs | 169 | 199 |
| Cost | $202.16 | $271 |
| Per page | $6.74 | $7.75 |

By workflow: outline $4.18, pre-plan $4.62, plan $66.21, build $127.15. By role, the most: fact-checker 40 runs,
$43.20; section-writer $22.93; section-coordinator $20.16; researcher $19.91; section-reviewer 30 runs, $19.39.
Not run: the story audit, as in the Expedition run.
