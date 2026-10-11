#!/usr/bin/env bash
# Bumps the asset version everywhere (cache busting for browsers and the service worker).
# Usage: ./scripts/bump-version.sh [new-version]
set -euo pipefail
cd "$(dirname "$0")/.."

OLD=$(sed -n "s/.*var v='\([0-9]*\)'.*/\1/p" version.js)
NEW="${1:-$((OLD + 1))}"

echo "$NEW" > VERSION
sed -i "s/var v='$OLD'/var v='$NEW'/" version.js
sed -i "s/const CACHE='eng-v[0-9]*'/const CACHE='eng-v$NEW'/" sw.js
sed -i -E "s/\?v=[0-9]+/?v=$NEW/g" *.html sw.js
echo "Version: $OLD -> $NEW"
