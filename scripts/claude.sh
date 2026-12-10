#!/bin/bash
# Starts Claude Code in this checkout with its own Winslow server: scripts/claude.sh [arguments of claude]
# .mcp.json names the server by WINSLOW_PORT, which Claude Code reads from the shell that starts it and from
# nowhere else. So a worktree's session is started with this script, never with a bare `claude`: a bare one
# reaches the main checkout's server on 8866. The server is started first where none answers, so the session has
# its Winslow tools from its first turn. Its log is .winslow/local/logs/server.log.
cd "$(dirname "$0")/.." || exit 2
export WINSLOW_PORT="$(scripts/winslow-port.sh)"
if ! curl -s --max-time 3 -o /dev/null "http://127.0.0.1:$WINSLOW_PORT/mcp"; then
  mkdir -p .winslow/local/logs
  nohup uv run winslow serve --endpoints mcp ws --port "$WINSLOW_PORT" >> .winslow/local/logs/server.log 2>&1 < /dev/null &
  for _ in 1 2 3 4 5 6 7 8 9 10; do
    curl -s --max-time 2 -o /dev/null "http://127.0.0.1:$WINSLOW_PORT/mcp" && break
    sleep 1
  done
fi
exec claude "$@"
