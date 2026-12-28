#!/usr/bin/env bash
# Sync canonical GitHub tree → Origin publish folder (cotswolds-app).
# Run from repo root after committing to lay162/Cotswolds-Connect.
# Does NOT push Origin; operator copies into lauren-moore/cotswolds-connect and commits there.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="${1:-}"

if [[ -z "$DEST" ]]; then
  echo "Usage: $0 /path/to/lauren-moore/cotswolds-connect/cotswolds-app"
  echo "Copies app sources excluding node_modules, .next, data/local, .git"
  exit 1
fi

rm -rf "$DEST"
mkdir -p "$DEST"
tar -C "$ROOT" \
  --exclude=node_modules \
  --exclude=.next \
  --exclude=data/local \
  --exclude=.git \
  -cf - . | tar -xf - -C "$DEST"

echo "Synced $ROOT → $DEST"
echo "Next: commit and push in the Origin publish repository, then republish on Grok Build."