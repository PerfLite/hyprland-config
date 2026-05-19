#!/bin/bash
LIST=$(nmcli -t -f SSID,SECURITY device wifi list 2>/dev/null | tail -n +2)
[ -z "$LIST" ] && notify-send "WiFi" "No networks found" && exit

MENU=""
while IFS= read -r line; do
  sec="${line##*:}"
  ssid="${line%:*}"
  ssid=$(echo "$ssid" | sed 's/\\:/:/g')
  [ -z "$ssid" ] && continue
  [ -z "$sec" ] && sec="Open"
  MENU="$MENU$ssid  [ $sec ]\n"
done <<< "$LIST"
MENU=$(echo -e "$MENU" | head -n -1)

LINE=$(echo -e "$MENU" | rofi -dmenu -p "Wi-Fi" -theme-str 'window {width: 500px;}' 2>/dev/null)
[ -z "$LINE" ] && exit

SSID=$(echo "$LINE" | sed 's/  \[ .* \]//')
SEC=$(echo "$LINE" | grep -oP '\[\K[^\]]+')

if echo "$SEC" | grep -qiE "WPA|WEP"; then
  PWD=$(rofi -dmenu -password -p "Password for $SSID" 2>/dev/null)
  [ -z "$PWD" ] && exit
  nmcli device wifi connect "$SSID" password "$PWD" 2>/dev/null
else
  nmcli device wifi connect "$SSID" 2>/dev/null
fi
notify-send "WiFi" "Connected to $SSID" 2>/dev/null