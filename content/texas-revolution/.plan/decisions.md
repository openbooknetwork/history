# Decisions

- away ruling: 050-back-in-time, change-brief — 040 and 050 run over the same days on two threads; 050 now opens
  by saying it steps back to Gonzales on 11 March.
- away ruling: 050-step-back-in-text — 050's first page starts on 19 March, on the Colorado, and its text turns
  back to Gonzales on 11–13 March; the step back of 050-back-in-time is told, not dated, since "Order" in
  agents/outline.md and the order check allow no page to start before 040's last (19 March). Every event stays.
- away ruling: 010-zacatecas-thin, change-brief — no source gives both sides' positions and the fight lies far
  outside the map; Zacatecas is text in 010, no card.
- away ruling: 020-unlisted-fights, change-brief — the fort at Goliad and the Grass Fight added to 020's Battles
  line as text with no card; they were already in its Tells.
- away ruling: brief agreed as it stands — 26 pages, with the three change-brief rulings in it.
- step final-brief: done, 2026-12-04 — coverage ruled, brief settled and agreed (26 pages), rules.md written, 6 slices cut.
- step brief: done, 2026-12-04 — the brief and `story.yaml` were on disk before the run, as agreed with the user.
- step survey: done, 2026-12-04 — `sources.md` and `sources.yaml`; no section rests on `wikipedia` alone, so
  `agree-coverage` needed no ruling. Unread: de la Peña's own text (030), a settler's account of the flight (050).
- outline: 11 tasks completed, session outline-20261204T092601-489db657. Agents' cost so far: $4.08
  (research-coordinator 3.69, overseer 0.39). Review rounds: none, the workflow has no review task.
- session outline-20261204T092601-489db657: still open — the main session has no `end_session` tool; the
  overseer agent of `pre-plan` is asked to end it by `--note`.
- away ruling: page lists agreed as they stand — 26 pages, each section's count equal to the brief's (4, 5, 6, 3,
  4, 4), read together by the editor.
- session outline-20261204T092601-489db657: ended — all 11 tasks completed on check, 2026-12-04.
- step pre-plans: done, 2026-12-04 — six page lists, 26 pages.
- step pre-plan-check: done, 2026-12-04 — the editor passed the page lists in round 3; agreed by away ruling.
  Session pre-plan-20261204T094710-55bc011d, 8 tasks completed. Agents' cost so far: $9.65.
  Review rounds: review-page-lists 3 rounds, failures per round 3, 1, 0.
- repair, 2026-12-04: `map-design.yaml`, zone `texas-1835`, sections `["020"]` to `["020", "030"]`. The fact
  checker of 030 failed three pages dated before 2 March 1836 that show `republic-of-texas-1836`; the section
  coordinator could not take `texas-1835`, which the design gave to 020 alone, and no review sends a fault back
  to the map architect. One line, in the overseer's hand; the plan of 030 then takes `texas-1835`.
- away ruling: thin claims, 2026-12-04 — 14 claims rest on `wikipedia` alone; three of them are claims a story
  turns on, and all three are dropped, the careful side of agents/cloud.md. 030.55, the cause of sparing Joe;
  050.27, Rusk's power to remove Houston, which touches the disputed retreat; 060.58, where and when the war of
  1846 began. Written into rules.md under "Telling". The other eleven are details of a day, a name or a vote
  (020.10, 020.35, 030.9, 030.30, 030.34, 030.45, 030.59, 040.3, 040.9, 040.48, 050.7) and go on.
- to do for the user: 060.58 is common knowledge and any strong source would carry it; with one added to the
  sources the closing page could name the war of 1846 again.
- repair, 2026-12-04, second half of the one above: `030-the-alamo/map.yaml`, the zone of `a-divided-texas`,
  `santa-anna-marches-north` and `the-siege-begins` from `republic-of-texas-1836` to `texas-1835`, as the fact
  checker asked. Winslow held `write-plan` of 030 BLOCKED on "the work is the version that failed" and the
  launcher started no agent for it, so the work had to change by hand for the check to read it again.
- step research: done, 2026-12-04 — 310 claims in six files, reviewed; review-claims took 2, 2, 2, 3, 4 and 5 rounds.
- step names: done, 2026-12-04 — `names.yaml`.
- step map-design: done, 2026-12-04 — `map-design.yaml`.
- step plans: done, 2026-12-04 — six section plans and the battle plans.
- step plan-check: done, 2026-12-04 — check-plan took 1, 1, 2, 2, 2 and 3 rounds; only 030 had failures (3, 3, 0).
  Session plan-20261204T095636-d884d41c, 30 tasks completed in three launcher runs. Agents' cost so far: $78.93.
