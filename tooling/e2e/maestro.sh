#!/usr/bin/env bash
set -euo pipefail

version=2.12.1
cache="$HOME/.cache/purrphect"
home="$cache/maestro-$version"

if [ ! -x "$home/bin/maestro" ]; then
  mkdir -p "$cache"
  download=$(mktemp -d "$cache/download.XXXXXX")
  trap 'rm -rf "$download"' EXIT
  curl -fsSL -o "$download/maestro.zip" \
    "https://github.com/mobile-dev-inc/maestro/releases/download/cli-$version/maestro.zip"
  unzip -q "$download/maestro.zip" -d "$download"
  mv "$download/maestro" "$home"
fi

echo "$home/bin"
