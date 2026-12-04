# Council result: the review ping-pong

Meeting 2 of at most 3. Evidence: review-ping-pong.md.
Texts: /Users/can/code/openbooknetwork/review-ping-pong-data/meeting-1/ and meeting-2/

Short names: `H/` is this repository. `T/` is `H/workflows/build/tasks/`. `W/` is
`/Users/can/code/winslow/src/winslow/review/`. `D/` is `/Users/can/code/openbooknetwork/review-ping-pong-data/`.
`N` is `D/meeting-2-numbers/numbers.md`, with its section. `P` is `D/council/exp/piles.json`, with its case.
"The brief" is `review-ping-pong.md`. "The clone" is `/Users/can/code/openbooknetwork/history-computed-types`.

This file is a plan. No third meeting is called. It stands in place of the result of meeting 1.

## 1. The decision

- Every agent that changes a producer's files checks its own change before it hands in. A script refuses the
  round where the check can be done by a script. This is built first.
- Three compartments in order: section, story, revise. A change of a later one wakes no earlier one.
- The revise compartment is the answer to the red team: it reads every sentence the story compartment changed.

The first two lines are the owner's decision of 4 December 2026 (`D/meeting-2/owner-decision.md`). The plan
does not weigh them. It makes them work.

### The compartments

| Compartment | Who sits in it | May change the text | Reads again |
|---|---|---|---|
| 1, section | fact checker, section reviewer | yes, as today | each other's fixes, as today |
| 2, story | editor, reader, story auditor | yes, as today | fixes of 1 and 2, as today |
| 3, revise | fact seat, wording seat | yes, as their roles do | the sentences 2 changed, and each other |

- The fact seat is a new task done by the fact checker's role. The wording seat is a new task done by the
  section reviewer's role. Each is one task for the whole story. Each waits until the story auditor has passed.
- No task of compartment 1 is asked by a fix of compartment 2 or 3. No task of 2 is asked by a fix of 3.

### What still crosses the wall, on purpose

- A failure. It goes to the writer. The writer's rewrite has no round file, so it asks every reviewer of every
  compartment (`W/state.py:98-105`). A hand edit does the same.
- A refused change. It asks every reviewer on both sides (`W/state.py:60-61`). That is the safe side.
- A fix of an earlier compartment. It asks the later ones, as today.

### The question of meeting 1

Meeting 1 asked which read makes the editor's and the auditor's finds once reviewers' fixes no longer wake
them. It is no longer the question. Under the owner's decision a fix of an earlier compartment still asks
the editor and the auditor. No read of theirs is taken away. Each of their named finds keeps the round it had.

## 2. The execution plan

All of it is history's code, scripts and prompts. Winslow's code does not change. Every prompt change is
made before a build starts, never during one. Before a task file is written, `H/workflows/AGENTS.md` is read.
Steps 2 to 4 are the self-check. They are merged before step 6, the wall.

**Step 1. The replay script.**
- Built: a script that reads the round files of both builds and asks Winslow's own functions who must review
  (`W/files.py:352`, `461`), once with today's types and once with the types of step 6.
- Where: a script in `H/`.
- Cost: one script. No agent, no build.
- Depends on: nothing.
- It worked when: with today's types it gives the 76 and the 13 of the brief's section 6 again. With the
  types of step 6 it gives 0 reads of a story role's fix by a section role, where the files give 21. It
  replays only the 40 of 104 fix rounds that recorded `after`.

**Step 2. The self-check in the command that every fixer already runs.**
- Built: `python -m story.fingerprint <story> <kind> ... --since <fingerprint>` does more before it prints.
  - On the pages that differ between the two versions it runs the names check and the rules lint. It prints
    `after` and `changes` only when they report nothing. Otherwise it prints what they report.
  - For each producer changed it also prints three lists: each sentence that differs, old and new; every
    earlier `did` line, of any reviewer, that names a page of those sentences; and the lines of the
    close-wording script for the new sentences.
  - The names check is merged first in the form the clone holds.
- Where: `H/story/fingerprint.py:44-65`; `H/story/changes.py:81-84`; `H/story/validators/names_check.py`,
  `rules_lint.py`, `close_wording.py`.
- Cost: lines in one tool and their tests. The price of the script runs is missing.
- Depends on: nothing.
- It worked when: on the build, the command's output after a session's last edit holds the three lists. In
  11 sessions of the two builds, 8 ran the command and 0 ran the names check (`D/meeting-2/round2b/
  proposal-C.md`, the table of `s.py`).

