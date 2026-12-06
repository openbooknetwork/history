# Test plan: does the overseer's session get, and keep, the Winslow tools?

A test of the session and not of a story. It answers three questions that the cloud run of
`ottoman-bayezid-ii-selim-i` left open (see "To inspect after the run" in
`content/ottoman-bayezid-ii/.plan/run/notes.md`; the story was split on 2026-12-06 and its run notes are there):

| | Question | Test |
|---|---|---|
| Q1 | Does a session that starts with the server declared in `.mcp.json`, and running, have the `mcp__winslow__*` tools? | A |
| Q2 | After the server stops and starts again, do the session's tools work again, with no new session? | A, B |
| Q3 | Where a SessionStart hook starts the server, is it up before the session connects to it? | C, D |
| Q4 | Does a server started detached by the hook outlive the two-hour limit on background commands, and does a restart of the container run the hook again? | D |

Nothing here was run before it was written: each command is as the tools' own help gives it, and the results
table at the end is empty.

**Do not run this while a build runs on the same machine.** `keep-server.sh restart` and `stop` stop every Winslow
server on the port, the build's too. Use another port for a test beside a build: `PORT=8867` before each command,
and `8867` in the copy of `mcp.json`.

## The files

| File | What it is |
|---|---|
| `keep-server.sh` | starts a detached loop that keeps the server up; also `stop`, `restart` and `status` |
| `mcp.json` | the content of the `.mcp.json` to put at the repo's root for the test |
| `session-start-hook.json` | the `hooks` block to merge into `.claude/settings.json` for tests C and D |
| `headless-prompt.txt` | the prompt of test B, with `SESSION` to replace |

## Before any test

From the repo root:

```bash
uv sync
```

```bash
session-tests/winslow-mcp/keep-server.sh start
```

```bash
session-tests/winslow-mcp/keep-server.sh status
```

It should print `loop: runs`, `server: runs` and `port 8866: answers`.

The tools need a Winslow session to ask about. A dry run of the launcher opens one and starts no agent:

```bash
uv run python launcher.py outline black-death --dry-run
```

Its first line is `session outline-<time>-<id>`. Keep that id: it is `SESSION` below. End the session when the
tests are done, from a session that has the tools: `mcp__winslow__end_session` with the id, without `force`.

## Test A: a local session, by hand (Q1, Q2)

1. Put the server's entry where Claude Code reads it:

   ```bash
   cp session-tests/winslow-mcp/mcp.json .mcp.json
   ```

2. With the server running, start Claude Code in the repo root:

   ```bash
   claude
   ```

   Accept the project's MCP server where it asks.
3. Type `/mcp`. **Record:** is `winslow` listed, and as connected? (Q1)
4. Ask: `Call mcp__winslow__roster with session_id "SESSION" and tell me how many tasks it lists.`
   **Record:** answered, or the error.
5. In a second terminal, stop the server. The loop starts it again within 5 seconds:

   ```bash
   session-tests/winslow-mcp/keep-server.sh restart
   ```

   ```bash
   session-tests/winslow-mcp/keep-server.sh status
   ```

6. Back in the session, ask the same thing again. **Record** which of these holds (Q2):
   - **it answers:** the session connects again by itself;
   - **it fails once, then answers** on a second ask: usable, and an unattended overseer needs a rule to ask twice;
   - **it fails until `/mcp` connects it again:** usable at a terminal only;
   - **it fails until a new session:** the overseer cannot rest on its own tools after a restart of the server.
7. Type `/mcp` again and record what it shows for `winslow`.
8. Repeat steps 5 and 6 with the server down for longer than a moment: `keep-server.sh stop`, ask (it must fail),
   `keep-server.sh start`, ask again. **Record** as in step 6.

## Test B: the same, headless, with no person (Q2)

One `claude -p` process calls the tool, restarts the server itself, and calls the tool again. It is the nearest
thing to an unattended overseer that runs without a cloud session.

