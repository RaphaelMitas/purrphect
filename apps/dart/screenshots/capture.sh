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
    on_device() { adb -s "$target" shell "$@"; }
    first_boot_has_reset_demo_mode() { [ "$(on_device settings get global sysui_demo_allowed)" = 0 ]; }
    demo_mode_is_allowed() {
      on_device dumpsys activity service com.android.systemui/.SystemUIService DemoModeController |
        grep "isDemoModeAllowed=true" > /dev/null
    }
    demo() { on_device am broadcast -a com.android.systemui.demo -e command "$@"; }

    on_device cmd uimode night no
    until first_boot_has_reset_demo_mode; do sleep 1; done
    on_device settings put global sysui_demo_allowed 1
    until demo_mode_is_allowed; do sleep 1; done
    demo enter
    demo clock -e hhmm 0941
    demo battery -e level 100 -e plugged false
    demo network -e wifi show -e level 4 -e fully true -e mobile hide
    demo notifications -e visible false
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
