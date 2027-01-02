# Decisions

- step survey: done, 2027-01-01. The source map stands, and no section rests on Wikipedia alone. Six works stay unread,
  listed under "Unread" in `sources.md`.
- ruling: 050-last stays 11 December. Mossman counts the refugees out of Hungnam since that day, and 9 December is the
  day of the order.
- ruling: 050-chinnampo changes the brief. The 30,000 of Mossman stays and is called doubtful, and the 3,000 of Chisholm
  is listed under what could not be confirmed.
- ruling: 050-hungnam-end stays 24 December, the day the last troops leave and the port is blown up.
- ruling: every battle with phases keeps the brief's count and days. A file gives the positions of both sides for each.
- ruling: the brief is agreed in the owner's place, with 40 pages of at most 50, 13 of them phase pages.
- step final-brief: done, 2027-01-01. The brief is settled and agreed, and `rules.md` is written.
- left to do: the workflows `pre-plan`, `plan` and `build`.
- session outline-20270101T192436-18d0f454: ended. All 12 tasks of `outline` were completed already.
- cloud ruling: the page lists are agreed as they stand — each section has the brief's count (5, 9, 12, 8 and 6, 40 in
  all, 13 of them phase pages), its battles and its days in order, and the editor's review left no failure open.
- step pre-plans: done, 2027-01-01. The five page lists, 27 pages and 13 phase pages.
- step pre-plan-check: done, 2027-01-01. The editor passed the lists and they are agreed. Cost so far 13.34 dollars.
- session pre-plan-20270101T192454-1d761ce9: ended.
- cloud ruling: the 12 `thin` claims are dropped (010.36, 010.59, 020.27, 020.28, 030.47, 030.49, 030.60, 030.62,
  040.75, 050.52, 050.85, 050.105) — Wikipedia alone gives each, and each of their pages has other claims from better
  sources. The reason of each is in `rulings.yaml`.
- cloud ruling: 020.86, the 75 per cent of Kanggye, is dropped too, though it bears no `thin` — it is a figure that
  Wikipedia alone gives. The other unmarked claims on Wikipedia alone (010.3, 010.26, 010.75, 020.7, 030.6, 040.77)
  get no ruling: they are no figures, and the rules of the research let them stand without the mark.
- cloud ruling: `rules.md` changed for Unsan — it had the night of 3 November and a Chinese claim of over 2,000, and the
  research found neither in any source read (`not_found` of `research/020.yaml`). It now has the 4th or 5th as the other
  end, and about 600 or over 800 men lost.
- cloud ruling: `rules.md` now says that Mao's order over the 38th parallel is not told — it follows from the drop of
  050.105, and 050.104 carries the line to the next story.
- left to do: the brief still has both, the Unsan lines under "What could not be confirmed" and Mao's order in item 6 of
  section 050, and so does the page list of 050. `rules.md` overrides them. To mend the brief itself, run `outline`
  after the launcher has ended, then each workflow after it.
- cloud ruling: `research/010.yaml` has the new claim 010.80, and the zone `un-held-1950-10-08` of `map-design.yaml` a
  second piece in the centre, from the parallel to Hwacheon — the fact checker of section 010 found the centre shown as
  all North Korean, and Appleman, chapter XXIX, has the South Korean 6th Division over the parallel on 6 October and in
  Hwacheon on the 8th. The 8th Division crossed on the 7th, but no place is given, so its ground is not drawn. `read` of
  the map design follows the new claim. The zone's rough shape is left to the zone planner, whom Winslow asks again.
- 2027-01-01 ruling on a declined failure: check-plan-f3281408 on write-plan-fe0a0822, page mao-orders-the-volunteers:
  upheld — The overseer added the claim 010.80 to research/010.yaml and a centre piece up to Hwacheon to the zone
  un-held-1950-10-08 in map-design.yaml. Now text.yaml follows: `opens` and the page's `account` have the centre beside
  the coast, and 010.80 goes under `rests_on` of the page. Appleman gives no place for the 8th Division, so say only
  that it crossed on 7 October; its ground is not on the map. The zone planner redraws the rough shape, so leave
  rough-zones.yaml alone.
- cloud ruling: `research/020.yaml` has the new claim 020.120, about one-fourth of the men of B Company, US 70th Tank
  Battalion, casualties at Unsan — the fact checker quoted it from Appleman, chapter XXXIV, and no claim held it. It is
  a figure of one company, so the battalion stays under `casualties_missing` of the card.
- 2027-01-01 ruling on a declined failure: check-plan-e32dbafd on write-battle-plan-629dad44, page unsan-surrounded:
  upheld — The overseer added the claim 020.120 to research/020.yaml, with Appleman's quote: about one-fourth of the men
  of B Company, US 70th Tank Battalion, were casualties. Now the card follows, in the plan and under shared/battles: add
  the figure to casualties of the United States, named as B Company's, with 020.120 in casualties_claims. The battalion
  stays under casualties_missing, since the figure is of one company, and its reason now says what the figure holds.
