#!/usr/bin/env bash
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
apps_dir="$here/../../apps"

export EXPO_PUBLIC_E2E=1
export MAESTRO_CLI_NO_ANALYTICS=1
export MAESTRO_DRIVER_STARTUP_TIMEOUT=240000

run_ios() (
  app="$1"
  udid=$(bash "$here/ios-simulator.sh" "^iPad Air 13-inch")
  cleanup() {
    trap '' INT TERM HUP
    xcrun simctl shutdown "$udid" 2> /dev/null || true
    xcrun simctl delete "$udid" || true
  }
  trap cleanup EXIT
  trap 'exit 130' INT TERM HUP

  app_path=$(bash "$here/build-ios-sim.sh" "$app")
  xcrun simctl bootstatus "$udid"
  xcrun simctl install "$udid" "$app_path"
  cd "$apps_dir/$app" && pnpm e2e --device "$udid"
)

run_android() (
  app="$1"
  export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
  export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$PATH"
  case "$(uname -m)" in
    arm64 | aarch64) abi=arm64-v8a ;;
    *) abi=x86_64 ;;
  esac
  image="system-images;android-35;aosp_atd;$abi"
  avd=purrphect-e2e
  port=5580
  serial="emulator-$port"

  if adb devices | grep "^$serial[[:space:]]" > /dev/null; then
    echo "$serial is already running; stop it first." >&2
    exit 1
  fi

  emulator_pid=
  cleanup() {
    trap '' INT TERM HUP
    if [ -n "$emulator_pid" ]; then
      adb -s "$serial" emu kill > /dev/null 2>&1 || kill "$emulator_pid" 2> /dev/null || true
      for _ in $(seq 30); do
        kill -0 "$emulator_pid" 2> /dev/null || break
        sleep 1
      done
      kill -9 "$emulator_pid" 2> /dev/null || true
    fi
    avdmanager delete avd --name "$avd" > /dev/null 2>&1 || true
  }
  trap cleanup EXIT
  trap 'exit 130' INT TERM HUP

  [ -d "$ANDROID_HOME/system-images/android-35/aosp_atd/$abi" ] || sdkmanager --install "$image"
  echo no | avdmanager create avd --force --name "$avd" --package "$image" --device pixel_7 > /dev/null

  apk=$(bash "$here/build-android-apk.sh" "$app" "$abi")

  emulator -avd "$avd" -port "$port" -no-window -no-snapshot -noaudio -no-boot-anim -camera-back none \
    > /dev/null 2>&1 &
  emulator_pid=$!

  tries=150
  until [ "$(adb -s "$serial" shell getprop sys.boot_completed 2> /dev/null | tr -d '\r')" = 1 ]; do
    kill -0 "$emulator_pid" 2> /dev/null || { echo "The emulator exited before it finished booting." >&2; exit 1; }
    tries=$((tries - 1))
    [ "$tries" -gt 0 ] || { echo "$serial did not finish booting." >&2; exit 1; }
    sleep 2
  done
  for scale in window_animation_scale transition_animation_scale animator_duration_scale; do
    adb -s "$serial" shell settings put global "$scale" 0
  done

  adb -s "$serial" install "$apk"
  cd "$apps_dir/$app" && pnpm e2e --device "$serial"
)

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

lock="$HOME/.cache/purrphect-e2e.lock"
mkdir -p "$HOME/.cache"
if ! mkdir "$lock" 2> /dev/null; then
  echo "Another E2E run holds $lock; remove it if none is running." >&2
  exit 1
fi
trap 'rmdir "$lock" 2> /dev/null || true' EXIT
trap 'exit 143' TERM HUP

for app in ${apps:-$all_apps}; do
  for platform in ${platforms:-ios android}; do
    "run_$platform" "$app"
  done
done
