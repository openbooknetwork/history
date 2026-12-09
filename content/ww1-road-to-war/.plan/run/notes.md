# Run notes: ww1-road-to-war, cloud run of 8 Dec 2026

- The session's first connection to Winslow was refused (ECONNREFUSED); the tools came after one search for `winslow`.
- The session started on `ww1-road-to-war-brief`, which the harness also names as the branch to develop on; `/build-story` forbids commits there, so the run works on a new branch `ww1-road-to-war-build`.
- `harita sources`: all 20 articles of encyclopedia.1914-1918-online.net fail with a bot check, in two tries. The Wikipedia files and the 8 other references were fetched.
- The first build before `outline` ends with `error: content/ww1-road-to-war: no pages`: the story has a brief alone, so no agent could be warmed by it.
- plan: a failure of section 010's plan check lay in map-design.yaml, which its producer does not own; no task sends it to the map architect, so the overseer changed the design by hand and ran the launcher again.
- plan: a producer's task that is BLOCKED with 'actioned, but the work is the version that failed' starts no agent on a new launcher run, even after the file it waited for changed; the overseer made the producer's change itself.
- build: the container was restarted minutes into the build's first launcher run; the map keeper's session was lost. The server's loop came back by itself, the Winslow session was still live, and the launcher was run again with --session, detached this time so a background command's two-hour limit does not stop it.
- build: the container was restarted a second time, about 2 h 40 min into the map keeper's session, which was lost with 56 zone files on disk; the launcher was run a third time. The overseer now waits in the foreground between launcher checks, in case a session whose turn has ended counts as idle.
