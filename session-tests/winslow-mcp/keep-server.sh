#!/bin/bash
# Keeps a Winslow server up on a port, detached from the session that starts it.
#   keep-server.sh start    starts the loop if none runs, and returns at once
#   keep-server.sh stop     stops the loop and the server
#   keep-server.sh restart  stops the server alone: the loop starts it again within 5 seconds
#   keep-server.sh status   says whether the loop and the server run, and whether the port answers
# PORT is 8866 where it is not set. Run from the repo root. The log is .winslow/local/logs/keep-server.log.
PORT="${PORT:-8866}"
LOG=".winslow/local/logs/keep-server.log"
SERVE="winslow serve --endpoints mcp ws --port $PORT"
LOOP="keep-server.sh loop $PORT"

case "$1" in
  loop)
    while true; do
      if ! pgrep -f "$SERVE" > /dev/null; then
        echo "$(date -u +%FT%TZ) starting the server on $PORT" >> "$LOG"
        setsid nohup uv run $SERVE >> "$LOG" 2>&1 < /dev/null &
      fi
      sleep 5
    done ;;
  start)
    mkdir -p "$(dirname "$LOG")"
    if pgrep -f "$LOOP" > /dev/null; then echo "the loop runs already"; exit 0; fi
    setsid nohup "$0" loop "$PORT" > /dev/null 2>&1 < /dev/null &
    # wait until the port answers, 60 seconds at the most, so a hook returns with the server up
    for _ in $(seq 60); do
      curl -s -o /dev/null "http://127.0.0.1:$PORT/mcp" && { echo "the server answers on $PORT"; exit 0; }
      sleep 1
    done
    echo "the server does not answer on $PORT after 60 seconds, see $LOG"; exit 1 ;;
  stop)
    pkill -f "$LOOP"; pkill -f "$SERVE"; echo "stopped" ;;
  restart)
    pkill -f "$SERVE"; echo "$(date -u +%FT%TZ) the server was stopped by hand" >> "$LOG"; echo "server stopped: the loop starts it again" ;;
  status)
    pgrep -f "$LOOP" > /dev/null && echo "loop: runs" || echo "loop: does not run"
    pgrep -f "$SERVE" > /dev/null && echo "server: runs" || echo "server: does not run"
    curl -s -o /dev/null "http://127.0.0.1:$PORT/mcp" && echo "port $PORT: answers" || echo "port $PORT: does not answer" ;;
  *)
    echo "usage: keep-server.sh start|stop|restart|status"; exit 2 ;;
esac
