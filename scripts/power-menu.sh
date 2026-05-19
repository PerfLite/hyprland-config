#!/bin/bash
result=$(notify-send "Power" "Choose action" --action="shutdown=Shutdown" --action="reboot=Reboot" --wait 2>&1)
case "$result" in
  *shutdown*) systemctl poweroff ;;
  *reboot*)   systemctl reboot ;;
esac
