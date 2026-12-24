#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$ROOT/.build-tmp"
PUBLIC="$ROOT/public"
rm -rf "$WORK" "$PUBLIC"
mkdir -p "$WORK" "$PUBLIC"
ARCHIVE="$WORK/dataset.zip"
URL="https://codeload.github.com/Ezra-Zhao/bible-cuv-dataset/zip/refs/heads/main"
echo "Downloading the upstream CUV dataset..."
curl --fail --location --silent --show-error --retry 3 --connect-timeout 20 "$URL" -o "$ARCHIVE"
unzip -q "$ARCHIVE" -d "$WORK"
DATA_ROOT="$(find "$WORK" -mindepth 1 -maxdepth 1 -type d -name 'bible-cuv-dataset-*' | head -n 1)"
if [[ -z "${DATA_ROOT:-}" || ! -f "$DATA_ROOT/books.json" || ! -d "$DATA_ROOT/data/books" ]]; then
  echo "Dataset archive structure is incomplete." >&2; exit 1
fi
touch "$PUBLIC/.nojekyll"
cp "$ROOT/index.html" "$PUBLIC/index.html"
cp "$DATA_ROOT/books.json" "$PUBLIC/books.json"
mkdir -p "$PUBLIC/data"
cp -R "$DATA_ROOT/data/books" "$PUBLIC/data/books"
cp "$DATA_ROOT/DATASET-LICENSE.md" "$PUBLIC/DATASET-LICENSE.md"
cp "$DATA_ROOT/DEVIATIONS.md" "$PUBLIC/DEVIATIONS.md"
node "$ROOT/scripts/validate-data.mjs" "$PUBLIC"
echo "Build complete: public/ contains the page and validated 66-book dataset."
