#!/usr/bin/env bash
e2e="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

export MAESTRO_CLI_NO_ANALYTICS=1
export MAESTRO_DRIVER_STARTUP_TIMEOUT=240000
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
maestro_bin=$(bash "$e2e/maestro.sh")
export PATH="$maestro_bin:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$PATH"

case "$(uname -m)" in
  arm64 | aarch64) emulator_abi=arm64-v8a ;;
  *) emulator_abi=x86_64 ;;
esac

lock_devices() {
  lock="$HOME/.cache/purrphect-e2e.lock"
  mkdir -p "$HOME/.cache"
  if ! mkdir "$lock" 2> /dev/null; then
    echo "Another device run holds $lock; remove it if none is running." >&2
    exit 1
  fi
  trap 'rmdir "$lock" 2> /dev/null || true' EXIT
  trap 'exit 143' TERM HUP
}

on_simulator() (
  device="$1" app="$2"
  shift 2

  udid=$(bash "$e2e/ios-simulator.sh" "$device")
  cleanup() {
    trap '' INT TERM HUP
    xcrun simctl shutdown "$udid" 2> /dev/null || true
    xcrun simctl delete "$udid" || true
  }
  trap cleanup EXIT
  trap 'exit 130' INT TERM HUP

  xcrun simctl bootstatus "$udid"
  xcrun simctl install "$udid" "$app"
  "$@" "$udid"
)

on_emulator() (
  variant="$1" profile="$2" apk="$3"
  shift 3

  image="system-images;android-35;$variant;$emulator_abi"
  avd=purrphect-e2e
  port=5580
  serial="emulator-$port"

  if adb devices | grep "^${serial}[[:space:]]" > /dev/null; then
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

  [ -d "$ANDROID_HOME/system-images/android-35/$variant/$emulator_abi" ] || sdkmanager --install "$image"
  echo no | avdmanager create avd --force --name "$avd" --package "$image" --device "$profile" > /dev/null

  emulator -avd "$avd" -port "$port" -no-window -no-snapshot -gpu swiftshader_indirect -noaudio -no-boot-anim \
    -camera-back none > /dev/null 2>&1 &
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
  "$@" "$serial"
)
