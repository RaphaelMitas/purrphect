#!/usr/bin/env bash
set -euo pipefail

device="${1:?device: iphone, ipad, android-phone or android-tablet}"
captures="${2:?captures dir required}"
target="${3:?simulator udid or emulator serial required}"
flow="$(cd "$(dirname "$0")" && pwd)/store.yaml"
results="$captures/maestro-$device"
trap 'exit 130' INT TERM HUP

case "$device" in
  iphone | ipad)
    xcrun simctl ui "$target" appearance light
    xcrun simctl status_bar "$target" override --time "$(date -j -f "%F %T" "2026-12-30 09:41:00" "+%FT%T.000%z")" \
      --dataNetwork wifi --wifiMode active --wifiBars 3 --cellularMode active --cellularBars 4 --batteryState charged --batteryLevel 100
    ;;
  android-*)
    adb -s "$target" shell cmd uimode night no
    adb -s "$target" shell cmd statusbar send-disable-flag clock system-icons notification-icons
    ;;
esac

run() {
  rm -rf "$results"
  maestro --device "$target" test -e DEVICE="$device" --test-output-dir "$results" --debug-output "$results/debug" "$flow"
}

run || run

mkdir -p "$captures/$device"
find "$results" -name '*.png' ! -name 'screenshot-*' ! -path '*/debug/*' -exec cp {} "$captures/$device/" \;

if [ "$device" = ipad ]; then
  for f in "$captures/$device"/*.png; do
    w=$(sips -g pixelWidth "$f" | awk '/pixelWidth/ {print $2}')
    h=$(sips -g pixelHeight "$f" | awk '/pixelHeight/ {print $2}')
    if [ "$w" -lt "$h" ]; then sips --rotate 270 "$f" > /dev/null; fi
  done
fi
ls "$captures/$device"