- cloud ruling: `research/040.yaml` has the new claim 040.81, 1 killed, 30 wounded and 109 missing in Companies I, K and
  L of the 3rd Battalion, US 24th Infantry, at Kunu-ri — the fact checker quoted it from Mossman, and no claim held it.
  It is a figure of the three rifle companies, and not of the battalion's headquarters group.
- fault of the process: this is the third claim the overseer adds in `plan` for a figure or a fact that a fact checker
  found in a source and no claim held (010.80, 020.120, 040.81). Proposed to the user: the fact checker of a plan adds
  such a claim itself, from a quote it has read, and the research reviewer reads it.
- 2027-01-01 ruling on a declined failure: check-plan-78c82ba9 on write-battle-plan-4f431a9e, page kunu-ri-the-town:
  upheld — The overseer added the claim 040.81 to research/040.yaml, with Mossman's quotes: Companies I, K and L of the
  3rd Battalion, 24th Infantry, had 1 killed, 30 wounded and 109 missing. Now the card follows, in the plan and in
  battle.yaml where it exists: add the figure to casualties of the United States, named as the three rifle companies',
  with 040.81 in casualties_claims. It does not cover the battalion's headquarters group, so the battalion stays under
  casualties_missing, and its reason says what the figure holds and no longer that no claim holds it.
- steps research, names, map-design, rough-zones, plans and plan-check: each done, 2027-01-01. The claims, the names, the
  map design with its rough zones, and the plans of five sections and five battles with phases, checked against the
  sources.
- step research: done, 2027-01-01.
- step names: done, 2027-01-01.
- step map-design: done, 2027-01-01.
- step rough-zones: done, 2027-01-01.
- step plans: done, 2027-01-01.
- step plan-check: done, 2027-01-01. Cost so far 146.92 dollars, without the four agents cut off at the time limit.
- session plan-20270101T193402-b76833c4: ended. All 42 tasks of `plan` are completed.
- cloud ruling: the brief is not mended before the build — `rules.md` overrides its two outdated points by name, and a
  change of the brief would ask for every workflow again with no page changed.
- `draft: true` is in `story.yaml`: the build finds its images later.
- steps maps, texts, phases and facts: a first pass of each is done, 2027-01-01, as the first two hours of `build` ended.
  Cost so far 270.05 dollars, without the agents cut off at a time limit.
- steps edit, read, story and revise: a first pass of each is done, 2027-01-02. The launcher ended with no task left. Cost
  so far 312.76 dollars. Left: three pages over the page budget, and the faults of the plan in `reports/`.
- session build-20270101T215414-d24b4b64: ended. 47 tasks completed and 13 skipped, those of the images, the strict build
  and the list. The plan is corrected after it, so `pre-plan`, `plan` and `build` run again.
- cloud ruling: the card of `unsan-1950` names the Chinese 117th Division as another account's (claim 020.7, `doubt`) —
  the story auditor found it on the map of the night attack and not on the card.
- cloud ruling: `samso-ri` is dated 28 November alone in `pages.yaml`, and its `tells` no longer runs to 1 December — its
  text stops in the night of the 28th. The reader and the story auditor both found it.
- cloud ruling: `fox-hill` and `hagaru-ri` draw the water of the reservoir, in `map.yaml` of 040 — the base map has no
  lake of its size, which the story auditor found. Two lines that counted on the base map are corrected in 020 and 030.
- I changed `.plans/chongchon-1950.mjs` myself: each river is cut to its phase's frame with a margin. Whole rivers put
  three pages over the budget of 250 KB, and the build without `--strict` may warn of waiting images alone.
- left to the user: `fox-hill` and `breakout-from-yudam-ni` both tell Davis's march and the relief of 2 December, since
  the brief gives it to both. Proposed by the reader and the story auditor: `fox-hill` ends with the third night.
- session pre-plan-20270102T012136-9f9f5197: ended. The editor passed the corrected page list, and no file changed.
- session plan-20270102T012804-68ecf7ac: ended. The fact checkers passed the corrected plans of 020, 030 and 040, and put the day of Yongwon right in 040.
- my cut of the rivers in `.plans/chongchon-1950.mjs` went by the page's frame, and a phone shows more than the frame: the story auditor cut them again by what a screen shows, and no page is over the budget.
- session build-20270102T013536-1459ce6e: ended. 47 tasks completed and 13 skipped: the image tasks, `strict-build` and
  `list-story`, as `--images later` says.
- step maps: done, 2027-01-02.
- step texts: done, 2027-01-02.
- step phases: done, 2027-01-02.
- step facts: done, 2027-01-02.
- step edit: done, 2027-01-02.
- step read: done, 2027-01-02.
- step revise: done, 2027-01-02.
- step story: done, 2027-01-02. 40 pages. `harita check`, `rules_lint`, `names_check` and `generated_check` print `ok`, and
  the build without `--strict` warns of 62 waiting images alone. Cost 333.78 dollars by the agents' records, without the
  agents cut off by two time limits and one restart, which left no cost.
- left to do: the images, by the user on a machine that reaches Commons, then the translations.
