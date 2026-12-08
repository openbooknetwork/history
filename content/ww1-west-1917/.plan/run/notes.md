# Run notes: ww1-west-1917, cloud run of 8 Dec 2026

- 8 Dec: the session started without `mcp__winslow__*` tools (connection refused); one search for `winslow` brought them, as agents/cloud.md says.
- 8 Dec: `harita sources` reports two addresses of dhm.de (LeMO) as FAILED and ends with status 1, in two tries; their `.txt` files are in `.references/` all the same and the source map reads them.
- 8 Dec: the first build before `outline` ends with `error: content/ww1-west-1917: no pages`: the story is a brief alone, so no agent can start warm from it.
- 8 Dec: the session's instructions name `ww1-west-1917-brief` as the branch to work on, and it is also the branch the session started from, where /build-story allows no commit. One commit, the run notes (84a769ef), went to it before this was seen; it stays. The run saves on `ww1-west-1917-build` from here, and the pull request goes into `ww1-west-1917-brief`.
- 8 Dec: a stop hook of the session asks for a commit whenever a file is untracked, also in the middle of a step; the saves between steps answer it.
