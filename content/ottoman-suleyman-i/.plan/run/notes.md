# Notes of the run

- 2026-12-08: the session's `mcp__winslow__*` tools were missing at the start (connection refused); one search for `winslow` brought them, as "The server" in agents/cloud.md says.
- 2026-12-08: the session started on `ottoman-suleyman-i-brief`, which holds the brief; the run commits on a new branch `ottoman-suleyman-i-build`, since the start branch takes no commit.
- 2026-12-08: the first build "so no agent starts cold" ends with `error: content/ottoman-suleyman-i: no pages`: a story with a brief alone cannot be built yet.
- 2026-12-08: each agent record in .winslow/local/agents/*.json starts with a line of Claude Code's warning ("Ignoring 5 permissions.allow entries ... workspace has not been trusted"), so the file is no plain JSON; the cost is read with grep.
- 2026-12-08: the container was restarted between 05:25 and 05:56 UTC, during `build`: the launcher, its five agents at work and the server stopped with it, and the session's Winslow tools were lost. The SessionStart hook brought the server back; the files on disk stayed.
- 2026-12-08: after the restart the server restored the build session by itself, with `images: later`; the launcher was run again with `--session`. The two-hour limit on background commands stopped the overseer's wait on the launcher, not the launcher: check-ins by `send_later` took its place.
