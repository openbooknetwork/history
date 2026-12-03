# Decisions

- cloud ruling: 010-alpine-campaign, change-brief — Varese and San Fermo are Garibaldi's own 1859, in Trevelyan and the Autobiography; text only, no card, no new page.
- cloud ruling: 060-caiazzo, change-brief — a Garibaldian defeat in three strong sources; leaving it out tells the legend; text only.
- cloud ruling: 060-ancona, change-brief — Trevelyan and "Romano" join Ancona to Castelfidardo; text only, no card.
- cloud ruling: 060-capua-garigliano, change-brief — the order of events needs them (delli Franci, Cambridge Modern History); text only.
- cloud ruling: 060-teano-place, change-brief — the dispute rests on Wikipedia alone, so the brief says "near Teano", true under every version; the dispute is told only where a strong source carries it.
- cloud ruling: brief agreed, 24 pages in 6 sections as written — the five changes are told in the text and need no new page or card.
- cloud ruling: 030 palermo-1860 gets phases: true — Trevelyan, Garibaldi and the Thousand ch. XVI-XVII and
  App. P, a strong scholarly source, place both sides by named sites (the Ammiraglio bridge, the Porta Termini,
  the Fiera Vecchia, the Palace, the Castellammare) and follow their moves day by day, 27-30 May; if the battle
  plan cannot place a phase from it, that phase comes out rather than be guessed.
- cloud ruling: 030 the march Calatafimi to Parco, 17-21 May, goes on the page of the feint — an army travels
  and no page of the brief holds it; it is told in a line, with no page of its own.
- step outline: done 2026-11-30 — brief settled and agreed (24 pages, 6 sections), sliced into brief/, rules.md written.
- cloud ruling: 050 reggio-1860, phases: false — the source map names no file with the positions of both sides (Trevelyan ch. VI and the short Italian article only), so a card and no phase pages rather than guessed positions.
- cloud ruling: 020 page list, Calatafimi keeps phases: true — Trevelyan, Garibaldi and the Thousand ch. XIV (scholarly), places both sides: the Thousand from Salemi by Vita to the Pietralunga, Sforza's 8th Cacciatori on the Pianto dei Romani, Landi in Calatafimi.
- cloud ruling: 020 page list, Quarto and Talamone share one page — one voyage within four days, so the section holds its count of 4 and Salemi keeps its own page.
- cloud ruling: 010 page order, Garibaldi's page first (when 1849-02-09), then Italy in 1859 — no page may start before the one ahead of it, and his page ends in 1849; the central states' votes of March 1860 go on the Nice and Savoy page by their date.
- cloud ruling: 010 Solferino card with no phase pages, though Wylly gives positions — the brief and rules.md give Solferino a card only, and it did not decide the expedition.
- cloud ruling: pre-plan review, 040 milazzo-1860 to phases: false — the brief gives phase pages to the Volturno and
  to "one or two" of Calatafimi, Palermo and Milazzo; Calatafimi and Palermo each have a ruling naming the strong
  source that places both sides, Milazzo has none, so it keeps its card and drops its phase pages.
- cloud ruling: pre-plan review, a marker id two sections share stays with the section that marks the place first,
  and the later section takes an id of its own — one id has one note in shared/markers.yaml (agents/pages.md),
  and the earliest page keeps the plain name of the place.
- cloud ruling: pre-plan review, pages with more than seven icons (italy-in-1859, the-war-of-1859, nice-and-savoy,
  the-feint-and-the-pass, up-calabria) and one id used for two events inside a section go into the review now —
  agents/pages.md forbids both and scripts/rules-lint.mjs fails them later, when they cost more to fix.
- cloud ruling: 040 page list review, `meri`, `messina` and `faro` each kept on the one page whose text tells the
  place (milazzo, messina-and-the-king, bronte-and-the-strait) and dropped from the other page — the other page's
  `tells` does not name the place, so a marker there would mark what the text does not say; Messina is named in
  the Milazzo text without a marker.
- cloud ruling: 040 page list review, `palermo` becomes `palermo-dictatorship` and `turin` becomes `turin-cavour` —
  010 marks both first and keeps the plain ids.
- cloud ruling: 010 page list review, icons cut to seven or fewer by dropping places the text only names:
  `parma` and `modena` from italy-in-1859 and nice-and-savoy, `milan` from the-war-of-1859 (San Martino kept as
  the Piedmontese half of Solferino), `palermo` from nice-and-savoy where `gancia` already marks the revolt — a
  dropped marker loses nothing the text says, a guessed one would.
- cloud ruling: 010 page list review, ids inside the section split by event: `rome-1849` for the Roman Republic,
  `nice-1860` for the cession and `florence-plebiscite` for the Tuscan vote; `rome`, `nice` and `florence` stay
  on the page that first marks the place as a place — one id has one note in shared/markers.yaml.
