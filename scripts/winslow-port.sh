#!/bin/bash
# Prints the port of this checkout's Winslow server: WINSLOW_PORT, else the number in the file .winslow/port that
# scripts/worktree.mjs writes into a worktree, else 8866, the main checkout's. launcher.py reads the same.
cd "$(dirname "$0")/.." || exit 2
port="${WINSLOW_PORT:-$(cat .winslow/port 2>/dev/null)}"
[[ "$port" =~ ^[0-9]+$ ]] || port=8866
echo "$port"
