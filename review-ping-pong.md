# The review ping-pong: what the two builds show

A briefing for the council. Written 4 December 2026 from the round files of two finished builds.
It states the problem and the evidence. It proposes nothing.

## 1. The problem in one paragraph

Five reviewers check the text of each section. Any of them may fix a small fault itself. Each fix changes the
text, and a changed text must be reviewed again by the others. Their re-reads sometimes fix something too, which
wakes the others again. In the two builds, a section's text was read 323 times by its reviewers. Only 65 of those
were first reads. Of the 258 re-reads, 190 found nothing at all.

## 2. Words used here

| Word | Meaning |
|---|---|
| Section | One chapter of a story: 10 to 20 pages. Genpei has 7, Expedition has 6. |
| Producer | The task whose work is reviewed. Here: `write-texts`, the texts of one section. |
| Reviewer | A task that reads a producer's work and writes a verdict. |
| Round file | The file a reviewer writes for one producer in one round: failures, fixes, the version it read. |
| Read | One reviewer reading one section's text once. This is the unit counted below. |
| Version | One state of a section's text. Winslow names it by a fingerprint (a hash). |
| Failure | A fault the reviewer sends back to the writer. |
| Fix | A fault the reviewer repaired itself, on the spot. |
| Wake | A changed version makes a reviewer's earlier pass void, so it must read again. |

## 3. The system, briefly

The five reviewers of a section's text, in pipeline order:

| # | Reviewer | Scope | Checks |
|---|---|---|---|
| 1 | fact checker | one section | every claim against the sources |
| 2 | section reviewer | one section | wording, clarity, text against the map; does not open sources |
| 3 | editor | whole story | order, repeats, what one section hands to the next |
| 4 | reader | whole story | reads the built story on a phone, as someone new to the history |
| 5 | story auditor | whole story | the finished story against the research digest, by spot checks |

Two rules create the loop:

1. **Fix on the spot.** A reviewer that finds a small fault fixes it itself. Sending it back to the writer costs a
   whole writer session, so this was chosen to save money.
2. **A changed work is reviewed again.** A pass is tied to one version of the whole section. Any change, even one
   word, makes a new version. Every reviewer whose types meet the change is woken.

The unit mismatch: a pass covers a whole section; a change is one sentence.

## 4. The two builds

| | Genpei War | Expedition of the Thousand |
|---|---|---|
| Kind of run | first build | rebuild of a story built once before |
| Sections | 7 | 6 |
| Build workflow started | 2 Dec, 12:21 | 30 Nov, 16:30 (first build) |
| Round files on disk, all reviewers | 457 | 387 |
| Spend of the build workflow | 245.88 USD | 132.53 USD (the rebuild) |

Everything below counts only the five text reviewers. A "read" is one round file of one reviewer for one section's
text. One kind of file is left out: a file that names the same version as the reviewer's file before it and
records no failure and no fix.

## 5. How often each section's text was read

**Genpei War: 204 reads, 35 first and 169 later.**

| Section | Fact checker | Section reviewer | Editor | Reader | Auditor | All | Failed | Fixed | Nothing |
|---|---|---|---|---|---|---|---|---|---|
| 010 The Rise of the Taira | 6 | 5 | 3 | 1 | 3 | 18 | 2 | 3 | 13 |
| 020 The Call to Arms | 12 | 13 | 9 | 2 | 4 | 40 | 2 | 11 | 27 |
| 030 Yoshinaka | 10 | 8 | 5 | 1 | 3 | 27 | 3 | 8 | 16 |
| 040 Cousins at War | 12 | 9 | 5 | 2 | 3 | 31 | 2 | 10 | 19 |
| 050 Ichi-no-Tani | 9 | 7 | 4 | 1 | 3 | 24 | 2 | 6 | 16 |
| 060 Yashima and Dan-no-ura | 11 | 10 | 8 | 2 | 4 | 35 | 0 | 10 | 25 |
| 070 The Shogunate | 8 | 8 | 8 | 1 | 4 | 29 | 2 | 5 | 22 |

**Expedition of the Thousand: 119 reads, 30 first and 89 later.**

