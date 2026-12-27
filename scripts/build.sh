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
node "$ROOT/scripts/generate-qr.mjs"
cp "$ROOT/index.html" "$PUBLIC/index.html"
if [[ -f "$ROOT/passages-index.json" ]]; then cp "$ROOT/passages-index.json" "$PUBLIC/passages-index.json"; fi
if [[ -d "$ROOT/passages" ]]; then cp -R "$ROOT/passages" "$PUBLIC/passages"; fi
cp "$ROOT/books.json" "$PUBLIC/books.json"
cp -R "$ROOT/data/books" "$PUBLIC/data/books"
if [[ -d "$ROOT/assets" ]]; then cp -R "$ROOT/assets" "$PUBLIC/assets"; fi
if [[ -f "$ROOT/favicon.svg" ]]; then cp "$ROOT/favicon.svg" "$PUBLIC/favicon.svg"; fi
if [[ -f "$ROOT/share-card.svg" ]]; then cp "$ROOT/share-card.svg" "$PUBLIC/share-card.svg"; fi
cp "$ROOT/DATASET-LICENSE.md" "$PUBLIC/DATASET-LICENSE.md"
cp "$ROOT/DEVIATIONS.md" "$PUBLIC/DEVIATIONS.md"
node "$ROOT/scripts/check-inline-js.mjs" "$ROOT/index.html"
node "$ROOT/scripts/validate-data.mjs" "$PUBLIC"
echo "Build complete: published repository-local Bible dataset (66 books, 31,103 verses)."
