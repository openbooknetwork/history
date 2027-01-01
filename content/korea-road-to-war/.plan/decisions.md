# Decisions

- step brief: done. 2026-12-31. The draft brief stood before the run: 3 sections, 23 pages, 3 of them phase pages. Cost so far $0.
- session outline-20261231T122407-7880755b: started 2026-12-31, workflow outline.
- step survey: done. 2026-12-31. 48 Wikipedia articles and 39 other sources, all fetched; the source map. Cost so far $4.99.
- The user accepted the seven rulings on the brief and agreed the brief of 23 pages on 2026-12-31, and left the rulings that follow to the overseer.
- Corrected by the overseer in sources.md and sources.yaml: Cumings' 4 May 1949 is of Ongjin, not of Kaesong (Bulletin 6-7).
- step final-brief: done. 2026-12-31. The brief agreed, rules.md, the slices of the brief. Cost so far $4.99.
- session outline-20261231T122407-7880755b: ended.
- away ruling: the page lists agreed as they stand, 7, 6 and 7 pages — each page tells one point of the brief in its order, and the editor's review left no failure. Section 020 has 6 of its 9 pages in its list, since the 3 phase pages of the Yeosu and Suncheon rising are planned in the workflow plan.
- step pre-plan-check: done. 2026-12-31. The three page lists reviewed by the editor and agreed: 20 pages, and 3 phase pages to come.
- away ruling: the count of more than 400 border fights goes into the card of kaesong-fighting-1949 and not into the page's text; a rule in rules.md — the page is dated 3 to 6 May 1949, and the count covers six months.
- away ruling: war-in-the-mountains stays before unpa-mountain — its start, July 1949, comes first, and the brief has this order.
- For the claims of 010: the order that divides Korea is approved on 15 August 1945 in Schnabel and on 17 August in the Wikipedia article on General Order No. 1. Record the difference.
- For the claims of 020 and 030, reported by the section coordinators: the numbers of 3 April 1948 on Jeju (350 men and 12 stations, or about 500 and 11), the strength of the 164th Division (about 7,500 or 10,821), and the days the two southern battalions went north. Record each difference.
- step pre-plans: done. 2026-12-31. The page lists of the three sections. Cost so far $8.99.
- session pre-plan-20261231T124601-00f9c3b8: ended.
- session plan-20261231T134229-ba921126: started 2026-12-31, workflow plan, in the cloud. The rulings are the overseer's.
- cloud ruling: claim 020.6, the 30 police officers killed on 3 April 1948 on Jeju, is dropped — Wikipedia alone gives the figure, the researcher found it in no other work, and the-rising-on-jeju has other claims to stand on.
- cloud ruling: claim 030.26, the 166th Division at Sinuiju on 7 August 1949, is told with its doubt, as one prisoner's account — it bears no mark `thin`, but the marker sinuiju-1949 of the agreed page list rests on it and Wikipedia alone gives it.
- cloud ruling: claim 030.27, the posts of Pang Ho-san and Kim Chang-deok, is dropped — Wikipedia alone gives them, its articles differ, and the section's plan leaves the claim out already.
- cloud ruling: the rebels' area of October 1948 is at its widest on 22 October alone, changed in rules.md — the map design has Goheung taken that day, by the National Institute of Korean History.
- cloud ruling: three `tells` of pages.yaml say more than the reviewed claims, on the regiment ordered to Jeju, the 12,000 veterans and the committee of February 1946; a rule in rules.md has the claims hold — the accounts of text.yaml follow the claims, and the agreed page lists stay as they are.
- Corrected by the overseer in references.urls: the descriptions of five addresses, each read in its fetched file. plan_check had them as faults.
- Left as it is: the notes of map-design.yaml say march-to-the-parallel marks Moscow and Beijing. The section's plan marks neither, and the plan holds.
- step research: done. 2026-12-31. 243 claims of three sections, reviewed; 020.6 and 030.27 dropped, 030.26 told with its doubt.
- step names: done. 2026-12-31. names.yaml, with the commanders of the battle plan.
- step map-design: done. 2026-12-31. map-design.yaml, 12 zones, checked against the claims in three rounds.
- step rough-zones: done. 2026-12-31. rough-zones.yaml.
- step plans: done. 2026-12-31. The plans of the three sections, 23 pages with 3 phase pages, five battle cards and the plan of the Yeosu and Suncheon rising.
- step plan-check: done. 2026-12-31. Each plan checked, plan_check ok. Cost so far $66.63.
- session plan-20261231T134229-ba921126: ended.
- cloud ruling: the transcripts of this session are not packed or pushed — the repository is public, and 38 of 39 hold the user's e-mail address and 35 read the sealed references. They stay in the container until the user rules.
- `draft: true` written into story.yaml before the first run of build.
- session build-20261231T151915-cc99455f: started 2026-12-31, workflow build, with `--images later`.
- The user ruled on 2026-12-31: no transcripts of this run are packed or pushed, at any step. Step 2 of "Commits" in agents/cloud.md is left out.
- 2026-12-31 ruling on a declined failure: read-story-acf4e7a7 on draw-maps-60e17549, page the-state-in-the-north: waits
  for the plan — pages.yaml and map.yaml of section 020 give seoul-1948 to this page and to the-south-votes, and
  draw_maps.md freezes the ids. In the plan, this page takes an id of its own, seoul-september-1948, with no note. The
  cartographer then gives it the colour south-korea, and the writer moves the link in the text.
