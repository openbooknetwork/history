# Cloud runs

For a story built in a cloud session, where no user sits at the terminal. `agents/overseer.md` holds, with the
changes below. Do not stop to ask the user: the run ends with the pull request you open.

## Rulings

Every point where the overseer waits for the user is yours to rule: a section that rests on `wikipedia` alone at
`survey`, the brief at `final-brief`, the page lists at `pre-plan-check`, a `thin` claim at `research`, an
`unsourced` name, and a failure that a producer declined, at `rule-declined`. Take the careful side: drop a claim
no strong source carries, take phase pages out where the positions would be a guess, and uphold a declined failure
where you are in doubt, as `agents/declined.md` says. Write each ruling where its task's file says, and also into
`decisions.md` as `cloud ruling: <what> — <reason>`, so the review reads them in one place. The tool of
`rule-declined` writes its own line there, `ruling on a declined failure`, and you add none.

A source of the story's lists that `harita sources` cannot fetch is no ruling of yours: the run is aborted before
its first launcher, as "Every source, or no run" in `/build-story` says. An address a researcher finds during the
research and cannot fetch is ruled as above: the section goes on with what was read, and the unread address
goes into `decisions.md` as a `cloud ruling`.

The read on a phone moves after the pull request: the user pulls the branch and reads the story with
`npm run dev -- --story <story>`. The story is a draft, so a dev server that names no story leaves it out.

## The server

You do not run `winslow serve`. The SessionStart hook of `.claude/settings.json` runs
`scripts/keep-server.sh start` as the session starts, in a cloud session alone. It starts a detached loop that
looks for the server every 5 seconds and starts it again where it is gone, so a server the memory limit stops is
back within seconds. The launcher waits for it and goes on by itself. In the run of 5 Dec 2026 a detached server
ran seven hours, past the two-hour limit on background commands.

The session looks for the server before the hook has it up: in a test in a cloud session on
8 Dec 2026, the first connection was refused, and the tools came when the session searched for them. So where you
have no `mcp__winslow__*` tools as the session starts and `scripts/keep-server.sh status` says the port answers,
search your tools for `winslow` once, and look again. Abort only where they are still missing after that.

- The hook needs `uv` and the `.venv` that `uv sync` makes. The environment's setup script has to make both, since
  `UV_NO_SYNC` is set here. Without them `start` fails after 60 seconds and prints the end of the log.
- Never run `scripts/keep-server.sh stop` or `restart`: each stops the server while agents work with it.
- Where a call of your `mcp__winslow__*` tools fails, or the launcher says the server does not answer for more
  than a minute: run `scripts/keep-server.sh status`, then `scripts/keep-server.sh start`, and try again. `start`
  does nothing where the loop runs already. This is also the first thing to do after a restart of the container,
  which stops the loop with everything else.
- The loop sees a server that is gone, not one that hangs. A server that runs and does not answer may be waiting
  on a slow check, which can take 15 minutes. After 20 minutes without an answer, abort as "Tools that fail
  later" in `/build-story` says, and write it to `run/notes.md`.
- Claude Code's docs say the hook runs again each time the session resumes, so a container that was paused and
  taken away should get its loop back. `start` does nothing where the loop runs already.
- A cloud session loads `.mcp.json` and the project's hooks only where it holds this one repository and is not a
  thread of a claude.ai project. Started any other way, you have no tools and the run aborts.
- The log is `.winslow/local/logs/keep-server.log`.

## Builds

A background command stops after two hours, so a dev server does not last the run. No server is shared: each
agent builds the story once into an `--out` folder of its own and serves that static build, as "Checking a story"
in `agents/pages.md` says.

No build of a cloud run is `--strict`: the story keeps its placeholders, as "Images" below says, and a strict
build stops at the first of them. At `story` run `./node_modules/.bin/harita build --story <story>`.

## Commits

