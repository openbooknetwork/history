#!/bin/sh
# The tests of tests/, on every core at once. Every argument goes to pytest: a file, or `-k <words>`.
# tests/validators/ takes hours and is left out (pyproject.toml): give one of its files by its path to run it.
cd "$(dirname "$0")/.." || exit 1
exec uv run pytest -q -n auto "$@"
