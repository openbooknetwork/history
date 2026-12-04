# Spec: the self-check and the three compartments, built step by step

Status: design of the council's plan, reviewed once, changes applied; not built.

Short names: `H/` is this repository, `T/` is `H/workflows/build/tasks/`, `W/` is
`/Users/can/code/winslow/src/winslow/review/`, `D/` is `/Users/can/code/openbooknetwork/review-ping-pong-data/`.
`R` is `H/council-result.md`, "the plan". "The brief" is `H/review-ping-pong.md`. This file adds nothing to the
plan and takes nothing away. It says how each of the plan's eight steps is built, and where the code says otherwise.

## Problem

- In two builds a section's text was read 323 times by its five reviewers. 258 were later reads, and 190 of those
  found nothing (brief, section 1). 76 later reads were of another reviewer's recorded fix (brief, section 6).
- 21 of the 76 were a section role reading a story role's fix; 14 of the 21 found nothing (`R:255`).
- Of 11 sessions that changed a text and wrote a round, 8 ran the fingerprint command, 0 ran the names check and
  0 read a text file they had edited (`D/meeting-2/round2b/proposal-C.md:36-42`).

## The decision

`R:15-18`: every agent that changes a producer's files checks its own change before it hands in, and a script
refuses the round where a script can check. Three compartments in order: section (fact checker, section reviewer),
story (editor, reader, story auditor), revise (a fact seat and a wording seat). A change of a later one wakes no
earlier one. A failure, a hand edit and a refused change still ask everyone (`R:37-40`). Steps 2 to 4 merge
before step 6 (`R:52`).

## Step 1: the replay script

- Cited lines hold: `W/files.py:352` is `producer_edges`, `W/files.py:461` is `review_passed`.
- `H/story/tools/replay_wakes.py` exists, but it counts wakes, not reads, and with a `wakes` of its own (its
  lines 88-94). Run on 4 Dec on the two build folders it prints 59 recorded changes, 18 refused and 188 wakes. It
  cannot give the 76 and the 13 of `R:60`. It needs three things:
  - Edges from `producer_edges` and the answer of `review_passed`, in place of its own `wakes`.
  - The join of each later round file to the edge whose `after` is the version that file read, as
    `D/meeting-2-numbers/direction.py:9-15` joins them. A read is such a round file.
  - `--types <file>`: a YAML map from task name to `content_types` and to its compartment, with the text
    producer's declared types. With no file it uses today's.
- It worked when: with today's types it prints 76 reads of another reviewer's fix and 13 of the reviewer's own;
  with the wall's types, 0 reads of a story role's fix by a section role, where the files give 21.
- Edge cases: a fix round with no `after` is not replayed (40 of 104 are, `R:62`). A missing snapshot is a refusal.
- Test: `tests/tools/test_replay_wakes.py`, on a scratch reviews folder: one story fix, read by a section role
  with today's types and by none with the wall's.

## Step 2: the command checks before it prints

- Cited lines hold: `H/story/fingerprint.py:44-65`, `H/story/changes.py:81-84` (`load`).
- New module `H/story/selfcheck.py`. Each function reads only:
  - `differing(before, after) -> dict | None`: file name to `(old, new)` text, from the two snapshots. `None`
    where a snapshot is missing.
  - `reports(story, section, files) -> list[str]`: the lines of `names_check(story, [section])` that name one of
    `files`, and a line for each fault of `lint(story, [section])` whose `file` is one of them. `lint` returns
    dicts and messages (`H/story/validators/rules_lint.py:596-603`), so the line is made as
    `H/story/texts.py:63` makes it. Lines with " is first named in " are left out, as `texts.py:55-59` does.
  - `sentences(old, new) -> list[tuple]`: for a `.md` file, the sentences of
    `H/story/validators/names_check.py:106` that are in one text and not the other; for another file, its lines.
  - `earlier(reviews, producer_key, pages) -> list[dict]`: every `fixed` entry whose `page` is in `pages`, from
    every `*/review-*/<producer_key>.yaml` under `reviews`: reviewer, round, page, `did`.
  - `close(story, section, pages, new) -> list[str]`: the entries of `close_wording(story, section, pages)`
    (`H/story/validators/close_wording.py:104`) whose `sentence` is one of `new`.
