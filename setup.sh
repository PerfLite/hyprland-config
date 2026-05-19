#!/bin/bash
set -e

echo "=== Hyprland Config Setup ==="
echo ""

CONFIG_DIR="$HOME/.config"

# Copy hypr config
echo "[1/4] Installing Hyprland config..."
cp -r "$(dirname "$0")/scripts" "$CONFIG_DIR/hypr/"
cp "$(dirname "$0")/hyprland.conf" "$CONFIG_DIR/hypr/"
cp "$(dirname "$0")/hypridle.conf" "$CONFIG_DIR/hypr/" 2>/dev/null || true
cp "$(dirname "$0")/hyprpaper.conf" "$CONFIG_DIR/hypr/" 2>/dev/null || true
mkdir -p "$CONFIG_DIR/hypr/scripts"
chmod +x "$CONFIG_DIR/hypr/scripts/"*.sh 2>/dev/null || true

# Install ags config
echo "[2/4] Installing ags bar config..."
cp -r "$(dirname "$0")/ags" "$CONFIG_DIR/"
cd "$CONFIG_DIR/ags"
npm install 2>/dev/null || echo "  npm install skipped (run manually if needed)"

# Install fuzzel config
echo "[3/4] Installing fuzzel config..."
mkdir -p "$CONFIG_DIR/fuzzel"
cp "$(dirname "$0")/fuzzel/fuzzel.ini" "$CONFIG_DIR/fuzzel/"

# Dependencies
echo "[4/4] Checking dependencies..."
DEPS=(ags brightnessctl fuzzel jq kitty nm-applet sass swayidle yad)
for dep in "${DEPS[@]}"; do
  if ! command -v "$dep" &>/dev/null; then
    echo "  MISSING: $dep"
  fi
done

echo ""
echo "=== Done! Relogin or 'hyprctl reload' to apply. ==="