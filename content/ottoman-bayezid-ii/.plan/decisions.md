# Decisions

- 2026-12-04: cloud run, started at the workflow `outline`, to end after `build`. The brief and `story.yaml` were on the branch.
- 2026-12-04: added `countries` (the same list as `land`) and `families: {}` to `story.yaml` — the build refused the file without the two fields; the map design settles both.
- cloud ruling: 010-herzegovina, change-brief — Herceg Novi falls in 1482 and ends the duchy, not 1483.
- cloud ruling: 020-catlabuga-adana, change-brief — Cătlăbuga (1485) and the two defeats before Adana (1486) added to the tells of 020, with no card.
- cloud ruling: 020-aga-cayiri-positions, change-brief — Ağa Çayırı loses its phase pages: its positions rest only on Wikipedia drawn from Har-El, not read.
- cloud ruling: 060-ahmed-konya, change-brief — Ahmed's war in Anatolia in 1512 added to the tells of 060.
- cloud ruling: 070-kemah-turnadag, keep-brief — the order holds; sections may overlap in years.
- cloud ruling: 100-gaza-date, keep-brief — December 1516 rests on the TDV entries; the Wikipedia date of October is the weaker source.
- cloud ruling: 100-ridaniya-date, change-brief — the brief keeps 22 January 1517 and names Emecen's 23 January.
- cloud ruling: 110-algiers, change-brief — 1519 is the date of Hayreddin's offer; no date for the sultan's acceptance.
- cloud ruling: brief agreed as it stands after the eight rulings against it — each change-brief is in brief.md and brief.yaml; 59 pages in eleven sections.
- 2026-12-04: rules.md written from the agreed brief and the rulings against it.
- step final-brief: done, 2026-12-04 — coverage agreed, 8 points against the brief ruled, brief agreed (59 pages), rules.md written, 11 slices cut.
- step brief: done, 2026-12-04 — the brief was on the branch.
- step survey: done, 2026-12-04 — 129 Wikipedia and 101 reference addresses, sources.md and sources.yaml; no section rests on wikipedia alone. Cost so far: $8.27.
- session outline-20261204T211949-0effdeb4: every task completed, left open — the main session has no `end_session` tool.
- cloud ruling: page lists agreed as they stand — every section's count matches the brief (59 pages in eleven sections), and the editor read them together; Marj Dabiq is the one battle with phases.
- 2026-12-04: the page lists give phases to Zonchio, Chaldiran, Marj Dabiq and Ridaniya as the brief does; the line above that names Marj Dabiq alone is the overseer agent's loose wording.
- step pre-plans: done, 2026-12-04 — eleven page lists, 59 pages.
- step pre-plan-check: done, 2026-12-04 — the editor read the lists together, and they are agreed. Cost so far: $16.59.
- session pre-plan-20261204T214642-2ef91757: every task completed, left open — no `end_session` tool in the main session.
- cloud ruling: 080, the-end-of-dulkadir keeps `dulkadir-1481` with Bozok inside — the fact checker failed the page twice and the coordinator could not write the design. No source gives a line between Bozok and the rest of Dulkadir, and from 13 June 1515 Ali Bey holds both; a new zone would be a guess. The basis is now in `map-design.yaml` (dulkadir-1481, with claim 080.4) and in the page's `unmarked` entry.
- cloud ruling: 080, amid-and-the-kurdish-beys keeps `ottomans-1515` and `safavids-1515` — Amid and Mardin's town came over in autumn 1515, but Qara Khan took Mardin's town again and besieged Amid again in spring 1516, and no source draws a line before Koçhisar; a stage for autumn 1515 would be a guess. The markers tell the change. The basis is now in `map-design.yaml` (both zones, with claims 080.24 and 080.25) and in the two markers' `why`.
- 2026-12-04: the overseer changed `map-design.yaml` (the basis and claims of three zones) and `080-dulkadir-and-diyarbekir/map.yaml` (one `unmarked` entry, two markers' `why`) for the two rulings above: no agent of the plan workflow could, since the map architect's task was completed and the coordinator may not write the design.
- 2026-12-04: section 080's plan passed its check in round 4, the fact checker keeping both pages' zones under the two rulings; the overseer brought the wording of the three bases in `map-design.yaml` in line with the fact checker's fixes (no "13 June", no "spring 1516" for the second siege).
- cloud ruling: thin claims — nine claims rest on Wikipedia alone (010.13, 010.31, 010.36, 020.23, 020.47, 020.50, 040.17, 040.25, 050.33). None is told where the story turns on it; the ruling on each is in `rules.md`, "Claims that rest on Wikipedia alone". The claims stay in the research files, so nothing built on the other claims moves.
- cloud ruling: Zonchio loses its phase pages and keeps its card — the Venetian line of 12 August 1499 (040.17) is in a Wikipedia article alone, drawn from Crowley, who was not read; the brief gave phase pages only "if the sources give positions", and Ağa Çayırı was ruled the same way. Changed: `040-the-war-with-venice/pages.yaml` (`phases: false`) and `rules.md`.
- 2026-12-04: `rules.md` also drops "February and March" from the defeats before Adana — the days are in Wikipedia articles that differ, and the TDV entry gives 1486 alone.
- cloud ruling: page lists agreed again after Zonchio lost its phase pages — every section holds the brief's count of story pages (59); 070, 090 and 100 count 9 for 6 only because each adds the three phase pages of Chaldiran, Marj Dabiq and Ridaniya, the three battles `rules.md` gives phases. 040 now holds 6 with Zonchio as a card.
- step research: done, 2026-12-04 — 517 claims in eleven files, each reviewed.
- step names: done, 2026-12-04 — names.yaml.
- step map-design: done, 2026-12-04 — map-design.yaml, and the map fields of story.yaml.
- step plans: done, 2026-12-04 — eleven section plans; battle plans for Chaldiran, Marj Dabiq and Ridaniya.
- step plan-check: done, 2026-12-04 — every plan passed its fact check. Cost so far: $163.25.
- session plan-20261204T215320-046212d2: every task completed, left open — no `end_session` tool in the main session.
- cloud ruling: section 010 map.yaml zones of yenisehir (+ georgia, wallachia, moldavia, crimea, hungary 1481), otranto (+ mamluks-1481) and cem-to-rhodes (+ wallachia, moldavia, crimea 1481) follow the map auditor's fix in audit-maps review 1 — the plan left land bare on a phone that the neighbouring pages colour, and the cartographer's check holds the pages to map.yaml.
- 2026-12-05: `launcher.py` takes `--most <n>` — twice the build broke on the machine's memory (the server killed, then the container restarted) with every agent started at once; a third repair by hand would be a fault of the process. The build runs with `--most 8`.
- cloud ruling: section 070 pages.yaml and map.yaml mark Erzincan on the-janissaries-protest as `erzincan-1514-hemdem` (Hemdem Pasha's death, 24 July 1514) and Khoy on chaldiran as `khoy-1514-shah` (the shah comes up to the plain), in place of `erzincan-1514` and `khoy-1514` — the plan showed each id on two pages of two events, which rules-lint refuses (a marker's note tells its own page's event), and the cartographer's check holds the pages to pages.yaml's ids, so no page file could put it right. The texts of 030 and 040 still link the old ids: the section's writer relinks `@erzincan-1514` on 030 and `@khoy-1514` on 040.
- cloud ruling: section 040 map.yaml zones of the-fleet-sails-west (+ moldavia-1484) and the-peace-of-1503 (+ mamluks-1481) follow the map auditor's fix in audit-maps review 1 — the plan left land bare on a phone that the neighbouring pages colour, and the cartographer's check holds the pages to map.yaml. map-design.yaml adds "040" to the sections of the zones moldavia-1484 and mamluks-1481 and of their families moldavia and mamluks, which the plan check requires.
- cloud ruling: section 070 map.yaml zones of against-the-shah and the-march-east (+ ramazan-1481, venice-1503), the-janissaries-protest (+ mamluks-1481), a-week-in-tabriz and kemah (+ ramazan-1481) follow the map auditor's fix in audit-maps review 1 — the plan left bare on a laptop or a phone the Cilician plain of the Ramazan lords, Venetian Cyprus and Mamluk land that the pages around them colour, and the cartographer's check holds the pages to map.yaml. map-design.yaml adds "070" to the sections of the zones ramazan-1481 and venice-1503 and of their families ramazan and venice.
- cloud ruling: section 090's carried markers take ids of their own — the plan showed dabiq and aleppo-1516-08 again on marj-dabiq, dabiq on aleppo-opens-its-gates, aleppo-1516-selim on damascus and damascus-1516-09 on the-coast-and-the-emirs, each with the note of the page that first showed it, which rules_lint fails ("a marker's note tells the event of its own page"). They are now dabiq-1516-battle, aleppo-1516-battle, dabiq-1516-flight, aleppo-1516-09 and damascus-1516-emirs, each with a note for its own page, in pages.yaml, map.yaml, the generator and the texts' links (cartographer-090).
- 2026-12-05: `launcher.py` takes `--alone <role>` — Commons refuses the downloads of several image finders at once, and a limit on all agents held the checks and reviews back behind them.
- 2026-12-05: four image names stood in the plans of two sections each, and the image lists of both sections failed on them: `bayezid-ii-portrait` (010, 020), `kemal-reis-portrait` (030, 040), `kizilbash-taj` (050, 070), `selim-army-on-the-march` (070, 090). The overseer gave the later section's name its year (`-1491`, `-1499`, `-1514`, `-1516`) in that section's `text.yaml`, its text, its marker and its image list — no agent of the build may write another section's plan, and the image finders of 010 and 020 each ended three runs on it.
- cloud ruling: the reviewers are right to ask for the names of rivers and places the texts left out — the writers of 020, 030, 080 and 090 each made the change and undid it, because the names check knows only the rows of `names.yaml`, and replied `actioned: true`. The overseer added the rows, each with the claim that names it: Danube (020.1), Dniester (030.32), Euphrates (070.44), Tigris (080.32), Quwayq (090.16), Nile (100.11), Red Sea (050.22), Eğil (080.27), Balearic Islands and Malta (030.3), and the prophet David (090.16). The Sava got no row: no claim has the raiders cross it. In the one review whose last round still stood as actioned (030, round 2) the overseer set `actioned: false`, so the writer is asked again.
- 2026-12-05, 13:00 UTC: the cloud run stops here on the user's word, to go on from another machine — Wikimedia Commons refuses the thumbnail downloads from the container's address ("429, waiting 600s"), with one image finder at a time too, and every task left waits on the images.
- step maps: done, 2026-12-05 — 54 shared zones, audited; the maps of eleven sections, audited.
- step texts: done, 2026-12-05 — 68 texts: 59 pages and 9 phase pages.
- step phases: done, 2026-12-05 — Chaldiran, Marj Dabiq and Ridaniya, three phase pages each, audited.
- step images: NOT done — the images of 010, 020, 030 and 040 are found and checked; 050 to 110 have none, and `place-images` has not run.
- step facts: the fact check and the review of every section's texts completed once; each asks again after its section's images.
- steps edit, read, story, revise: not started.
- Cost counted to the first stop: $354.13, from `total_cost_usd` of the agents' records. Not counted: the agents that three restarts of the container and two stops by the overseer ended in mid-run.
- sessions outline-20261204T211949-0effdeb4, pre-plan-20261204T214642-2ef91757, plan-20261204T215320-046212d2 and build-20261204T230231-a977a96c: left open in the container, which is not kept. A build elsewhere starts a new session, and its checks read the disk.

## What is left to do

(Written again on 2026-12-06, when the build workflow ended. The list of 5 December is in the branch's history.)

1. After pulling the branch: `uv run python -m story.tools.images_pack unpack`, then `./node_modules/.bin/harita sources ottoman-bayezid-ii-selim-i` for the sources, which git leaves out.
2. The images of 050 to 110: 57 placeholders stand as `image: none` in `.plan/images/050.yaml` to `110.yaml` with no search made. On a machine Commons answers, remove those seven files and start the build again, `uv run python launcher.py build ottoman-bayezid-ii-selim-i --alone image-finder`: `find-images` of those sections then has work, and the image checks, the reviews, `place-images`, the edit, the read and the story audit follow it. Winslow's review records of this run are in `.plan/run/winslow-reviews.tar.gz` (unpack into `.winslow/local/`); whether a new session takes them for its own was not tried.
3. Two captions of 030 lack a date no file on the disk gives: when the tombstone of John I Albert was carved, and the year of the photograph of Krbava Field. To be read on Commons.
4. `harita build` warns of four pairs of families whose colours look alike on one page, and of 108 zones that cover the same land as a zone of ottoman-mehmed-ii, which could be shared zones.
5. `names_check` prints 18 rows whose section of first naming is not the section the texts first name them in (`.plan/run/names-check.txt`).
6. `name-forms` and `translation` were not run, as the command says.
7. The four Winslow sessions are open: the overseer of this run had no tool to end them.

- 2026-12-05, 17:05 UTC: the user asked for the workflow to go on in the cloud after all; `plan` runs first for the pages `plan_check` lists, then `build`.
- 2026-12-05, 17:15 UTC: stopped again on the user's word, ten minutes into `plan` — Commons still refuses the container, so the images cannot be found here. In those minutes the fact checkers of 010, 040 and 090 read their plans again, and those of 020 and 070 were ended in mid-run; the build launcher did not start. Cost counted to here: $355.78. "What is left to do" above stands as it is.
- cloud ruling, on the user's word of 2026-12-05 ("continue the workflow by just using placeholder images"): the sections 050 to 110 go on with no image. Wikimedia Commons refuses the cloud run's downloads, so no image was looked for there. The overseer wrote `.plan/images/050.yaml` to `110.yaml` with `image: none` for each of their 57 placeholders, which is the form a list gives a placeholder no image was found for, and each file says in its first lines that nothing was searched. The names stay in the texts, markers and cards, so an image finder can fill them later from another machine. The fact check, the review, the edit, the read and the audit then read seven sections without images.
- 2026-12-05: a fifth image name in two sections' plans, `methoni-castle` (040, 050): 050's is now `methoni-castle-1503`, in its `text.yaml`, text, marker and list.
- 2026-12-05: cover of story.yaml set to zonchio-venetian-print-ee28d0 (place-images) — the one image wider than tall of a scene of the story, a period print; the portraits of Bayezid and Selim are all taller than wide.
- cloud ruling, 2026-12-05 (cartographer-090, on the reader's review of read-story): the page `damascus` of section 090 now shows ottomans-1516c and mamluks-1516b, not ottomans-1516b and mamluks-1516. Its text tells Hama, Homs and Damascus giving themselves up and ends with Syria passed to the Ottomans, and it already rests on claim 090.52, the claim of those zones. The map design dates them from October 1516, the month Selim entered Damascus. Changed in map.yaml of 090, the zones' `pages` in map-design.yaml and the generator pages090.mjs. No zone of the map design has Hama, Homs and Damascus Ottoman without the coast, so the page also colours Tripoli, Safed, Beirut and Palestine, which the next page tells.

- 2026-12-05 cloud ruling: the map keeper's generator `.plans/zones.mjs` is changed and the zones written again, outside any task — the story did not build (`zones "ottomans-1482" and "wallachia-1481" overlap by 1.1 km2`, and three pairs more behind it), no task of `build` builds the whole story before the reader, and no task asks the map keeper for a repair. What changed: the Ottoman stages and Venice take the outlines of the story before as they stand, not simplified by 200 m, so their edges with each other and with ottomans-1481 are one line again; aq-qoyunlu-1481 and crimea-1481 are cut back by a small box at one corner each (near İspir, near Sudak), where the build's rounding laid them over the Ottoman land. No town changes its zone; the generator's inside and outside tests pass. Largest overlap left: 0.93 km2 (Hungary), under the limit of 1.
- 2026-12-05 20:40 UTC: with the zones written again, `harita build --strict --no-store --story ottoman-bayezid-ii-selim-i` ends well (exit 0, 68 pages). It prints 108 warnings of zones that cover the same land as a zone of ottoman-mehmed-ii, and four of families whose colours look alike on one page; neither stops a strict build.
- 2026-12-05 cloud ruling: the story auditor's failure on the caption of `john-albert-portrait` (030, poland-and-moldavia: it does not say when the tombstone was carved) is closed without a change — the image finder declined it twice with reason: no file on the disk dates the carving, the 1501 is only in the file's name, and Commons refuses this machine; the auditor itself asked for that reply where no date can be read. A date nobody can cite stays out. The same holds for `krbava-field-today`, whose photograph has no date on Commons as the candidate index holds it. Both captions are to be looked at again where Commons can be read. The round file was closed by the overseer (the failure kept in `.plan/run/declined-audit-story-review-2-find-images-030.yaml`).

- step images: done with gaps, 2026-12-05 — 010 to 040 have their images (38 originals); 050 to 110 are listed `none` by the ruling above; `place-images` wrote the image index.
- step facts: done, 2026-12-05 — every section's fact check and review completed after its images.
- step edit: done, 2026-12-05 — the editor passed the texts.
- step read: done, 2026-12-05 — the reader read the 68 pages on a phone; 7 texts and 3 maps sent back and answered.
- step story: done, 2026-12-05 — the story audit passed, one declined caption fault closed by ruling.
- step revise: done, 2026-12-06 — `revise-facts` and `revise-wording` completed. The build launcher ended with `done: {'COMPLETED_PREVIOUSLY': 1, 'COMPLETED': 91}`.
- 2026-12-06, the checks of "When the build workflow is done": `harita check` prints `ok`; the strict build with `--no-store` ends well (68 pages); `rules_lint` prints `ok`; `generated_check` prints `ok`; `names_check` prints 18 lines, all of one kind (a name first named in another section than its row says), kept in `.plan/run/names-check.txt`.
- Cost of the run: $401.12, the sum of `total_cost_usd` over the agents' records. Not counted: the agents that four restarts of the container and three stops of the launcher ended in mid-run, and the overseer's own session.
- 2026-12-06: the pull request is open as a draft, https://github.com/openbooknetwork/history/pull/4 — a draft because 57 images were never searched for; the checks pass.

- 2026-12-05, on the user's machine: the run goes on here, where Commons answers (a thumbnail from upload.wikimedia.org came back 200). The PDFs of the sources got their `.txt` from Xpdf's `pdftotext` 4.06 (`-layout -enc UTF-8`), not poppler's as in the cloud; `quotes_check` then prints 5 problems in 1551 quotes: two quotes of dergipark 1733086 that Xpdf lays out otherwise, one of `archive.org-download-10786983bsb` (not a PDF), the infobox of Battle of Ridaniya, which Wikipedia changed since, and no file for Bayezid_II_Mosque.
- 2026-12-05: `.plan/images/050.yaml` to `110.yaml` removed, so `find-images` of those sections has work.
- 2026-12-05: the caption of `krbava-field-94067a` (030) now ends "; photographed in 2010" — the overseer's change. The file's metadata on its Commons page gives DateTimeOriginal 2010:11:04 (Canon Digital IXUS 60); the page's own Date field is empty and it was uploaded on 18 November 2010.
- 2026-12-05: the caption of `john-albert-tomb-7e27e7` (030) stays without a date of carving. Its Commons page gives the photograph's date (7 August 2023, in the caption already) and "prawdopodobnie dłuta Jörga Hubnera", and no year for the tombstone; the 1501 stands in the file's name alone, and no claim of the digest dates it.
- 2026-12-05: the cloud's review records came without Winslow's snapshots (`.winslow/local/snapshots/`), so the new session refused each change a reviewer had made in its review and 12 finished reviews asked again. The snapshots of 89 of the 138 fingerprints the round files name were computed again from the branch's 55 commits (`story.fingerprint` in a scratch worktree), and the Winslow server was started again, since it keeps a refusal in memory. That cleared five.
- 2026-12-05, the user's ruling ("Edit round files"): ten round files whose reviewer changed the work in its own review, from a version no commit holds, now give the reviewer's `after` as their `fingerprint` and hold no `after` and no `changes` — the file says the reviewer passed the version it left. They are audit-maps of 010, 070 and 110 (review-1), audit-battle of Chaldiran and Marj Dabiq (review-1), check-images of 010, 020 and 040 (review-1) and review-texts of 100 and 110 (review-3). The files as they came are in `.plan/run/round-files-before-edit.tar.gz`. No agent ran for it.
- 2026-12-06: the build went on in session build-20261205T175522-71b0168e with `--alone image-finder --most 6`: seven image finders, one at a time, each section's fact checker after it, `place-images`, then the reader (three rounds) and the story auditor (one round). 24 agent runs.
- step images: done, 2026-12-06 — the image lists of 050 to 110 hold 58 placeholders: 56 took an image and 2 of 090 stayed `none` (`selim-army-on-the-march-1516`, `dabiq-plain`). 54 new originals, 500 in all; `shared/images.yaml` written again. One image is shared with ottoman-mehmed-ii, `janissary-bellini-4539b8`: its caption was changed by the run ("A seated janissary, drawn by Gentile Bellini in 1479–1481"), in `image.yaml` and its `i18n/tr.yaml`.
- steps facts, read, story: done again after the images, 2026-12-06 — the last rounds of the reader (review-6) and of the story auditor (review-3) hold no failure.
- 2026-12-06: `export-plan` stood BLOCKED ("the claims of 1 sections are not whole"): two quotes of 080 (080.28, 080.33) are not in the text Xpdf writes of dergipark 1733086 with `-layout`. That one PDF's `.txt` was written again without `-layout`, every quote of it stands, and the launcher's second run completed the task. The launcher ended with `done: {'COMPLETED_PREVIOUSLY': 1, 'COMPLETED': 91}`.
- 2026-12-06, the checks of "When the build workflow is done": `harita check` prints `ok`; the strict build with `--no-store` ends well (exit 0, 68 pages, 112 warning lines of the two known kinds); `rules_lint` prints `ok`; `generated_check` prints `ok`; `names_check` prints the same 18 lines as before (`.plan/run/names-check.txt`).
- Cost of the run on the user's machine: $23.81, the sum the launcher printed for its 24 agent runs. The agents' records of this story in `.winslow/local/agents/` sum to $27.60: they also hold a start of `plan` and `build` on this machine at 17:34 UTC on 5 December, before this session, which is likely what changed `research/070.yaml` (restored from git). Not counted: the overseer's own session. With the cloud's $401.12: $424.93, or $428.72 with that earlier start.
- session build-20261205T175522-71b0168e: every task completed, left open — this session has no `end_session` tool. Open on this machine too: build-20261205T173405-8c68a9dd, plan-20261205T173642-c85cfb36 and plan-20261205T173756-52eee11c.

## What is left to do, 2026-12-06

1. Two placeholders of 090 have no image: `selim-army-on-the-march-1516` and `dabiq-plain`.
2. The tombstone of John I Albert has no date of carving in its caption: no page and no source gives one.
3. `quotes_check` prints 3 problems on this machine: no file for Bayezid_II_Mosque, one quote of `archive.org-download-10786983bsb`, and the infobox of Battle of Ridaniya, which Wikipedia changed.
4. Points 4 to 7 of the list above stand: the colour and shared-zone warnings, the 18 lines of `names_check`, `name-forms` and `translation` not run, the sessions open.
5. To fix in the process: the pack of a run should carry `.winslow/local/snapshots/` with the reviews, and the `.txt` of each PDF source (or pin the `pdftotext`), and `.candidates/`.
6. Before the merge: `git rm -r images-pack`.

## The split, 2026-12-06

This story was `ottoman-bayezid-ii-selim-i`. The owner cut it in two: sections 010 to 060 stay here as `ottoman-bayezid-
ii`, and 070 to 110 went to `ottoman-selim-i`, with a new section 060 there. The seeding was mechanical; `rules.md` has
the rules.

- Sessions `build-20261205T175522-71b0168e`, `build-20261205T173405-8c68a9dd`, `plan-20261205T173756-52eee11c` and
  `plan-20261205T173642-c85cfb36`: open on the old id, to be ended by the owner.
- Folder: the old folder was moved with a plain `mv`, not `git mv`: the repo's hook refuses an agent a git command
  that writes. The index is left to the manager's save.
- The story's id was replaced in every file of the kept sections. `.references`, `.wikipedia`, `.candidates` and this
  file's old lines keep what they had.
- Brief: new title and opening; span 1481 to 1512. 030: Krbava Field gets phase pages, asked by the owner. 060: now
  1511 to June 1512, the tell of Selim clearing the field and the card of Yenişehir 1513 left, and a new last tell.
  `story.yaml`: title, summary, span.
- The page `selim-clears-the-field` of 060, its card `yenisehir-1513`, its two images and its two entries of
  `.plan/images/060.yaml` went to `ottoman-selim-i`. The plan of 060, `research/060.yaml` and `.plans/pages060.mjs`
  still name the page: the coordinator, the researcher and the cartographer of 060 are asked. `generated_check` prints
  six lines for it until then.
- `.plans/zones.mjs`: the outlines of Mecca, Medina, Erzincan and Bayburt rested on claims 110.29 and 080.21 of the
  other half. Each is an estimate line along the same ground file, and its reason names the old claim.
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
- Reviews not carried: all of 030 and 060, whose brief changed.
- Snapshots: the texts and the image lists have the fingerprint they had, so their snapshot is the old one and names
  the old folder. It was left, as old round files name it. The first change a reviewer makes to such a work is so
  named `fact`, and asks more reviewers than a change of wording would. Maps and battles have new fingerprints and new
  snapshots.
- `.checked` stamps: all are stale, as each holds the whole `.plan` or the paths. Each generator runs once at its next
  check.
- `images-pack/` was packed again: the originals are under the new folders.
- The full list of entries left as they are is in `.plan/run/split/left-for-roles.txt`.
- `built-from.yaml` of 010, 020, 040 and 050 holds the new slice of the brief: their own part did not change. 030 and
  060 keep the old one, so their coordinators are asked.
- Left for the role `map-architect`: the zones `dulkadir-1481`, `sharifate-1481`, `mamluks-1481` and `safavids-1508`
  cite claims of the other half (080.1, 080.4, 080.16; 100.46, 110.30; 080.45; 070.1).
- Left for the role `names`: 15 entries whose claim is of the other half, among them Syria, Aden, Mardin, Piri Reis
  and Hadım Sinan Pasha.
- Four image folders no list names were kept here: `didymoteicho-castle-walls-96d244`, `konya-alaeddin-mosque-86a946`,
  `selim-anonymous-portrait-8e6efa`, `selim-badi-al-zaman-selimname-1524-37f0e4`.

The built outline of each zone, against the old story's last build: 28 of 41 are the same. The drawings did not change,
byte for byte; an outline moves because the build cuts and smooths a zone with fewer zones beside it. For the zone
auditor, the land the two builds do not share:

- `mamluks-1481`: 10,206 km2 of 1,158,076 km2, 0.881%
- `dulkadir-1481`: 9 km2 of 57,162 km2, 0.016%
- `aq-qoyunlu-1503`: 26 km2 of 437,301 km2, 0.006%
- `aq-qoyunlu-1481`: 30 km2 of 1,589,828 km2, 0.002%
- `safavids-1508`: 32 km2 of 1,657,833 km2, 0.002%
- `ottomans-1484`: 5 km2 of 887,879 km2, 0.001%
- `ottomans-1499`: 5 km2 of 901,505 km2, 0.001%
- `ottomans-1500`: 5 km2 of 902,358 km2, 0.001%
- `ottomans-1503`: 5 km2 of 888,800 km2, 0.001%
- `safavids-1503`: 7 km2 of 1,152,536 km2, 0.001%
- `spain-1481`: 7 km2 of 544,183 km2, 0.001%
- `spain-1492`: 7 km2 of 552,580 km2, 0.001%
- `ottomans-1482`: 4 km2 of 869,171 km2, 0%
- cloud ruling: page lists agreed (34 pages; 010 5, 020 7, 030 5, 040 6, 050 6, 060 5) — each count matches the brief; 060 ends on the new page what-bayezid-leaves in place of selim-clears-the-field, as the split asks (2026-12-06)
- 2026-12-06, a gap of the process: Krbava's battle plan and phase pages name four commanders and a castle that
  no claim of 030 and no row of `names.yaml` held (Bernardin, Ivan and Nikola Frankopan, Franjo Berislavić, Cetin),
  so `names_check` stopped the battle implementor twice and no task asked the names role. The overseer dispatched
  the `names` role by hand for the five, and it added them with `section: "030"` and no claim. Left open: a claim
  of 030 that names the wings' commanders (Kužić, lines 584-585 and 608-612; Kekez, lines 298-301). To fix in the
  process: a battle plan's people should reach the names step.
- 2026-12-06, for the battle auditor of Krbava: Kužić's line 584 calls Bernardin Frankopan "Brinjski", of Brinje,
  while his notes and Kekez give him Modruš and give Brinje to Anž Frankopan. The battle plan's "the Frankopans of
  Brinje and Tržac" follows that line. `names.yaml` has him as count of Krk, Senj and Modruš.
- 2026-12-06, step build done after the split: the session `build-20261206T130835-f542b3f8` ended with all 53
  tasks completed. The story has 37 pages: the 34 of sections 010 to 060, with `what-bayezid-leaves` in place of
  `selim-clears-the-field`, and the three phase pages of Krbava Field (the feint, the ambush, the encirclement).
- 2026-12-06, the checks of "When the build workflow is done": `harita check` prints `ok`; the strict build with
  `--no-store` ends well (37 pages); `rules_lint` prints `ok`; `generated_check` prints `ok`; `names_check` prints
  11 lines of rows whose section of first naming is not the section the texts first name them in
  (`.plan/run/names-check.txt`), 18 before the split.
- 2026-12-06, open, for the map of 010, 020 and 050: `plan_check` prints nine lines of the kind "leaves bare": a
  page shows as bare 0.3% to 1.4% of its view, land that a zone colours on a neighbouring page (the pages
  `the-death-of-the-conqueror`, `kilia-and-akkerman`, `dulkadir-and-baghdad`, `the-earthquake`, `sahkulu`). No
  task of the build asked for it. Each wants the zone listed on the page or a reason under `bare`.
- 2026-12-06, the cost of the agents since the split, from the launcher's lines: outline 0.43 usd, pre-plan 1.98,
  plan 13.09, build 50.66, in all 66.16 usd for 81 sessions, and one session of the names role started by hand.
- 2026-12-06, the 11 lines of names-check on first naming are put right in names.yaml, not left open, as the user
  asked. The texts stand; the rows now point where the texts first name each: new claims for Dalmatia (040.32),
  Hadım Ali Pasha (010.35), Hadım Yakub Pasha (020.18), Prince Ahmed (050.39), Syria (010.32), the Jews of Spain
  (030.4) and Üsküdar (060.18); `section` in place of a claim for Dniester, Elbistan and Spain ("020") and Mehmed
  Bey ("030"), whose sections have no claim that names them.
- 2026-12-06, the 9 "leaves bare" lines of plan_check are put right by listing the zone, not left open, as the user
  asked, and the 4 lines they raised on neighbours too: the-death-of-the-conqueror lists hungary-1481,
  kilia-and-akkerman dulkadir-1481, the-shah-in-tabriz sharifate-1481, the-sultans-answer sharifate-1481,
  dulkadir-and-baghdad venice-1503 and sharifate-1481, the-indian-ocean wallachia-1481, the-earthquake chios-1481
  and wallachia-1481, sahkulu venice-1503, wallachia-1481, moldavia-1484 and crimea-1481. No reason under bare.
- 2026-12-06, two rows of names.yaml are split by men, at the coordinator's word. Yakub Pasha: no source of the
  story joins the commander at Malatya to the victor of Krbava (TDV Dulkadıroğulları and Hammer name only "Yâkub
  Paşa" and "Jakubpascha" at Malatya; Kužić's life of Jakub-paša Hadum names no Malatya). So the row "Yakub
  Pasha" (020.18) stands alone, and "Hadım Yakub Pasha" loses the also "Yakub Pasha" and rests on 030.6 again.
  Mehmed Bey: Kužić's Mehmed-beg leads one of "dva puka gardijskih spahija iz Carigrada" on the Ottoman right at
  Krbava; Hammer's taker of Durazzo is "der Sohn Isabegs ... der Sandschak von Ilbessan" (040.51). Nothing makes
  them one man, so "Mehmed Bey" is the Krbava man (section "030", no claim of 030 names him) and "Mehmed Bey, son
  of Isa Bey" is the taker of Durazzo (040.51); Khan Yunus in 1516 leaves this file for ottoman-selim-i.
- 2026-12-06, the rows "Ali Pasha" and "Hadım Ali Pasha" are one man and now one row, at the coordinator's word:
  .references/islamansiklopedisi.org.tr-atik-ali-pasa.txt, line 82, says that Ali Pasha, "Hadım lakabıyla da
  tanınan", was "Karaman beylerbeyiliğinde bulundu (1482)" and fought "Cem Sultan ve Karamanoğlu Kasım Bey'e
  karşı". "Hadım Ali Pasha" keeps claim 010.35 and also "Ali Pasha", and its who adds Konya in 1482; the row "Ali
  Pasha", the check on "Ali Pasha" and the Ali Pasha clause of the rule on shared names are removed.
- 2026-12-06, cloud ruling: the listing of zones above is carried into the plan of 050 — map.yaml gives
  wallachia-1481 to the-indian-ocean and the-earthquake, and wallachia-1481, moldavia-1484 and crimea-1481 to
  sahkulu in place of the reasons under bare; map-design.yaml adds "050" to the sections of these three zones and
  of their families, which the plan check asks for. The pages already listed them.
- 2026-12-06, after the zones listed on pages and the names rows put right: the plan and the build ran again on
  their sessions (10 sessions, 5.78 usd of agents, beside the four started by hand), and the build ended with
  all 53 tasks completed. `harita check`, `rules_lint`, `names_check`, `generated_check` and `plan_check` each
  print `ok`: no line of `names_check` and no line "leaves bare" stands. 37 pages.
- 2026-12-06, name-battle-people: the Krbava plan names İsmail Bey, whom no claim names, so names.yaml gives him
  the row "İsmail Bey", section "030", who "commander of the other of the two regiments of guard sipahis from
  Istanbul, who strikes the Croatian foot from the Ottoman left on Krbava Field in 1493, after Kužić alone". It
  rests on .references/hrcak.srce.hr-file-229955.txt, lines 857-858 ("konjanici Ismail-bega (lijevo krilo)") and
  957 ("Ismail-bega i Mehmed-bega, dva puka gardijskih spahija iz Carigrada"). Step 3: the only other Ismail, Shah
  Ismail, is born in 1487 (050.1) and writes no "İsmail Bey". Hadım Yakub Pasha already has a check against the
  Yakub Pasha of Malatya. Mehmed Bey shares a name with Mehmed Bey, son of Isa Bey, and no source joins them: each
  who now says so, the rule on shared names lists them, and a check on "Mehmed Bey" needs "Isa Bey", "Krbava",
  "sultan's household" or "sipahis". Derenčin, Bernardin and Ivan Frankopan of Cetin and Berislavić match their
  rows and share them with no one; Kužić's Anž (Ivan VIII) Frankopan of Brinje has no row and commands at Krbava
  for no one.