- 2026-12-31 ruling on a declined failure: read-story-acf4e7a7 on draw-maps-60e17549, page the-south-votes: waits for
  the plan — One id has one colour, and usa would be wrong for the same marker on 9 September 1948. Once the plan gives
  the-state-in-the-north its own seoul-september-1948, seoul-1948 stands on this page alone and takes the colour usa.
- Corrected by the overseer in pages.yaml and map.yaml of section 020: the marker of Seoul on the-state-in-the-north is seoul-september-1948, and seoul-1948 stands on the-south-votes alone — one id has one colour, and Seoul is American in May 1948 and South Korean in September. plan runs again, then build.
- session plan-20261231T172726-8fb9f187: started 2026-12-31, workflow plan again, for the marker of Seoul.
- session plan-20261231T172726-8fb9f187: ended. The marker of Seoul checked, plan_check ok.
- 2026-12-31 ruling on a declined failure: read-story-acf4e7a7 on draw-maps-60e17549, page the-state-in-the-north:
  upheld (before: waits for the plan, "pages.yaml and map.yaml of section 020 give seoul-1948 to this page and to
  the-south-votes, and draw_maps.md freezes the ids. In the plan, this page takes an id of its own,
  seoul-september-1948, with no note. The cartographer then gives it the colour south-korea, and the writer moves the
  link in the text.") — The plan now gives this page seoul-september-1948, with no note. Give it the colour south-korea.
  The writer moves the link in the text.
- 2026-12-31 ruling on a declined failure: read-story-acf4e7a7 on draw-maps-60e17549, page the-south-votes: upheld
  (before: waits for the plan, "One id has one colour, and usa would be wrong for the same marker on 9 September 1948.
  Once the plan gives the-state-in-the-north its own seoul-september-1948, seoul-1948 stands on this page alone and
  takes the colour usa.") — The plan now has seoul-1948 on this page alone. Give it the colour usa.
- session build-20261231T151915-cc99455f: ended before its last tasks, between two agents. The user asked for a restart on the new version of the repository, 1.42.0: a brief gives the day of each battle's page and phase. The story goes through outline, pre-plan, plan and build again.
- Changed by the overseer in brief.yaml: `when` for each of the five battles and `phase_days` for the Yeosu and Suncheon rising, 19, 22 and 24 October 1948 — the new version asks for them, and they are the days the agreed page lists and the checked battle plan have. No page, count or order changes.
- cloud ruling: the brief agreed again as it stands, 3 sections and 23 pages, 3 of them phase pages — the user agreed it on 2026-12-31, and only `when` and `phase_days` were added since. Each day was held against pages.yaml of sections 020 and 030 and is the day its page opens.
- session outline-20261231T173943-baf53e84: started 2026-12-31, workflow outline, on 1.42.0.
- session outline-20261231T173943-baf53e84: ended.
- session pre-plan-20261231T174040-aa39d47c: started 2026-12-31, workflow pre-plan, on 1.42.0.
- The 13 commits this cloud session made up to ef3244f39 have an AI as their author, against AGENTS.md. The author is set right in this checkout from here on. The pushed commits are not rewritten: the squash merge leaves them out of main.
- cloud ruling: the page lists agreed again as they stand, 7, 9 and 7 pages, 3 of the 9 phase pages — each count is the brief's, the order is the brief's, and the editor's review passed. Since the last agreement the slices of the brief gained `when` and `phase_days`; the pages and their battles are the same.
- session pre-plan-20261231T174040-aa39d47c: ended.
- session plan-20261231T174734-f8d53591: started 2026-12-31, workflow plan, on 1.42.0.
- Corrected: the squash merge keeps the 13 commits off main, but GitHub may add a Co-authored-by line for their author to its message. Whoever merges deletes that line.
- session plan-20261231T174734-f8d53591: ended. Nothing to do on 1.42.0, all 28 tasks completed.
- session build-20261231T174756-9f9f0b78: started 2026-12-31, workflow build, on 1.42.0, with `--images later`.
- The container restarted on 2026-12-31 at about 17:58 UTC. The server and the build session came back, the reader had ended its round, and the launcher was started again on session build-20261231T174756-9f9f0b78.
- cloud ruling: the reader's faults of the plan do not change the build — the order of war-in-the-mountains and unpa-mountain, the Soviet army's arrival at the parallel told before the line is drawn, and the decision for war told as a look back are the shape of the brief, which the user agreed. They go to the user with the pull request.
- cloud ruling: Jeju town and Hallasan keep their default red, and pages.yaml keeps the two old phase titles — the reader says that the first can wait, and the second shows on no page. Both go to the user with the pull request.
- The user left the reader's faults of the plan to the overseer on 2026-12-31. This takes the place of the ruling that kept the order.
- cloud ruling: unpa-mountain goes before war-in-the-mountains — the second runs to the end of December 1949, and the first tells May to August. The page of the mountains then opens on 30 October 1949, the first day of the winter campaign, and its `date` keeps July to December.
- cloud ruling: the-soviet-army-comes ends at Chongjin, and the arrival at Pyongyang and the 38th parallel is told on the-americans-land-at-inchon — the page on the line has the army still in the far north-east, and the reader went back in time.
- cloud ruling: the decision for war of April and May 1950 gets no page of its own — march-to-the-parallel tells it, no map changes with it, and rules.md earns a page by a change of the map.
- To do once the story auditor has ended: these two changes in the brief, with what the auditor finds in the plan, then outline, pre-plan, plan and build.
- session build-20261231T174756-9f9f0b78: ended after the story audit, before its last checks. The user asked for a restart on Winslow 0.16.0, and the brief changes.
- Changed by the overseer for the two rulings: the brief, pages.yaml, map.yaml and text.yaml of sections 010 and 030, and three rules in rules.md. The section stays at its count of pages. guerrilla-campaign-1949 opens on 30 October 1949 (030.33).
- Corrected by the overseer after the story audit and the read: the strength on the card of Jeju (020.4) and the dead of the whole conflict (020.116); Paik In-yup (030.69) and the 60 northern dead by the south's count (030.67) on the card of Ongjin; "at least 86" at Mungyeong (030.37); the titles The Fight for Suncheon and The Fight for Yeosu; and markers of their own, jeju-town-1949 and hallasan-1949, for the-burned-villages.
- session outline-20261231T181246-4615ee8e: started 2026-12-31, workflow outline, on 1.42.1 with Winslow 0.16.0.
- cloud ruling: the brief agreed again, 3 sections and 23 pages, 3 of them phase pages — it holds the two rulings on the order of the pages, `ongjin-fighting-1949` before `guerrilla-campaign-1949` and the Soviet army's arrival at Pyongyang and the parallel on the page of 8 September 1945. The order and the days are those of pages.yaml of sections 010 and 030, and 30 October 1949 is in claim 030.33. No count of pages changes.
- session outline-20261231T181246-4615ee8e: ended.
- session pre-plan-20261231T181407-c2df532a: started 2026-12-31, workflow pre-plan, with Winslow 0.16.0.
- cloud ruling: the page lists agreed again as they stand, 7, 9 and 7 pages, 3 of the 9 phase pages — each count is the brief's and the order is the brief's, with unpa-mountain before war-in-the-mountains and the Soviet army's arrival at Pyongyang and the parallel on the-americans-land-at-inchon.
- session pre-plan-20261231T181407-c2df532a: ended.
- session plan-20261231T182121-cfa21044: started 2026-12-31, workflow plan, with Winslow 0.16.0.
- session plan-20261231T182121-cfa21044: ended. The changed plan checked, plan_check ok.
- session build-20261231T182905-f961d7dc: started 2026-12-31, workflow build, with Winslow 0.16.0.
- step maps: done. 2026-12-31. The shared zones and the maps of three sections, audited.
- step texts: done. 2026-12-31. The texts of 23 pages.
- step phases: done. 2026-12-31. The three phase pages of the Yeosu and Suncheon rising, audited.
- step facts: done. 2026-12-31. The fact check and the review of each section.
- step edit: done. 2026-12-31.
- step read: done. 2026-12-31. The story read in order on a phone, nothing left to send back.
- step revise: done. 2026-12-31. Four changed sentences read by the two seats, no fault.
- step story: done. 2026-12-31. The story audited; check, rules_lint, names_check, generated_check and plan_check ok; the build without --strict warns of 43 images that wait and of nothing else. Images are left for later. Cost of the story $163.99.
- session build-20261231T182905-f961d7dc: ended.
- Left in the plan alone, and in no page: text.yaml of 010 and 030 and the brief keep older wordings of 010.30, 030.11, 030.13, 030.24 and 030.37, where the audited pages are right. To change them would open the reviews again.
- The draft pull request is open: https://github.com/openbooknetwork/history/pull/12. Left: the images, the read on a phone by the user, the upload with the strict build, the translations.
- session build-20270101T100546-d4ab4bd4: at work 2027-01-01, workflow build, to find the images.
- away ruling: the cover is japanese-surrender-seoul-1945-7ee31f, the flags changed in Seoul on 9 September 1945 — it shows the end of Japanese rule and the start of the occupation, it is wider than tall, and at 1280 pixels it is larger than the photographs of the 38th parallel, 640 pixels wide.
- away ruling: the story goes last in `stories` of site.yaml, and `draft: true` is out of story.yaml — no other story of its series is in the book yet, and its images and its cover stand.
- 2027-01-01, ruled by the user: the five images that no page, marker or card shows are out of `shared/images/`, kept in `.cache/images-set-aside/`.
