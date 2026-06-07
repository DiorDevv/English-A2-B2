#!/bin/bash
# Usage: ./scripts/bump-version.sh
# Updates version in VERSION, version.js, and all HTML/SW files
set -e
OLD=$(cat VERSION)
NEW=$((OLD + 1))
echo "$NEW" > VERSION
echo "Bumping version: $OLD → $NEW"
sed -i "s/var v='$OLD'/var v='$NEW'/" version.js
for f in sw.js *.html; do
  sed -i "s/?v=$OLD/?v=$NEW/g" "$f"
done
echo "Done! All files updated to v$NEW"