- cloud ruling: page lists agreed, 24 pages in 6 sections (4, 4, 3, 4, 3, 6), each the brief's count — phase pages
  only for the Volturno (the brief), Calatafimi and Palermo (each with a ruling naming the strong source that places
  both sides); Solferino, Milazzo, Reggio, Castelfidardo and Gaeta keep cards only; the editor's review passed.
- cloud ruling: 050.2, the date of the landing near Melito, is `disputed` (19 August in Trevelyan, delli Franci and
  Bixio's Dizionario Biografico entry; 20 August in King) — Trevelyan shows King's date comes from a slip in Bixio's
  dispatch, but a scholarly source still differs, so the careful side keeps both and the text can say 19 August
  with the note that some accounts give the 20th.
- cloud ruling: 040 research, the Bronte claims that rest on Wikipedia alone (040.35 the date of the rising, 040.36 the
  sixteen killed, 040.38 the day of the executions) stay in the claims as `single` or `disputed` and say they are thin,
  and none is told as fact — leaving them out would hide the gap from the plan, and the rules tell Bronte with the
  authors who give it; the executions themselves are told as disputed (040.37: Abba six, Forbes thirty-two, Trevelyan
  "a few").
- cloud ruling: 060 research, dates on which a scholarly source differs are `disputed`, though most read as slips
  (the Cambridge Modern History has the Volturno on 12 October, Ancona on the 25th and the meeting on 25 October;
  King has Ancona on the 24th) — evidence.md makes a claim disputed when sources that count differ, and naming
  both dates is safer than ruling one a misprint unread.
- cloud ruling: 060 research, the place of the meeting of 26 October is `disputed` (060.37) — a strong source now
  carries the dispute: Trevelyan puts it at the Taverna della Catena between Caianello and Vairano, the Cambridge
  Modern History at Caianello, King at Teano. rules.md lets the text tell it, and "near Teano" stays true for all.
- cloud ruling: 060 research, delli Franci is not cited for Caiazzo, the Volturno, the Garigliano or Gaeta — the
  fetched file is his first volume only and ends in mid-September 1860; sources.md says it covers them.
- cloud ruling: 030 research, the `tells` of `into-palermo` says the street fighting held Lanza's troops to "the
  Royal Palace, the fort and the Fiera Vecchia"; the sources put Garibaldi's first halt at the Fiera Vecchia on
  27 May and Bourbon troops there only from 30 May, when Von Mechel took it under the truce (claims 030.28,
  030.34, 030.42, 030.43). The strongholds of 27-29 May were the Palace district, the Castellammare and the Mint.
  `pages.yaml` is left as agreed and the plan is to follow the claims — the page list was signed off by its own
  task, and the claims carry the correction where the planners read them.
- cloud ruling: 030 research, `the-garrison-sails-away` says "western Sicily is Garibaldi's"; Mundy and Bolton
  King put all Sicily but Messina, Syracuse and Milazzo (Augusta disputed) in his hands by 19-20 June (030.59).
  The text should say what the claim says — "western" alone understates the sources.
- cloud ruling: 020 research, the Italian article's losses at Calatafimi (its final count, Strafforello, Rüstow,
  Monnier) are kept in 020.31 but marked thin — no second source read gives them, and the text should lead with
  Trevelyan's and Abba's counts. The Fasti Militari's 250 for the squadre that fought (020.25) is named from a
  note of that article alone, which no quote can carry: the text should not use it as a figure of its own.
- cloud ruling: 020 research, the bribe rumour about Landi (020.33) is now `disputed`, not `agreed` — only
  Trevelyan rejects it; Landi's biographer reports it was taken up by some authors and denied by Garibaldi.
- cloud ruling: 030 research, the climb to Gibilrossa (030.18) is now `disputed`, not `agreed` — Trevelyan and
  Thayer put it in the evening of 26 May, the Italian article (after Paolucci) at about noon; all agree the
  descent on Palermo began at nightfall, so the text should lead with that and name the time of the climb as
  differing.
- cloud ruling: 040 research, the `tells` of `bronte-and-the-strait` says Bixio had "five men shot on 10 August";
  no source that counts carries five or 10 August (only Wikipedia lines with no footnote), so the claims drop
  both. 040.37 tells the count as disputed (Abba six, Forbes thirty-two, Trevelyan "a few") and 040.38 gives the
  trial on 9 August as thin. `pages.yaml` is left as agreed, and the plan and text are to follow the claims and
  not tell five — telling a figure no strong source gives would state as fact what the review could not source.
- cloud ruling: 040 research, Cosenz's landing at Patti on 18 July is now its own `single` claim (040.51) on
  Forbes alone, and 040.12 keeps only his arrival at Meri as agreed — Trevelyan does not say where he landed.
