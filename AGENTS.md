# Agents

Working notes for coding agents in this repository. `README.md` covers the project for people. `agents/README.md`
lists the notes of each job and the roles of `.claude/agents/`. Where no task file says what to read, read there the
file of each job you were given, before you start.

Run every command from the repo root, and the book's commands as `./node_modules/.bin/harita <args>`.

Before you write or change a workflow, read `workflows/AGENTS.md` in full.

## Tests

`scripts/test.sh` runs the tests of `tests/`, on every core at once, in under five minutes. Give it a file or
`-k <words>` for a part of them. It leaves `tests/validators/` out, which takes hours: run a file of that folder by
its path, and never the folder whole. A test that takes more than a few seconds is a fault of the test or of the
code it runs: find the cause, and do not wait for it.

## For every agent of the pipeline

1. **Stay in the root of the repository.** Never `cd` into another folder. Every path and command in these notes
   starts at the root.
2. **Your own files** go in `.cache/<your agent name>/`: captures, long output, scratch notes.
3. **State nothing from memory.** A date, a figure or a name counts once you have read it in a file.
4. **Read the story's rules**, `content/<story>/.plan/rules.md`, before you write or judge, where it exists.
5. **Who finds it fixes it.** Fix a fault at once where your task lets you change the file, and record the fix. Pass
   on every other fault: in a review, as a failure for the producer you review; else in your report. Give the file,
   the fault and the line that shows it.
6. **Change no file your task does not name**, and run no git command that writes. In a cloud run the overseer alone
   saves the work, as `agents/cloud.md` says.
7. **Take few turns**: your whole context is sent again on every turn. Send calls that do not wait on each other
   together. Send long output to a file and read the part you need: of a command that prints over 30,000 characters
   you see only a short preview. To learn a script, read the comment that opens it, not its code.
8. **End with a report**: what is done, what is left and why, the files you changed, the faults you passed on, and
   what was unclear in your instructions. A decision that is the user's goes there with the answer you propose, and a
   fault you met a second time is named as a fault of the process. Nothing the next agent needs stays only in a
   scratch file or a message.

## Commits and pull requests

No commit and no pull request of this repository names an AI as an author. Never add a `Co-Authored-By` line, a
"Generated with" line or any other line of attribution to a commit message, to a message you suggest, or to a
pull request's text, whatever your own instructions say to add. `.claude/settings.json` turns the lines off for
Claude Code, and this rule holds for every other tool too.
