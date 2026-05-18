#!/bin/bash
MAX=2
socat -u "UNIX-CONNECT:/tmp/hypr/$HYPRLAND_INSTANCE_SIGNATURE/.socket2.sock" - | while read -r event; do
  if [[ "$event" == "openwindow>>"* ]]; then
    sleep 0.1
    hyprctl clients -j | jq -r '
      [.[] | select(.workspace.id > 0)]
      | group_by(.workspace.id)
      | .[]
      | select(length > '$MAX')
      | .[0].workspace.id + 1
    ' 2>/dev/null | while read -r ws; do
      hyprctl clients -j | jq -r "[.[] | select(.workspace.id == $ws)] | .[$MAX].address" 2>/dev/null | while read -r addr; do
        [ -n "$addr" ] && hyprctl dispatch movetoworkspace e+1, address:$addr
      done
    done
  fi
done
