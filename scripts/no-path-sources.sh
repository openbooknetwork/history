#!/bin/sh
# Fails while pyproject.toml takes a package from a folder beside this one. Such a source is for a package that is
# built together with this book, on a branch: `lisan = { path = "../lisan" }`. On main it breaks `uv sync` on
# every machine that has no such folder, a cloud run among them, and then no workflow starts and no test is
# collected, since the launcher imports the package. A package reaches main by its tag, as sozluk does.
# The workflow Check runs this for a pull request, from the repo root. It takes the file's path for its tests.
file=${1:-pyproject.toml}
found=$(grep -nE '^[A-Za-z0-9_.-]+[[:space:]]*=[[:space:]]*\{[^}]*\bpath[[:space:]]*=' "$file")
[ -z "$found" ] && exit 0
echo "$file takes a package from a folder beside this repository:"
echo "$found" | sed 's|^|  |'
echo "Before the merge: commit and push the package, tag it, and name the tag here as sozluk's is:"
echo '  <name> = { git = "https://github.com/openbooknetwork/<name>", tag = "v<version>" }'
echo "then run uv lock, and commit pyproject.toml and uv.lock."
exit 1
