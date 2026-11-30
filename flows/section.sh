#!/bin/sh
# Builds one section of a story: the build workflow, run again while a run of it did some work. Run from anywhere:
#   flows/section.sh <story> <section's three digits>
# A pass does what is left: the first runs, then each fix with the recheck it brings. It ends with the status
# of the last pass, which is 0 once every task is done. Where it is not, the tasks say why: the task `rulings`
# shows what waits for a person.
[ $# -eq 2 ] || { echo "usage: flows/section.sh <story> <section's three digits>" >&2; exit 2; }
cd "$(dirname "$0")" || exit 2
runs() { cat ../content/*/"$1"/.plan/log/"$2".jsonl ../content/"$1"/.plan/log/"$2".jsonl 2>/dev/null | grep -c '"type":"end"'; }
for pass in 1 2 3 4 5 6; do
  echo "== pass $pass"
  before=$(runs "$1" "$2")
  uv run winslow run --mode headless --workflow old-build --story "$1" --section "$2"; status=$?
  # every task is done, or the pass ran nothing: another pass would find the same
  [ $status -eq 0 ] || [ "$(runs "$1" "$2")" = "$before" ] && exit $status
done
echo "work is still due after 6 passes" >&2
exit 1