**Step 3. A constraint that refuses an unchecked round.**
- Built: a success constraint beside `TypesComputed`. It reads the last round's files and the two snapshots.
  It refuses, with the list in the context, in two cases. One: the names check or the rules lint reports on
  a changed page. Two: a changed sentence holds a number or a name (`H/story/changes.py:87-96`) and no
  `fixed` entry of that page gives a claim id or a file and line.
  - `reviewer_passed` also asks the success constraints. Today it asks the review states only, so a held
    reviewer counts as passed for the next gate.
  - The writer needs nothing new: its task does not pass while `harita check`, the names check or the rules
    lint report something (`T/section_writer/tasks.py:37-44`).
- Where: `H/story/constraints.py`, beside lines 47-56; declared at `T/fact_checker/tasks.py:24`,
  `T/section_reviewer/tasks.py:25`, `T/editor/tasks.py:34`, `T/reader/tasks.py:30`,
  `T/story_auditor/tasks.py:31`, and in the two seats of step 7; `H/story/reviews.py:103-111`.
- Cost: one constraint and its tests. A refused round costs the agent one more turn. Not priced.
- Depends on: step 2.
- It worked when: on the build, no round file with `after` is left with the constraint refusing.

**Step 4. The prompt part of the self-check, in one place.**
- Built: a new section in `H/agents/reviews.md`, after line 51, in these words:

  ```
  ## Check your own change

  A reviewer of an earlier compartment does not read your change. Before you write your round, or before you
  say that your work is done, do these steps after your last edit, in one turn where you can.

  1. Run the line of "Naming your change" for each producer you changed. Put right what its checks report,
     and run it again. Copy `after` and `changes` into your file.
  2. Read each paragraph you changed, whole, in the file as it now stands. Where you cut or changed the end
     of a page, read that page's last paragraph and the first paragraph of the next page.
  3. For each sentence you wrote, do three things. Name to yourself the person each "he", "his", "she", "her"
     and "they" points to. Split the sentence where it reads squeezed. Give each person and place it names a
     few words on who or what it is, where this page has none yet.
  4. For each date, figure and name you put in, set your words beside the quote of its claim or the line of
     its source, with every "about", "some" and "perhaps" of that quote. Write the claim's id, or the file
     and the line, in `did`.
  5. For each earlier `did` the tool prints for a sentence you changed, keep what that fix was made for.
     Where you cannot, undo your change and write a failure that names that `did`.
  ```

- Also built, in the same change:
  - `H/agents/reviews.md:39` says what the command now prints.
  - `T/story_auditor/audit_story.md:63` loses "Your fixes go through the producer's other reviewers again".
  - `H/agents/report.md:67-68` gains: "The steps of `agents/reviews.md`, Check your own change, are not
    turns to save."
  - `H/agents/report.md:42-43` gains a line that sends a later round to `agents/reviews.md`, A later round.
    `T/reader/read_story.md:73-75` takes the wording of `H/agents/reviews.md:93-97`.
  - `T/fact_checker/check_texts.md` and `H/agents/reviews.md:90-92` gain: in a later round, for each changed
    sentence that holds a date, a figure or a name, the fact checker opens the passage and writes its line.
- Cost: about 30 lines of prompt. Steps 2 to 5 of the section add at least one turn to each round that
  fixes. 104 rounds fixed a text in the two builds. Not priced.
- Depends on: steps 2 and 3.
- It worked when: the counts of step 8 are taken on the build. The prompt asks; whether it is followed is
  measured there. Today no session of 11 read a text file it had edited before it wrote its round.

**Step 5. The context says what changed.**
- Built: the reviewer's context gains `changed`, for each producer it has a file of: each sentence that
  differs between the version of its last file and the version now, old and new, with every recorded `did`
  between the two. A change with no round file is listed as "by the writer or by hand". A missing snapshot
  gives "not known, read in full". No rule limits what a reviewer may read or fix.
- Where: `H/story/reviews.py:37-49`, from the snapshots of `H/story/changes.py:55-65` and `81-84`.
- Cost: one function and its tests. Not priced.
- Depends on: nothing.
- It worked when: on the build, no later-round session runs `find -newer`, `git status`, `git log` or
  `git diff` on the pages before it writes its round. Counted from the transcripts.

