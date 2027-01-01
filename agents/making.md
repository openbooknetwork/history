# Making

For every agent whose task makes work that a reviewer reads: a plan, claims, zones, maps, texts, a battle, images or
a glossary's entries.

1. Where your work lacks something, the context lists each thing under `lacks`. Fix each in your own files, in a
   generator where one writes the file, and check the task again. A line names its file and its entry, and says what
   the file should have there. A message such as "the brief has 3 faults" counts these lines: your file is read by
   its form and held against the files before it, and each rule gives a line.
2. In YAML, put every text in double quotes, with `\"` for a double quote inside. A colon or a quote mark in the words
   then does no harm to the file.
3. A reviewer fixes small faults in your files and lists them under `fixed`. Keep those changes.
4. Where a review failed, the context gives the failures under `failures`, by reviewer. Put each right in your work,
   where your task's file says, never in the review file. Winslow sees the change and asks every reviewer again.
5. Where your work is right as it stands, leave it. In that reviewer's file, named under `reviews`, add `reply` to the
   failure, with the reason, and set `actioned: true`. Change nothing else there. In `pre-plan`, `plan`, `build`,
   `collection` and `briefs` the overseer rules on it, as `agents/declined.md` says. In any other workflow, such as
   `outline` and the glossary, a person decides, and your task waits for that person. The overseer drops the failure,
   and the failure is gone. Or it upholds it, and the failure comes back to you with `ruling: uphold` and the
   `reason`. A failure that carries a `ruling` is settled: put it right, and do not answer it again. Where the
   overseer lets a failure wait, your task stays `BLOCKED` and nothing is asked of you.
6. Where the task is blocked at the limit of reviews, set nothing. A person resolves it.
7. **An ask.** Some lines hold your file against an earlier file that another agent owns. The context lists them
   under `ask.lines`, each with its key under `line` and the role that owns the earlier file under `to`. Read the
   earlier file first: as a rule the fault is in yours, and you put it right there. Where you find the earlier file
   at fault, change neither file. Write an ask into the file the context names under `ask.file`, and keep the asks
   already there:

   ```yaml
   asks:
     - line: "P3 lakes-1914"      # the key, as `ask.lines` gives it
       to: overseer               # the role, as `ask.lines` gives it
       file: brief.yaml           # the earlier file
       entry: "the section 020"   # the entry of it that is wrong
       says: "The brief gives 020 the battle of the lakes, and no source read puts it in these weeks."
   ```

   Ask only on a line of `ask.lines`, once a line, and never write an `answer`. Your task then waits, `BLOCKED`,
   while every line left has its ask: stop and report. Take an ask out again where its line is gone before an answer.
8. **The answer.** The owner answers in the same file, and the context gives each answer under `answers`, with its
   `ruling` and `reason`. `stands`: the earlier file is right, so put the line right in your file, as the reason
   says. `changed`: the owner changed its file, and a line that is still there is yours. An answered line is not
   asked a second time. After `outline` your task waits until the brief is changed and agreed again; a line
   that still stands on the changed brief is then yours. After `plan`, an answer of `build` alone, your task waits
   until the plan is changed.
