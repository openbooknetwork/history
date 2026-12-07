#!/bin/sh
# Fails while git tracks a pack. A pack carries files that git ignores from one machine to another, on a branch:
# packs/ of story/tools/pack.py, and transcripts-pack/ and images-pack/ of the two older tools. None of them
# belongs on main or in a release. The workflows Check, Build and Deploy run this, from the repo root.
files=$(git ls-files packs transcripts-pack images-pack) || exit 1
[ -z "$files" ] && exit 0
echo "git tracks $(echo "$files" | wc -l | tr -d ' ') files of a pack, which is for transport alone:"
echo "$files" | sed 's|/.*||' | sort -u | sed 's|^|  |; s|$|/|'
echo "Remove them before the merge, and merge by squash:"
echo "  packs/: uv run python -m story.tools.pack drop, then commit the removal"
echo "  transcripts-pack/, images-pack/: git rm -r <folder>, then commit"
exit 1
