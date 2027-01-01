#!/usr/bin/env bash
set -euo pipefail

source "$(dirname "$0")/devices.sh"

run_flows() { cd "$e2e/../../apps/$1" && pnpm e2e --device "$2"; }

run_ios() {
  app_path=$(bash "$e2e/build-ios-sim.sh" "$1")
  on_simulator "^iPad Air 13-inch" "$app_path" run_flows "$1"
}

run_android() {
  apk=$(bash "$e2e/build-android-apk.sh" "$1" "$emulator_abi")
  on_emulator aosp_atd pixel_7 "$apk" run_flows "$1"
}

all_apps=$(bash "$e2e/apps.sh")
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
