# Decisions

This story was cut on 2026-12-06 from `ottoman-bayezid-ii-selim-i`. The history of that story, its run and its rulings,
is in `content/ottoman-bayezid-ii/.plan/decisions.md` and in `content/ottoman-bayezid-ii/.plan/run/`. The rulings on
this story's sections were: 070-kemah-turnadag, keep-brief; 100-gaza-date, keep-brief; 100-ridaniya-date, change-brief;
110-algiers, change-brief.

## The split, 2026-12-06

Sections 070 to 110 of the old story are here, and a new section 060, `the-throne`. The seeding was mechanical;
`rules.md` has the rules.

- Folder: a copy of the old folder, cut to this story's sections. Nothing was added to the git index.
- The story's id was replaced in every file of the kept sections. `.references`, `.wikipedia`, `.candidates` and this
  file's old lines keep what they had.
- Brief: new title and opening, the sixth story of the series; span 1511 to 1520. New 060 `the-throne`, 1511 to April
  1513, 3 pages, with the card of Yenişehir 1513. `story.yaml`: title, summary, span.
- `story.yaml` has no `cover`: the old cover is an image of Bayezid's story. The task `place-images` asks the overseer
  for one.
- 060: the page `selim-clears-the-field` stands in `pages/060-the-throne/050-selim-clears-the-field/`, with its card
  `yenisehir-1513` and its two images. The section has no `group.yaml`, no page list, no plan and no claims: the
  coordinator and the researcher write them. `.plan/run/before-split/` holds the old 060.
- `research.md` was written from the sections that have claims; `export-plan` writes it whole after 060 is researched.
- `.plans/zones.mjs`: the two lines of the Budjak rested on claim 020.5 of the other half. Each is an estimate line
  through the same points, and its reason names the old claim.
- `.plans/zones.mjs`: only `z.zone()` calls were taken out, of the zones no page of this story shows and of the eleven
  zones shared (below). Every shape is still made. Every zone file the generator writes is the same as before the
  split, byte for byte.
- Shared zones: `chios-1481`, `france-1492`, `georgia-1481`, `hafsids-1492`, `mamluks-1481`, `ottomans-1503`, `papal-
  states-1481`, `ramazan-1481`, `safavids-1508`, `sharifate-1481` and `venice-1503` are shown by pages of both
  stories, and a strict build refuses two stories the same outline. `harita zones --share` moved each to
  `content/shared/zones/<id>/zone.geojson`, the same bytes. `map-design.yaml` names each under `shared`.
- `map-design.yaml`: `sections` and `pages` cut to this story's, the zones and families with no section left removed,
  `read` cut. `story.yaml`: the same families removed. `shared/zones.yaml`: the entries of removed zones removed. No
  colour, priority, basis or claim was changed.
- `names.yaml`: an entry stays if its claim is of this story, or a file of this story holds its name or one of its
  forms. `read` cut. No form was changed.
- `sources.md`, `sources.yaml`, `rulings.yaml`: the parts and the points of this story's sections. The table of works
  is whole.
- `rulings.yaml`: `brief.agreed` and `page-lists.agreed` were written with the code of the tasks, for the brief and
  the page lists as they stand.
- `research.md`, `names.md`, `shared/images.yaml`: written again with the code of their tasks.
- Reviews: `.winslow/local/reviews` has three new namespaces for this story, copied from the old story's, which were
  not changed. A reviewer was carried where its section is kept, it had passed, and the work is the old work or the
  old work with the id replaced. Its last file has the fingerprint of now and no `after` or `changes`. Not carried:
  the zone audit, the reviewers of the whole story, and what is named below.
- `sources.md`: the old part of 060 stands under the heading `## 060 the-throne`; `sources.yaml` keeps the coverage of
  060. The research-coordinator is asked whether it holds for the new section.
- Reviews not carried: anything of 060; `check-plan` of 090, which had not passed the plan as it stood in the old
  story; the review of the page lists of 070 and 090, which changed after it in the old story.
- Snapshots: the texts and the image lists have the fingerprint they had, so their snapshot is the old one and names
  the old folder. It was left, as old round files name it. The first change a reviewer makes to such a work is so
  named `fact`, and asks more reviewers than a change of wording would. Maps and battles have new fingerprints and new
  snapshots.
- `.checked` stamps: all are stale, as each holds the whole `.plan` or the paths. Each generator runs once at its next
  check.
- `images-pack/` was packed again: the originals are under the new folders.
- The full list of entries left as they are is in `.plan/run/split/left-for-roles.txt`.
- `built-from.yaml` of 070 to 110 holds the new slice of the brief: their own part did not change.
- In `map-design.yaml` the zones and the families of the moved page keep section 060: `ottomans-1503`,
  `dulkadir-1481`, `safavids-1508`, `georgia-1481`, `chios-1481`, `knights-1481`, `venice-1503`, and the families
  `selim` and `ahmed` of its routes and card.
