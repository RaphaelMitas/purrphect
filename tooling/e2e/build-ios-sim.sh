#!/usr/bin/env bash
set -euo pipefail

app="${1:?app folder name required, e.g. dart}"
cd "$(dirname "$0")/../../apps/$app"

{
  pnpm expo prebuild --platform ios --no-install
  cd ios
  LANG=en_US.UTF-8 pod install
  name=$(basename ./*.xcworkspace .xcworkspace)
  args=(
    -workspace "$name.xcworkspace" -scheme "$name"
    -configuration Release -sdk iphonesimulator -derivedDataPath build
    CODE_SIGN_IDENTITY=- ARCHS=arm64 ONLY_ACTIVE_ARCH=YES build
  )
  if command -v xcbeautify > /dev/null; then
    xcodebuild "${args[@]}" | xcbeautify
  else
    xcodebuild -quiet "${args[@]}"
  fi
} >&2

echo "$PWD/build/Build/Products/Release-iphonesimulator/$name.app"