- sessions pre-plan-20261204T094710-55bc011d and plan-20261204T095636-d884d41c: left open — `plan` has no
  overseer task, so no agent could end them; the user holds an open session for cheap.
- rules.md is fixed from here: the build starts.
- away ruling: alamo-the-church gives the losses in two sentences (defenders' dead 182 to 257; Mexican dead 70 to about 300, wounded about 250 to 300) although text.yaml leaves the losses to the-dead-and-the-living — build_battle.md and agents/text.md have the last phase tell the losses the sources give; the next page keeps the detail and who gives each figure.
- repair, 2026-12-04: five image names stood in two sections' plans, and `story/imagelist.py` lets no name stand
  in two lists, so the image finders of 010, 020, 030, 040 and 060 could not complete. The later section's name
  was renamed, in its `text.yaml`, its list in `.plan/images/`, its generator and its page file or text:
  030 `santa-anna-1830s` to `santa-anna-1836`, `juan-seguin-portrait` to `juan-seguin-alamo`,
  `james-bowie-portrait` to `james-bowie-alamo`; 040 `presidio-la-bahia` to `presidio-la-bahia-1836`;
  060 `burnet-portrait` to `burnet-velasco`. The images themselves stay as the finders chose them; whether the
  same picture may stand twice is the editor's to judge.
- away ruling: 050 `santa-anna-1836` to `santa-anna-harrisburg`, in its `text.yaml`, the text of
  `the-road-to-harrisburg` and `.plan/images/050.yaml` — the repair above renamed 030's placeholder to the name 050
  already held, so `story/imagelist.py` failed 050; the later section renames, as in that repair. 050's image stays
  `santa-anna-tampico-8d9be9`; the generator `pages050.mjs` holds no such name.
- away ruling: "Béxar (today San Antonio)" stands once per page, the first time a page names the town — rules.md
  says "the text says once", names.yaml says "once per page", and the names check and the reader hold to the
  page; a reader may open any page alone. rules.md's line should say "once per page".
- away ruling: 050/030 names "Rusk, its secretary of war" and not "Thomas J. Rusk" — the names check splits a
  sentence after "J." and reads a bare "J"; its sentence split should skip a lone initial, and the running
  Winslow server keeps the old code until it restarts.
- steps maps, texts, phases, images, facts, edit, read, story, revise: done, 2026-12-04 — session
  build-20261204T104334-786fc431, 57 tasks completed in two launcher runs. 37 pages: 26 and 11 phase pages.
  The reader passed in round 3, the story auditor in round 2, `revise-facts` and `revise-wording` in round 1.
- the story passes `story`, 2026-12-04: `harita check` ok, `rules_lint` ok, `generated_check` ok, and the strict
  build ends well with `--no-store`. With the store it fails on one line alone: the store holds no upload of the
  story (HTTP 404), which is the maintainer's `kitap upload`. `names_check` prints 12 lines, each a name first
  named in another section than its row of names.md says.
- cost, 2026-12-04: the agents $217.27 in all — outline 4.08, pre-plan 5.57, plan 69.28, build 138.34;
  $5.87 a page over 37 pages. The overseer's own session is not in it: see its tokens in the transcript.
- review rounds, whole run: 46 review tasks, 133 rounds, 21 of them with failures (46 failures). Most rounds:
  check-texts 33 over six sections (one took 7), review-texts 22, review-claims 18, audit-battle 12.
- the overseer's own slip: the repair of the image names gave 030 the name `santa-anna-1836`, which 050 already
  held; the overseer agent renamed 050's to `santa-anna-harrisburg` (away ruling above).
- sessions pre-plan-20261204T094710-55bc011d, plan-20261204T095636-d884d41c and
  build-20261204T104334-786fc431: left open; the main session has no `end_session` tool.
- left for the user: (1) the story auditor's plan fault on `map-design.yaml`: Béxar, the Alamo and Goliad are
  drawn Texian while Mexican troops hold them; a new zone or a contested colour means the build again, so it is
  not ruled away. (2) `plan_check` prints two faults on `060-san-jacinto/map.yaml`: `through-the-mud` and
  `velasco` leave about 3% of the frame bare. (3) rules.md says Béxar is glossed "once"; the agents held to once
  per page, and the rule's line should say so. (4) 030.48 should note Brigido Guerrero's claim. (5) a strong
  source for the war of 1846, to bring it back to the closing page.
