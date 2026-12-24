#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PUBLIC="$ROOT/public"
rm -rf "$PUBLIC"
mkdir -p "$PUBLIC/data"
if [[ ! -f "$ROOT/books.json" || ! -d "$ROOT/data/books" ]]; then
  echo "Repository Bible data is missing: expected books.json and data/books/." >&2
  exit 1
fi
touch "$PUBLIC/.nojekyll"
cp "$ROOT/index.html" "$PUBLIC/index.html"
cp "$ROOT/books.json" "$PUBLIC/books.json"
cp -R "$ROOT/data/books" "$PUBLIC/data/books"
cp "$ROOT/DATASET-LICENSE.md" "$PUBLIC/DATASET-LICENSE.md"
cp "$ROOT/DEVIATIONS.md" "$PUBLIC/DEVIATIONS.md"
node "$ROOT/scripts/validate-data.mjs" "$PUBLIC"
echo "Build complete: published repository-local Bible dataset (66 books, 31,103 verses)."
