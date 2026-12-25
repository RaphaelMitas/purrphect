#!/usr/bin/env bash
set -euo pipefail

base="${1:-}"
cd "$(dirname "$0")/../.."

changed() { ! git diff --quiet "$base" HEAD -- "$@"; }

for flows in apps/*/e2e/flows; do
  app=$(basename "${flows%/e2e/flows}")
  if [ -z "$base" ] || changed "apps/$app" || changed . ':!apps' ':(exclude,glob)*.md'; then
    echo "$app"
  fi
done