**Step 6. The wall: the text's types are named by compartment.**
- Built: `write-texts` declares six types in place of `fact` and `wording`. The plain `fact`, `wording` and
  `geometry` stay for battles, maps, zones and images.

  | Task | `content_types` today | With the wall | Line |
  |---|---|---|---|
  | `WriteTexts` (declares) | `fact`, `wording` | the six names below | `T/section_writer/tasks.py:20` |
  | `CheckTexts` | `fact` | `section-fact` | `T/fact_checker/tasks.py:21` |
  | `ReviewTexts` | `fact`, `wording` | `section-fact`, `section-wording` | `T/section_reviewer/tasks.py:22` |
  | `EditStory` | `fact` | `fact`, `section-fact`, `story-fact` | `T/editor/tasks.py:31` |
  | `ReadStory` | `fact`, `wording` | unchanged | `T/reader/tasks.py:27` |
  | `AuditStory` | `fact`, `geometry` | today's two, `section-fact`, `story-fact` | `T/story_auditor/tasks.py:28` |

  - The six names: `section-fact`, `section-wording`, `story-fact`, `story-wording`, `revise-fact`,
    `revise-wording`, in `H/story/changes.py:33`.
  - The reader names no type of the text. Reason: its 5 recorded re-reads of a reviewer's fix found nothing,
    and `P` holds no later text fix by the reader.
  - The command of step 2 gets the fixer's task and prints the computed kind with that task's compartment.
    `TypesComputed` holds the reviewer until its round names it (`H/story/constraints.py:47-56`).
  - `changes.accepts` (`H/story/changes.py:173-178`) refuses a name of another compartment, a mix of two,
    and a `wording` that changes a number, a name, a link or a negation. The author is read from the folder
    of the round file that holds the change (`W/files.py:352-358`).
- Where: the lines of the table; `H/story/changes.py:33` and `156-178`; `H/story/fingerprint.py`;
  `H/story/reviews.py:52-74`.
- Cost: the lines of the table, some lines in three files, their tests. Not priced.
- Depends on: steps 1 to 4. The wall is not merged before the self-check.
- It worked when: `winslow show --reviews` shows no section role in the rows `story-fact`, `story-wording`,
  `revise-fact` and `revise-wording` of a text producer (`W/graph.py:52-70`). On the build, no round file of
  `check-texts` or `review-texts` names a version made by a fix of a later compartment. Today 21 do.

**Step 7. The revise compartment: two seats that read what the story compartment changed.**
- Built: two `Reviewer` classes of the whole story, last in the build.
  - The fact seat is in the group `fact-checker`. It lists `section-fact`, `story-fact`, `revise-fact`.
  - The wording seat is in the group `section-reviewer`. It lists all six types.
  - Each has a `can_check` that waits for the story auditor to pass, by the pattern of
    `T/story_auditor/tasks.py:33-41`. Each sets its own `max_reviews`.
  - Each gets, for each section, the `changed` list of step 5. Its base is the last round file of the same
    role's section task for that producer, read from that folder as `H/story/reviews.py:114-118` reads one.
  - Each has a task prompt of its own. It asks for a read of every sentence in `changed`, with its paragraph
    and its `did` lines. The fact seat sets each changed date, figure and name beside its source. The wording
    seat reads each changed sentence as the section reviewer does. Both fix as their roles do today, name
    their change `revise-...`, and do the self-check of steps 2 to 4.
  - A fix of a seat asks the other seat by its type, and no task of compartments 1 and 2.
- Where: `T/fact_checker/tasks.py` and a new `T/fact_checker/revise_facts.md`; `T/section_reviewer/tasks.py`
  and a new `T/section_reviewer/revise_wording.md`; `H/workflows/build/workflow.py`.
- Cost: at least one round of each seat in every build, also where compartment 2 changed nothing. The price
  of such a round is missing. The cheapest possible round is 0.23 to 0.36 USD (brief, section 9).
- Depends on: steps 5 and 6.
- It worked when: on the build, each fix of the editor, the reader and the auditor has a later round file of
  a seat that names a version after it. The seats' fixes are listed, by kind, beside the 7 backward finds.

**Step 8. The counts of the build.**
- Built: four scripts.
  - One joins each round to the producers it was asked for (the context `tasks`, `W/mixins.py:142-150`) and
    to its session's cost, by the join of `D/meeting-2-numbers/m2_extract.py`.
  - One runs `story.changes.accepts` over every recorded change and lists each refusal with its file.
  - One is `D/meeting-1/scratch-tamer/s.py`, run over every session that changed a producer's file. Between
    the last edit and the write of the round it counts: the command ran; each edited text file was read; a
    change computed `fact` has a claim id or a file and line in `did`; the earlier `did` lines were read.
  - One is `D/meeting-2-numbers/direction.py`, run on the new round files.