- cloud ruling: 050 research review, round 5 hit the round limit with one failure left on 050.21. The failure
  stands and is not withdrawn: no quote carries the date 1 September or the night at Castrovillari. Trevelyan
  does say both ("At three in the morning of September i. Garibaldi ... left Cosenza"; "on this night the
  head-quarters of Garibaldi" at Castrovillari), so no fact is wrong, only its quote. The researcher adds those
  lines to the Trevelyan quote of 050.21; until then the plan tells only what the quotes carry (left Cosenza for
  Castrovillari, on the road again on 2 September) — passing a claim whose date no quote gives would break the
  rule that a quote carries every date of its claim.
- cloud ruling: names, a person whose first name no source read gives is named by rank and surname (General
  Ghio, General Melendez, Colonel Dusmet and others) — a first name from memory that no source carries could be
  wrong, and a wrong name would go into every page and translation.
- cloud ruling: names, places take the name on maps today with the form of 1860 in brackets once per page
  (Quarto dei Mille (then Quarto), Calatafimi-Segesta, Vibo Valentia (then Monteleone), Formia (then Mola di
  Gaeta), Altofonte (then Parco), Piana degli Albanesi (then Piana dei Greci), Piazza Rivoluzione (then the
  Fiera Vecchia)) — the book's writing rule 10 asks for it; battles and treaties keep their names of history.
- cloud ruling: names, Franz Joseph and not the sources' "Francis Joseph" — the form English scholarship uses
  today, as the names task asks; Francis II of the Two Sicilies keeps his English form, the one in use.
- cloud ruling: names, names.yaml and not names.md — the task's instructions (decide_names.md) and its check ask
  for names.yaml; the agent file `.claude/agents/names.md` still says names.md and should be brought in line.
- cloud ruling: map design, Apulia and the Abruzzi are in no zone from September to November 1860 — no claim
  says who held them (the Abruzzi had risen against Francis II, 060.12), and evidence.md leaves an unknown out
  rather than draw it.
- cloud ruling: map design, the garibaldi-before-1859 page (1849) has no zones — no claim gives the borders of
  1849, and its routes and markers tell the page.
- cloud ruling: map design, a zone whose edge cuts through a state (Emilia's Romagna, Mantua and Peschiera, the
  Messina tip, the Calabrias, the Volturno line, Lazio, Gaeta) is a `reconstruction`; a zone bounded by whole
  states that a claim names, and the sea, is sourced — the sources name lands and give no lines.
- cloud ruling: map design, Garibaldi's land is a family of its own and not Piedmont's, though held in Victor
  Emmanuel's name (040.8) — the story turns on the difference until 8 November 1860.
- cloud ruling: map design, Nice and Savoy follow France's frontier of today — no claim gives the line of 1860
  above Nice, and the text says nothing of it.
- cloud ruling: map design, the brief's "Map" part is not written — design_map.md says to write the design file
  and no other; `.claude/agents/map-architect.md` still asks for it and should be brought in line.
- cloud ruling: 030 plan, the `tells` of `into-palermo` now holds Lanza's troops to the Palace district, the
  Castellammare and the Mint, and has Garibaldi halt at the Fiera Vecchia — write_plan.md asks the plan to put a
  page's `tells` right where the sources say otherwise, and 030.28, 030.34 and 030.43 say otherwise.
- cloud ruling: 030 plan, `the-garrison-sails-away` says the Bourbons kept only Messina, Syracuse and Milazzo, with
  Augusta in doubt, in place of "western Sicily is Garibaldi's" — 030.59 (Mundy, Bolton King).
- cloud ruling: 030 plan, `syracuse-fort` added to `the-garrison-sails-away`, and Augusta left unmarked — the map
  design makes both forts markers, but Augusta is disputed (Mundy evacuated, King held) and a marker would take a
  side; the text gives both.
- cloud ruling: 030 plan, the climb to Gibilrossa is no longer "on the evening of 26 May" in the `tells` — 030.18 is
  disputed; the page says "on 26 May" and the descent at nightfall, which every account gives.
- cloud ruling: 030 plan, a figure or hour that only the Italian Wikipedia article gives (after Paolucci or Pieri)
  never stands in a body; at most a note names it as another account — evidence.md counts Wikipedia only as a
  pointer to sources, and the source behind it was not read.
- cloud ruling: 030 plan, the Porta Termini, Quattro Venti and Gibilrossa markers and every route are
  `reconstruction` — the gate is gone and no source gives the points or the lines; the bend off the Corleone road
  is placed where no source puts it.
- cloud ruling: 040 plan, `bronte-and-the-strait` takes `when: 1860-08` and the date "August 1860", not 2 August —
  only Wikipedia gives 2 August (040.35), and a page's date should rest on a strong source; the month is true under
  every account.
- cloud ruling: 040 plan, 040.35, 040.36 and 040.38 (the day of the rising, the sixteen dead, the trial on 9 August)
  are left out of `rests_on` and listed under `left_out` — they rest on Wikipedia alone, and cloud.md drops a claim no
  strong source carries; the page's `tells` no longer says "five men shot on 10 August".
- cloud ruling: 040 plan, Lucy Riall's judgement on Bronte is not told — it is known only as Wikipedia reports it, her
  book was not read; the text gives Trevelyan's and the Dizionario Biografico's.
- cloud ruling: 040 plan, `tells` put right against the claims: Medici's men as 2,500 or 3,000 (040.2, disputed),
  not 2,500; the Messina convention lets the citadel fire if attacked (040.27), not "neither side fires"; the Bronte
  rising "shares out land, burns and kills" (040.34), not "against the landowners", which no quote says; at the
  Golfo degli Aranci Garibaldi finds part of the volunteers gone and sails back to Palermo (040.45).
- cloud ruling: 040 plan, papal-1860, austria-venetia-1859 and france-nice-savoy-1860 stand in the frames of
  `messina-and-the-king` (Turin to Messina) and, for papal-1860, `bronte-and-the-strait`, but map-design.yaml does
  not give them to 040 and the task refuses them; they go under `bare` with the reason, and the map-architect is
  to add 040 to them — editing the passed design, which every section builds on, from a section's task risks more
  than one page with bare land for a round.
- cloud ruling: 050 plan, the-crossing's departure marker is `giardini-naxos`, not `taormina` — every source puts
  the sailing on the beach of Giardini below the rock of Taormina (050.1); a marker on Taormina would mark a town
  the event did not happen in.
- cloud ruling: 050 plan, the-crossing's `tells` puts Cosenz's landing at Favazzina, between Scilla and Bagnara,
  not "on the coast above Villa San Giovanni" — Trevelyan, delli Franci and Forbes all place it there (050.11).
- cloud ruling: 050 plan, the surrender of Briganti and Melendez (23 August) is told on up-calabria alone, and
  the-crossing ends on 21 August with Briganti falling back — the page dates of the agreed list split there.
- cloud ruling: 050 plan, the Reggio card gives the strength of the force that crossed, not of the force that
  attacked Reggio — no source gives the second; the card names its authors for every figure and gives no Bourbon
  losses, which no source read gives.
- cloud ruling: 050 plan, the Sapri journey, Türr's men and Peard's ruse at Eboli (3-5 September) are left out
  of the text and only drawn as a reconstructed route — no claim carries them, and a route's stations may come
  from a passage while a text's facts must come from claims.
- cloud ruling: 050 plan, the naples page leaves papal-1860 bare, though its frame holds a strip of the Papal
  States — the map design gives that zone no section 050, so the plan may not name it; the report asks the map
  architect to add 050 to it.
- cloud ruling: 010 plan, `when` of garibaldi-before-1859 moved from 1849-02-09 to 1849-04-30 — no claim gives
  9 February; 30 April, the fight at the San Pancrazio, is sourced (010.6), and the page still opens the story.
- cloud ruling: 010 plan, the `tells` of garibaldi-before-1859 puts Anita's death "in the marshes between Ravenna
  and Comacchio" and in the flight beyond San Marino, not "near Ravenna" on the retreat to it — 010.10 is disputed
  and gives that wording as true for each account; 010.9 puts her death after San Marino.
- cloud ruling: 010 plan, the markers of capitals (turin, venice, florence, rome, naples, palermo) and of the
  votes and cession (florence-plebiscite, bologna, chambery) stay, each a `reconstruction` with its reason — the
  claims name the states and regions, not their seats; a marker on the chief city guesses nothing about an event.
  Florence, Bologna, Chambéry, Milan and Venice have no entry in names.yaml: they are left for the names agent,
  since an entry needs a claim that names the place and none of 010 names Florence, Bologna or Chambéry.
- cloud ruling: 010 plan, the allied route Magenta–Milan–Solferino is a `reconstruction` in France's colour —
  Bolton King gives the three places and not the roads, and Napoleon III led the allied army; the text names both
  armies. Garibaldi's routes of 1849 and 1859 are `sourced`, from Trevelyan's stations in order.
- cloud ruling: 010 plan, the Solferino card has two sides, France and Piedmont-Sardinia as one — Wylly and Thayer
  give the allied strength and loss as one figure; Bolton King's French loss is given with his name.
- cloud ruling: 010 plan check, the Solferino card keeps "Thayer: about 138,000" for the allied strength, though
  the scan reads 188,000 — Thayer's own parts sum to 138,697, his two armies make 270,000 with his 129,000
  Austrians, and he says the Allies had "a small advantage"; 188,000 fits none of these, so it is a misread scan,
  as claim 010.21 says.
- cloud ruling: 060 volturno-1860, three phase pages for 1 October (the fog, the hills, the counterstroke) and no
  phase page for 2 October — the one claim on Caserta (060.28) places the Bourbon column near the town and says it
  was caught between two fires, but no claim places the Garibaldian forces that made those fires, so a page would
  rest on guessed positions; the battle page tells 2 October and the card gives its prisoners.
- cloud ruling: 060 volturno-1860, the Piedmontese gunners at Santa Maria and Soldo's Bersaglieri are not drawn —
  King, the Italian article and the 1911 Britannica place the Bersaglieri on different days (060.31), so the
  dispute stays in the battle page's text and out of the drawing.
- cloud ruling: 020 calatafimi-1860, four phase pages (the two hills, the valley, the terraces, the summit) and not
  the six phases of the research — the approach and the lines drawn up (020.23, 020.24) are one picture of two
  facing hills, and the night retreat to Palermo (020.30) has no units placed on the field, so it is told in the
  last phase's page and not guessed into a drawing.
- cloud ruling: 020 calatafimi-1860, the Bourbon platoon of cavalry (020.21) and the squadre who only watched
  (020.25) are not drawn — no claim gives where either stood; the stream in the valley is not drawn either, since
  only Trevelyan's text and no claim carries it, ground.mjs found no water and OpenStreetMap did not answer.
- cloud ruling: 030 palermo-1860 keeps four phase pages (the descent, the bridge and the gate, the city rises, the
  truce) — every move cites a claim of Trevelyan, Mundy, Garibaldi or delli Franci, and no phase is more than a
  small part reconstruction; the four follow the phase claims of the research (030.22-030.25, 030.27, 030.35,
  030.38-030.43), so none is guessed.
- cloud ruling: 030 palermo-1860, the card names the battle "Taking of Palermo" — Trevelyan's own chapter title
  (ch. XVII), the strongest source, and the name histories give it; no source of the story calls it a battle or
  a siege.
- cloud ruling: 030 palermo-1860, the Garibaldini get no casualty figure on the card — no source read gives one
  (the research's not_found), and Mundy's two to three thousand killed and wounded (030.63) names no side, so it
  stays in the text and off the card.
- cloud ruling: 030 palermo-1860, Marra's strength stays "riflemen with two guns" and not delli Franci's
  battalion — the claim (030.27) says only the first, and delli Franci's line may mean Marra's march, not his post.
- cloud ruling: 030 palermo-1860, the Oreto line's width stays unknown — no source measures it, and the place of
  the cemetery above Guadagna, one of its two ends, would itself be a guess.
- cloud ruling: 060 texts, where text.yaml asks the body to give a disputed figure or day "with its authors", the
  body gives a wording true for each account ("by one count ... by another") and names no historian — agents/text.md,
  "Who says it", forbids a historian in the body and comes first; the sources list names the books.
- cloud ruling: 060 texts, an `@image` placeholder stands in a text only for a plan image with no "on" — an image
  placed "on" a marker or a card is shown there, and a second place for it in the text would show it twice.
- cloud ruling: 040 maps, Litta's route from Turin to Milazzo stays one straight line, though map.yaml marks it
  `sourced` and no source gives his way — the line adds no bend or stop of its own, and a guessed sea leg by Genoa
  would claim more than Trevelyan says; the mislabelled basis is reported, not failed.
- cloud ruling: 040 maps, Garibaldi's return from the Golfo degli Aranci runs to Palermo with no stop drawn —
  Trevelyan puts Caprera between and the Autobiography La Maddalena and Cagliari; the sources part, so neither is drawn.
- cloud ruling: 040 maps, the Papal States, Venetia and Nice and Savoy stay bare on messina-and-the-king, and the
  Papal States on bronte-and-the-strait — map-design.yaml does not give those zones to 040, and the map auditor
  does not draw outside the design; reported to the map-architect.
- cloud ruling: 020 maps, marsala keeps papal-1860 bare and lists austria-venetia-1859 and france-nice-savoy-1860
  under `bare` too, and map-design.yaml is left as it is — the three are true on 11 May 1860, but the design's
  `pages` row is binding (the section's plan stops being whole without it), and editing the passed design from
  a section's task risks every section, as the 040 ruling says. The report asks the map architect to add marsala
  to the 020 pages of the three zones.
- cloud ruling: 020 maps, the markers pianto-romano and pietralunga go back to the cartographer as review failures
  and are not moved by the auditor — they stand 1.4 and 0.7 km off the coordinates of the Battaglia di
  Calatafimi article, but the battle card of calatafimi-1860 builds its frame on the same two points and its phase
  pages show both markers; moving the markers alone would leave the units off the hills, and the card is drawing.
- cloud ruling: 030 palermo-1860, the descent opens wider than the three city phases — Gibilrossa and Bonanno's
  battalions near Monreale lie 6 km outside the city, and one frame for all four would shrink the street fighting
  below what a phone reads; the three pages in the city share one frame.
- cloud ruling: 030 palermo-1860, Missori, the men of Bergamo and the Genoese Carabineers are left out of the phase
  texts by name (the texts say "a company of the Thousand", "the carabineers of Genoa") — names.md gives Missori's
  first section as 050 and has no row for Bergamo or the Carabineers; the hover names on the map keep them. The
  names keeper can add the rows and put the names back.
- cloud ruling: 060 after-the-thousand, the 1862 route may not cross the Strait at the narrows — the only source
  file that names the crossing (Giuseppe_Garibaldi.wiki, Wikipedia alone) lands Garibaldi between Melito and Capo
  dell'Armi; the cartographer either draws that landing and cites the article, or draws no crossing point.
- cloud ruling: 060 near-teano, Victor Emmanuel's route may not bend at Pescara, Chieti, Sulmona and the other
  towns that no claim names — a reconstruction has no bends beyond what its plan supports, so the cartographer
  either draws it through the sourced places alone or gives the plan a source for those towns.
- cloud ruling: 060 near-teano, the Abruzzi and Apulia stay bare (map.yaml `bare:`) — the map design leaves them
  bare from September to November 1860, since no claim says who held them.
- cloud ruling: 030 texts, George Rodney Mundy's row in `names.yaml` (and its export in `names.md`) now says first
  named in 030 (030.46), not 020 (020.2) — 020.2 cites Mundy only as a source for a count and no 020 text names
  him, while 030.46 is the claim about the man himself; the names check of 030 failed on the old row.
- cloud ruling: 020 maps, the markers pianto-romano and pietralunga move to the Battaglia di Calatafimi article's
  points, [12.8364, 37.8972] and [12.8335, 37.8827], and pietralunga becomes `sourced` in map.yaml — I read
  both points in the fetched article myself; the auditor's review asked for map.yaml to change too, and the page
  check compares the pages with it. The battle card's frame in `.plans/calatafimi-1860.mjs` is not moved by the
  cartographer: it is the battle implementor's drawing, and it must move with the two markers.
- cloud ruling: 040 images, milazzo-1860-battle-print shows twice, on the page milazzo (`@image` in its text) and
  on the card milazzo-1860 — the plan's text.yaml puts that print on the card alone, and an image shows in one
  place of a story. The image finder touches no text and no card, and another image would fill both places just
  the same, so the image stays and the page's `@image milazzo-1860-battle-print` line is for the section's writer
  to take out. The card keeps the print and the offered bosco-portrait-d81bcc as its second image.
- cloud ruling: 060 after-the-thousand, no route for 1862: garibaldi-1862-aspromonte is taken out of map.yaml and
  the page, and the Aspromonte marker and the text carry the march. No strong source gives his road through
  Sicily or where he crossed. The one landing named, between Melito and Capo dell'Armi, comes from the Italian
  Wikipedia alone, and a route keeps to one surface, so any line would need a crossing point. text.yaml still
  says "Garibaldi's crossing to Calabria in 1862 is a reconstruction": the section's writer should drop that line.
- cloud ruling: 060 maps, the cartographer edits the plan's map.yaml (gaeta's zones, near-teano's why, the 1862
  route): the auditor's review asks for it, and the page check compares the pages with map.yaml.
  The cartographer also adds gaeta to the 060 pages of austria-venetia-1859 in `map-design.yaml`, the map
  architect's file: the plan check allows a zone only on the pages the design lists for it, the zone's years
  ("from July 1859, and still in 1862") cover the page, and no drawing changes.
- cloud ruling: 020 calatafimi, Bolton King dropped from the page's sources rather than a sentence added from him —
  no sentence rests on him, and his strengths (800 men and 1,500 squadre against 3,500) clash with the counts the
  body gives from Trevelyan and the others; the careful side keeps the body and drops the unused source.
- cloud ruling: 060 audit-maps round 2, Venetia on capua-and-caprera left to the cartographer as a failure, not
  fixed by the auditor — map.yaml is a plan file, which audit_maps.md keeps out of the auditor's fixes, and the
  cartographer made the same change on gaeta in round 1; the 1 km gap between the Gaeta marker and
  two-sicilies-gaeta-1860 is not raised again, since round 1 passed it and on a frame 12 degrees wide it cannot be
  seen.
- cloud ruling: 010 images, the marker florence-plebiscite takes Capisanti's painting of Ricasoli presenting
  Tuscany's plebiscite to the King (tuscany-plebiscite-1860-cf0c14) — it shows the Tuscan vote the marker stands
  for, while the Emilia ballots it replaces showed another region's vote; no print of the voting in Florence was
  found, and the caption gives only what the Commons page says.
- cloud ruling: 010 images, the second image offered for the card solferino-1859 is Angerer's photograph of 1859 of
  Franz Joseph with his brothers (franz-joseph-1859-783fa5), not Bossoli's painting — a picture made at the time,
  of the Austrian side and of another kind than the card's painting; Ruiz's portrait of 1859 was set aside as
  small and watermarked.
- cloud ruling: 040 images, Coronelli's plan of Messina (messina-citadel-view-266b94) is accepted for the marker
  messina-citadel, since the Nuova Cittadella is labelled on it; "copper" and "Venice, 1690" came out of its
  caption — its Commons entry gives no date, place or technique.
- cloud ruling: 020 audit-maps round 2, passed with the hills' markers moved on calatafimi; the phase pages 041-044
  still put Pietralunga at [12.84, 37.88] and Pianto Romano at [12.85, 37.89] from .plans/calatafimi-1860.mjs, and
  the card's frame rests on those points — left to the battle implementor and auditor, not failed here, because
  the phase pages are the battle's drawing and a fix by the cartographer would move units it does not own.
- cloud ruling: 060 write-texts, the section writer fixes the review's failure on the phase page volturno-the-hills
  (Maddaloni's counts paired: 5,653 against 3,000 and 5,000 against 8,000), though the battle implementor writes
  phase pages — the review hands the failure to write-texts, the fix only sets the two sourced counts of 060.25
  side by side, and leaving it would hold the section's review open.
- cloud ruling: 010 check-images round 2, the finder's reply on florence-plebiscite is accepted — Capisanti's
  painting is set in Turin, not Florence, but it shows Tuscany's own plebiscite, which the marker's note names,
  and the plan asks for "the vote of March 1860 in Tuscany or Emilia"; its caption says no more than its Commons
  page, and no print of the voting in Florence is on Commons, so a failure would ask for an image that is not there.
- cloud ruling: 050 write-texts, the page file of up-calabria keeps its sources without King's History of Italy and
  the 1911 Britannica, though its text gives their counts of 9,000 and 11,000 (050.14, 050.19) — the file is
  written by pages050.mjs, which the cartographer owns, no review asked the writer to change it, and the plan's
  disputes ask for both counts, so the text keeps them and the gap goes to the section lead.
- cloud ruling: 050 write-texts, the sentence of naples on Liborio Romano at the station is reworded, though it
  shares mostly a name and a title with its passage — close_wording flagged it at 60%, and the careful side is
  the book's own words; the fact is unchanged.
- cloud ruling: 050 write-texts, the review's failure on the-crossing is fixed by cutting "too far away to direct
  the fighting" from the sentence on Vial — claim 050.30 carries only his command and his headquarters, and the
  careful side drops a cause no claim gives.
- cloud ruling: names-check flags "citadel of Messina" (row says 040, first named in the 060 gaeta text) left to the names agent and the 060 writer, not changed by cartographer-060 — the row and the text are not map files, and section 040 marks the citadel too, so a blind edit of the row could break 040.
- cloud ruling: austria-venetia-1859 added to capua-and-caprera in 060 map.yaml and in the map design (cartographer-060, on the map audit's round-2 failure) — Austria holds Venetia from July 1859 and still in 1862 (010.25), so the land is not bare in November 1860, and gaeta, the next page, already colours it.
- cloud ruling: 020 write-texts, the review's failure on salemi is fixed by cutting "Not all of the Thousand are
  glad of it" — Abba writes only "non tutti ne sono contenti" and gives no reason, and no claim of 020 carries
  one, so the careful side drops the clause rather than supply a cause; the cry "Italy and Victor Emmanuel" stays.
- cloud ruling: 020 write-texts, calatafimi cut to under 300 words rather than kept long with a reason — the
  riflemen, the two cannon and the stones and gun at the summit go from the summary page, since the four phase
  pages tell each of them; every claim of the page is still told, here or on a phase page.
- cloud ruling: 020 build-battle calatafimi-1860, Landi's companies in Calatafimi left off the first two phases —
  the auditor's phone captures asked for a bbox held to the two hills, the units check refuses a unit outside the
  bbox, and the plan moves none of those companies there; the Calatafimi and Landi markers carry the town, so no
  unit is drawn at a place the plan does not give it.
- cloud ruling: 020 build-battle calatafimi-1860, landi-reserve drawn at the bbox's north-east edge on the last two
  phases rather than in the town — the task asks for every unit of the plan on a phase page; the block stands on the
  line from the Pianto Romano to Calatafimi, and its name says the town is some 2 km beyond the edge of the map.
- cloud ruling: 030 review-texts round 2, no new failure for the-garrison-sails-away at 308 words — it is under
  the hard limit of 350, and a round after the first adds a failure only for a fault the story turns on; the
  writer's report owes the reason it runs past 300.
- cloud ruling: 060 audit-maps round 3, maps passed with no new failure — round 2's one fault (Venetia bare on
  capua-and-caprera) is fixed, plan-check and zone-gaps are clean, and a round after the first adds a failure only
  for a fault the story turns on. Teano's marker (meeting of 26 October) stands in two-sicilies-north-1860, a zone
  of mid-October; no claim says who held Teano that day, so it is left unresolved, not failed. gaeta-siege stands
  about 1 km east of the Gaeta zone, within the few kilometres a country map allows.
- cloud ruling: 030 palermo-the-descent, the column's strength and Follo's force at the bridges are told without
  authors' names — text.md bars a historian in the body and the figures of each author in a note, and rules-lint
  failed on them; the body now gives "about 750 of the Thousand and rather more than 3,000 squadre by one account,
  about 3,000 in all by another" and "from a single company to a battalion", true for every account. The plan's
  text.yaml, which asks for notes naming the authors (030.19, 030.24), is left as it stands.
- cloud ruling: 030 palermo-the-bridge-and-the-gate, the garrison is told as "16,000 to 24,000 Bourbon soldiers",
  the plan's range for 030.20, and not with the auditor's wording naming Trevelyan and delli Franci — text.md bars
  a historian in the body and the names check fails on Trevelyan as a name of the story. The same goes for the
  auditor's author names on palermo-the-descent, which rules-lint fails.
- cloud ruling: 030 palermo-1860, the three city pages each get a close frame instead of one shared city frame,
  the fleet sits about 500 m further west in the roads, still on the map's water, and the Palace troops and
  Cataldo's leave the bridge-and-gate page, which the plan does not give them — the audit failed the three pages
  because their units ran together on a phone, and a still camera counts for less than units that can be read.
- cloud ruling: place-images, the 060 page generator now looks up each marker image's placeholder in
  `.plan/images/060.yaml` and writes the image id that took its place, rather than the bare placeholder of
  `text.yaml` — images-place had put the ids into the six markers files, and a rerun of the generator would
  have put the placeholders back; the fix lives in the generator, as the task asks, and its output is byte for
  byte the files on disk.
- cloud ruling: edit-story, the names check's "Bolton King; King" first named in 020 quarto-to-talamone is left
  as it stands — the match is the word "King" in "King of the Two Sicilies", not the historian, whom no body
  names; the alias "King" in his names row is what the check trips on, and that row is the plan's to change.
- cloud ruling: edit-story, the names check's "Captain Cava; Cava" first named in 050 up-calabria is left as it
  stands — the match is "La Cava", the form names.yaml itself gives Cava de' Tirreni, not the Bourbon officer,
  whom no body names; the alias "Cava" in his row is the plan's to change.
- cloud ruling: edit-story, "the citadel of Messina" now stands in full in 040 messina-and-the-king, where the
  story first names it — the row says 040, and the full form is a wording that changes no fact.
- cloud ruling: edit-story round 2, the page milazzo's `@image milazzo-1860-battle-print-2892af` line is taken
  out by the editor, not sent back to the writer — the print also shows on the card milazzo-1860, the plan puts
  it on the card alone, and taking out an image line changes no fact. The round-1 rulings on "Bolton King; King"
  and "Captain Cava; Cava" still stand: both are false hits of an alias, and the rows are the plan's to change.

## Rulings of 3 Dec 2026, on the story audit's plan faults

- **No blank land between coloured pages.** papal-1860, austria-venetia-1859 and france-nice-savoy-1860 go on every
  page whose frame shows their land and whose cartographer left them bare for want of the design: marsala,
  messina-and-the-king, bronte-and-the-strait and naples. map-design.yaml gives them those pages.
- **Apulia and the Abruzzi** are garibaldi-south-1860's from September to November 1860. They rose against the king
  (060.12 for the Abruzzi), so they are no longer his, and bare land reads as no state. Their edge is the old frontier
  of the kingdom, an estimate. The map keeper redraws the zone; the bare lines of naples and near-teano go then.
- **Austria's dark-mode colour** is `#ffc107` (it was `#f2c94c`), so that it no longer looks like Piedmont's where the two
  meet on italy-in-1859.
- **Who says it:** agents/text.md holds; rules.md already says so.

## Ruling of 3 Dec 2026, on the reader's failure on 030 palermo-the-city-rises

The reader (read-story, round 2) failed 023-palermo-the-city-rises for "@image palermo-barricades-1860-e0e7e2". The
text at the fingerprint it reviewed (b4ae1416…) already reads "@image palermo-barricades-1860", the placeholder that
shared/images.yaml maps to palermo-barricades-1860-7aca0c; the writer's reply says so, and the file is unchanged since.
The failure is wrong (most likely read from a stale build). With the user's approval, the failure was removed from the
round file, as Winslow's rule for a declined failure says.

- session build-20261203T094559-ee8b6124: ended, 3 Dec 2026. All 55 tasks completed; the reader (round 4), the story
  auditor (round 4) and the editor (round 10) passed with no failure; harita check and plan_check ok.
