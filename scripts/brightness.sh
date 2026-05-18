#!/bin/bash
BRIGHTNESS_FILE=/tmp/hypr_brightness

case "$1" in
  dim)
    brightnessctl -m | head -1 | cut -d, -f4 > "$BRIGHTNESS_FILE"
    brightnessctl set 10%
    ;;
  restore)
    if [ -f "$BRIGHTNESS_FILE" ]; then
      brightnessctl set "$(cat "$BRIGHTNESS_FILE")"
      rm "$BRIGHTNESS_FILE"
    else
      brightnessctl set 100%
    fi
    ;;
esac