- Left for the role `map-architect`: seven zones cite claims of the other half: `ottomans-1503` and `venice-1503`
  (040.50, 040.58), `dulkadir-1481` (020.13), `ramazan-1481` (020.15, 020.26, 020.49, 020.50), `mamluks-1481` (020.13,
  020.15, 020.49), `safavids-1508` (050.20, 050.21), `georgia-1481` (060.5 of the old 060).
- Left for the role `names`: 138 entries whose claim is of the other half or of the old 060: 49 people, 69 places, 19
  states and 1 work.
- The rule on claims that rest on Wikipedia alone lists none here: the nine of the old story were of 010 to 050.

The built outline of each zone, against the old story's last build: 12 of 27 are the same. The drawings did not change,
byte for byte; an outline moves because the build cuts and smooths a zone with fewer zones beside it. For the zone
auditor, the land the two builds do not share:

- `spain-1504`: 2,409 km2 of 624,487 km2, 0.386%
- `venice-1503`: 65 km2 of 72,350 km2, 0.09%
- `ottomans-1503`: 439 km2 of 888,800 km2, 0.049%
- `ottomans-1515`: 422 km2 of 907,905 km2, 0.047%
- `ottomans-1516`: 423 km2 of 922,971 km2, 0.046%
- `ottomans-1516b`: 379 km2 of 1,012,598 km2, 0.037%
- `ottomans-1516c`: 379 km2 of 1,404,798 km2, 0.027%
- `ottomans-1517`: 379 km2 of 2,098,598 km2, 0.018%
- `safavids-1508`: 186 km2 of 1,657,833 km2, 0.011%
- `safavids-1515`: 178 km2 of 1,639,160 km2, 0.011%
- `safavids-1516`: 178 km2 of 1,580,486 km2, 0.011%
- `safavids-1516b`: 178 km2 of 1,562,948 km2, 0.011%
- `georgia-1481`: 9 km2 of 87,212 km2, 0.01%
- `mamluks-1481`: 58 km2 of 1,158,076 km2, 0.005%
- `france-1492`: 1 km2 of 471,066 km2, 0%
- cloud ruling: page lists agreed (2026-12-06) — every section holds the brief's count: 060: 3, 080: 4, 110: 3; 070, 090 and 100 hold 6 pages each plus the 3 phase pages of Chaldiran, Marj Dabiq and Ridaniya, which the brief's count leaves out.
- step pre-plan-check: done (2026-12-06) — page lists of 060 to 110 agreed, 37 pages with 9 phase pages.
- 2026-12-06, the overseer's change: one comment of `.plans/zones.mjs` (at `crimea-1481`) now says that
  ottoman-bayezid-ii draws no copy of that zone. Reason: the zone audit failed `crimea-1481` because both stories
  drew it; the map keeper put it right in ottoman-bayezid-ii's files, so this story's zones stood as they were, the
  keeper set `actioned`, and Winslow held the audit for a person ("actioned, but the work is the version that
  failed"). The comment records the fix where this story's keeper works, and the changed generator asks the auditor
  to read the zones again and judge the fix itself. No outline changes. From here every agent's dispatch says to
  change no file of the other story.
- cloud ruling: cover chaldiran-selimname-1524-0a8473 (task place-images) — the 1524 Selim-name miniature of Chaldiran, the story's deciding battle, near square (1280×1252); the portraits are tall, the Ridaniya miniature tall too.
- 2026-12-06, step build done: the session `build-20261206T130835-13a04dca` ended with all 57 tasks completed.
  The story has 37 pages: the new section 060 `the-throne` with three pages, and the 34 of sections 070 to 110.
  The cover is `chaldiran-selimname-1524-0a8473`, set by the overseer's task `place-images`.
- 2026-12-06, the checks of "When the build workflow is done": `harita check` prints `ok`; the strict build with
  `--no-store` ends well (37 pages); `rules_lint` prints `ok`; `generated_check` prints `ok`; `names_check` prints
  13 lines of rows whose section of first naming is not the section the texts first name them in
  (`.plan/run/names-check.txt`).
- 2026-12-06, open, for the maps of 060, 090, 100 and 110: `plan_check` prints eight lines of the kind "leaves
  bare": a page shows as bare 0.3% to 3.5% of its view, land that a zone colours on a neighbouring page (the pages
  `selim-clears-the-field`, `marj-dabiq`, `the-coast-and-the-emirs`, `leaving-egypt`, `the-fleet-and-algiers`,
  `death-at-corlu`). No task of the build asked for it. Each wants the zone listed on the page or a reason under
  `bare`.
- 2026-12-06, the cost of the agents, from the launcher's lines: outline 0.51 usd, pre-plan 1.63, plan 13.06,
  build 52.75, in all 67.95 usd for 80 sessions.
