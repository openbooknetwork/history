# Run notes of ww1-east-1917-1918

- 2026-12-23 the launcher was started with nohup and not as a background command of the session, so a second command had to wait on its process id.
- 2026-12-23 pre-plan: the first check of write-page-list for 010, 020 and 040 errored in the session log, "No such
  file" on one snapshot's .tmp file in .winslow/local/snapshots: three tasks wrote the same snapshot at once. The next
  check passed by itself.
- 2026-12-23 pre-plan: the overseer's agent wrote its ruling as "cloud ruling" in an away run; I changed the word.
- 2026-12-23 plan: the launcher ended with 17 tasks blocked and nothing wrong on disk. Its last check had every
  write-claims and review-claims completed, and in the same batch agree-thin-claims, decide-names and design-map
  blocked with "the claims of 4 sections are not whole with a passed review": they were checked before the reviews
  of the same batch were. The last look did not catch it. I ran the launcher again with --session.
- 2026-12-23 plan: the check of write-battle-plan (040, riga-1917) ends in ERROR, not BLOCKED, while
  map-design.yaml is not written yet: section_plan_lacks (story/fullplan.py:110), called from story/constraints.py:48,
  reads the file without looking whether it is there.
- 2026-12-23 plan, the cause of the stop above (not a race, as I first wrote): `passed` in story/reviews.py held a
  round to its `fingerprint` alone. Since "plan reviewers name their own change" a research reviewer that fixes
  claims itself writes `after` and is not asked again, so review-claims is completed, and ClaimsReviewed
  (workflows/plan/constraints.py) never saw a passed round for sections 010, 020, 030 and 050. The launcher ended
  with everything blocked and no agent to start. Fixed in code: `passed` reads `after` where the file records a
  change, as section_base does; one test added in tests/test_reviews.py. pytest is not in this worktree's .venv, so
  the test file was not run: I ran its steps by hand, and they pass.
- 2026-12-23 plan: the server keeps the code it loaded at its start, also for a new session. A fix of story/ needs
  the server stopped and started. I did that with no agent and no launcher at work; my Winslow tools answered after.
- 2026-12-23 plan: three plan launchers ended at once on the old code, and two sessions were ended with their work left.
- 2026-12-24 the first fix of `passed` was replaced on the user's word: see decisions.md. The server was stopped and
  started a second time, after the plan launcher had ended, so no agent was cut off.
- 2026-12-24 open, not changed: `build` never asks whether the plan's reviews passed (export-plan checks whole
  files alone), and pytest is not in this worktree's .venv, so no test file was run after the code changes.
- 2026-12-24 audit of every gate, on the user's word. A second gate had drifted from its owner's check:
  `BattlePages.plan_whole` (story/battles.py), the build's gate "the battle has no whole plan", did not hold
  `lead_lacks`, which write-battle-plan's check got on 23 Dec (3c1cec67a). Fixed: the gate holds both. Not loaded by
  the server until its next start.
- 2026-12-24 audit, left as they are: (1) four gates repeat their owner's test in a second place, word for word
  today: the rough zones (write-plan and draw-rough-zones), the export (draw-zones and export-plan), and the two
  counts of outline (ArticlesListed and find-articles, ReferencesListed and find-references). (2) the build's gates
  on maps, texts and zones ask `lacks()` alone, where the owner's check also asks `check_lacks()` or a second run.
  (3) list-story's gate passes place-images by and asks no state of it. (4) no gate of `build` asks a review of
  `plan`. (5) the glossary's tasks are sozluk's and were not read.
- 2026-12-24 story: the strict build cannot pass before the story is uploaded: its one error is that the store holds
  no upload. `--strict --no-store` passes. The same fault is in the notes of the two stories before this one.
- 2026-12-24 outline: the research coordinator waited two full 4-minute batch waits on `fetch-references` and then
  forced a rerun; 28 of its 38 minutes were waits on tools, not the model.
