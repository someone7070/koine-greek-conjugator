#!/usr/bin/env bash
# Publish the committed public directory to the GitHub Pages branch.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
test "$(git branch --show-current)" = main
if [[ -n "$(git status --porcelain)" ]]; then
  echo "Commit or stash changes before publishing." >&2
  exit 1
fi
git push origin main
site_commit=$(git subtree split --prefix public)
git push origin "${site_commit}:refs/heads/gh-pages"
