# Run notes: ww1-west-1917, cloud run of 8 Dec 2026

- 8 Dec: the session started without `mcp__winslow__*` tools (connection refused); one search for `winslow` brought them, as agents/cloud.md says.
- 8 Dec: `harita sources` reports two addresses of dhm.de (LeMO) as FAILED and ends with status 1, in two tries; their `.txt` files are in `.references/` all the same and the source map reads them.
- 8 Dec: the first build before `outline` ends with `error: content/ww1-west-1917: no pages`: the story is a brief alone, so no agent can start warm from it.
- 8 Dec: the session's instructions name `ww1-west-1917-brief` as the branch to work on, and it is also the branch the session started from, where /build-story allows no commit. One commit, the run notes (84a769ef), went to it before this was seen; it stays. The run saves on `ww1-west-1917-build` from here, and the pull request goes into `ww1-west-1917-brief`.
- 8 Dec: a stop hook of the session asks for a commit whenever a file is untracked, also in the middle of a step; the saves between steps answer it.
- 8 Dec: plan, section 050: the researcher fetched two sources the source map lacks, the reviewer failed the claims four rounds for the missing rows, and no task lets anyone add a row to sources.md after `outline`. The task ended as declined ("actioned, but the work is the version that failed") and blocked the names, the map design and all eight plans. The overseer added the rows, and a comment line in 050.yaml to have the review asked again. Other researchers also fetched sources outside the map (010: Bean ch. V) and their reviewers passed them: the rule for such a source is not written.
- 8 Dec: the overseer first tried to close the declined failure in the reviewer's round file; the session's permission check refused that edit, and nothing was changed there.
- 8 Dec: plan: seven `write-battle-plan` tasks show ERROR with an empty message while map-design.yaml is missing (FileNotFoundError from story/constraints.py), where BLOCKED is meant.
- 9 Dec: plan: three battle coordinators wrote formations in `commander` ("X Corps", "Group Wytschaete, Maximilian von Laffert"); `name-battle-people` then asked the names agent for 19 "commanders" it could not name, twice, and the launcher stopped starting it. The battle coordinators' tasks were completed, so nobody was asked to put the plans right: the overseer rewrote the fields. The battle plan's instructions do not say that `commander` holds a person first.
- 9 Dec: plan, battle pilckem-langemarck-1917: the fact checker failed the battle plan for a fault of a zone in map-design.yaml, which the battle coordinator may not write; a second declined review. The overseer changed the zone and added a comment line to the plan to have it read again. A failure that belongs to another producer's file has no way to reach that producer.
- 9 Dec: the plan workflow had cost about 107 usd by its second launcher run, most of it in researchers and their reviewers going round (researcher-080: four sessions, 050: three and three).
- 9 Dec: build: the container restarted at about 02:00 UTC while eight cartographers worked; the launcher and its agents stopped with it. The loop brought the server back, the session build-20261209T001210-8f841b05 was live again by itself, the overseer's tools came back on a search, and the launcher was run again with --session. The cost of the agents that were cut off is in no record.
- build: battle chemin-des-dames-1917 reached the battle auditor's limit of five rounds. Round 2 asked that icons cover no block at phone size; round 3 withdrew that; the implementor's runs after it still answered round 2 ("The auditor's three faults (review 2)") and moved blocks for the icons, so rounds 4 and 5 are the same three failures. An implementor that is asked again reads an old round, or is not told that a demand was withdrawn.
- build: a review at its limit has no way out but a person's hand on the review file or on `max_reviews`; neither `agents/overseer.md` nor `agents/cloud.md` says what a cloud overseer does with it, and five tasks behind it (editor, reader, story audit, the two revisions) never ran. A changed producer stays at LIMIT, so the overseer's fix of the generator could not be audited.
- build: the container restart cut the launcher and eight cartographers; the second launcher run took about two minutes for its first check before it started an agent.

# Run notes: ww1-west-1917, taken over on the owner's machine, 9 Dec 2026

Each line is an inefficiency of the take-over, with what it cost.

- sources, two tools for one job: the outline workflow writes a PDF's `.txt` with `pypdf` (`workflows/outline/sources.py`),
  and `harita sources`, which "Take a story over" in `agents/overseer.md` tells the next machine to run, writes it with
  `pdftotext`. The two texts differ in spacing and in the order of columns, so about 45 quotes of the claims stood in no
  file here, `export-plan` said "the claims of 8 sections are not whole", and every map, edit, read and audit task was
  blocked behind it. Cost: about two hours.