- `fingerprint.main` gains one argument, `--round <path>`: the context's `write` path (`H/story/reviews.py:44`).
  Its parent folder's name is the fixer's key, and the folder above holds every reviewer's folder
  (`W/mixins.py:74-79`). `--since` without `--round` ends with the usage text.
- What it prints with `--since`, in order: the lines of `reports`. If there are any, it prints "not checked: put
  these right and run again", no `after`, and ends with status 1. If none: the three lists, then `after` and
  `changes` (the types of step 6).
- Without `--since` the command still prints the fingerprint, unchecked (`fingerprint.py:65`). Step 3 closes that.
- Edge cases: `before == after` prints "no change", as today (`fingerprint.py:48-49`). `differing` is `None`:
  `reports` runs on every page of the section and the lists say "not known". Kind `zones` has no section: the
  two checks are not run, and only the differing lines are listed. A `NamesFileError` is printed as a report.
- Tests: a new `tests/test_selfcheck.py` for the five functions; `tests/test_fingerprint.py` (new): status 1 and
  no `after` while a report stands; the three lists; `--since` without `--round`.
- The names check merges first, in the clone's form (`R:71`): its four checks inside `names_check()`, each line
  starting with the file's path (`H/names-checks-spec.md:66-67`), which `reports` filters on.

## Step 3: a constraint refuses an unchecked round

- Cited lines hold: `H/story/constraints.py:47-56`; `success_constraints` at `T/fact_checker/tasks.py:24`,
  `T/section_reviewer/tasks.py:25`, `T/editor/tasks.py:34`, `T/reader/tasks.py:30`, `T/story_auditor/tasks.py:31`;
  `H/story/reviews.py:103-111`; `H/story/changes.py:87-96` (`facts`); `T/section_writer/tasks.py:37-44`.
- `unchecked(reviewer) -> dict[str, list[str]]` in `H/story/reviews.py`, beside `wrong_changes`. It looks only at
  the reviewer's last file of each `write-texts` producer, and in it only at the `.md` files of the snapshots. A
  battle, a map, a zone or an image is never held by it: in such a file every coordinate is a number
  (`H/story/changes.py:92`), and `AuditBattle` has no such constraint, so the editor would wait for ever
  (`T/editor/tasks.py:20`, `37`). By the file's path it gives:
  - Case one, for a file with `after`: the lines of `selfcheck.reports` on the files that differ between
    `fingerprint` and `after`. Run only while the producer's fingerprint now equals `after`: the checks read the
    disk, not a snapshot.
  - Case two, for a file with `after`: each `.md` file whose change computes `fact`
    (`changes.types_of`, `changes.py:150-153`), where no `fixed` entry of its page holds a claim id that is in
    the section's claims (`Claims.ids`, `H/story/claims.py:97-100`), or the name of a file of the story's
    sources (`Claims.source`, `claims.py:106-110`) with `line <number>` no greater than that file's lines. A card
    is no `.md` file and is not held.
  - Case three: a file with `fixed` entries and no `after`. The line says "run the command and copy its lines".
- `SelfChecked(Constraint)` in `H/story/constraints.py`: `apply(task)` calls `unchecked(task)` and, where it is not
  empty, `task.require_action("<n> files of the last round hold an unchecked change", context={"unchecked": ...})`.
  It is added to the five tuples above and to the two seats: every reviewer of a text that may fix it.
- `reviewer_passed` becomes: the states pass, and `wrong_changes(reviewer)` and `unchecked(reviewer)` are empty.
  A reviewer of no `write-texts` producer always has an empty `unchecked`.
- Said plainly: for a text, cases two and three refuse. Case one does not, by point 1 of the disagreements.
- Edge cases: a missing snapshot is reported as "not known: run the command again". The answer is kept in
  memory by (`fingerprint`, `after`), since a gate asks it at every check.
