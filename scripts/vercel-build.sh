#!/usr/bin/env bash
# Vercel build: run DB migrations, then publish only the frontend files.
# Anything outside public/ (backend source, configs) is never served statically.
set -euo pipefail
cd "$(dirname "$0")/.."

node backend/scripts/migrate.js

rm -rf public
mkdir -p public
cp *.html manifest.json sw.js version.js icon-*.png public/
cp -r css js data public/
echo "Static output: $(find public -type f | wc -l) files"
