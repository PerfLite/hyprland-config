#!/bin/bash
echo "$(date +%s%N) launch_zen.sh $$ pgrep=$(pgrep -x zen-bin)" >> /tmp/launch.log
if ! pgrep -x zen-bin > /dev/null; then
  echo "$(date +%s%N) launching zen-browser" >> /tmp/launch.log
  zen-browser &
fi