- Tests, in `tests/test_reviews.py`: each case refuses; a claim id of the section passes; `123.4` and `line 1`
  with no file do not; a change computed `wording` is not held by case two; a battle fix that holds a number
  leaves `reviewer_passed` true for `AuditBattle`; a file with `fixed` and no `after` is refused;
  `reviewer_passed` is false while `unchecked` holds something.

## Step 4: the prompt section

- Cited lines hold: `H/agents/reviews.md:51` ends "Naming your change"; `reviews.md:39`, `90-92`, `93-97`;
  `T/story_auditor/audit_story.md:63`; `H/agents/report.md:42-43`, `67-68`; `T/reader/read_story.md:73-75`.
- The section "Check your own change" goes in after `reviews.md:51`, in the words of `R:100-116`, unchanged. The
  five other edits are those of `R:120-127`.
- Three more lines must change for the section to be true; the plan implies them and does not list them:
  `reviews.md:32-36` gain `--round <the context's write path>`; `reviews.md:44-51` name the six types of the
  text; `T/reader/read_story.md:47` reads `changes: [story-wording]`, and `read_story.md:50-52`, which says
  "more than `wording`", says "more than `story-wording`" for a text. `H/.claude/agents/fact-checker.md:20-22`
  gains `revise-facts` with its file, and `H/.claude/agents/section-reviewer.md:16` gains `revise-wording`.
- Test: none by script. Step 8 counts whether it is followed.

## Step 5: the context says what changed

- Cited lines hold: `H/story/reviews.py:37-49`; `H/story/changes.py:55-65` (`save`), `81-84` (`load`).
- `changed(reviewer, producer, base=None) -> list | str` in `H/story/reviews.py`. `base` is a fingerprint; with
  none it is the version the reviewer's last file stands for: its `after` where the file records a change, else
  its `fingerprint` (`current_of`, `W/state.py:80-84`). With `fingerprint` alone, a reviewer's own fix would be
  listed back to it. It returns "not known, read in full" where a
  snapshot of `base` or of now is missing, and `[]` where the reviewer has no file and no `base` is given.
- Else one entry for each differing sentence (`selfcheck.sentences`): `page`, `old`, `new`, `by`, `did`. It walks
  `producer_edges` from `base` (`W/files.py:352`; exported, `W/__init__.py:15`). A sentence that is new in an
  edge's `after` gets `by`, that edge's author and round, and `did`, the `fixed` entries of that file for its
  page. A differing sentence that no edge explains gets `by: "by the writer or by hand"`.
- `review_context` gives it for each producer as `files[label]["changed"]`, left out where empty.
- Edge cases: `fixed` is read from the file's path, since `ReviewFile` holds no such field (`W/files.py:69-81`).
  The context is built at every signal (`H/story/task.py:49-61`), so the answer is kept in memory by (`base`, now).
- Tests, in `tests/test_reviews.py`: a fix with `after`; a rewrite with no round file; a missing snapshot; a
  first round.

## Step 6: the wall

- Cited lines hold: the six lines of the table in `R:151-156`; `H/story/changes.py:33`, `156-178`;
  `H/story/reviews.py:52-74`; `W/graph.py:52-70`; `W/files.py:352-358`.
- `H/story/changes.py`: `DECLARED["write-texts"]` becomes `section-fact`, `section-wording`, `story-fact`,
  `story-wording`, `revise-fact`, `revise-wording`. A new map `COMPARTMENT`: `check-texts` and `review-texts` to
  `section`; `edit-story`, `read-story`, `audit-story` to `story`; `revise-facts`, `revise-wording` to `revise`.
- `recorded(computed, declared, compartment=None) -> set`: with a compartment, each computed kind becomes
  `<compartment>-<kind>`. Where nothing is computed, or a name is not declared, it gives the whole declared set,
  as today (`changes.py:165-170`).
- A compartment is given for a `write-texts` producer only. The editor, the reader and the auditor also fix
  battles, maps, zones and images, which declare the plain types: with `story-fact` there, `recorded` would give
  the whole set and wake more. So `fingerprint.since` (`fingerprint.py:65`) and `wrong_changes`
  (`reviews.py:70-71`) pass `COMPARTMENT.get(task name)` for kind `texts` and `None` for every other kind.
  `.get`, since `check-images` and the map and battle auditors have no entry.
