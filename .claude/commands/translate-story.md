---
description: Translate a finished story into the languages typed, as its overseer. Runs the translation workflow
argument-hint: <story id> --source <claude|cloudflare> --languages <code> [<code> ...] [--into-stamped] [--spend-up-to <neurons>]
arguments: [story]
disable-model-invocation: true
---

Translate the story `$story` with this repo's pipeline. The arguments as typed: $ARGUMENTS

You are the overseer. Read "Translations" in agents/overseer.md, and follow it. No other part of that file holds
for this workflow: what it says of a build's run and of a session left open is not for a translation.

- The source, the languages and `--spend-up-to` are what the user typed in this command, and nothing else.
  You never add, change or drop one.
- **The server is the user's.** For this workflow you never start a Winslow server and never stop one: the user
  started it, from a shell of the user's own. Where none answers on the port `scripts/winslow-port.sh` prints,
  stop and say so.
- **Two variables, with Cloudflare as the source.** `CLOUDFLARE_TRANSLATION_TOKEN` is in the server's shell
  alone. `CLOUDFLARE_ACCOUNT_ID`, the id of the Cloudflare account, is in the server's shell and in yours: it
  is no secret. Where it is missing the run ends with a line that names it: stop and say so. You set neither.
- **Run.** `uv run python launcher.py translation $ARGUMENTS`, once, in the background with its output in a
  file. Its first line is `session <id>`. It checks every task, runs the tasks Winslow does itself, and starts
  each agent as a process of its own. It ends by itself, when no task asks for work and no agent is at work, and
  its last lines say what is left. A task is done when its check says so.
- Where the launcher ends with a line that starts with `waits:` or `stuck:`, or with any task that is not
  completed, the run is over. You start no agent of any kind, you run no command but the reads of your
  report, and you run the launcher no second time. You dispatch no `translator` and no
  `translation-reviewer` by hand, in any run of this command.
- **Done** means: every task of `translation` is completed. The stamp of each language is Winslow's, after its
  review and its checks. You run no command with `--stamp`.
- **The session.** When the launcher has ended, end its session: the tool `end_session` with the id of the
  launcher's first line, without `force`. Do this whether the run is done or not. A later run starts a session of
  its own and reads the disk, so an open session holds nothing a later run needs. Ending it starts nothing and
  changes no file of the story.
- Commits are the user's: when you are done, give one commit command that names the files of the stamped
  languages alone. It names `story.yaml` only when every language the file lists has its stamps. Where one
  does not, the command leaves `story.yaml` out and you say which languages wait.

Your report gives the launcher's last lines word for word, the neurons used and left as
`python -m lisan budget` prints them, and what each agent cost.
