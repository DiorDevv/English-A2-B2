#!/bin/bash
# Usage: ./scripts/bump-version.sh
# Updates version, commits, and pushes
set -e
MSG="${1:-yangilanish}"
OLD=$(cat VERSION)
NEW=$((OLD + 1))
echo "$NEW" > VERSION
sed -i "s/var v='$OLD'/var v='$NEW'/" version.js
for f in sw.js *.html; do
  sed -i "s/?v=$OLD/?v=$NEW/g" "$f"
done
git add -A
git commit -m "v$NEW: $MSG"
git push
echo "✅ v$NEW deployed: $MSG"
