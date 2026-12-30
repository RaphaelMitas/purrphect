#!/usr/bin/env bash
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
apps_dir="$here/../../apps"
source "$here/devices.sh"

test_on_simulator() {
  xcrun simctl install "$3" "$2"
  cd "$apps_dir/$1" && pnpm e2e --device "$3"
}

test_on_emulator() {
  adb -s "$3" install "$2"
  cd "$apps_dir/$1" && pnpm e2e --device "$3"
}

run_ios() {
  app_path=$(bash "$here/build-ios-sim.sh" "$1")
  on_simulator "^iPad Air 13-inch" 27.0 test_on_simulator "$1" "$app_path"
}

run_android() {
  apk=$(bash "$here/build-android-apk.sh" "$1" "$emulator_abi")
  on_emulator aosp_atd pixel_7 test_on_emulator "$1" "$apk"
}

all_apps=$(bash "$here/apps.sh")
apps=
platforms=
for arg in "$@"; do
  if [ "$arg" = ios ] || [ "$arg" = android ]; then
    platforms="$platforms $arg"
  elif grep -qxF -- "$arg" <<< "$all_apps"; then
    apps="$apps $arg"
  else
    echo "Unknown argument $arg; use ios, android, or an app with E2E flows: ${all_apps//$'\n'/, }" >&2
    exit 2
  fi
done

lock_devices

for app in ${apps:-$all_apps}; do
  for platform in ${platforms:-ios android}; do
    "run_$platform" "$app"
  done
done