- `accepts(types, before, after, declared, compartment=None) -> bool`: with a compartment it is false where a
  type has another prefix or two prefixes are mixed; then today's rule on the kinds (`changes.py:176-178`).
- `author_of(producer, before, after) -> str | None` in `H/story/reviews.py`: the task name of the one reviewer
  of `producer.reviewers` whose folder holds a file with that `fingerprint` and `after`. `WriteTexts.accepts_change`
  (`T/section_writer/tasks.py:31-32`) passes `COMPARTMENT[author]`. No author, or two: refused.
- `fingerprint.since` takes the task name from `--round`, so `TypesComputed` gives the same line under `retype`.
- The `content_types` of the five reviewers are the "With the wall" column of `R:151-156`, unchanged.
- Edge case: a missing snapshot gives all six names, which `accepts` refuses as a mix. The change then asks every
  reviewer (`W/state.py:60-61`). Today such a change is accepted when it names every declared type.
- Tests: `tests/test_changes.py` (the prefix, another prefix, a mix, the fallback); `tests/test_reviews.py`
  (`author_of`; `retype` for a wrong compartment; the editor's fix of a battle is named plain `fact`, and
  `check-images` gets no prefix). Step 1's replay gives 0 where the files give 21 (`R:60-61`).
  `winslow show --reviews` shows no section role in the four later rows (`R:171-172`).
- Not during a build: Winslow drops a round file that names an undeclared type (`W/files.py:443-455`).

## Step 7: the two seats

- Cited lines hold: `T/story_auditor/tasks.py:33-41` (a story-wide reviewer waits on other reviewers in
  `can_check`: Winslow 0.11.0 runs this today); `H/story/reviews.py:114-118`.
- `ReviseFacts(Reviewer, StoryTask)` in `T/fact_checker/tasks.py`: `groups = "fact-checker"`,
  `agent_name = "fact-checker"` (`H/workflows/AGENTS.md:25`), `content_types = ("section-fact", "story-fact",
  "revise-fact")`, `dependencies = (WriteTexts, AuditStory)` by name, `success_constraints = (TypesComputed,
  SelfChecked)`. `ReviseWording` in `T/section_reviewer/tasks.py`: `groups = "section-reviewer"`,
  `agent_name = "section-reviewer"`, all six types, `dependencies = (WriteTexts, ReviseFacts, AuditStory)`, the
  rest the same. The launcher takes the role from the first group (`H/launcher.py:73`), so both role files exist.
- The seats run in order, the fact seat first, as the two section roles do (`T/section_reviewer/tasks.py:27-30`).
  Two fixes of two authors from one fingerprint are both refused (`W/files.py:378-390`), and a refused change
  asks everyone (`W/state.py:60-61`). `ReviseFacts.can_check` blocks while `reviewer_passed` of `audit-story` is
  false. `ReviseWording.can_check` blocks while that, or `reviewer_passed` of `ReviseFacts`, is false.
- `agent_context`: `instructions`, and `review_context(self, lambda p: p.section)` with `changed` for each
  section. In a seat's first round `base` is what `current_of` gives for the last file of `check-texts` (fact seat) or
  `review-texts` (wording seat) of that section, from the folder
  `<REVIEWS_DIR>/<namespace>/<name>-<identity_digest(name, {"section": number})>`, as `reviews.py:117-118` builds it.
- The prompts `T/fact_checker/revise_facts.md` and `T/section_reviewer/revise_wording.md` say what `R:183-186` says.
- Edge cases: a seat with no file is in `review` from the start (`W/state.py:98-99`) and stays blocked by its
  gate. A section whose `changed` is empty gets a passing file. The section task has no file: "not known, read
  in full". A seat's failure goes to the writer, and the rewrite asks all seven.
- Tests, in `tests/test_reviews.py`: the base of a first and of a later round, and of a section file that records
  a change; the gates, with the wording seat blocked while the fact seat has not passed; `winslow show --reviews`
  lists both seats under `revise-fact` and only the wording seat under `revise-wording`.