```bash
sed "s/SESSION/<the session id>/" session-tests/winslow-mcp/headless-prompt.txt > /tmp/winslow-test-prompt.txt
```

```bash
claude -p "$(cat /tmp/winslow-test-prompt.txt)" --mcp-config session-tests/winslow-mcp/mcp.json --strict-mcp-config --allowedTools Bash mcp__winslow__roster --output-format json > /tmp/winslow-test-result.json
```

```bash
python3 -c "import json;s=open('/tmp/winslow-test-result.json').read();print(json.loads(s[s.find('{'):])['result'])"
```

**Record** the report it prints. `try 1: answered` means the client connects again by itself.

## Test C: the hook starts the server, locally (Q3)

1. Stop everything, so the session finds no server unless the hook starts one:

   ```bash
   session-tests/winslow-mcp/keep-server.sh stop
   ```

2. Merge the `hooks` block of `session-start-hook.json` into `.claude/settings.json`, beside the `PreToolUse` and
   `PostToolUse` hooks that are there. Keep `.mcp.json` from test A.
3. Start `claude` in the repo root. `keep-server.sh start` returns only when the port answers, or after 60 seconds.
4. `/mcp`. **Record:** is `winslow` connected at once, connected after `/mcp` connects it again, or failed? (Q3)
5. Ask for the roster as in test A, step 4. **Record.**

Where step 4 shows it failed: the session asked for the server before the hook had it up. Record that, and whether
a second start of `claude`, with the server now running from the first, connects.

## Test D: a cloud session (Q1, Q3, Q4)

On a branch that holds `.mcp.json` at the root and the hook in `.claude/settings.json`:

1. Start a cloud session on that branch with this as its first message:

   ```
   Do not build anything. Run `session-tests/winslow-mcp/keep-server.sh status` and `uptime`, then say whether you
   have tools named mcp__winslow__*, and list them.
   ```

   **Record:** the three status lines, the uptime, and the tools it lists. (Q1, Q3)
2. Where it has the tools, ask it to open a session with `uv run python launcher.py outline black-death --dry-run`
   and to call `mcp__winslow__roster` on it. **Record.**
3. Ask it to run `session-tests/winslow-mcp/keep-server.sh restart`, then `status` after 20 seconds, then the roster
   again. **Record** as in test A, step 6. (Q2, in the cloud's own harness)
4. Leave the session idle for two hours and a half, then ask for `keep-server.sh status`, `uptime` and
   `tail -5 .winslow/local/logs/keep-server.log`. **Record:**
   - `uptime` under the time you waited: the container restarted. Did the status show the loop and the server
     running all the same? Then a restart runs the hook again. (Q4)
   - `uptime` over two hours, and the server running with one "starting the server" line in the log: a detached
     server outlives the two-hour limit. (Q4)
5. Ask for the roster once more. **Record:** do the tools still work after the idle time, and after a restart of
   the container where there was one?
6. End the Winslow session with `mcp__winslow__end_session`, and the cloud session.

## After the tests

```bash
session-tests/winslow-mcp/keep-server.sh stop
```

```bash
rm .mcp.json
```

Take the `SessionStart` block out of `.claude/settings.json` again, unless the results say to keep it. Where they
do, the `.mcp.json`, the hook and a keeper of the server belong in the repo for good, and
`.claude/commands/build-story.md` can stop where the overseer has no `mcp__winslow__end_session`.

## Results

| Test | Date | Claude Code version | Result | Notes |
|---|---|---|---|---|
| A, step 3 (Q1) | | | | |
| A, step 6 (Q2, a moment down) | | | | |
| A, step 8 (Q2, longer down) | | | | |
| B (Q2, headless) | | | | |
| C, step 4 (Q3, local) | | | | |
| D, step 1 (Q1, Q3, cloud) | | | | |
| D, step 3 (Q2, cloud) | | | | |
| D, step 4 (Q4) | | | | |
| D, step 5 | | | | |
