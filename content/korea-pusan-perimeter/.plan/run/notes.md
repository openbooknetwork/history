- outline, 2026-12-31: with the user present and no --rulings line, the launcher still started the overseer's agent
  twice for a ruling only the user can give: 2.02 usd for proposals, no ruling.
- pre-plan, 2026-12-31: no check of `outline` or `pre-plan` holds the opening days of the phases against the pages after
  them, so a brief whose page order cannot be built was agreed. A check of `write-brief` is missing: it needs the
  opening day of each phase in `brief.yaml`.
- pre-plan, 2026-12-31: `plan_check` ends with a fault for each battle plan, which only `plan` writes, and
  `write_page_list.md` asks for every fault to be fixed: three coordinators named it.
- pre-plan, 2026-12-31: the counts of `agree-page-lists` leave the phase pages out and the brief's hold them.
- pre-plan, 2026-12-31: no instruction says that a marker id stands in one section only: section 040 ran twice.
- 2026-12-31: the five notes above are answered on the branch `phase-days-in-the-brief`, from `main`, not merged.
- outline, pre-plan, cloud, 2026-12-31: a brief that gained only its opening days asked the brief's agreement, four
  coordinators and the page lists' agreement again, 3.05 usd, and no list changed. The ask does not name what changed.
- cloud, 2026-12-31: the warm-up build that `/build-story` asks for before the first launcher fails on a story with no
  pages yet: "Cannot convert undefined or null to object".
- cloud, 2026-12-31: `harita build --story black-death`, run once to compare, stood at zone 969 of 1744 for over ten
  minutes with one core at full load, and was stopped.
- plan, 2026-12-31: a plan's reviewer that finds the map design at fault can only fail the section's coordinator, who may
  not change it nor write an ask: three failures were declined and the overseer changed the design. `check-plan` should
  send such a failure to the map architect.
- plan, 2026-12-31: `names`, `design-map` and some researchers were started while the claims were still in review, and
  ran again, `names` six times.
- plan, 2026-12-31: Appleman's chapters from koreanwaronline.com lose the space at each line break, so quotes typed with it
  fail the check. Reviewers' own quotes failed it too, and each cost a researcher's run.
- plan, 2026-12-31: `plan_check` asks for a description in `references.urls` that no task writes; nine agents reported it.
- plan, 2026-12-31: a fact checker left a Korean word in a plan's `opens`, and the names check looks at capitals alone.
- build: the overseer's background command stops after two hours, which cuts the launcher off in the middle of `build`; the launcher was started again on the same session.
- build: the cloud container's git identity is "Claude", so the first five commits of this run carry it as their author, against AGENTS.md; later saves take the author of the story's earlier commits. A squash merge has to leave out the co-author line GitHub proposes for those five.
- build: a fault of the plan that the story auditor finds is seen only after every other pass, and takes a run of `plan` and of `build` again. The losses of both sides could be held against the sources when a battle's card is planned.
- plan: a fault of a zone that a fact checker of `plan` finds, here Dundeok on the southern side of the line BATTLE_HELD, reaches the map keeper only through the overseer's `--note`: no task of `plan` can ask it.
- plan: a correction of a finished card (`battle.yaml`) does not reach the plan it came from (`battles.yaml`, `map.yaml`), and no check compares the two: met at Battle Mountain and at Palgong mountain.

## For new rules

Faults of the story found only at the end: 1 to 3 by the story auditor, 4 and 5 by the reader. The user makes the rules: each `idea` is a proposal alone.

1. **Losses of one part of a side told as the side's losses.** The card and the last phase page of the first Nakdong
   bulge battle gave the Marines' losses alone (66 dead, 278 wounded, 1 missing). The American 24th Division fought there
   from the first night, and Robertson, a source of the story, lists its 71 killed, 585 wounded and 563 missing in an
   endnote. No claim held them, and every later check holds the card against the claims, so none could see the gap.
   Only the story auditor, who read the source itself, did.
   - Cost: a run of `pre-plan`, `plan` and `build` again, after a build that had passed.
   - Idea: for each unit or service named on a side of a card, the battle's coordinator gives its losses, or writes that no
     source read gives them. The research reviewer searches the sources' notes, too, for the losses of each side.
2. **One marker for a place that changes hands between two pages.** `pohang-mid-september` stood on `yeongcheon`
   (3 September, southern) and on `the-line-still-stands` (15 September, northern). One marker has one colour, so the
   generator gave it none, and the map showed it in the red of the battle cards. The plan knew it: its two entries say
   "southern" and "northern".
   - Idea: a place held by different sides on two pages has one marker id for each holder. `plan_check` could refuse an id
     whose pages lie in zones of different families at the marker's point, and a town's marker with no colour.
3. **The largest victory of one side with no commander of that side.** The card of Yeongcheon names the American Walker and
   no Korean commander of either army. The one source that names them is a newspaper that cites nothing. Left open.
   - Idea: where a side has no commander, the coordinator asks the research for a name before the card is agreed, and the
     card's plan says what was searched.
4. **A page that steps back in time with no word of it.** The pages follow the parts of the front, so `task-force-kean`,
   `bowling-alley` and `the-road-to-miryang` open days or weeks before the page in front of them ends. The reader found it,
   at the end, and the editor asked for the same.
   - Idea: where a page's `when` is before the end of the page in front of it, its `account` asks for an opening clause
     that sets the moment. A script can list such pages.
5. **A page that tells what lies after it.** `walls-of-gasan` gave away that Daegu was not reached, the note on Bohyeon
   mountain told the next page's event, and `task-force-kean` told a finding five weeks ahead. All three came from the
   plan, so the writers were right to follow it.
   - Idea: the plan's reviewer holds each `account` and each marker's `note` against the page's own last day.

## The last of the run

- build, 2027-01-01: the plan gained the losses of the American 24th Division, and no task asked the writers for the sentence and the note it calls for: the story auditor wrote them in itself.
- build, 2027-01-01: one fault of a shared zone, a village a kilometre on the wrong side of a guessed line, asked for the zones, their audit, the reader and the story audit again. It had been reported by a cartographer and a map auditor in the first run, and no task took it up.
