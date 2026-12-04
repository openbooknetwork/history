# Cloud runs

For a story built in a cloud session, where no user sits at the terminal. `agents/overseer.md` holds, with the
changes below. Do not stop to ask the user: the run ends with the pull request you open.

## Rulings

Every point where the overseer waits for the user is yours to rule: a section that rests on `wikipedia` alone at
`survey`, the brief at `final-brief`, the page lists at `pre-plan-check`, a `thin` claim at `research`, and an
`unsourced` name. Take the careful side: drop a claim no strong source carries, and take phase pages out where
the positions would be a guess. Write each ruling where its task's file says, and also into `decisions.md` as
`cloud ruling: <what> — <reason>`, so the review reads them in one place.

An address the researcher cannot fetch is ruled the same way: the section goes on with what was read, and the
unread address goes into `decisions.md` as a `cloud ruling`.

The read on a phone moves after the pull request: the user pulls the branch and reads the story with
`npm run dev`.

## Builds

A background command stops after two hours, so a dev server does not last the run. No server is shared: each
agent builds the story once into an `--out` folder of its own and serves that static build, as "Checking a story"
in `agents/pages.md` says.

The store holds no upload of a new story before the maintainer's, and the strict build fails on that alone. At
`story` run `./node_modules/.bin/harita build --strict --no-store --story <story>`, which runs every strict check
and leaves the store unasked.

## Commits

You make the commits, on the session's branch and never on `main`. Make them with
`uv run python -m story.tools.save <story> --message "<text>" --push [--also <path> ...]`, the one program that
runs `git add`, `commit` and `push`. No other agent runs a `git` command that writes.

At the end of each step:

1. Copy the agents' cost records, `.winslow/local/agents/*.json` and `.winslow/local/agents/costs.jsonl`, into
   `content/<story>/.plan/run/`.
2. Run `uv run python -m story.tools.transcripts_pack pack`. It adds what is new among the session's transcripts
   to `transcripts-pack/`. The transcripts end with the session, and they say why a step cost what it did.
3. Save with the step's name in the message, `--also transcripts-pack`, and `--push`. The branch then reads as
   the plan unfolded, and a container that is taken away loses one step at the most.

The reviewer runs `uv run python -m story.tools.transcripts_pack unpack` after pulling the branch, and removes
the folder with `images-pack/` before the merge by squash.

## Images

Add images with `harita image <url>` as `agents/images.md` says. The originals travel with the pull request:
Wikimedia Commons throttles bulk downloads, so nobody fetches them again. When the story passes `story`, run
`uv run python -m story.tools.images_pack pack`, which collects every original on disk into `images-pack/` as
archives under GitHub's file size limit, and commit `images-pack/` on the branch.

The reviewer runs `uv run python -m story.tools.images_pack unpack` after pulling the branch. It restores each
original into its folder and checks it against the `sha256` of its `image.yaml`. The reviewer then removes
`images-pack/` in one more commit. The pull request is merged by squash after that, since a merge commit or a
rebase copies the pack into the history of `main`.

## The pull request

Open the pull request when the story passes `story`, with `name-forms` and `translation` where translations were
asked, or when the launcher ends with work left that you cannot clear.

1. Pack the images as above, and push the branch.
2. Open the pull request yourself, into the branch the session started from, with the built-in GitHub tools or
   `gh api repos/{owner}/{repo}/pulls`: `gh pr create` is refused in a cloud session. Open it as a draft where the
   story did not pass.
3. Its text lists every `cloud ruling` of `decisions.md`, what was left out, every task the launcher left with its
   message, and the unpack commands. It says that it is merged by squash once the packs are removed. It names no
   AI as an author.
4. Report the story, its page count and the pull request's link.