## Step 8: the counts

- Cited lines hold: `W/mixins.py:142-150` (the context `tasks`); `D/meeting-2-numbers/m2_extract.py`,
  `D/meeting-2-numbers/direction.py` and `D/meeting-1/scratch-tamer/s.py` exist.
- Four scripts in `D/pingpong/`, each reading only, each taking the workflow's review folder as its argument:
  `asked.py` (round, producers asked, session cost); `refused.py` (`accepts` with the author's compartment over
  each recorded change); `after_edit.py` (the four counts of `R:201-203`, by role); `direction.py`.
- `direction.py` reads `rows.pkl` and `reads.pkl` (its lines 3-4), so `pp.py` to `pp4.py` run first on the new
  folder. Its order of roles (line 5) gains the two seats.

## Where the plan and the code disagree

1. **Step 3, case one, is not reached for a text.** The writer's own check runs the same two scripts
   (`H/story/texts.py:57-64`). Where they report, the writer's task asks for action, and Winslow blocks each
   reviewer of an unsatisfied producer before the reviewer's own check
   (`/Users/can/code/winslow/src/winslow/runner/base.py:445-463`). The launcher then starts the writer
   (`H/launcher.py:128-129`). So a fixer that skips the command is not held by the constraint: the writer is
   asked, and its change asks everyone. Nearest that can be built: the refusal of step 2 in the command, and case
   one as written, which fires only where the producer's check is silent. Cases two and three are what refuse.
2. **Step 3, "`reviewer_passed` also asks the success constraints".** A constraint answers by raising a signal on
   its task (`constraints.py:54`; `require_action` raises, `/Users/can/code/winslow/src/winslow/task/task.py:580-581`).
   A gate of another task cannot call it for an answer. Nearest: `reviewer_passed` calls the two plain functions,
   `wrong_changes` and `unchecked`, as designed above.
3. **Step 6, "the author is read from the folder of the round file" (`W/files.py:352-358`).** Those lines say
   that a folder's name is its reviewer's key. Winslow does not pass it on: it calls
   `accepts(types, before, after)` (`W/files.py:389-390`; `W/mixins.py:363-368`). The lookup is history's:
   `author_of` above. It is built as the plan says, with one more read of the folders for each change.
4. **Steps 2 and 3, "on the pages that differ".** `names_check` and `lint` take section numbers, not pages
   (`names_check.py:309`, `H/story/validators/rules_lint.py:595`). They run on the section and their lines are
   filtered by file.
5. **Step 2, the earlier `did` lines.** The command has no Winslow session, so it cannot ask for the review
   folders. Nearest: the argument `--round`, copied from the context.
6. **Step 5.** `Producer` has no public method for its edges in 0.11.0 (`_edges`, `W/mixins.py:405`). `changed`
   calls `producer_edges` with the reviewers' folders itself.
7. **Step 7, the base.** The plan gives one base. After a seat's first round its own last file is the later one,
   and `changed` of step 5 is defined from "its last file" (`R:135-136`). Nearest: the section task's file for
   the first round, the seat's own file after it.
8. **Step 7, `max_reviews`.** The plan says each seat sets its own and gives no number. Unset, it is 5
   (`W/mixins.py:47`). Nearest from a file: 12, the value of the same roles' section tasks
   (`T/fact_checker/tasks.py:20`, `T/section_reviewer/tasks.py:21`). The owner confirms it.
9. **Step 7, `H/workflows/build/workflow.py`.** The file holds the option `story` and names no task (its lines
   12-13). No line of it was found to change for a new task.
10. **Step 8, `s.py`.** It holds a fixed list of eleven sessions (its line 3). `after_edit.py` is that script
    with the list taken from the transcripts' folder.
11. **Step 3, case two, as worded.** "A changed sentence holds a number or a name" is true of nearly every
    sentence, and `facts()` also counts links and negations (`changes.py:93-96`). Built, by the review: only where
    the file's change computes `fact`, and the claim id must be in the claims.