| Section | Fact checker | Section reviewer | Editor | Reader | Auditor | All | Failed | Fixed | Nothing |
|---|---|---|---|---|---|---|---|---|---|
| 010 Italy Divided | 1 | 2 | 3 | 2 | 2 | 10 | 0 | 4 | 6 |
| 020 The Thousand | 8 | 5 | 4 | 3 | 2 | 22 | 6 | 2 | 14 |
| 030 Palermo | 13 | 11 | 6 | 1 | 3 | 34 | 3 | 9 | 22 |
| 040 Sicily Won | 2 | 3 | 3 | 1 | 1 | 10 | 2 | 4 | 4 |
| 050 Across the Strait | 4 | 4 | 3 | 1 | 2 | 14 | 2 | 4 | 8 |
| 060 The Volturno | 9 | 7 | 6 | 3 | 4 | 29 | 2 | 10 | 17 |

"Failed", "Fixed" and "Nothing" are what each read ended with. Genpei 060 had no failure in any read, and its
text was still read 35 times.

## 6. What each later read was a read of, and what it found

258 later reads in the two builds. The cause is given only where the round files record it: a reviewer that
fixes the text can write the version its fix produced (`after`). Where the version a reviewer read is such a
recorded `after`, the cause is known. Everywhere else it says "not recorded". Nothing here is guessed.

Only 40 of the 104 rounds that fixed a text recorded `after`. The rest were written before the build recorded it.

| The version that was read | Later reads | Raised failures | Fixed something | Found nothing |
|---|---|---|---|---|
| Made by another reviewer's recorded fix | 76 | 0 | 11 | 65 |
| Made by the reviewer's own recorded fix | 13 | 0 | 2 | 11 |
| The same version as the reviewer's last read | 9 | 2 | 7 | 0 |
| Not recorded | 160 | 11 | 35 | 114 |
| **All** | **258** | **13** | **55** | **190** |

What the recorded part shows:

- **76 re-reads were of a version made by another reviewer's fix.** None raised a failure. 65 found nothing.
  11 fixed something again, and each of those made a new version for the others to read.
- **13 re-reads were of a version the reviewer itself had made.** The files do not say whether the reviewer read
  the text again or only wrote a new file for the new version.

The "not recorded" row holds the writer's rewrites, hand edits and the fixes that recorded no `after`. The files
cannot split it.

Whose recorded fix was read by whom (the 76):

| Fix made by | Fact checker | Section reviewer | Editor | Reader | Auditor | Read by, in all |
|---|---|---|---|---|---|---|
| Fact checker | - | 7 | 5 | 1 | 4 | 17 |
| Section reviewer | 8 | - | 12 | 4 | 8 | 32 |
| Editor | 1 | 5 | - | 0 | 1 | 7 |
| Reader | 2 | 4 | 1 | - | 1 | 8 |
| Story auditor | 5 | 4 | 3 | 0 | - | 12 |

## 7. One section, read 40 times: Genpei 020, "The Call to Arms"

Every read of this section's text, in order of time. `v1`…`v16` are the 16 versions of the text. "Read after"
names the change that made the version, where a round file records it. In this section that is so from row 25 on.

