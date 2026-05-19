#!/bin/bash
KB_NAME=$(hyprctl devices -j | jq -r '.keyboards[] | select(.main == true) | .name' | head -1)

if pgrep -x fuzzel > /dev/null; then
  pkill fuzzel
  [ -f /tmp/fuzzel_layout ] && hyprctl switchxkblayout "$KB_NAME" "$(cat /tmp/fuzzel_layout)"
  rm -f /tmp/fuzzel_layout
else
  hyprctl devices -j | jq -r '.keyboards[] | select(.main == true) | .active_layout_index' | head -1 > /tmp/fuzzel_layout
  hyprctl switchxkblayout "$KB_NAME" 0
  fuzzel
  hyprctl switchxkblayout "$KB_NAME" "$(cat /tmp/fuzzel_layout 2>/dev/null || echo 0)"
  rm -f /tmp/fuzzel_layout
fi
