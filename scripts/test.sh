#!/bin/sh
# The tests of tests/, on every core at once. tests/validators/ takes hours and is left out: give one of its
# files by its path to run it. Every argument goes to pytest, and with a path of yours the default one is left out.
cd "$(dirname "$0")/.." || exit 1
for arg in "$@"; do
  case "$arg" in
    tests/*) exec uv run pytest -q -n auto "$@" ;;
  esac
done
exec uv run pytest tests --ignore=tests/validators -q -n auto "$@"