- 2026-12-06, not run: `name-forms` and `translation`. The story is in English only.
- 2026-12-06, the "leaves bare" lines are put right, as the user asked, not left open. Each page now lists the
  zone: `selim-clears-the-field`, `against-the-shah` and `the-march-east` crimea-1481; `marj-dabiq` ramazan-1481
  and safavids-1516; `aleppo-opens-its-gates` safavids-1516b, its reason under `bare` dropped;
  `the-coast-and-the-emirs` ramazan-1481; `leaving-egypt` and `holy-cities-and-red-sea` kurdish-beys-1516;
  `the-fleet-and-algiers` sharifate-1481 and safavids-1516b; `death-at-corlu` spain-1504, hafsids-1519 and
  papal-states-1481. No page gives a new reason under `bare`.
- 2026-12-06, the "is first named in" lines of names_check are put right, as the user asked, not left open: each row
  now points to the section the finished texts first name it in. A new claim of that section: Citadel of Cairo
  100.11, Khan Yunis 100.6, Marj Dabiq 090.15, Mecca and Medina 060.46 (its quote's Haremeyn, the two holy
  cities), Yunus Pasha 100.18, the Hejaz 110.29, Şehsuvaroğlu Ali Bey 080.4. `section` in place of a claim, as no
  claim of that section names them: Alaüddevle 070 (070.42 says only "the Dulkadir bey"), Diyarbakır 070 (070.1
  names the province, Diyarbekir), Konya 060, Mehmed II 110, the Kingdom of Hungary 090.
- 2026-12-06, overseer, after the names role's report: the row of Mehmed II keeps its claim 080.2 and loses the
  short form "Mehmed". No text of this story names him: the names check had matched "Mehmed" inside "Piri Mehmed"
  on a page of 110, so a `section: "110"` would have passed the check and been false.
- 2026-12-06, overseer: the map design gives `crimea-1481` to section 070 too, and `kurdish-beys-1516` to section
  100 too (`sections` of each in `map-design.yaml`). The zones listed on pages after the build to close the lines
  "leaves bare" had been added to the page files and not to the design, so the plan step wrote a reason under
  `bare` in their place on four pages (`against-the-shah`, `the-march-east`, `holy-cities-and-red-sea`,
  `leaving-egypt`) and the cartographers of 070 and 100 could not make page and plan agree. Both states stand
  there in those years and show at the edge of those views: the user asked that the patches be closed, not
  excused. `map.yaml` of 070 and 100 lists the zones on the four pages and the three reasons under `bare` are
  taken out. No outline changes.
- 2026-12-06, after the zones listed on pages, the map design's two sections and the names rows put right: the
  plan and the build ran twice more on their sessions (25 sessions, 12.66 usd of agents, beside the two started by
  hand), and the build ended with all 57 tasks completed. `harita check`, `rules_lint`, `names_check`,
  `generated_check` and `plan_check` each print `ok`: no line of `names_check` and no line "leaves bare" stands.
  37 pages.
- 2026-12-06, name-battle-people: the Marj Dabiq plan names Mehmed Pasha of Rum, so names.yaml gives him the row
  "Mehmed Pasha of Rum", claim 090.20, who "beylerbey of Rum, the province of Amasya, on the Ottoman left at Marj
  Dabiq in 1516 beside Bıyıklı Mehmed Pasha, in Emecen; Hammer names him only as the beylerbey of Amasya". It rests
  on .references/islamansiklopedisi.org.tr-mercidabik-muharebesi.txt, line 92 ("Rum Beylerbeyi Mehmed Paşa"), and
  .references/archive.org-download-10786983bsb-10786983bsb-djvu.txt.txt, lines 32342-32344 ("der Beglerbeg
  Amasia's"); a check on "Mehmed Pasha" needs Piri, Bıyıklı or Rum. Step 3: Zeynel Pasha of Karaman at Chaldiran
  (Hammer, lines 27150 and 27423) and of Anatolia at Marj Dabiq (line 32338; Emecen, line 92) are joined by no
  source, so they are two rows, "Zeynel Pasha" (070.19) and "Zeynel Pasha of Anatolia" (090.20), with a check
  that needs Karaman or Anatolia. Emecen, line 92, writes "Yûsuf (Küçük Sinan) Paşa", so "Yusuf Pasha" is now an
  also of "Küçük Sinan Pasha", claim 090.20. Hadım Sinan, Bıyıklı Mehmed, Şehsuvaroğlu Ali Bey and Mahmud Bey
  Ramazanoğlu each have a life in the sources that joins their years; Hüsrev Pasha is of Karaman in 1516 in both
  claims; Emecen's "Mengli Giray oğlu Saâdet Giray" and Söylemez's son of the khan are kept one row, Saadet Giray;
  Prince Kasım is "Kasim Bey Ibn Ahmed Bey" in Ibn Iyas (090 claims); the Mamluk commanders are named in 090 alone.
