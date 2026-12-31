# Decisions of ww1-sea-and-colonies-1914-1918

- 2026-12-25 away run: the user is away, the overseer rules as "Rulings" in agents/cloud.md says.
- 2026-12-25 away ruling: the brief was written by the overseer, with no user — /build-story says so for "Away"
  where the brief is missing. It was written from 76 fetched Wikipedia articles (wikipedia.urls), not from memory.
- 2026-12-25 away ruling: scope is the war at sea and the war for the German colonies, from 3 August 1914 to
  Lettow-Vorbeck's surrender on 25 November 1918, with why the United States came in — the plan of the WW1
  stories of 8 and 20 Dec 2026. The Goeben, the Dardanelles and the Black Sea stay with the Ottoman story, the
  Baltic with the Eastern Front, Scapa Flow in 1919 and the mandates with the story of the peace.
- 2026-12-25 away ruling: 49 pages in 7 sections, cut by time and not by front — the user's limit for a story of
  this war is 50, and the brief's task says to cut by time where fronts run side by side.
- 2026-12-25 away ruling: phase pages for Jutland alone (3); every other battle keeps a card — the user said on
  20 Dec 2026 that phases can be added later, and Jutland's article follows both fleets by the clock.
- 2026-12-25 away ruling: eleven small actions get a line and no card (the list ends the brief's opening), and the
  Lusitania, the Sussex and the Szent István get a page with no card — one page tells one battle, and a sinking is
  no battle.
- 2026-12-25 away ruling: story.yaml holds no extent and no lists of land — the story spans every ocean, and the
  map design settles them.
- 2026-12-25 step brief: done — brief.md and brief.yaml, 49 pages in 7 sections, and story.yaml. Cost so far: $0
  of agents.
- 2026-12-25 away ruling: 16 points against the brief ruled, 9 `change-brief` and 7 `keep-brief` — each with its
  reason in rulings.yaml. The story now starts on 4 August 1914, 040 ends on 1 June 1916, 070 starts on 22 April 1918.
- 2026-12-25 away ruling: Togoland keeps 26 August — the source map names Corbett and Njung for 25 August, but
  Digre's entry on Africa, which it also read, has 26 August, Corbett's "next day" is open, and no line of Njung
  with that date was found.
- 2026-12-25 away ruling: Tsingtao's page opens on 29 October 1914, the final attack — no page may start before the
  page ahead, which is Penang on 28 October.
- 2026-12-25 away ruling: phase pages stay with Jutland alone, three — its source map gives the positions of both
  fleets through all three phases. No battle with `positions: false` had phase pages.
- 2026-12-25 away ruling: Durazzo keeps a card — the Allied accounts carry it; rules.md bars Austro-Hungarian
  movements that no source gives.
- 2026-12-25 away ruling: the brief is agreed as it stands, 49 pages in 7 sections — no page count changed.
- 2026-12-25 step final-brief: done — 16 rulings, the brief agreed, rules.md, and seven slices in brief/.
- 2026-12-25 step survey: done — the source map covers all seven sections with primary and scholarly works beside
  Wikipedia (154 sources fetched, 0 failed), so no section waits for a ruling on its coverage.
- 2026-12-25 session outline-20261225T013205-26a0a139: ended. Cost so far: $8.69.
- 2026-12-25 away ruling: the ask of 040 on `P6 last` is answered `outline` — `last` in brief.yaml is the day the last
  page of the page list starts, and the list holds no phase page. Left to do, once the pre-plan launcher has ended: in
  `outline`, set `last` of 040 to 1916-05-30 (Corbett, vol. 3, p. 324: the Grand Fleet at sea by 10.30 p.m. on 30 May),
  rewrite the reason of `040-last` in rulings.yaml, which took the third phase page for the last page, agree the
  brief again, let it cut the slices, then run `pre-plan` again.
- 2026-12-25 away ruling: `last` of 040 set to 1916-05-30 in brief.yaml and the reason of `040-last` rewritten, by
  the overseer's own hand — the ask of 040 was answered `outline`; `outline` runs once more to agree and slice.
- 2026-12-25 away ruling: the brief is agreed again, 49 pages in 7 sections — the one change since the last agreement
  is `last` of 040, now 1916-05-30, and it changes no page count.
- 2026-12-25 session outline-20261225T024451-9d182c25: ended — the brief agreed again with 040's last on 30 May 1916, slices cut anew.
- 2026-12-25 away ruling: the page lists are agreed, 46 pages in 7 sections and the three phase pages of Jutland, 49
  in all — each section has the brief's count: 040 lists 5 of its 8, since a page list holds no phase page. The
  editor's round has no open failure.
- 2026-12-25 away ruling: the Zimmermann telegram is dated 16 January 1917, as the page list of 050 has it, against
  the brief's 17 January — Boghardt (Georgetown working paper) has it cabled and intercepted on the 16th, and the
  17th stands in Wikipedia. It is a rule in rules.md; the brief is not changed for it.
- 2026-12-25 step pre-plans: done — seven page lists, 46 pages and the three phase pages of Jutland.
- 2026-12-25 step pre-plan-check: done — the editor's round has no open failure, the page lists agreed.
- 2026-12-25 session pre-plan-20261225T023958-9d6dbfef: ended. Cost so far: $20.92.
- 2026-12-25 away ruling: all 17 claims marked `thin` are ruled `drop`, each with its reason in rulings.yaml — no
  user is present, and each of their pages has other claims, so the careful side of agree_thin_claims.md is `drop`.
  What goes with them: the losses at Togoland, the Japanese and German losses at Tsingtao, the Austro-Hungarian
  losses and commander at Durazzo, and thirteen single figures or details. No page is taken out.
- 2026-12-25 away ruling: 010.76, that Australians bayoneted prisoners at Bita Paka, is ruled `drop` too, though it
  bears no mark — a grave charge that the article gives only as alleged. The other seven unmarked claims that
  Wikipedia alone gives (010.79, 010.82, 010.96, 020.20, 020.23, 030.57, 030.59) keep no ruling: none is of the type
  `Figure`, and the agreed page lists rest on five of them.
- 2026-12-25 repair by hand, plan: `write-plan` of 030 and 050 stood BLOCKED ("actioned, but the work is the version
  that failed") on two right findings of the fact checkers that only other agents' files could answer.
  - `research/030.yaml`: claim 030.113, the British landing on Mafia Island on 10 January 1915 (Lettow-Vorbeck and
    Newbolt, both read in the files).
  - `map-design.yaml`: Mafia Island Allied in the stages of allies-occupied from 1915-05 to 1916-09, and St Michael
    and Shinyanga Allied in allies-occupied-1916-08 (Smuts's dispatch, London Gazette 29906: Molitor at St Michael
    by 22 August, the British at Shinyanga on 30 August).
  - `030-the-war-zone/map.yaml`: the page the-konigsberg-destroyed takes the zone allies-occupied-1915-07;
    `050-the-gamble/map.yaml`: one comment line at the page tabora, so that the check reads the work again.
  The rough zones are left to the zone planner, whose check asks again for a zone the design changed.
- 2026-12-25 step research: done — 662 claims in seven files, reviewed; 18 claims dropped by away rulings.
- 2026-12-25 step names: done — names.yaml.
- 2026-12-25 step map-design: done — map-design.yaml, changed by hand for Mafia Island, St Michael and Shinyanga.
- 2026-12-25 step rough-zones: done — rough-zones.yaml, the two changes drawn by the zone planner.
- 2026-12-25 step plans: done — seven section plans and the battle plan of Jutland.
- 2026-12-25 step plan-check: done — all 46 tasks completed in two launcher runs.
- 2026-12-25 session plan-20261225T025736-45a77903: ended. Agents' cost so far: $140.74.
- 2026-12-25 repair by hand, build (first run left 24 of 64 tasks; three cartographers and one writer stuck):
  - `.plans/zones.mjs` and `shared/zones.yaml`: "Baikonur" taken out of the clip of russia-1914. The engine joins
    Baikonur to Kazakhstan, so it is no country of the story; the zone did not load, and six pages that use it
    failed `harita check`. The generator was run again.
  - `names.yaml`: one rule for Congress, the Senate and the House of Representatives, which the texts of 050 use
    and no row named.
  - `010-the-first-shots-overseas/map.yaml`: austria-hungary-1914 added to the zones of heligoland-bight, which the
    drawn zones leave bare on 0.3% of a phone.
- 2026-12-25 away ruling: the cover is blucher-capsizing-1915-b6ef60 — a photograph of the war at sea itself, wide,
  and sharper on a card than the portraits; story.yaml has no `summary`, so the line stands after `span`.
- 2026-12-25 away ruling: the story stands last in `stories` of site.yaml, after ww1-ottoman-1914-1918 — the other
  First World War stories stand before it, and it ends in the same year as the last of them.
- 2026-12-25 correction: my repair of the Russia zone took "Baikonur" out of the whole list and so dropped that ground
  from the zone. The map keeper put it right in the second run: the name stays in the land list and is filtered from
  the clip alone.
- 2026-12-25 step build: done — 49 pages in seven sections, in two launcher runs. 63 of 64 tasks completed;
  strict-build is BLOCKED on the asset store alone, which waits for the user's upload. Last rounds read: the reader's
  second round and the editor's third have no failure; the story auditor fixed one fact (sandfontein), revise-facts
  fixed nothing, revise-wording fixed two sentences. harita check, rules_lint, names_check and generated_check: ok.
- 2026-12-25 session build-20261225T044655-93a6845c: ended. Agents' cost of the run: $337.52.
- zh-CN: 49 texts drafted by the model @cf/google/gemma-4-26b-a4b-it on 2026-12-27, reviewed by an agent and stamped.
- ru: 49 texts drafted by the model @cf/google/gemma-4-26b-a4b-it on 2026-12-29, reviewed by an agent and stamped.
ruling of the overseer, glossary: the word of the term minister is "minister", not "German minister"; terms.yaml and the link on the-zimmermann-telegram are changed, and the reviewer reads the entries again
step glossary: done 2026-12-30, 12 terms and 5 people
away ruling: the term list is agreed — the owner is away and asked for the run
session glossary-20261229T224004-82d826a0: ended
- ru: 13 texts drafted by the model @cf/google/gemma-4-26b-a4b-it on 2026-12-30, reviewed by an agent and stamped.
- zh-CN: 13 texts drafted by the model @cf/google/gemma-4-26b-a4b-it on 2026-12-30, reviewed by an agent and stamped.
