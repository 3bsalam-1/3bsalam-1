#!/usr/bin/env bash
# Commits files to main. Usage: save.sh "message" path...
# It downloads only the newest commit, because this repo has a very long history and other
# workflows may push at the same moment.
set -euo pipefail
message=$1; shift
copy=$(mktemp -d)
cp -r --parents "$@" "$copy"
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
for try in 1 2 3 4 5; do
  git fetch --quiet --depth 1 origin main
  git reset --quiet --hard FETCH_HEAD
  cp -r "$copy/." .
  git add "$@"
  if git diff --cached --quiet; then echo "Nothing changed"; exit 0; fi
  git commit --quiet -m "$message"
  if git push --quiet origin HEAD:main; then echo "Saved"; exit 0; fi
  sleep 5
done
echo "Could not save after 5 tries"; exit 1