You make the commits, on the story's branch, which is named by the story's id, and never on `main`. Where the
session started on another branch, `/build-story` switched to the story's before the first run. Make them with
`uv run python -m story.tools.save <story> --shared --message "<text>" --push [--also <path> ...]`, the one
program that runs `git add`, `commit` and `push`. No other agent runs a `git` command that writes. Give `--shared`
in every save: it takes what the story's agents change outside its folder, which is `site.yaml`, `content/shared/`
and the files of another story whose zone or image moved there. Without it the branch lists no story, lacks the
shared images' `image.yaml` and holds a moved zone twice. It takes all of `content/shared/` and `site.yaml`, so
what another run left there unsaved goes into your commit too: a cloud session builds one story, so nothing
should be there.

At the end of each step:

1. Copy the agents' cost records, `.winslow/local/agents/*.json` and `.winslow/local/agents/costs.jsonl`, into
   `content/<story>/.plan/run/`.
2. Run `uv run python -m story.tools.transcripts_pack pack`. It adds what is new among the session's transcripts
   to `transcripts-pack/`. The transcripts end with the session, and they say why a step cost what it did.
3. Run `uv run python -m story.tools.pack pack all --story <story>`. It adds what is new among the story's review
   rounds, the snapshots they name, its Wikipedia files, its image originals and its agents' records to `packs/`, as
   "Packs" in `agents/overseer.md` says. It adds the references too, sealed, where the environment holds their key in
   `STORY_PACK_KEY`, and passes over them where it does not: make no key in a cloud session. Whoever goes on with the
   story on another machine needs them: the build that finds the images runs there.
4. Save with the step's name in the message, `--shared`, `--also transcripts-pack packs`, and `--push`. The branch then
   reads as the plan unfolded, and a container that is taken away loses one step at the most.

Where the story's branch holds a folder `packs/<kind>/<story>/`, of any kind, unpack it before
`harita sources` and the launcher's first run, as "Packs" says. Where the unpack ends with status 1, abort: nobody is
there to ask.

The reviewer runs `uv run python -m story.tools.transcripts_pack unpack` and
`uv run python -m story.tools.pack unpack all --story <story>` after pulling the branch. The merge is made on a
machine and not with GitHub's button: on `main`, `git merge --squash <branch>`, then
`uv run python -m story.tools.pack drop`, then `git commit`. The drop clears both folders and the records of step 1.
The pull request's check `packs` stays red: a pack is for transport, and `scripts/no-packs.sh` keeps it off `main`
and out of a release.

## Images

A cloud run finds no image. Wikimedia Commons refuses the address a cloud container leaves by, for hours at a
time, so the build is started with `--images later`, as "A build that finds its images later" in
`agents/overseer.md` says. You search no image, add none and write no `none` for a placeholder. Where the story
came with images, step 3 of "Commits" packs their originals with the rest.

- Write `draft: true` into `content/<story>/story.yaml` before the launcher's first run of `build`, and save it.
- The story passes `story` as that part says: by a build without `--strict`.
- The user finds the images afterwards, on a machine that reaches Commons.

## The pull request

Open the pull request when the story passes `story`, or when the launcher ends with work left that you cannot
clear, or when you abort after a launcher has run, as "Tools that fail later" in `/build-story` says.

1. Push the branch.
2. Open the pull request yourself, into `main`, with the built-in GitHub tools or
   `gh api repos/{owner}/{repo}/pulls`: `gh pr create` is refused in a cloud session. Open it as a draft, always:
   the story has no images yet.
3. Its text lists every `cloud ruling` and every `ruling on a declined failure` of `decisions.md`, what was left
   out, every task the launcher left with its message, and the two unpack commands, of the transcripts and of the
   story's packs. It also says:
   - the images are still to be found, with the command of "A build that finds its images later" in
     `agents/overseer.md`;
   - `story.yaml` holds `draft: true` until then, and `npm run dev -- --story <story>` shows the story;
   - the translations come after the images;
   - it is merged by squash once `transcripts-pack/` and `packs/` are removed, and its check `packs` is red
     until then.

   It names no AI as an author.
4. Report the story, its page count and the pull request's link.
