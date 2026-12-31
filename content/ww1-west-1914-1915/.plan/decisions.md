# Decisions

- away ruling: settle-brief, 12 points against the brief — 7 change-brief, 5 keep-brief, each with its reason in
  rulings.yaml; the changes add lines to Tells only, with no new battle card, section or page, so the count stays 48.
- away ruling: agree-brief — the brief reread against the rulings; each change-brief is in it; 48 pages in nine
  sections, under the cap of 50.
- step final-brief: done, 2026-12-10 — rulings.yaml (12 points, brief agreed), rules.md, slices in brief/.
- away ruling: agree-coverage — nothing to rule: every section has primary, scholarly and institution sources, and
  none rests on wikipedia alone.
- step survey: done, 2026-12-10 — sources.md and sources.yaml; 85 sources, all fetched. Cost so far 2.70 usd.
- step final-brief: cost so far 2.70 usd.
- session outline-20261210T190214-db4b671a: ended
- away ruling: agree-page-lists — every section's count matches the brief (48 pages in nine sections), and the
  titles run in order from the deployment to Chantilly with no overlap left after the editor's pass.
- step pre-plan-check: done, 2026-12-10 — page lists agreed in rulings.yaml.
- step pre-plans: done, 2026-12-10 — pages.yaml of nine sections, 48 pages. Cost so far 8.37 usd.
- session pre-plan-20261210T190959-46772b61: ended
- away ruling: thin claims not told — a figure of losses that Wikipedia alone gives is in no text and on no card (ids
  in rules.md, "Telling"), as in the 1917 and 1918 stories; agents/evidence.md calls a death toll on Wikipedia alone
  thin. The historians' figures read in Wikipedia go too (Herwig, Keegan, Clodfelter, Sheldon, Foley, Boff, Lodier).
- away ruling: the other claims on Wikipedia alone stand as `single` — they are dates, places and movements. 040.98 and
  040.99, what historians say the Marne settled, stay as readings with their names: rules.md asks for that dispute.
- away ruling: 010 alsace-and-lorraine shows the card of Sarrebourg and Morhange, and artois-and-aubers that of Second
  Artois — a page opens one card; the first fight for Mulhouse and the British attacks are told in the text.
- overseer's change, 2026-12-17: the loss figures above taken off 16 cards (the plan's card and shared/battles/) and
  out of the accounts and disputes of text.yaml in 010, 020, 030, 060, 070, 080 and 090, and one line of the Marne's
  battle plan — the ruling came after the plans. No pages.yaml changed.
- overseer's change, 2026-12-17: rules.md gains the losses rule and the part "Images", before the build starts.
- overseer's change, 2026-12-17: story/validators/passages.py and story/markdown.py — `passages` reads the claims from
  research/<number>.yaml while research.md does not stand yet; its 26 tests pass.
- placeholders checked: 88 names in nine sections, none stands twice.
- step research: done, 2026-12-17 — 785 claims in nine files (348 agreed, 322 single, 114 disputed, 1 open), each
  section's review passed; 18 sources added by the researchers, 103 on disk, 0 failed.
- step names: done, 2026-12-17 — names.yaml.
- step map-design: done, 2026-12-17 — map-design.yaml, applied to story.yaml.
- step plans: done, 2026-12-17 — nine section plans, 48 pages, and the battle plans of the Marne, First Ypres, Second
  Ypres and Loos.
- step plan-check: done, 2026-12-17 — nine plans passed; eight were read again after the overseer's change. The fact
  checker of 040 also took the old losses line out of 040's pages.yaml. Cost so far 161.97 usd.
- session plan-20261210T191445-433d83f5: ended
- left to do: `build`. Names the route stations need and names.yaml lacks are listed in the coordinators' reports.
- overseer's change, 2026-12-17: names.yaml gains the towns of the routes it lacked (some 75: Aachen, Bioul, Feignies,
  Coulommiers, Temse, Izegem and others), in today's names — no task owns a name a plan adds after `decide-names`.
- overseer's change, 2026-12-17: the card of First Champagne names its side Germany, not German Empire, as every other card.
- session build-20261216T214146-a9247c93: started, 2026-12-17
- overseer's change, 2026-12-17: story/maps.py — a page whose plan gives it two battles may open the card of either;
  the check took the last one listed. Until the server restarts with it, 080's battles.yaml lists Second Artois last.
- away ruling: the cover is christmas-truce-ploegsteert-1a940e, 2026-12-17 — a photograph many readers know, wider than
  tall, with soldiers of both sides. No image name stands without an image.
- overseer's change, 2026-12-17: story/images/contact_sheet.py reads the story's image index; no image shows twice.
- away ruling: haig-and-chantilly no longer calls 1915 the French army's deadliest year of the war; it gives the dead
  alone (090.108) — the claim looks past December 1915, where the story ends, and the editor asked. Text changed by the
  overseer.
- overseer's change, 2026-12-17: the rivers of the five Marne phase pages have fewer points (the three tolerances of
  .plans/the-marne-1914.mjs) — six pages weighed 315 KB against the budget of 250 KB, and the strict build failed.
- session build-20261216T214146-a9247c93: ended
- step maps: done, 2026-12-17 — the shared zones and the maps of nine sections, audited.
- step texts: done, 2026-12-17 — the texts of 48 pages.
- step phases: done, 2026-12-17 — 13 phase pages of the Marne, First Ypres, Second Ypres and Loos, audited.
- step images: done, 2026-12-17 — 85 images shown, none twice; `gas-cylinders-trench` (080) is `none`, as nothing fits.
- step facts: done, 2026-12-17 — nine fact checks and nine reviews passed.
- step edit: done, 2026-12-17. step read: done, 2026-12-17. step revise: done, 2026-12-17.
- step story: done, 2026-12-17 — audit passed; `harita check`, the strict build with --no-store, rules_lint, names_check,
  generated_check and plan_check are ok. Cost of the whole story 356.95 usd, of which the build 194.98 usd.
- left to do, the user's: upload the images, read the story on a phone, then `name-forms` and `translation`.
- user's ruling, 2026-12-17: one page, one battle. The three pages that held two are split: alsace-and-lorraine into
  mulhouse and sarrebourg-and-morhange, artois-and-aubers into second-artois and aubers-ridge-and-festubert,
  artois-and-loos into third-artois and loos. The story has 51 pages, past the cap of 50, with the user's leave. This
  ends the two away rulings above on which card such a page opens. The brief keeps its 48.
- user's ruling, 2026-12-17, later the same day: Aubers Ridge and Festubert are two battles and get two pages and two
  cards, aubers-ridge and festubert, in place of aubers-ridge-and-festubert. The story has 52 pages.
- zh-CN: 52 texts drafted by the model @cf/google/gemma-4-26b-a4b-it on 2026-12-26, reviewed by an agent and stamped.
- ru: 52 texts drafted by the model @cf/google/gemma-4-26b-a4b-it on 2026-12-28, reviewed by an agent and stamped.
step glossary: done 2026-12-30, 17 terms and 5 people
away ruling: the term list is agreed — the owner is away and asked for the run
session glossary-20261229T234318-9b9dbc43: ended
- ru: 15 texts drafted by the model @cf/google/gemma-4-26b-a4b-it on 2026-12-30, reviewed by an agent and stamped.
- zh-CN: 15 texts drafted by the model @cf/google/gemma-4-26b-a4b-it on 2026-12-31, reviewed by an agent and stamped.
