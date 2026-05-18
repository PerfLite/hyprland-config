#!/bin/bash
mkdir -p /home/alik/Pictures/Screenshots
FILE="/home/alik/Pictures/Screenshots/$(date +%Y-%m-%d_%H-%M-%S).png"
grim -g "$(slurp)" "$FILE"
wl-copy --type image/png < "$FILE"