- Where: `D/pingpong/`.
- Cost: four scripts. No agent.
- Depends on: nothing.
- It worked when: every read of the editor, the reader and the auditor in the next table names a producer it
  was asked for, and the four counts of the self-check are printed by role.

### The red team's failure that sinks the wall, and the answer

The failure: the last one to change the text is read by nobody, and all 7 backward finds are lost. The answer
is a real change, step 7. The 7 finds, one by one, from `D/meeting-2/shared/proposal-D.md`:

| # | Build, section | Fix by | Found today by | Under the plan |
|---|---|---|---|---|
| 1 | Genpei 020, figures on a card | auditor | fact checker | the fact seat reads the changed sentence |
| 2 | Genpei 020, ending left by a cut | reader | section reviewer | the wording seat reads it |
| 3 | Genpei 030, "by his brother" | editor | section reviewer | the wording seat reads it |
| 4 | Genpei 040, a squeezed sentence | reader | section reviewer | the wording seat reads it |
| 5 | Expedition 010, "his consent" | reader | section reviewer | no read: an accepted loss |
| 6 | Expedition 030, an earlier fault brought back | editor | section reviewer | the wording seat reads it |
| 7 | Expedition 060, squeezed; Cavour not introduced | auditor | section reviewer | the wording seat reads it |

- For rows 1 to 4, 6 and 7 the same role reads the same changed sentence, with its `did` lines. Step 4 also
  asks the fixer for the missing thing first. Whether either makes the find is measured in steps 7 and 8.
- Row 5 is an accepted loss, and it is the owner's to accept. The section reviewer changed another page than
  the reader had changed (`D/meeting-2/round2a/agent-tamer.md`, proposal D, row 5). No seat and no self-check
  reads a sentence that nobody changed.
- One more thing is the owner's to accept. A change of words alone by the wording seat is read by nobody
  after it. The same is true today of the section reviewer once the reader lists no type of the text. The
  self-check of steps 2 to 4 is the guard.

### What becomes of the seven steps of meeting 1

1. Replay script: kept, as step 1, with the types of the wall.
2. Types of the text, reader out: changed. It is now the table of step 6.
3. The context says what changed: kept, as step 5. It also feeds the seats.
4. The fixer closes what its fix opens: changed. It is now steps 2 to 4, with a script that refuses.
5. A narrow fact read opens the source: kept, inside step 4.
6. One fix rule for a later round: kept, inside step 4.
7. Count by what was asked, list refusals: kept, as step 8, with two more scripts.

Also still decided: the fact checker and the section reviewer keep fixing and reading each other's fixes; no
reviewer is forbidden to open a text it has passed; Winslow gets no mark, no counter, no wake by cause, no
"closed compartment" flag.

## 3. What it should do to the numbers of the brief

Measured on the next first build of a new story, set beside the Genpei War's numbers in the brief.

| Number | Today | After the plan |
|---|---|---|
| Reads of a story role's fix by a section role (in the 76) | 21, with 14 that found nothing | 0 |
| Reads of a reviewer's fix by the reader (in the 76) | 5, all with nothing found | 0 |
| Rounds of the two seats | none | at least 2 a story; counted |
| Backward finds made by a seat or left out by the fixer's own check | 7 found by backward reads | counted |
| Fixes that answer another reviewer's change (brief, section 8) | 24 of 96 | lower |
| Redos of a reviewer's own fix (brief, section 8) | 4 of 96 | lower |
| Sessions that ran the names check after their last edit | 0 of 11 | every session that fixed |
| Sessions that read each text file they had edited | 0 of 11 | counted, by role |
| Refused changes | 11 of 40 recorded | listed, each with its file |
| Whole later reads of the editor, begun before its context | 10 of 14 priced rounds | counted; not changed |
| Later reads that found nothing | 190 of 258 | counted |

Said plainly: by the recorded part, the plan takes away 26 of the 76 reads of another reviewer's fix, and it
adds the seats' rounds. It does not make the read that finds nothing rare by any number on disk. 160 of the
258 later reads have no recorded cause. The next build records `after` for every fix, so its direction table
is the first whole one. The owner reads the last row of the table after that build.