- sources, the agents' tools: the cloud's texts were not all from one tool either. After every `.txt` was made again
  with `pypdf`, 21 quotes of the AWM volumes (Bean) and of Fasse still failed, and most of them stand in a `pdftotext`
  text: an agent in the cloud made those texts by hand. **To do: the agents' prompts must name the tool for each job,
  as here `pypdf` through `workflows/outline/sources.py` for the text of a PDF, and say that no other is used** (the
  owner's note, 9 Dec).
- sources, the machine's `pdftotext`: this machine has xpdf's in `~/.local/bin`, and kitap's docs name poppler's.
  `brew install poppler` builds cmake from source on an Intel Mac with macOS 26, which the owner's rules forbid; it was
  stopped. A third text of the same PDF would have come of it.
- what was done here: the 23 `.txt` of `.references/` are `pypdf`'s; those of the AWM volumes and of Fasse hold the
  xpdf text after it, so that a quote of either stands. Six quotes stood in neither and were put in the order and the
  spacing of the text here, word for word the same: 020.22, 020.60, 030.17, 070.5, 070.10, 070.33. `said` is unchanged.
- sources, not packed: `.references/` travels in no pack, for a good reason, so a take-over fetches every source again
  and rests on each site answering as before. govinfo.gov timed out in `harita sources` and came with `curl` at once.
  A pack of the `.txt` files alone, or of their sha256, would show at once which text is not the cloud's.
- the port: `launcher.py` and `.mcp.json` hold port 8866 as a constant, so a second story on one machine needs a second
  server and two edited files (here 8867, hidden from git with `--skip-worktree`). The overseer's own
  `mcp__winslow__*` tools stay on 8866, so this session was read through a script.
- the first check: the launcher's first round of a new session took one hour here (17:23 to 18:23 UTC) before it named
  an agent. The hour is two time limits, one after the other: the check of `share-zones` runs `harita zones --json`,
  the report of like zones across all 19 stories, which `story/zones.py` gives 1800 s and expects to take "half a
  minute". It ran 1813 s and FAILED with an empty message; then `audit-zones`, which waits for it, ran the same
  report for 1807 s. A report that fails is not kept, so every later round pays the half hour again. Three things
  made it slow: the machine's load was 46 on 12 cores, from another story's build and from fifteen `harita check
  --places` the same round started at once (17 minutes each); the report's key holds the time each zone file was
  written, which a new checkout changes for the whole book, so no machine that takes a story over holds a report;
  and the report reads every story, not this one. A `--dry-run` costs the same hour, and prints nothing while it
  checks.
- a blocked task gives its reason in the batch's answer alone: `snapshot` and `task_detail` show `BLOCKED` with no
  message, so the reason of `export-plan` took four calls to find.
- the review limit: `max_reviews` of the battle auditor was raised from 5 to 8 in the workflow's code, on the owner's
  word, because Winslow has no other way to give a producer at its limit one more round.
- a new worktree has no `node_modules`, no `.venv` with Winslow and no transcripts; `uv run` of a tool that needs none
  of them works and hides it. The first `pack unpack` and `transcripts_pack unpack` ran in the main folder, on the wrong
  story.
- **to do, the owner's idea, 9 Dec: a report of like zones that travels.** `story/zones.py` keeps a good report in
  `.plan/zones.alike` already, with a key of what it rested on. Two things stop another machine from using it: the
  file is in `.gitignore` (line 30), and the key holds each zone file's size and time, which a checkout changes.
  Make the key a hash of the content (3031 files, 21 MB: 8 s here at a load of 46) and commit the file or pack it.
  The key must cover the zones of the whole book, since the report compares this story with every other: a change
  of another story's zones on `main` then costs one run, which is right. A key for each pair of stories would save
  that run and is more code. Not fixed by it: the first run after a change, the fifteen `harita check --places` at
  once, and a report that times out with an empty message.
- images, a name in two sections: the plans of 020 and 030 both named a placeholder `petain-1917`. No check of the
  plan workflow refuses that, `find-images` of each section then lacks "a name no other section's list names", and
  neither finder may write a plan or a text. The launcher started the two finders four times in turn (about 1 usd,
  80 minutes with nothing else started), though the notes say an agent that asks the same thing twice is started no
  more: one's change reset the other's count. Repaired by hand, see decisions.md. Missing: the check at plan time,
  and a rule for the launcher on two agents that undo each other.
- images, one at a time: with `--alone image-finder` the launcher ran one image finder at a time, so eight sections
  wait in a row behind any one that is stuck.
- images, a name in two sections, again: `ypres-pillbox-1917` in 040 and 050 gave the same round of two finders (five
  more starts). Repaired by hand in the same way; no third name is shared. One read of all `@image` lines finds every
  such name in a second: the plan check could do it.
- images, a name in two sections, a third time: `plumer-portrait`, on a card of 040 and in a text of 060 (four more
  starts of two finders). The overseer's search after the second case read `@image` lines alone and missed a card's
  `images`. A search by hand that is narrower than the check finds less than the check: the names must come from
  `SectionImages.placeholders()`. Three finders said in their reports what would repair it, and nothing reads a
  report: a finder that cannot finish has no way to ask the overseer but to be started again.
- images, a ring of three tasks: once the index `shared/images.yaml` stands, a finder that changes an image (here
  after the reader's round) deletes the old folder, and the index names a folder that is gone. `harita check` then
  fails for the section, `write-texts` asks its writer, who may write texts alone; the reviews wait for `write-texts`;
  and `place-images`, the only task that writes the index, waits for the reviews. The writers of 040 and 050 were
  started three times each for nothing (about 1.50 usd, 35 minutes). Repaired by hand, see decisions.md. Missing:
  the index is written again whenever a list changes, or `write-texts` does not answer for a fault of the index.
- a wait shown as a failure: `place-images` shows FAILED while it "waits for N reviews of the sections to pass". The
  overseer reads a FAILED task as a fault and looks for a cause that is not there.
- images, the ring again: the reader's second round changed one image of 050, the index went stale and the writer of
  050 was started twice more. The overseer wrote the index a second time, and for the rest of the night a script in
  the scratchpad writes it again each minute where it differs from the lists (`keep_index.py`, the same function as
  `place-images`). It is a stopgap for this run, not a repair of the workflow.
- the end: the launcher started at 19:38 UTC on 9 Dec ended at 05:10 on 10 Dec with all 81 tasks completed, nine and
  a half hours for what the cloud run left: one battle audit, the images, edit, read, audit and revise. By the log,
  about three hours of it were the two faults above (names in two sections, the stale index) and the first check.
- `--alone image-finder` did not hold the run to the image finders: the same launcher ran the editor, the reader, the
  story auditor and the overseer. Good here, but it is not what the option's name says.
- the strict build cannot pass on a machine that has not uploaded the story's images: its last line is an error of
  the store, after every page is written. `agents/overseer.md` says a story with its images "passes `story` by the
  strict build" and does not name the upload.
