#!/bin/bash
echo "$(date +%s%N) launch.sh $$ $*" >> /tmp/launch.log
MAX=2
WS_DATA=$(hyprctl activeworkspace -j)
WS_ID=$(echo "$WS_DATA" | jq '.id')
WCOUNT=$(echo "$WS_DATA" | jq '.windows')

if [ "$WCOUNT" -ge "$MAX" ]; then
  hyprctl dispatch workspace $((WS_ID + 1))
  while [ "$(hyprctl activeworkspace -j | jq '.id')" = "$WS_ID" ]; do
    sleep 0.05
  done
fi
hyprctl dispatch exec "$@"