12. **Step 3, case three, has a limit.** A reviewer that fixed and wrote no `after` is in `review` for that
    producer, and Winslow asks for the round before it runs a success constraint (`W/mixins.py:140-154`). The
    agent then learns of case three only from its signal's context. So `with_agent_context`
    (`H/story/task.py:56-58`) also puts `unchecked` into every signal of a reviewer, as it does `retype`. A next
    round written without it makes the old file no longer the last, and nothing holds it then.

## The clone's three changes

The clone is `/Users/can/code/openbooknetwork/history-computed-types`. Its order against the eight steps:

1. The launcher change (`launcher-context-and-costs-spec.md`) merges first. It moves the lines this spec cites as
   `H/launcher.py:73` and `128-129`; they are cited as they stand in the main checkout today.
2. The names check merges next, before step 2 (`R:71`).
3. `changed_pages` (the clone's `story/reviews.py:43-123`) does not merge. It calls `producer.edges()`, which
   Winslow 0.11.0 does not have, and `changed` of step 5 takes its place, with the two `changed=True` calls of
   the clone's `fact_checker/tasks.py:29` and `section_reviewer/tasks.py:35`.

## What does not change

Winslow's code. The thrown-out list of `R:272-309`. The lists of `ReadStory` and of every reviewer of maps,
battles, zones and images. `H/agents/reviews.md:105`. The fact checker and the section reviewer read each other.

## Accepted losses, the owner's to accept

- Expedition 010 (`R:228-230`): the section reviewer changed another page than the reader had changed. No seat
  and no self-check reads a sentence that nobody changed.
- A change of words alone by the wording seat is read by nobody after it (`R:231-233`). The self-check of steps 2
  to 4 is its only guard.

## Built differently

What the code does where it is not what the steps above say. Each stands.

- **The two old stories are exempt.** The Genpei War and the Expedition of the Thousand are finished, and their
  round files name `fact` and `wording`. `story.changes.BEFORE_WALL` lists them. For them the texts keep the two
  plain types and no compartment, `SelfChecked` holds no round (step 3), and the two seats are not eligible (step
  7). With the six types Winslow would drop every recorded change of theirs, and a new reviewer would ask for a
  first round of every text. On a copy of main's files every task of both passes, 60 of 60 and 55 of 55, as at
  HEAD.
- **Step 8: the scripts are in `story/tools/`**, not in `D/pingpong/`: `asked.py`, `refused.py`, `after_edit.py`,
  `direction.py`, and `sessions.py`, which reads the transcripts for two of them. `direction.py` reads the round
  files and no pickle. `after_edit.py` ends its window at the move of the round into place, and reads a `did` as
  grounded by its form alone. `replay_wakes.py` takes the folder of the workflow as they do.
- **Step 1: no types file.** The replay reads the types the tasks declare. `--plain` gives those before the wall,
  and `--types <file>` is kept for a trial of other types.
- **Step 5: `changed` holds lines too.** A line of a text that differs where no sentence does, such as a link's
  target, an `@` line or a heading, is an entry as the file has it. A version that differs never gives an empty
  list: where nothing can be listed it says "not known, read in full". A seat's entry always has a `changed`, and
  "nothing changed" is the one value that lets it pass a section unread.
- **Step 7: `max_reviews` is 12** for both seats, the value of the same role's task of one section.
- **A round file is put right by a move.** Winslow reads a round again only when the round's folder changes, so
  `retype` and `unchecked` say to write the file anew and `mv` it over the old one. No code of this repository
  writes a round file: the agents do.
- **Winslow asks a producer once in a process for each change** (`W/mixins.py`, `_ACCEPTED`): the same types and
  fingerprints get the first answer until the server starts again.

## Done when

Each step's tests pass, run one file at a time (never `tests/validators/` whole), and the steps merged in the order:
the clone's launcher and names check, then 1, 2 to 4, 5, 6, 7, 8. Then, on the next first build of a new story, the
table of `R:253-265` is filled in beside the Genpei War's numbers: 0 reads of a story role's fix by a section role (21
today), 0 reads of a reviewer's fix by the reader (5 today), the seats' rounds counted, and no round file with `after`
left refused by `SelfChecked` (`R:94`).
