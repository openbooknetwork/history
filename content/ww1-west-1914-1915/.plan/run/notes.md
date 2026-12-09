# Run notes: ww1-west-1914-1915, cloud run of 8 Dec 2026

- 8 Dec: the session started without `mcp__winslow__*` tools (ECONNREFUSED); one search of the tools for `winslow` brought them, as "The server" in agents/cloud.md says.
- 8 Dec: the build before the first launcher run ends with `error: content/ww1-west-1914-1915: no pages`: the story has a brief alone, so no agent is warmed by it.
- 8 Dec: the container restarted during `plan`, while the `names` agent worked: the launcher and its agent were lost; the files on disk and the Winslow session came back, and the launcher was run again with `--session`.
- 9 Dec: `plan`, section 080: the fact checker failed the coordinator's plan for six places missing from `names.yaml`, which the coordinator may not write and the names agent is not asked for again; the task stood BLOCKED as declined. The overseer added the names and closed the failures by hand. No task's file says what a producer does with a failure that only another role's file can fix.
- 9 Dec: `build`: the launcher ended with `draw-zones` at ACTION REQUIRED after the map auditor's first round, and started no map keeper for it; run again with `--session`.
- 9 Dec: `build`: the launcher's second run was stopped at the two-hour limit on background commands, and the session's worker restarted with it, while the editor and two section writers worked; run again with `--session`.
- A background command of the cloud session is stopped after two hours, the launcher with it; from the build's third run the launcher was started detached (`nohup setsid`) and watched by a loop.
- The cost record of the names agent the restart cut off is an empty JSON file; the run's cost is counted without it.
- The build launcher ended four times in all: each run after the first was `--session` on the same session, and the fourth ended with every task completed.
- The story auditor found the same fault five times, a historian or an official history named in a text's body, two of them put in by reviewers citing the rule on losses in rules.md; `rules_lint` lets the forms pass.
- The fingerprint tool typed a reader's cut of a repeated word or a spoiling clause as story-fact three times, so the reader could not make the cut as wording.
- A check of all 62 tasks of the finished build takes nine minutes.

## Left open in the story

- `artois-and-loos` (090): the Loos card page tells Third Artois through to mid-October, and the Loos phase pages then start again at 25 September, so the story goes back in time. The story auditor's proposal: tell Third Artois on its own page, or keep it on the card page only to 25 September and tell its end on `loos-the-reserves` or `the-end-of-1915`. It takes a change of the 090 plan.
- `mulhouse` runs to 26 August and `sarrebourg-and-morhange` then opens on 14 August: an overlap in time by plan, which the reader passed.
- `second-ypres-st-julien` (24 April – 6 May) ends on 6 May and `second-ypres-frezenberg` (5–25 May) opens on 5 May: an overlap of two days by plan, which the reader did not fail.
- `the-flank-closed`: "To the Germans the battle is a German victory" says German twice; the reader's cut was undone because the fingerprint tool typed it as a change of fact.
- rules.md, "Telling: Losses": the story auditor proposes that a figure's standing be told as "by one count" or as a range, never with its author, and that `rules_lint` learn the forms "the historian X", "official account/history" and "by a <nationality> count".
- The losses at Liège (claim 010.24) and the German losses of August in Lorraine (010.44) are not told: each rests on one Wikipedia article alone.
- Every image is a placeholder that waits; `name-forms` and `translation` were not run.