## 4. Thrown out

From meeting 2:

- **A closing read of the editor and a closing read or diff of the auditor (A, B, C, round 1).** Withdrawn
  by all three authors. Two whole reads of Genpei missed what the seventh round found, and no read of these
  two roles is taken away now.
- **Three named passes and a tense list for the editor (A, C, round 1).** Dropped by their authors. A tense
  fix changed what a sentence says (`P` 70, 67).
- **Taking the text's types out of the editor's and the auditor's lists (B, round 1).** Withdrawn. By the
  recorded changes it removes 2 rounds, 2.28 USD, and puts their finds at risk.
- **A trial of prompts on saved versions (A, round 1).** Struck: the list of what changed cannot be made
  for `P` 34.
- **A wall by a producer or a workflow for each compartment, by `can_check` alone, or by eligibility.** The
  Winslow keeper showed that each breaks the path of a failure or does not hold.
- **One compartment for each role.** It also cuts the fact checker's read of the section reviewer's fixes.
- **The seats inside compartment 2 (A, round 2b).** Their fixes would wake the editor and the auditor
  again. They are a compartment of their own.
- **A third line `checked` in the round file (C, round 2b).** The constraint of step 3 works it out from the
  files, so the line is not needed.
- **"A change the tool prints as `fact` is not yours: undo it and write a failure", for every role that
  does not open sources (C, round 2b, step 4).** A failure costs a writer session and wakes every
  compartment. The fact seat reads such a change by its type. The reader's own line stays as it is today.
- **A rule that the editor's and the auditor's later rounds are whole reads (A, round 2b, bullet 4).** It
  raises the price of every round after a rewrite, and no file shows it followed.
- **An earlier desk's `did` lines in a first round's context (A, round 2b, bullet 3).** The command of step
  2 prints them for the sentences a fixer changed, which is where they are needed.
- **A change of `H/agents/reviews.md:105` (C, round 2b).** The line is about a producer's fix, and it stays
  true.

From meeting 1, still thrown out:

- One last checker of all fixes, "keep or fail". One type for every fix, with the guard dropped.
- "A signature is final" and "the wording closes". The style sheet task before the first read.
- Two reviewers reading one frozen version at the same time. Marks and one pen for the story roles.
- A planned second full fact read of each section. The dispatch line "read nothing until you have your
  context". `read: full` or `changes`, the keys `noted` and `round`, the short rule card.
- Any saving claimed on rows 1 to 24 of Genpei 020, or on the 160 "not recorded" reads.

## 5. Overruled

Nobody among the evidence keeper, the Winslow keeper and the red team. Two proposers are not followed, on
points settled above: A on where the seats sit and on whole reads, C on the `checked` line and on "undo it
and write a failure". The agent tamer's finding that no reader and no editor is shown
reading its own change again is not set aside: step 3 refuses what a script can see, and step 8 counts the rest.

## 6. Missing numbers

- The price of a round of a seat: a narrow round of these two roles over a whole story is in no file.
- The price of the 21 reads the wall removes. `N` 3 prices rounds woken by fixes, not by who made the fix.
- The price of the script runs of step 2 and of the added turns of step 4.
- Whether an agent follows a prompt line that is new. Only "run this line and copy what it prints" is shown
  followed: by 8 of 11 sessions.
- How many of the 11 refused changes remain once the tool names the type and the compartment.
- The cause and the direction of 160 of the 258 later reads. 64 of 104 fix rounds recorded no `after`.
- How often a failure of compartment 2 or 3 sends a section back through the wall. Later reads raised 14
  failures in Genpei and 8 in Expedition (`D/meeting-2-numbers/pens.md`); the price of a writer session is in
  no file named here.
- What asked the editor's rounds 2 and 4 of Genpei, which made `P` 20 to 28 and 34 (`N` 1: not counted).
- The names check on the text before the editor's 9 name fixes: no snapshot or commit holds it. On the text
  a session printed, it finds 7 by their rule, names 1 by another rule and misses 1 (`N` 4, run B).
- Corrections to the brief, from `D/meeting-2/round2a/evidence-keeper.md`: Expedition has 13 priced rounds
  and 13.55 USD woken only by reviewers' fixes, not 11 and 10.40. The stories have 30 and 35 pages. Of the 96
  later fixes, 85 are on texts and 11 on battles. The "fix-only" rounds count battles too.