| # | When | Who, round | Read | Read after | Result |
|---|---|---|---|---|---|
| 1 | 2 Dec 16:19 | fact checker 1 | v1 | first read | fixed 4 |
| 2 | 16:22 | fact checker 2 | v2 | not recorded | nothing |
| 3 | 16:29 | section reviewer 1 | v2 | first read | **failed 1**: "He now leads many thousands" |
| 4 | 16:33 | fact checker 3 | v3 | not recorded | nothing |
| 5 | 16:39 | section reviewer 2 | v3 | not recorded | **failed 1**: the same sentence, still open |
| 6 | 16:49 | fact checker 4 | v4 | not recorded | nothing |
| 7 | 16:50 | section reviewer 3 | v4 | not recorded | nothing |
| 8 | 17:33 | editor 1 | v4 | first read | fixed 1: says who Kiyomori is |
| 9 | 17:33 | fact checker 5 | v5 | not recorded | nothing |
| 10 | 17:36 | section reviewer 4 | v5 | not recorded | nothing |
| 11 | 17:47 | editor 2 | v5 | not recorded | fixed 4: a title put in italics, and others |
| 12 | 17:51 | fact checker 6 | v6 | not recorded | nothing |
| 13 | 17:53 | section reviewer 5 | v6 | not recorded | nothing |
| 14 | 18:04 | editor 3 | v6 | not recorded | nothing |
| 15 | 22:08 | story auditor 1 | v6 | first read | fixed 2: "June" for the 6th month |
| 16 | 22:10 | fact checker 7 | v7 | not recorded | nothing |
| 17 | 22:33 | section reviewer 6 | v7 | not recorded | nothing |
| 18 | 3 Dec 00:00 | editor 4 | v7 | not recorded | nothing |
| 19 | 01:00 | fact checker 8 | v8 | not recorded | nothing |
| 20 | 01:03 | section reviewer 7 | v8 | not recorded | fixed 1: reworded one sentence |
| 21 | 01:10 | fact checker 9 | v10 | not recorded | nothing |
| 22 | 01:13 | section reviewer 8 | v10 | not recorded | nothing |
| 23 | 01:34 | editor 5 | v10 | not recorded | nothing |
| 24 | 01:53 | story auditor 2 | v10 | not recorded | fixed 3: a card named authors |
| 25 | 01:58 | fact checker 10 | v11 | story auditor's fix | fixed 2: corrected the auditor's new figures |
| 26 | 02:01 | section reviewer 9 | v12 | fact checker's fix | nothing |
| 27 | 02:08 | editor 6 | v12 | fact checker's fix | nothing |
| 28 | 07:25 | story auditor 3 | v12 | fact checker's fix | nothing |
| 29 | 15:50 | editor 7 | v12 | same version as its last read | fixed 1: "was raised" to "has grown up" |
| 30 | 15:54 | section reviewer 10 | v13 | editor's fix | nothing |
| 31 | 16:18 | editor 8 | v13 | own fix | nothing |
| 32 | 16:37 | reader 1 | v13 | first read | fixed 1: cut a sentence that told the next page |
| 33 | 16:40 | section reviewer 11 | v14 | reader's fix | fixed 1: rewrote the ending the cut left |
| 34 | 16:49 | fact checker 11 | v15 | section reviewer's fix | nothing |
| 35 | 16:57 | section reviewer 12 | v15 | own fix | fixed 1: "He" to "Kiyomori" |
| 36 | 16:59 | fact checker 12 | v16 | section reviewer's fix | nothing |
| 37 | 17:04 | section reviewer 13 | v16 | own fix | nothing |
| 38 | 17:16 | editor 9 | v16 | section reviewer's fix | nothing |
| 39 | 17:32 | reader 2 | v16 | section reviewer's fix | nothing |
| 40 | 18:13 | story auditor 4 | v16 | section reviewer's fix | nothing |

Two chains in the recorded part:

- **Rows 24 to 28.** The auditor removes authors' names from a card and writes new figures (v11). The fact
  checker reads v11 and corrects the figures (v12). The section reviewer, the editor and the auditor then each
  read v12 and find nothing.
- **Rows 32 to 40.** The reader cuts one sentence (v14). The section reviewer reads v14 and rewrites the ending
  the cut left behind (v15), then changes one pronoun (v16). The fact checker reads v15 and v16. The section
  reviewer, the editor, the reader and the auditor each read v16. Eight reads followed the cut sentence; six of
  them found nothing.

The fact checker read this section 12 times. It found something in 2 of them (rows 1 and 25).

## 8. What the later fixes were about

A separate study read the 96 text fixes made in later rounds, one by one, with each agent's transcript. It is a
reading, not a count from files: 60 cases were sorted by script and 36 by an agent reading the text.

| The fix answered | Fixes | Detail |
|---|---|---|
| Someone else's change | 51 | the writer's rewrite 19, another reviewer 24, a hand edit 6, unknown 2 |
| Text nobody had touched | 30 | 3 true missed facts, 4 re-judged or unread, 23 wording or form |
| A rule file that contradicted another | 11 | "no author and no book named" |
| A redo of the reviewer's own fix | 4 | e.g. "petition the King", rewritten in rounds 3, 4 and 5 |

