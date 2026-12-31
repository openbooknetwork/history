# Decisions of ww1-east-1917-1918

- 2026-12-23 away run: the user is away, the overseer rules as "Rulings" in agents/cloud.md says.
- 2026-12-23 away ruling: the brief was written by the overseer, with no user — /build-story says so for "Away"
  where the brief is missing. It was written from 30 fetched Wikipedia articles (wikipedia.urls), not from memory.
- 2026-12-23 away ruling: the story is told as battles, from the Christmas Battles of January 1917 to the peace
  of Bucharest of 7 May 1918; the two revolutions stand only as the reason the armies change and stop — the
  user's ruling of 20 Dec 2026, "battles, not politics".
- 2026-12-23 away ruling: 27 pages in 6 sections — the user's limit for a story of this war is 50, and the
  events the articles give fill no more.
- 2026-12-23 away ruling: phase pages for Riga alone (2) — its article gives the crossing and the corps' roads;
  the Kerensky offensive is told as three battles with cards, the user's rule of 17 Dec 2026.
- 2026-12-23 away ruling: the civil wars in Russia, Ukraine and Finland are left out — no file gives them to
  this story, and the careful side is to leave them out. The user may rule otherwise.
- 2026-12-23 step brief: done — brief.md and brief.yaml, 27 pages in 6 sections, and story.yaml. Cost so far: 0 usd of agents.
- 2026-12-23 away ruling: the 18 points against the brief are settled, 9 `change-brief` and 9 `keep-brief` — each
  reason stands in rulings.yaml under `against-the-brief`, checked against the files it names.
- 2026-12-23 away ruling: Stanislau is no longer "taken" on 8 July 1917 in the brief — Knox and the Austrian official
  history have the front broken west of it, and the town was Russian already. The source map did not list this point.
- 2026-12-23 away ruling: Riga keeps its 2 phase pages, and no other battle gets any — sources.yaml has positions of
  both sides for Riga; for the others the plan of cards alone stands.
- 2026-12-23 away ruling: the brief is agreed as settled, 27 pages in 6 sections (4, 5, 3, 6, 4, 5) — every
  `change-brief` of rulings.yaml is in it.
- 2026-12-23 step final-brief: done — rulings.yaml, the brief agreed, its 6 slices and rules.md.
- 2026-12-23 step survey: done — 30 articles and 50 other sources fetched, 0 failed; sources.md and sources.yaml.
- 2026-12-23 workflow outline: done. Cost so far: 7.27 usd.
- session outline-20261223T190820-1a00c61c: ended
- 2026-12-23 away ruling: the page lists are agreed, 25 pages in 6 sections (4, 5, 3, 4, 4, 5) — every event and
  battle of the brief is on a page. Section 040 lists 4 of its 6: the other 2 are the phase pages of Riga, which its
  battle coordinator writes in `plan`, so the story keeps its 27.
- 2026-12-23 step pre-plans: done — the page lists of 6 sections, 25 pages and the 2 phase pages of Riga to come.
- 2026-12-23 step pre-plan-check: done — the editor passed the lists and they are agreed. Cost so far: 15.66 usd.
- session pre-plan-20261223T194912-f44d458e: ended
- 2026-12-24 code changed on the user's word, in place of my first fix of `passed`, which is undone:
  `ClaimsReviewed` (workflows/plan/constraints.py) asks Winslow for the review's state through the task's own
  `review-claims` dependencies, and no longer compares a round file with the disk; `design-map`, `apply-map` and
  `draw-rough-zones` name `review-claims` in their dependencies; `passed` and `round_passed` are taken out of
  story/reviews.py with the one test of `passed`; `section_plan_lacks` (story/fullplan.py) reads the map design
  only where the file is there. Confirmed on a restarted server: a new plan session has all 41 tasks completed,
  while four sections have one round alone, whose `fingerprint` is not the disk's.
- session plan-20261223T195921-c4c9b32f: ended with its work left, for the fix of the check
- session plan-20261223T202622-73847aae: ended with its work left, for the restart of the server
- 2026-12-23 away ruling: ten `thin` claims are dropped, 010.19, 010.20, 010.25, 010.31, 010.33, 020.60, 030.24, 030.79,
  040.17 and 040.22 — Wikipedia alone gives them, and each page has other claims. Reasons in rulings.yaml.
- 2026-12-23 away ruling: 040.14, the roads of the German corps at Riga on 2 September, is told as a doubt — it bears no
  mark, but the second phase page turns on it and no other claim gives the roads.
- 2026-12-23 away ruling: 030.64 (Rommel at Coșna), 050.12 (the ceasefire at Soly) and 060.22 (Estonia's independence)
  get no ruling — they rest on Wikipedia alone, but bear no mark, and none is a claim its page turns on.
- 2026-12-23 away ruling: the unit that refused to attack in January 1917 is the 4th Special Division, now a rule in
  rules.md — Knox and the Austrian official history name it (010.18).
- Left to do: the brief's line of section 010 and the `tells` of `the-christmas-battles` still have "a Siberian regiment
  refuses to attack". The section coordinator of 010 puts the `tells` right in `plan`; the brief's line is changed in
  the next run of `outline`.
- session plan-20261223T202822-0dff6bb3: ended
- session plan-20261223T212445-8a2b75a7: ended, the run that confirmed the gates
- 2026-12-24 steps research, names, map-design, rough-zones, plans and plan-check: done — 41 tasks completed.
  Cost so far: 103.19 usd.
- 2026-12-24 away ruling: the cover is `russian-retreat-galicia-1917-f492fa`, a soldier who tries to stop deserters in
  1917 — it shows the story's turn, the army that stops fighting, and is wider than tall.
- Left to do: `story.yaml` has no `summary`. `place_images.md` lets the overseer change the cover line alone.
- step build: done 2026-12-24 — 27 pages in six sections, the shared zones, the Riga battle with two phase pages,
  texts, images and the story's listing; all 55 tasks completed at Winslow's last check. The reader took two rounds
  (6 failures, then none), the editor four, the story auditor one (2 fixes of its own, no failure), and
  `revise-facts` and `revise-wording` had nothing to revise. Cost so far: $234.08.
- session build-20261223T212620-f9a5e975: ended
- step story: done 2026-12-24 — `harita check` prints ok; `rules_lint`, `names_check` and `generated_check` print
  ok; the strict build ends with one error alone, that the store holds no upload of this story, and
  `--strict --no-store` ends well with no warning. The upload is the user's. The run's cost: $234.08, $8.67 a page.
- zh-CN: 27 texts drafted by the model @cf/google/gemma-4-26b-a4b-it on 2026-12-26, reviewed by an agent and stamped.
- ru: 27 texts drafted by the model @cf/google/gemma-4-26b-a4b-it on 2026-12-29, reviewed by an agent and stamped.
step glossary: done 2026-12-30, 21 terms and 5 people
away ruling: the term list is agreed — the owner is away and asked for the run
session glossary-20261230T031812-30471b91: ended
- ru: 10 texts drafted by the model @cf/google/gemma-4-26b-a4b-it on 2026-12-31, reviewed by an agent and stamped.
- zh-CN: 10 texts drafted by the model @cf/google/gemma-4-26b-a4b-it on 2026-12-31, reviewed by an agent and stamped.
