#!/usr/bin/env bash
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
source "$here/../../../tooling/e2e/devices.sh"

captures=$(mktemp -d)
capture() { bash "$here/capture.sh" "$1" "$captures" "$2" "$3"; }

lock_devices
export EXPO_PUBLIC_DEMO=1

app=$(bash "$e2e/build-ios-sim.sh" dart)
apk=$(bash "$e2e/build-android-apk.sh" dart "$emulator_abi")

on_simulator "^iPhone [0-9]+ Pro Max$" 27.0 capture iphone "$app"
on_simulator "^iPad Pro 13-inch" 27.0 capture ipad "$app"
on_emulator google_apis pixel_7_pro capture android-phone "$apk"
on_emulator google_apis pixel_tablet capture android-tablet "$apk"

pnpm --filter @purrphect/store-assets exec playwright install chromium
pnpm --filter @purrphect/store-assets compose "$captures"
pnpm --filter @purrphect/store-assets feature
rm -rf "$captures"