By that study, 51 of 96 later fixes answered a change someone else had just made, and 3 were missed facts.

## 9. What it costs

| Fact | Number |
|---|---|
| Text-review roles' share of Genpei's build spend | 59% |
| Fact checker, Genpei build | 66.27 USD |
| Section reviewer, Genpei build | 38.81 USD |
| Editor, reader, story auditor, Genpei build | 14.31, 8.21, 18.00 USD |
| A fact checker's first read of a section | about 2.26 USD |
| A fact checker's later, narrow read | 0.55 to 0.62 USD |
| The cheapest possible round (start the agent, read its rules) | 0.23 to 0.36 USD |
| Rounds woken only by reviewers' fixes, priced | Genpei 48 rounds, 36.56 USD; Expedition 13 rounds, 13.55 USD |

A later read is cheap, but there are many, and each has the fixed start-up cost.

## 10. What has been tried

| Attempt | Result |
|---|---|
| Send every fix back to the writer | Rejected by the owner: a writer session per fix costs more. |
| A classifier of "harmless" changes that wake nobody | Rejected by the owner as dangerous. |
| The tool, not the agent, names the type of a change | Live. Saves 1 to 2%. "Fact" wakes everyone. |
| Finer types (name, number, claim…) | Rejected by review and by a replay: it woke more rounds, not fewer. |
| A woken reviewer reads only the changed pages | Built and reviewed, not merged. Applied to 6 recorded rounds. |
| Name rules checked by a script before review | Built and reviewed, not merged. About 15 of 315 fixes. |

Each of these trims the edge. None changes the two rules of section 3.

## 11. Structural proposals from the council's first round, not yet designed or tested

| Adviser | Proposal |
|---|---|
| Architect | Reviewers work one after another. Each gives one full read. A later change is a patch, and one |
| | patch checker checks each patch once. |
| Pragmatist | Two waves. All reviewers read the same frozen draft and write patches. Then each sees only the |
| | changed sentences once: keep or undo. |
| Philosopher | Scripts first. Then each wording reviewer once. Then the wording is frozen. Then the fact |
| | checker, last, keeping a ledger per sentence. |

## 12. Constraints the owner has set

- Token cost matters.
- Quality may not drop: facts true to the sources, and a story that reads well.
- No guesses about "harmless" changes that let a fault through unseen.
- A rule change during a build restarts the build's reviews; it is not patched in on the run.

## 13. Where the numbers come from, and their limits

- **Sections 5 to 7** are counted from the round files in `.winslow/local/reviews/build-genpei-war-ff5b6496/` and
  `build-expedition-of-the-thousand-3ef5e78b/`, by the scripts `pp.py` to `pp4.py` in the data folder (see below).
- **Causes (sections 6 and 7) are given only where a round file records `after`.** No cause is inferred.
- The 76 of section 6 agrees with an earlier count by another tool: 76 rounds woken only by reviewers' fixes,
  with 0 failures.
- **Section 8** is from the council's study (`council/exp/summary.md` in the data folder): 36 of its 96 cases
  were sorted by reading, not by script.
- **Section 9** is from `council/facts.md` in the data folder. Dollar figures hold only for rounds that had a
  session to themselves.
- For Expedition, the round files on disk cover its review history across the first build and the rebuild. The
  spend figure in section 4 is the rebuild alone.
- Four older round files in `.winslow/local/reviews-archive/` are not counted.
- Times are this machine's local clock, which ran about five and a half hours slow.

**The data folder** is `/Users/can/code/openbooknetwork/review-ping-pong-data/` (outside the repo, 184 MB):

| Path in it | What |
|---|---|
| `pingpong/pp.py` to `pp4.py` | the scripts that count sections 5 to 7 from the round files |
| `council/facts.md` | the verified facts and the spend table |
| `council/exp/summary.md`, `exp/piles.json` | the study of the 96 later fixes |
| `council/forensics/seven.json` | the seven "missed" faults, case by case |
| `council/free/free.json` | how deep later rounds read, and which found something |
| `council/brief.md`, `round1.md`, `round4.md` | the first council's brief and answers |
| `types/fixes.json` | all 315 recorded fixes, by kind |
| `rules/rules.json` | the 53 rules of four stories |
